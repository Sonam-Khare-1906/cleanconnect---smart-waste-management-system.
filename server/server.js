const app = require('./app');
const env = require('./config/env');
const { connectDatabase, disconnectDatabase } = require('./config/db');

let server;

async function startServer() {
  // Attempt MongoDB Atlas connection using MONGODB_URI from server/.env
  await connectDatabase();

  server = app.listen(env.port, () => {
    console.log(
      `[Server] CleanConnect API listening on http://localhost:${env.port} (${env.nodeEnv})`
    );
    console.log(`[Server] Health check: http://localhost:${env.port}/api/health`);
  });
}

async function shutdown(signal) {
  console.log(`\n[Server] Received ${signal}. Shutting down gracefully...`);
  if (server) {
    server.close(async () => {
      await disconnectDatabase();
      console.log('[Server] Shutdown complete.');
      process.exit(0);
    });
  } else {
    await disconnectDatabase();
    process.exit(0);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

process.on('unhandledRejection', (reason) => {
  console.error('[Process] Unhandled Rejection:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('[Process] Uncaught Exception:', error.name, error.message);
  process.exit(1);
});

startServer();
