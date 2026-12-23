import 'react-native';
import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';
import {
  formatConversationDate,
  formatCurrencyINR,
  formatCommunityCount,
} from '../src/utils/formatDate';
import { validateLoginForm, validateRegisterForm } from '../src/utils/validators';
import {
  CONVERSATION_SUGGESTIONS,
  DEFAULT_HOST,
  isProductionHostConfigured,
  LOCAL_DEV_HOST,
  PRODUCTION_HOST,
} from '../src/utils/constants';
import api, {
  extractErrorMessage,
  extractRefreshCookie,
} from '../src/services/api';

jest.setTimeout(20000);

jest.mock('react-native-gesture-handler', () => {
  const { View } = require('react-native');
  return {
    GestureHandlerRootView: View,
  };
});

jest.mock('react-native-safe-area-context', () => {
  const ReactLib = require('react');
  const { View } = require('react-native');
  const insets = { top: 0, right: 0, bottom: 0, left: 0 };
  const frame = { x: 0, y: 0, width: 390, height: 844 };
  return {
    SafeAreaInsetsContext: ReactLib.createContext(insets),
    SafeAreaFrameContext: ReactLib.createContext(frame),
    SafeAreaProvider: ({ children }) => ReactLib.createElement(View, null, children),
    SafeAreaView: ({ children, ...props }) => ReactLib.createElement(View, props, children),
    useSafeAreaInsets: () => insets,
    initialWindowMetrics: { insets, frame },
  };
});

jest.mock('react-native-keychain', () => ({
  ACCESSIBLE: { WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'WhenUnlockedThisDeviceOnly' },
  setGenericPassword: jest.fn().mockResolvedValue(true),
  getGenericPassword: jest.fn().mockResolvedValue(false),
  resetGenericPassword: jest.fn().mockResolvedValue(true),
}));

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn().mockResolvedValue(null),
  setItem: jest.fn().mockResolvedValue(null),
  removeItem: jest.fn().mockResolvedValue(null),
}));

jest.mock('react-native-vector-icons/MaterialCommunityIcons', () => 'Icon');

jest.mock('react-native-svg', () => {
  const ReactLib = require('react');
  const { View } = require('react-native');
  const Mock = ({ children }) => ReactLib.createElement(View, null, children);
  return {
    __esModule: true,
    default: Mock,
    Svg: Mock,
    Circle: Mock,
    Path: Mock,
    Defs: Mock,
    LinearGradient: Mock,
    Stop: Mock,
    Rect: Mock,
  };
});

jest.mock('react-native-screens', () => {
  const ReactLib = require('react');
  const { View } = require('react-native');
  const Mock = ({ children, ...props }) => ReactLib.createElement(View, props, children);
  return {
    enableScreens: jest.fn(),
    Screen: Mock,
    ScreenContainer: Mock,
    ScreenStack: Mock,
    ScreenStackItem: Mock,
    ScreenStackHeaderConfig: Mock,
    ScreenStackHeaderBackButtonImage: Mock,
    ScreenStackHeaderCenterView: Mock,
    ScreenStackHeaderLeftView: Mock,
    ScreenStackHeaderRightView: Mock,
    ScreenStackHeaderSearchBarView: Mock,
    SearchBar: Mock,
    compatibilityFlags: {
      usesNewAndroidHeaderHeightImplementation: true,
    },
    featureFlags: {
      experiment: {},
    },
  };
});

test('App renders root navigation cleanly', async () => {
  let tree;
  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(<App />);
    await Promise.resolve();
  });
  expect(tree.toJSON()).toBeTruthy();
  await ReactTestRenderer.act(async () => {
    tree.unmount();
  });
});

test('formatters format dates, currency, and community count properly', () => {
  expect(formatCurrencyINR(0)).toBe('₹0.00');
  expect(formatCurrencyINR(25.5)).toBe('₹25.50');
  expect(formatCommunityCount(10000)).toBe('10,000+');
  expect(formatCommunityCount(170)).toBe('170');
  expect(formatConversationDate('2025-12-19T12:00:00Z')).toBe('19/12');
});

test('validators validate login and registration forms properly', () => {
  expect(validateLoginForm({ identifier: '', password: '' })).toEqual({
    identifier: 'Please enter your email or username.',
    password: 'Password is required.',
  });
  expect(
    validateLoginForm({ identifier: 'punitrubng', password: 'Password123!' })
  ).toEqual({});

  const regErrors = validateRegisterForm({
    fullName: 'A',
    username: 'Bad User',
    email: 'invalid',
    password: '123',
    confirmPassword: '456',
  });
  expect(regErrors.fullName).toBeTruthy();
  expect(regErrors.username).toBeTruthy();
  expect(regErrors.email).toBeTruthy();
  expect(regErrors.password).toBeTruthy();
  expect(regErrors.confirmPassword).toBeTruthy();
});

test('conversation suggestions list contains all 5 items from reference design', () => {
  expect(CONVERSATION_SUGGESTIONS).toHaveLength(5);
  expect(CONVERSATION_SUGGESTIONS[4].fullWidth).toBe(true);
});

test('production API, cookie extraction, and error messaging safeguards hold', () => {
  expect(LOCAL_DEV_HOST).toContain(':5001');
  expect(DEFAULT_HOST).toBe(LOCAL_DEV_HOST);
  expect(PRODUCTION_HOST).toBe('https://pulsechat-backend-ympl.onrender.com');
  expect(isProductionHostConfigured()).toBe(true);
  expect(api.defaults.withCredentials).toBe(false);

  const prevDev = global.__DEV__;
  try {
    global.__DEV__ = false;
    jest.isolateModules(() => {
      const prodConstants = require('../src/utils/constants');
      const prodApiModule = require('../src/services/api');
      expect(prodConstants.DEFAULT_HOST).toBe(
        'https://pulsechat-backend-ympl.onrender.com'
      );
      expect(prodConstants.API_URL).toBe(
        'https://pulsechat-backend-ympl.onrender.com/api'
      );
      expect(prodConstants.SOCKET_URL).toBe(
        'https://pulsechat-backend-ympl.onrender.com'
      );
      expect(prodConstants.DEFAULT_HOST).not.toMatch(/127\.0\.0\.1|localhost|10\.0\.2\.2/);
      expect(prodApiModule.default.defaults.baseURL).toBe(
        'https://pulsechat-backend-ympl.onrender.com/api'
      );
      expect(prodApiModule.default.defaults.withCredentials).toBe(false);
      // Production builds must never accept runtime server overrides back to localhost
      expect(prodApiModule.updateApiHost('http://127.0.0.1:5001')).toBe(
        'https://pulsechat-backend-ympl.onrender.com'
      );
    });
  } finally {
    global.__DEV__ = prevDev;
  }

  const token = extractRefreshCookie({
    'set-cookie': [
      'pulsechat_refresh_token=abc.def.ghi; Path=/api/auth; HttpOnly; Secure; SameSite=None',
    ],
  });
  expect(token).toBe('abc.def.ghi');
  expect(
    extractRefreshCookie({
      'Set-Cookie': 'pulsechat_refresh_token=xyz123; Path=/api/auth; HttpOnly',
    })
  ).toBe('xyz123');

  const netMsg = extractErrorMessage({ message: 'Network Error' });
  expect(netMsg).not.toContain('ADB');
  expect(netMsg).toContain('internet connection');
});
