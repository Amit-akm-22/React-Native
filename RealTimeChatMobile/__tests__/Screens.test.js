import React from 'react';
import { KeyboardAvoidingView, Platform, Text } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import { ThemeContext } from '../src/context/ThemeContext';
import { AuthContext } from '../src/context/AuthContext';
import { SocketContext } from '../src/context/SocketContext';
import { lightColors } from '../src/styles/colors';
import ChatDashboardScreen from '../src/screens/dashboard/ChatDashboardScreen';
import ConversationScreen from '../src/screens/chat/ConversationScreen';
import LoginScreen from '../src/screens/auth/LoginScreen';
import RegisterScreen from '../src/screens/auth/RegisterScreen';

jest.setTimeout(20000);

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

jest.mock('../src/services/userService', () => ({
  fetchDashboardStats: jest.fn().mockResolvedValue({
    totalUsers: 12,
    joinedTodayCount: 10,
    unreadMessagesCount: 1,
    yourChatsCount: 2,
    referralCount: 0,
    referralAvailable: false,
    resetsAt: '12:00 AM',
  }),
  fetchUsers: jest.fn().mockResolvedValue({ users: [] }),
  searchUsers: jest.fn().mockResolvedValue([]),
}));

jest.mock('../src/services/chatService', () => ({
  normalizeMessage: jest.fn((m) => m),
  normalizeConversation: jest.fn((c) => c),
  fetchConversations: jest.fn().mockResolvedValue([
    {
      id: 'c1',
      type: 'direct',
      requestStatus: 'pending',
      isIncomingRequest: true,
      unreadCount: 0,
      otherParticipant: {
        id: 'u2',
        fullName: 'Puni translator',
        username: 'punitrubng',
        avatar: '',
        level: 2,
        badge: '',
      },
      lastMessage: {
        text: 'Good Night 🌉',
        createdAt: '2025-12-19T22:00:00Z',
      },
      rewardProgress: {
        targetPerUser: 10,
        youCount: 0,
        otherCount: 1,
        remainingChats: 19,
        bonusPoints: 10,
        isEligible: false,
        isClaimed: false,
      },
    },
  ]),
  fetchConversationById: jest.fn().mockResolvedValue({
    id: 'c1',
    type: 'direct',
    requestStatus: 'pending',
    isIncomingRequest: true,
    isOutgoingRequest: false,
    unreadCount: 0,
    otherParticipant: {
      id: 'u2',
      fullName: 'Puni translator',
      username: 'punitrubng',
      avatar: '',
    },
    rewardProgress: {
      targetPerUser: 10,
      youCount: 0,
      otherCount: 1,
      remainingChats: 19,
      bonusPoints: 10,
      isEligible: false,
      isClaimed: false,
    },
  }),
  fetchConversationMessages: jest.fn().mockResolvedValue({
    messages: [],
    nextCursor: null,
    hasMore: false,
  }),
  markConversationAsRead: jest.fn().mockResolvedValue({ unreadCount: 0 }),
  toggleConversationFavourite: jest.fn().mockResolvedValue({ isFavourite: true }),
  createOrGetDirectConversation: jest.fn(),
  sendMessageRest: jest.fn(),
}));

const mockThemeValue = {
  isDark: false,
  colors: lightColors,
  toggleTheme: jest.fn(),
};

const mockAuthValue = {
  user: {
    id: 'u1',
    fullName: 'Demo Student',
    username: 'demo_user',
    email: 'demo@realtimechat.com',
    points: 100,
    balance: 0,
    profileCompletion: 30,
    referralCode: 'DEMO1234',
  },
  setUser: jest.fn(),
  accessToken: 'fake-token',
  isBootstrapping: false,
  isAuthenticated: true,
  sessionNotice: null,
  clearSessionNotice: jest.fn(),
  login: jest.fn(),
  register: jest.fn(),
  logout: jest.fn(),
  refreshProfile: jest.fn().mockResolvedValue(null),
};

