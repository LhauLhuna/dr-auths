const { errorHandler } = require('@facturatech/utils/src/handlers/ErrorHandler');
const { getTransactionId } = require('@facturatech/middlewares/src/TransactionIdMiddleware');

const { loggerDefault } = require('@facturatech/utils/src/functions/logger');
const CacheService = require('../services/CacheService');

// const { loggerDefault } = require('../utils/functions');

const logName = 'CacheController: ';

const clearCache = async (req, res, next) => {
  const ftechTransactionId = getTransactionId(req);
  loggerDefault(logName, clearCache.name, req, ftechTransactionId);
  try {
    const response = await CacheService.clearAllCache();

    return res.send(response);
  } catch (err) {
    return next(errorHandler(err, `Error on ${clearCache.name}`));
  }
};

module.exports = {
  clearCache,
};
