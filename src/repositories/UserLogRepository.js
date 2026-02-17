const { logger } = require('@facturatech/utils/src/functions/logger');

const db = require('../utils/db');
const { USER_LOG_COLUMNS } = require('./columns');
const { USER_LOG } = require('./tables');

const logName = 'UserLogRepository';

const getUserLogByUserIdCreated = async (id, ftechTransactionId) => {
  logger(logName, getUserLogByUserIdCreated.name, ftechTransactionId, `ID ${id}`);

  return db(USER_LOG)
    .select(USER_LOG_COLUMNS)
    .where({ user_id_created: id })
    .first();
};

const getUserLogByUserIdOwner = async (id, ftechTransactionId) => {
  logger(logName, getUserLogByUserIdOwner.name, ftechTransactionId, `ID ${id}`);

  return db(USER_LOG)
    .select(USER_LOG_COLUMNS)
    .where({ id_who_create_id: id, is_owner: true })
    .first();
};

const createUserLog = async (body, ftechTransactionId, transaction = null) => {
  logger(logName, createUserLog.name, ftechTransactionId, `body:${JSON.stringify(body)}`);

  const query = db(USER_LOG)
    .insert(body)
    .returning(USER_LOG_COLUMNS);

  if (transaction) query.transacting(transaction);

  return query;
};

const createBatchUsersLogs = async (logs, transaction, ftechTransacionId) => {
  logger(logName, createBatchUsersLogs.name, ftechTransacionId, `total records: ${logs.length}`);

  return db.batchInsert(USER_LOG, logs, logs.length)
    .returning(USER_LOG_COLUMNS)
    .transacting(transaction);
};

module.exports = {
  getUserLogByUserIdCreated,
  createUserLog,
  getUserLogByUserIdOwner,
  createBatchUsersLogs,
};