const mockSocketValue = {
  socket: null,
  connectionStatus: 'connected',
  onlineUserMap: {},
  isUserOnline: () => false,
  joinConversation: jest.fn(),
  leaveConversation: jest.fn(),
  joinRoom: jest.fn(),
  leaveRoom: jest.fn(),
  sendChatMessage: jest.fn(),
  emitTyping: jest.fn(),
  emitStopTyping: jest.fn(),
};

function renderWithProviders(element) {
  return ReactTestRenderer.create(
    <ThemeContext.Provider value={mockThemeValue}>
      <AuthContext.Provider value={mockAuthValue}>
        <SocketContext.Provider value={mockSocketValue}>
          {element}
        </SocketContext.Provider>
      </AuthContext.Provider>
    </ThemeContext.Provider>
  );
}

function collectVisibleText(tree) {
  const flatten = (children) => {
    if (children === null || children === undefined) return '';
    if (Array.isArray(children)) return children.map(flatten).join('');
    if (typeof children === 'string' || typeof children === 'number') {
      return String(children);
    }
    return '';
  };
  return tree.root
    .findAllByType(Text)
    .map((node) => flatten(node.props.children))
    .join(' | ');
}

const mockNavigation = {
  navigate: jest.fn(),
  goBack: jest.fn(),
  addListener: jest.fn(() => jest.fn()),
};

test('LoginScreen and RegisterScreen render cleanly', async () => {
  let loginTree;
  let regTree;
  await ReactTestRenderer.act(async () => {
    loginTree = renderWithProviders(<LoginScreen navigation={mockNavigation} />);
    regTree = renderWithProviders(<RegisterScreen navigation={mockNavigation} />);
  });
  const loginText = collectVisibleText(loginTree);
  expect(loginText).toContain('PulseChat');
  expect(loginText).toContain('Connect • Chat • Share');
  expect(loginText).toContain('Welcome Back 👋');
  expect(loginText).toContain('Remember Me');
  expect(loginText).toContain('Secure & Encrypted');
  expect(collectVisibleText(regTree)).toContain('Create Account');
  await ReactTestRenderer.act(async () => {
    loginTree.unmount();
    regTree.unmount();
  });
});

test('LoginScreen handles validation, password toggle, backend error, Remember Me, and Register navigation', async () => {
  mockAuthValue.login.mockReset();
  mockNavigation.navigate.mockReset();

  let tree;
  await ReactTestRenderer.act(async () => {
    tree = renderWithProviders(<LoginScreen navigation={mockNavigation} />);
  });

  const signInBtn = tree.root.findByProps({ accessibilityLabel: 'Sign In' });

  // 1. Empty form validation
  await ReactTestRenderer.act(async () => {
    signInBtn.props.onPress();
  });
  expect(mockAuthValue.login).not.toHaveBeenCalled();
  expect(collectVisibleText(tree)).toContain('Please enter your email or username.');
  expect(collectVisibleText(tree)).toContain('Password is required.');

  // 2. Password visibility toggle
  const pwInputBefore = tree.root.findByProps({ placeholder: 'Password' });
  expect(pwInputBefore.props.secureTextEntry).toBe(true);
  const toggleBtn = tree.root.findByProps({
    accessibilityLabel: 'Toggle password visibility',
  });
  await ReactTestRenderer.act(async () => {
    toggleBtn.props.onPress();
  });
  const pwInputAfter = tree.root.findByProps({ placeholder: 'Password' });
  expect(pwInputAfter.props.secureTextEntry).toBe(false);

  // 3. Invalid backend error alert
  const idInput = tree.root.findByProps({ placeholder: 'Email or Username' });
  await ReactTestRenderer.act(async () => {
    idInput.props.onChangeText('baduser');
    pwInputAfter.props.onChangeText('WrongPass1');
  });
  mockAuthValue.login.mockRejectedValueOnce({
    response: { data: { message: 'Invalid email/username or password.' } },
  });
  await ReactTestRenderer.act(async () => {
    await signInBtn.props.onPress();
  });
  expect(collectVisibleText(tree)).toContain('Invalid email/username or password.');

  // 4. Toggle Remember Me off and sign in cleanly
  const rememberBtn = tree.root.findByProps({ accessibilityRole: 'checkbox' });
  await ReactTestRenderer.act(async () => {
    rememberBtn.props.onPress();
  });
  mockAuthValue.login.mockResolvedValueOnce({ id: 'u1' });
  await ReactTestRenderer.act(async () => {
    await signInBtn.props.onPress();
  });
  expect(mockAuthValue.login).toHaveBeenLastCalledWith({
    identifier: 'baduser',
    password: 'WrongPass1',
    rememberMe: false,
  });

  // 5. Register navigation
  const registerBtn = tree.root.findByProps({ accessibilityLabel: 'Register' });
  await ReactTestRenderer.act(async () => {
    registerBtn.props.onPress();
  });
  expect(mockNavigation.navigate).toHaveBeenCalledWith('Register');

  await ReactTestRenderer.act(async () => {
    tree.unmount();
  });
});

