<div align="center">
  <img src="../.github/assets/pulsechat-hero.svg" alt="PulseChat Android App" width="100%" />

  <br />
  <br />

  [![Build Android APK](https://github.com/Amit-akm-22/React-Native/actions/workflows/android-apk.yml/badge.svg)](https://github.com/Amit-akm-22/React-Native/actions/workflows/android-apk.yml)
  ![React Native CLI](https://img.shields.io/badge/React_Native_CLI-0.89.1-0866F5?style=flat-square&logo=react&logoColor=white)
  ![JavaScript](https://img.shields.io/badge/Language-JavaScript-F6B923?style=flat-square&logo=javascript&logoColor=17243A)
  ![Socket.IO](https://img.shields.io/badge/Socket.IO_Client-4.8.4-101D3A?style=flat-square&logo=socketdotio&logoColor=white)
</div>

<img src="../.github/assets/wave-divider.svg" alt="" width="100%" />

## Core Capabilities

<table width="100%">
  <tr>
    <td align="center" width="25%">
      <img src="../.github/assets/icon-3d-chat.svg" width="50" height="50" alt="3D Chat Icon" /><br />
      <strong>Chat Dashboard</strong><br />
      <sub>Community search, stats, filters, tabs &amp; light/dark theme</sub>
    </td>
    <td align="center" width="25%">
      <img src="../.github/assets/icon-3d-trophy.svg" width="50" height="50" alt="3D Requests Icon" /><br />
      <strong>Message Requests</strong><br />
      <sub>Reward tracker, quick prompts, Accept &amp; Delete actions</sub>
    </td>
    <td align="center" width="25%">
      <img src="../.github/assets/icon-3d-shield.svg" width="50" height="50" alt="3D Keychain Icon" /><br />
      <strong>Secure Auth</strong><br />
      <sub>Single-flight JWT rotation stored in <code>react-native-keychain</code></sub>
    </td>
    <td align="center" width="25%">
      <img src="../.github/assets/icon-3d-bolt.svg" width="50" height="50" alt="3D Realtime Icon" /><br />
      <strong>Live Events</strong><br />
      <sub>Typing indicators, online users &amp; message receipts</sub>
    </td>
  </tr>
</table>

<img src="../.github/assets/wave-divider.svg" alt="" width="100%" />

## Project Structure

```text
RealTimeChatMobile/
├── src/
│   ├── assets/images/        # App logo assets (login-logo.png)
│   ├── components/           # auth/, chat/, common/, dashboard/, navigation/
│   ├── context/ & hooks/     # AuthContext, SocketContext, ThemeContext, useChat, useKeyboardSpacer
│   ├── navigation/           # AppNavigator, AuthNavigator, MainNavigator
│   ├── screens/              # Login, Register, ChatDashboard, Conversation, Users, Rooms, Profile
│   ├── services/             # Axios JWT client, Keychain storage, REST services
│   └── styles/ & utils/      # Theme palettes, date formatters, validators, constants
└── __tests__/                # Jest UI & integration unit tests
```

<img src="../.github/assets/wave-divider.svg" alt="" width="100%" />

## Builds &amp; Commands

<details open>
<summary><strong>Cloud Release APK (GitHub Actions — Zero Local NDK Needed)</strong></summary>

1. Configure repository secrets in **Settings → Secrets and variables → Actions**:
   `MYAPP_UPLOAD_KEYSTORE_BASE64`, `MYAPP_UPLOAD_STORE_PASSWORD`, `MYAPP_UPLOAD_KEY_ALIAS`, `MYAPP_UPLOAD_KEY_PASSWORD`.
2. Push changes in `RealTimeChatMobile/` to `main` (or trigger **Actions → Build Android APK**).
3. Download **`RealTimeChat-release-apk`** (`app-release.apk`). Release builds bundle JS internally (`assets/index.android.bundle`) and target `https://pulsechat-backend-ympl.onrender.com`.

</details>

<details>
<summary><strong>USB Local Debugging (Physical Android Device)</strong></summary>

```powershell
# Verify device & forward Metro (8081) + local backend (5001)
adb devices -l
adb reverse tcp:8081 tcp:8081
adb reverse tcp:5001 tcp:5001

# Install & start Metro
adb install -r path\to\app-debug.apk
npm start
```

</details>

<details>
<summary><strong>Tests, Lint &amp; Local Gradle</strong></summary>

```powershell
npm test        # Run Jest unit tests
npm run lint    # Run ESLint across project

# Optional local APK builds (requires Android SDK, NDK 28.2 & JDK 17)
cd android
./gradlew assembleDebug
./gradlew assembleRelease
```

</details>

<div align="center">
  <img src="../.github/assets/wave-divider.svg" alt="" width="100%" />
  <sub><strong>RealTimeChatMobile</strong> • React Native CLI Android Client</sub>
</div>
