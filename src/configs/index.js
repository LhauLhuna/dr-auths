const assert = require('assert');

if (process.env.APP_ENV !== 'production') {
  require('dotenv').config();
}

const {
  APP_ENV = 'dev',
  PORT = 3000,
  APP_NAME = 'facturatech-auths',
  JWT_SECRET = 'test',
  CACHE_KEY = 'test',
  DATABASE = 'postgres://postgres:secret@localhost:5432/postgres',
  EXPIRATION_TOKEN = '1h',
  API_KEY = 'test',
  FACTURATECH_FILES_URL = 'http://internal.files',
  FACTURATECH_FILES_API_KEY = 'test',
  FACTURATECH_NOTIFICATIONS_URL = 'http://localhost:3002',
  FACTURATECH_NOTIFICATIONS_API_KEY = 'test',
  REDIS_HOST = '127.0.0.1',
  REDIS_PORT = 6379,
  REDIS_CACHE_TIME = 1800,
  WORKER_SCHEDULE_TIME = '*/10 * * * * *',
  FACTURATECH_INVENTORY_URL = 'http://internal.inventory',
  FACTURATECH_POS_API_KEY = 'test',
  FACTURATECH_POS_URL = 'http://internal.pos',
  FACTURATECH_PROFILES_URL = 'http://internal.profiles',
  FACTURATECH_PROFILES_API_KEY = 'test',
  FACTURATECH_INVENTORY_API_KEY = 'test',
  AUTHORIZATION_SECRET_EXPIRATION = '10m',
  NIT_FACTURATECH = '12345678',
} = process.env;

assert(APP_ENV, 'APP_ENV must be provided');
assert(PORT, 'PORT must be provided');
assert(APP_NAME, 'APP_NAME must be provided');
assert(JWT_SECRET, 'JWT_SECRET must be provided');
assert(CACHE_KEY, 'CACHE_KEY must be provided');
assert(DATABASE, 'DATABASE must be provided');
assert(EXPIRATION_TOKEN, 'EXPIRATION_TOKEN must be provided');
assert(API_KEY, 'API_KEY must be provided');
assert(REDIS_HOST, 'REDIS_HOST must be provided');
assert(REDIS_PORT, 'REDIS_PORT must be provided');
assert(FACTURATECH_PROFILES_URL, 'FACTURATECH_PROFILES_URL must be provided');
assert(FACTURATECH_PROFILES_API_KEY, 'FACTURATECH_PROFILES_API_KEY must be provided');
assert(WORKER_SCHEDULE_TIME, 'WORKER_SCHEDULE_TIME must be provided');
assert(AUTHORIZATION_SECRET_EXPIRATION, 'AUTHORIZATION_SECRET_EXPIRATION must be provided');
assert(NIT_FACTURATECH, 'NIT_FACTURATECH must be provided');

module.exports = {
  APP_ENV,
  APP_NAME,
  ROOT_PATH: `/internal/api/${APP_NAME}`,
  PORT,
  JWT_SECRET,
  CACHE_KEY,
  DATABASE_CONFIG: {
    client: 'pg',
    connection: DATABASE,
    pool: { min: 1, max: 10 },
    acquireConnectionTimeout: 2000,
    seeds: {
      directory: './seeds',
    },
  },
  EXPIRATION_TOKEN,
  CACHE_TIME: 360, // one hour
  API_KEY,
  FACTURATECH_FILES_URL,
  FACTURATECH_FILES_API_KEY,
  REDIS_CACHE_TIME,
  REDIS_HOST,
  REDIS_PORT,
  WORKER_SCHEDULE_TIME,
  FACTURATECH_NOTIFICATIONS_URL,
  FACTURATECH_NOTIFICATIONS_API_KEY,
  FACTURATECH_INVENTORY_URL,
  FACTURATECH_INVENTORY_API_KEY,
  FACTURATECH_POS_URL,
  FACTURATECH_POS_API_KEY,
  FACTURATECH_PROFILES_URL,
  FACTURATECH_PROFILES_API_KEY,
  AUTHORIZATION_SECRET_EXPIRATION,
  NIT_FACTURATECH,
};
