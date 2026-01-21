import IORedis from 'ioredis';
import config from '../config.js';

let sharedConnection = null;

function createRedisConnection(name = 'default') {
  const connection = new IORedis({
    host: config.redis.host,
    port: config.redis.port,
    password: config.redis.password,
    maxRetriesPerRequest: null,
    enableReadyCheck: true,
    retryStrategy: (times) => Math.min(times * 50, 30000),
    reconnectOnError: (err) => ['READONLY', 'ECONNRESET', 'ETIMEDOUT'].some((e) => err.message.includes(e)),
  });

  connection.on('connect', () => console.log(`[Redis:${name}] Connecting to ${config.redis.host}:${config.redis.port}`));
  connection.on('ready', () => console.log(`[Redis:${name}] Ready`));
  connection.on('error', (err) => console.error(`[Redis:${name}] Error:`, err.message));
  connection.on('close', () => console.log(`[Redis:${name}] Closed`));
  connection.on('reconnecting', () => console.log(`[Redis:${name}] Reconnecting...`));

  return connection;
}

function getConnection() {
  if (!sharedConnection) {
    sharedConnection = createRedisConnection('shared');
  }
  return sharedConnection;
}

async function isAvailable() {
  try {
    return (await getConnection().ping()) === 'PONG';
  } catch {
    return false;
  }
}

async function closeConnections() {
  if (sharedConnection) {
    await sharedConnection.quit();
    sharedConnection = null;
  }
}

export { createRedisConnection, getConnection, isAvailable, closeConnections };
