import { Platform } from 'react-native';

// Local development backend URL (used automatically when __DEV__ is true)
export const LOCAL_DEV_HOST =
  Platform.OS === 'android' ? 'http://127.0.0.1:5001' : 'http://localhost:5001';

// Deployed Render HTTPS URL used automatically by production release builds (__DEV__ === false).
export const PRODUCTION_HOST = 'https://pulsechat-backend-ympl.onrender.com';

// Optional: set your deployed Vercel web origin if restricting backend CLIENT_URL strictly to Vercel only.
// Example: 'https://your-web-app.vercel.app'
export const PRODUCTION_WEB_ORIGIN = '';

export function isProductionHostConfigured() {
  return (
    /^https:\/\/[a-z0-9.-]+/i.test(PRODUCTION_HOST.trim()) &&
    !PRODUCTION_HOST.includes('<') &&
    !PRODUCTION_HOST.toLowerCase().includes('your-backend')
  );
}

const isDevBuild = typeof __DEV__ !== 'undefined' && __DEV__;

export const DEFAULT_HOST = isDevBuild
  ? LOCAL_DEV_HOST
  : isProductionHostConfigured()
  ? PRODUCTION_HOST.trim().replace(/\/+$/, '')
  : '';

export const API_URL = DEFAULT_HOST ? `${DEFAULT_HOST}/api` : '';
export const SOCKET_URL = DEFAULT_HOST;

export const CONVERSATION_SUGGESTIONS = [
  {
    id: 's1',
    text: "Hello, I'm new here!",
    emoji: '👋',
    iconBg: '#FDEBD0',
    fullWidth: false,
  },
  {
    id: 's2',
    text: 'Who got their first withdrawal...',
    emoji: '🎉',
    iconBg: '#E0F2FE',
    fullWidth: false,
  },
  {
    id: 's3',
    text: 'How can I earn more points?',
    emoji: '💰',
    iconBg: '#FEF3C7',
    fullWidth: false,
  },
  {
    id: 's4',
    text: 'How long does withdrawal take?',
    emoji: '❓',
    iconBg: '#FCE7F3',
    fullWidth: false,
  },
  {
    id: 's5',
    text: "What's the most points you've earned in a day?",
    emoji: '💰',
    iconBg: '#FEF3C7',
    fullWidth: true,
  },
];

export const BOTTOM_NAV_ITEMS = [
  { key: 'Home', label: 'Home', icon: 'home-outline' },
  { key: 'Tasks', label: 'Tasks', icon: 'clipboard-check-outline' },
  { key: 'Promote', label: 'Promote', icon: 'bullhorn' },
  { key: 'Social', label: 'Social', icon: 'web' },
  { key: 'LeaderBoard', label: 'Leader Board', icon: 'podium-gold' },
  { key: 'Chat', label: 'Chat', icon: 'chat-processing-outline' },
];
