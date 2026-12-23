# Real-Time Chat Backend (Node.js + Express + MongoDB + Socket.IO)

Persistent REST API and real-time Socket.IO server shared across the React Native Android app and web clients.

## Setup

1. Install dependencies:
   ```bash
   cd backend
   npm install
   ```
2. Configure environment variables:
   Copy `.env.example` to `.env` and fill in your MongoDB Atlas URI and strong JWT secrets.
3. Optional: seed sample community users & message requests:
   ```bash
   npm run seed
   ```
4. Start the server:
   ```bash
   npm run dev
   ```

## REST Endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/refresh` (with refresh token rotation & reuse detection)
- `POST /api/auth/logout` (revokes refresh session)
- `GET /api/auth/me`
- `PATCH /api/auth/profile`
- `GET /api/users`
- `GET /api/users/search?q=`
- `GET /api/users/online`
- `GET /api/users/stats`
- `GET /api/users/referrals`
- `GET /api/users/:id`
- `POST /api/users/:id/block` / `DELETE /api/users/:id/block`
- `POST /api/users/:id/report`
- `GET /api/conversations`
- `POST /api/conversations/direct`
- `POST /api/conversations/support`
- `GET /api/conversations/:id`
- `GET /api/conversations/:id/messages`
- `POST /api/conversations/:id/messages`
- `PATCH /api/conversations/:id/read`
- `PATCH /api/conversations/:id/favourite`
- `POST /api/conversations/:id/reward-claim`
- `POST /api/requests/:id/accept`
- `POST /api/requests/:id/reject`
- `POST /api/rooms`
- `GET /api/rooms`
- `POST /api/rooms/:id/join`

## Socket.IO Events

- Client emits: `joinRoom`, `leaveRoom`, `joinConversation`, `leaveConversation`, `chatMessage`, `typing`, `stopTyping`
- Server emits: `receiveMessage`, `onlineUsers`, `userOnline`, `userOffline`, `typing`, `stopTyping`, `roomUsers`, `messageError`, `messageStatus`, `requestAccepted`, `requestRejected`, `conversationUpdated`