test('RegisterScreen renders redesigned UI and validates inputs', async () => {
  mockAuthValue.register.mockReset();
  mockNavigation.navigate.mockReset();
  mockNavigation.goBack.mockReset();

  let tree;
  await ReactTestRenderer.act(async () => {
    tree = renderWithProviders(<RegisterScreen navigation={mockNavigation} />);
  });

  const regText = collectVisibleText(tree);
  expect(regText).toContain('PulseChat');
  expect(regText).toContain('Join • Connect • Chat');
  expect(regText).toContain('Create Account ✨');
  expect(regText).toContain('Secure & Encrypted');

  // Empty validation
  const registerBtn = tree.root.findByProps({ accessibilityLabel: 'Register' });
  await ReactTestRenderer.act(async () => {
    registerBtn.props.onPress();
  });
  expect(mockAuthValue.register).not.toHaveBeenCalled();
  expect(collectVisibleText(tree)).toContain('Full name must be at least 2 characters.');

  // Password visibility toggle
  const pwInputBefore = tree.root.findByProps({ placeholder: 'At least 8 characters' });
  expect(pwInputBefore.props.secureTextEntry).toBe(true);
  const toggleBtn = tree.root.findByProps({
    accessibilityLabel: 'Toggle register password visibility',
  });
  await ReactTestRenderer.act(async () => {
    toggleBtn.props.onPress();
  });
  const pwInputAfter = tree.root.findByProps({ placeholder: 'At least 8 characters' });
  expect(pwInputAfter.props.secureTextEntry).toBe(false);

  // Back navigation and Sign In link
  const backBtn = tree.root.findByProps({ accessibilityLabel: 'Go back' });
  await ReactTestRenderer.act(async () => {
    backBtn.props.onPress();
  });
  expect(mockNavigation.goBack).toHaveBeenCalled();

  const signInLink = tree.root.findByProps({ accessibilityLabel: 'Sign In' });
  await ReactTestRenderer.act(async () => {
    signInLink.props.onPress();
  });
  expect(mockNavigation.navigate).toHaveBeenCalledWith('Login');

  await ReactTestRenderer.act(async () => {
    tree.unmount();
  });
});

test('Auth screens disable Android KeyboardAvoidingView padding to avoid adjustResize double-jump', async () => {
  const originalOs = Platform.OS;
  Platform.OS = 'android';
  let loginTree;
  let regTree;
  try {
    await ReactTestRenderer.act(async () => {
      loginTree = renderWithProviders(<LoginScreen navigation={mockNavigation} />);
      regTree = renderWithProviders(<RegisterScreen navigation={mockNavigation} />);
    });
    expect(loginTree.root.findByType(KeyboardAvoidingView).props.behavior).toBeUndefined();
    expect(regTree.root.findByType(KeyboardAvoidingView).props.behavior).toBeUndefined();
  } finally {
    await ReactTestRenderer.act(async () => {
      loginTree?.unmount();
      regTree?.unmount();
    });
    Platform.OS = originalOs;
  }
});

