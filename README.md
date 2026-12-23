# Real-Time Chat Android Application & Backend

Complete full-stack internship project consisting of:

1. **Android Mobile App (`RealTimeChatMobile/`)** — React Native CLI (`0.89.1`, JavaScript) matching all three reference UI specifications with JWT access/refresh token authentication, Android Keystore secure token storage (`react-native-keychain`), Socket.IO real-time messaging, online presence, typing indicators, message request accept/delete workflows, community search, dark mode, and Android APK build configuration.
2. **Backend API & Socket.IO Server (`backend/`)** — Node.js, Express.js, MongoDB, Mongoose, Socket.IO, bcryptjs, and JWT access + refresh token rotation.

## Quick Start

### 1. Start the Backend (`backend/`)

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB Atlas URI and JWT secrets
npm run seed   # Optional: creates demo accounts & initial message requests
npm run dev
```

### 2. Run the Mobile App (`RealTimeChatMobile/`)

```bash
cd RealTimeChatMobile
npm install
npm start
# In another terminal (with Android SDK & JDK 17 configured):
npm run android
```

### 3. Build Android APK

```bash
cd RealTimeChatMobile/android
./gradlew assembleDebug    # Debug APK -> android/app/build/outputs/apk/debug/app-debug.apk
./gradlew assembleRelease  # Signed Release APK -> android/app/build/outputs/apk/release/app-release.apk
```

See [RealTimeChatMobile/README.md](RealTimeChatMobile/README.md) and [backend/README.md](backend/README.md) for detailed configuration and API docs.
