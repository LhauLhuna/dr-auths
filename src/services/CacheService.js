const { OriginalRedis: Redis } = require('@facturatech/utils/src/redis/cacheManager');
const { logger } = require('@facturatech/utils/src/functions/logger');

const { ROOT_PATH: CACHE_PREFIX } = require('../configs');

const logName = 'CacheService';

const clearCache = (keyPart) => new Promise((resolve, reject) => {
  const promiseLot = [];

  const scanConfig = { count: 100 };

  if (keyPart) scanConfig.match = `*${keyPart}*`;

  const stream = Redis.scanStream(scanConfig);

  stream.on('data', (resultKeys) => {
    promiseLot.push(Redis.pipeline().del(...resultKeys).exec());
  });

  stream.on('error', (error) => {
    reject(error);
  });

  stream.on('end', async () => {
    await Promise.all(promiseLot);
    console.log('all keys have been deleted');
    resolve('Done');
  });
});

const clearAllCache = async () => {
  logger(logName, clearAllCache.name, 'clear all cache');

  return clearCache(CACHE_PREFIX);
};

module.exports = {
  clearAllCache,
  clearCache,
};
