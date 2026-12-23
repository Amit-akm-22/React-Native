import { Platform } from 'react-native';

// Replace with your live Render backend URL in production, e.g.:
// export const DEFAULT_HOST = 'https://your-backend.onrender.com';
// For physical Android phone via USB (`adb reverse tcp:5000 tcp:5000`), use 127.0.0.1:5000
// For Android Emulator connecting to local Node server on port 5000, switch to http://10.0.2.2:5000
export const DEFAULT_HOST =
  Platform.OS === 'android' ? 'http://127.0.0.1:5000' : 'http://localhost:5000';

export const API_URL = `${DEFAULT_HOST}/api`;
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
