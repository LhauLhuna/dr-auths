const { logger } = require('@facturatech/utils/src/functions/logger/index');
const db = require('../utils/db');
const { PROVEEDOR_COLUMNS } = require('./columns');
const { PROVEEDOR } = require('./tables');

const logName = 'ProveedorRepository';

const createBatchProviders = async (providers, transaction, ftechTransactionId) => {
  logger(logName, createBatchProviders.name, ftechTransactionId, `createBatchProviders total records = ${providers.length}`);

  return db.batchInsert(PROVEEDOR, providers, providers.length)
    .returning(PROVEEDOR_COLUMNS)
    .transacting(transaction);
};

module.exports = {
  createBatchProviders,
};
