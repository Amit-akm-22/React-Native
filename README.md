<div align="center">
  <img src="./.github/assets/pulsechat-hero.svg" alt="PulseChat Hero Banner" width="100%" />

  <br />
  <br />

  [![Build Android APK](https://github.com/Amit-akm-22/React-Native/actions/workflows/android-apk.yml/badge.svg)](https://github.com/Amit-akm-22/React-Native/actions/workflows/android-apk.yml)
  [![Keep Render Backend Awake](https://github.com/Amit-akm-22/React-Native/actions/workflows/keep-backend-awake.yml/badge.svg)](https://github.com/Amit-akm-22/React-Native/actions/workflows/keep-backend-awake.yml)
  ![React Native CLI](https://img.shields.io/badge/React_Native-0.89.1-0866F5?style=flat-square&logo=react&logoColor=white)
  ![Android](https://img.shields.io/badge/Platform-Android-20A86B?style=flat-square&logo=android&logoColor=white)
  ![Socket.IO](https://img.shields.io/badge/Socket.IO-4.8-101D3A?style=flat-square&logo=socketdotio&logoColor=white)
  ![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-13AA52?style=flat-square&logo=mongodb&logoColor=white)
</div>

<img src="./.github/assets/wave-divider.svg" alt="" width="100%" />

## Highlights

<table width="100%">
  <tr>
    <td align="center" width="25%">
      <img src="./.github/assets/icon-3d-chat.svg" width="52" height="52" alt="3D Chat Icon" /><br />
      <strong>Live Messaging</strong><br />
      <sub>Instant DMs, rooms, unread counters &amp; typing indicators</sub>
    </td>
    <td align="center" width="25%">
      <img src="./.github/assets/icon-3d-bolt.svg" width="52" height="52" alt="3D Socket Icon" /><br />
      <strong>Socket.IO Sync</strong><br />
      <sub>Real-time online presence, status ticks &amp; auto-reconnect</sub>
    </td>
    <td align="center" width="25%">
      <img src="./.github/assets/icon-3d-shield.svg" width="52" height="52" alt="3D Security Shield Icon" /><br />
      <strong>Keystore Auth</strong><br />
      <sub>JWT access/refresh rotation in Android Keystore</sub>
    </td>
    <td align="center" width="25%">
      <img src="./.github/assets/icon-3d-trophy.svg" width="52" height="52" alt="3D Rewards Icon" /><br />
      <strong>Requests &amp; Discovery</strong><br />
      <sub>Accept/delete requests, quick suggestions &amp; search</sub>
    </td>
  </tr>
</table>

<img src="./.github/assets/wave-divider.svg" alt="" width="100%" />

## Architecture

<div align="center">
  <img src="./.github/assets/architecture-flow.svg" alt="PulseChat Architecture Flow" width="100%" />
</div>

| Module | Stack | Role | Guide |
| :--- | :--- | :--- | :--- |
| **`RealTimeChatMobile/`** | React Native CLI `0.89.1` (JS) | Native Android UI, Navigation, Keychain, Socket Client | [Mobile README](RealTimeChatMobile/README.md) |
| **`backend/`** | Node.js, Express, Mongoose, Socket.IO | REST API, JWT rotation, `/api/health`, real-time events | [Backend README](backend/README.md) |
| **`.github/workflows/`** | GitHub Actions CI | Signed Release APK builds &amp; Render keep-awake cron | [APK Workflow](.github/workflows/android-apk.yml) |

<img src="./.github/assets/wave-divider.svg" alt="" width="100%" />

## Quick Start

<details>
<summary><strong>1. Run Mobile App &amp; Local Dev (USB or Emulator)</strong></summary>

```powershell
cd RealTimeChatMobile
npm install
npm start
# In another terminal (Android SDK & JDK 17 configured):
npm run android
```

For USB testing with local backend on port `5001`:

```powershell
adb reverse tcp:8081 tcp:8081
adb reverse tcp:5001 tcp:5001
```

</details>

<details>
<summary><strong>2. Run Local Backend</strong></summary>

```powershell
cd backend
npm install
cp .env.example .env   # Add MongoDB URI & JWT secrets
npm run dev
```

</details>

<details>
<summary><strong>3. Download Signed Standalone Release APK</strong></summary>

1. Open the [**Build Android APK**](https://github.com/Amit-akm-22/React-Native/actions/workflows/android-apk.yml) workflow on GitHub Actions.
2. Download the **`RealTimeChat-release-apk`** artifact, extract `app-release.apk`, and install it directly on Android (connects standalone to `https://pulsechat-backend-ympl.onrender.com`).

</details>

<div align="center">
  <img src="./.github/assets/wave-divider.svg" alt="" width="100%" />
  <sub><strong>PulseChat</strong> • Built with React Native CLI, Express, Socket.IO &amp; MongoDB</sub>
</div>
