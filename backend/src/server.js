const http = require('http');
const { Server } = require('socket.io');
const env = require('./config/env');
const { connectDB } = require('./config/db');
const { createApp } = require('./app');
const { setupSocketIO } = require('./socket/socketHandler');

async function startServer() {
  await connectDB();
  const app = createApp();
  const server = http.createServer(app);

  const io = new Server(server, {
    cors: {
      origin: env.corsOrigin === '*' ? true : env.corsOrigin.split(','),
      methods: ['GET', 'POST', 'PATCH', 'DELETE'],
      credentials: true,
    },
    pingTimeout: 30000,
    pingInterval: 15000,
  });

  setupSocketIO(io, app);

  server.listen(env.port, '0.0.0.0', () => {
    console.log(`Real-Time Chat backend running on http://0.0.0.0:${env.port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
