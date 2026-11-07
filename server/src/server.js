import mongoose from 'mongoose';
import { createApp } from './app.js';
import { connectDatabase } from './config/db.js';
import { env } from './config/env.js';
import { logger } from './utils/logger.js';

let httpServer;

async function start() {
  try {
    await connectDatabase();
    logger.info('db_connected');

    const app = createApp();
    const host = env.isProd ? '0.0.0.0' : '127.0.0.1';
    httpServer = app.listen(env.port, host, () => {
      logger.info('server_listening', { port: env.port, host, env: env.nodeEnv });
    });
  } catch (err) {
    logger.error('server_start_failed', { message: err.message });
    process.exit(1);
  }
}

async function shutdown(signal) {
  logger.info('shutdown_start', { signal });
  if (httpServer) {
    await new Promise((resolve) => httpServer.close(resolve));
  }
  await mongoose.disconnect().catch(() => {});
  process.exit(0);
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('unhandledRejection', (reason) => {
  logger.error('unhandled_rejection', { message: String(reason) });
  shutdown('unhandledRejection');
});
process.on('uncaughtException', (err) => {
  logger.error('uncaught_exception', { message: err.message });
  shutdown('uncaughtException');
});

start();
