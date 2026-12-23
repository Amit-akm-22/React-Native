# RealTimeChatMobile (React Native CLI Android App)

Production-quality Real-Time Chat Android application built with React Native CLI (`0.89.1`, JavaScript) connected to a Node.js + Express + MongoDB + Mongoose + Socket.IO backend.

## Architecture

- `src/styles/`: Light/dark theme tokens (`colors.js`, `spacing.js`, `typography.js`)
- `src/services/`: Axios REST client with single-flight JWT refresh token rotation (`api.js`), secure Android Keystore token persistence (`storageService.js` via `react-native-keychain`), and modular domain APIs (`authService`, `userService`, `chatService`, `requestService`, `roomService`)
- `src/context/` & `src/hooks/`: `ThemeContext`, `AuthContext`, `SocketContext`, and `useChat`
- `src/components/`: Modular UI components matching the reference screenshots (`AppHeader`, `Avatar`, `CommunitySearch`, `CommunityStats`, `QuickActionCards`, `ReferralCard`, `ChatTabs`, `ChatFilters`, `ConversationItem`, `BottomNavigation`, `ChatHeader`, `RewardProgress`, `ConversationSuggestions`, `MessageRequestActions`, `MessageBubble`, `MessageList`, `MessageInput`)
- `src/screens/`: `LoginScreen`, `RegisterScreen`, `ChatDashboardScreen`, `ConversationScreen`, `UsersScreen`, `RoomsScreen`, `ProfileScreen`, and bottom navigation destination tabs (`Home`, `Tasks`, `Promote`, `Social`, `LeaderBoard`)

## Cloud APK Builds (Zero Local NDK / CMake Required)

### Option A: GitHub Actions (Pure React Native CLI, Free Cloud Build)

1. Push the repository to GitHub (the workflow file is at `../.github/workflows/android-apk.yml`).
2. Open the **Actions** tab → **Build Android APK** → **Run workflow** (or push changes in `RealTimeChatMobile/`).
3. Download **`RealTimeChat-debug-apk`** or **`RealTimeChat-release-apk`** from the workflow run artifacts.

### Option B: EAS Build Cloud

Configured via [eas.json](eas.json) (without adding any `expo` runtime dependency to `package.json`):

```bash
cd RealTimeChatMobile
npx eas-cli login
npx eas-cli init
npx eas-cli build --platform android --profile preview
```

Download the generated `.apk` from the EAS build link when complete.

## Testing on Your Physical Android Phone via USB Debugging

1. On your Android phone: enable **Settings → Developer options → USB debugging** and connect via USB cable.
2. Verify ADB sees your phone (accept the RSA fingerprint prompt on the phone screen):
   ```powershell
   & "$env:ANDROID_HOME\platform-tools\adb.exe" devices -l
   ```
3. Install the downloaded cloud APK onto your phone:
   ```powershell
   & "$env:ANDROID_HOME\platform-tools\adb.exe" install -r path\to\app-debug.apk
   ```
4. Start the PulseChat backend (`../Real-Time Chat Website/backend`) and forward port `5001` (plus `8081` for Metro) over USB:
   ```powershell
   & "$env:ANDROID_HOME\platform-tools\adb.exe" reverse tcp:5001 tcp:5001
   & "$env:ANDROID_HOME\platform-tools\adb.exe" reverse tcp:8081 tcp:8081
   ```
   - In `__DEV__` builds, the app defaults to `http://127.0.0.1:5001` (routed through `adb reverse`).
   - For production release APKs, set `PRODUCTION_HOST` in `src/utils/constants.js` to your Render HTTPS URL.

## Local Gradle APK Commands (Optional — Requires Local NDK 28.2 & CMake)

```bash
cd RealTimeChatMobile/android
./gradlew assembleDebug     # -> android/app/build/outputs/apk/debug/app-debug.apk
./gradlew assembleRelease   # -> android/app/build/outputs/apk/release/app-release.apk
```

Configure release signing via user-level `~/.gradle/gradle.properties` (`MYAPP_UPLOAD_STORE_FILE`, `MYAPP_UPLOAD_KEY_ALIAS`, `MYAPP_UPLOAD_STORE_PASSWORD`, `MYAPP_UPLOAD_KEY_PASSWORD`) or GitHub Actions Secrets (`MYAPP_UPLOAD_KEYSTORE_BASE64`, `MYAPP_UPLOAD_STORE_PASSWORD`, `MYAPP_UPLOAD_KEY_ALIAS`, `MYAPP_UPLOAD_KEY_PASSWORD`). Release builds fail clearly if signing credentials are missing.

## Tests & Lint

```bash
npm test
npm run lint
```
