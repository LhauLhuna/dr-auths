const { logger } = require('@facturatech/utils/src/functions/logger');
const UserLogRepository = require('../repositories/UserLogRepository');

const logName = 'UserLogService';

const getOwnerByUserId = async (userId, ftechTransactionId) => {
  logger(logName, getOwnerByUserId.name, ftechTransactionId, `user id: ${userId}}`);

  return UserLogRepository.getUserLogByUserIdCreated(userId);
};

module.exports = {
  getOwnerByUserId,
};