test('ChatDashboardScreen renders all reference sections', async () => {
  jest.useFakeTimers();
  let tree;
  await ReactTestRenderer.act(async () => {
    tree = renderWithProviders(<ChatDashboardScreen navigation={mockNavigation} />);
  });
  await ReactTestRenderer.act(async () => {
    jest.advanceTimersByTime(250);
    await Promise.resolve();
    await Promise.resolve();
  });
  const text = collectVisibleText(tree);
  expect(text).toContain('Active Referral Friends');
  expect(text).toContain('Your chat');
  expect(text).toContain('Today User');
  expect(text).toContain('Referral chat');
  expect(text).toContain('Support');
  expect(text).toContain('Leader Board');
  expect(text).toContain('Puni translator');
  await ReactTestRenderer.act(async () => {
    tree.unmount();
  });
  jest.useRealTimers();
});

test('ConversationScreen renders Message Request banner, suggestions, and Accept/Delete actions', async () => {
  let tree;
  await ReactTestRenderer.act(async () => {
    tree = renderWithProviders(
      <ConversationScreen
        navigation={mockNavigation}
        route={{
          params: {
            conversationId: 'c1',
            initialConversation: {
              id: 'c1',
              type: 'direct',
              requestStatus: 'pending',
              isIncomingRequest: true,
              isOutgoingRequest: false,
              otherParticipant: {
                id: 'u2',
                fullName: 'Puni translator',
                username: 'punitrubng',
                avatar: '',
              },
              rewardProgress: {
                targetPerUser: 10,
                youCount: 0,
                otherCount: 1,
                remainingChats: 19,
                bonusPoints: 10,
                isEligible: false,
                isClaimed: false,
              },
            },
          },
        }}
      />
    );
    await Promise.resolve();
    await Promise.resolve();
  });
  const text = collectVisibleText(tree);
  expect(text).toContain('Message Request');
  expect(text).toContain('19 more chats to earn 10 Pts');
  expect(text).toContain('Start a conversation');
  expect(text).toContain('Wants to send you a message');
  expect(text).toContain('Delete');
  expect(text).toContain('Accept');
  await ReactTestRenderer.act(async () => {
    tree.unmount();
  });
});

test('ConversationScreen avoids duplicate username subtitle and renders composer cleanly for accepted direct chat', async () => {
  const { fetchConversationById } = require('../src/services/chatService');
  fetchConversationById.mockResolvedValueOnce({
    id: 'c2',
    type: 'direct',
    requestStatus: 'accepted',
    isIncomingRequest: false,
    isOutgoingRequest: false,
    unreadCount: 0,
    otherParticipant: {
      id: 'u3',
      fullName: 'alpha_1798030788869',
      username: 'alpha_1798030788869',
      avatar: '',
      isOnline: false,
    },
    rewardProgress: {
      targetPerUser: 10,
      youCount: 0,
      otherCount: 1,
      remainingChats: 19,
      bonusPoints: 10,
      isEligible: false,
      isClaimed: false,
    },
  });

  let tree;
  await ReactTestRenderer.act(async () => {
    tree = renderWithProviders(
      <ConversationScreen
        navigation={mockNavigation}
        route={{
          params: {
            conversationId: 'c2',
            initialConversation: {
              id: 'c2',
              type: 'direct',
              requestStatus: 'accepted',
              otherParticipant: {
                id: 'u3',
                fullName: 'alpha_1798030788869',
                username: 'alpha_1798030788869',
                avatar: '',
                isOnline: false,
              },
              rewardProgress: {
                targetPerUser: 10,
                youCount: 0,
                otherCount: 1,
                remainingChats: 19,
                bonusPoints: 10,
                isEligible: false,
                isClaimed: false,
              },
            },
          },
        }}
      />
    );
    await Promise.resolve();
    await Promise.resolve();
  });
  const text = collectVisibleText(tree);
  const occurrences = text.split('alpha_1798030788869').length - 1;
  // Appears once in ChatHeader title and once in RewardProgress (@username), never duplicated as header subtitle
  expect(occurrences).toBe(2);
  expect(text).toContain('alpha_1798030788869 | Offline');
  expect(text).toContain('Say hi! 👋');
  expect(text).toContain('Start your conversation.');
  expect(text).toContain('19 more chats to earn 10 Pts');
  expect(text).toContain('Complete 10 chats each to unlock bonus');
  expect(text).not.toContain('Wants to send you a message');
  await ReactTestRenderer.act(async () => {
    tree.unmount();
  });
});
