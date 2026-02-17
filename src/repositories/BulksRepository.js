const BULK_CONSTANTS = require('@facturatech/utils/src/constants/general/bulks');
const { logger } = require('@facturatech/utils/src/functions/logger');

const { BULK_LOAD_FILES, BULK_LOAD_RETRIES_FILES } = require('./tables');
const { BULK_LOAD_RETRIES_FILES_COLUMNS, BULK_LOAD_FILES_COLUMNS } = require('./columns');
const db = require('../utils/db');

const { BULK_LOAD_STATUS } = BULK_CONSTANTS;

const logName = 'BulksRepository';

const createBulkLoad = async (body, ftechTransactionId) => {
  logger(logName, createBulkLoad.name, ftechTransactionId, `body: ${JSON.stringify(body)}`);

  return db(BULK_LOAD_FILES)
    .insert(body)
    .returning(BULK_LOAD_FILES_COLUMNS);
};

const updateBulkLoadById = async (id, body, ftechTransactionId) => {
  logger(logName, updateBulkLoadById.name, ftechTransactionId, `body: ${JSON.stringify({ ...body, id })}`);

  return db(BULK_LOAD_FILES)
    .update(body)
    .where(BULK_LOAD_FILES_COLUMNS.id, id)
    .returning(BULK_LOAD_FILES_COLUMNS);
};

const getPendingBulks = async (ftechTransactionId) => {
  logger(logName, getPendingBulks.name, ftechTransactionId);

  return db(BULK_LOAD_FILES)
    .select(BULK_LOAD_FILES_COLUMNS)
    .where(BULK_LOAD_FILES_COLUMNS.status, BULK_LOAD_STATUS.PENDING)
    .returning(BULK_LOAD_FILES_COLUMNS);
};

const createBulkRetryFile = async (body, ftechTransactionId) => {
  logger(logName, createBulkRetryFile.name, ftechTransactionId, `body: ${JSON.stringify(body)}`);

  return db(BULK_LOAD_RETRIES_FILES)
    .insert(body)
    .returning(BULK_LOAD_RETRIES_FILES_COLUMNS);
};

module.exports = {
  createBulkLoad,
  updateBulkLoadById,
  getPendingBulks,
  createBulkRetryFile,
};
