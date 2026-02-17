const { logger } = require('@facturatech/utils/src/functions/logger');
const db = require('../utils/db');

const { BUSINESS, PERSONA, USUARIO } = require('./tables');
const { BUSINESS_COLUMNS, PERSONA_COLUMNS, USUARIO_COLUMNS } = require('./columns');

const logName = 'BusinessRepository';

const getBusinessByUserId = async (userId, ftechTransactionId) => {
  logger(logName, getBusinessByUserId.name, ftechTransactionId, `with user id ${userId}`);

  return db(BUSINESS)
    .select(BUSINESS_COLUMNS)
    .join(PERSONA, PERSONA_COLUMNS.businessId, BUSINESS_COLUMNS.id)
    .where(PERSONA_COLUMNS.id, userId)
    .first();
};

const getBusinessById = async (id, ftechTransactionId) => {
  logger(logName, getBusinessById.name, ftechTransactionId, `with business id ${id}`);

  return db(BUSINESS)
    .select(BUSINESS_COLUMNS)
    .where('id', +id)
    .first();
};

const getBusinessByNit = async (nit, ftechTransactionId) => {
  logger(logName, getBusinessByNit.name, ftechTransactionId, `with nit ${nit}`);

  return db(BUSINESS)
    .select(BUSINESS_COLUMNS)
    .where('nit', nit)
    .first();
};

const updateBusinessById = async (body, id, ftechTransactionId, transaction = null) => {
  logger(logName, updateBusinessById.name, ftechTransactionId, `with nit ${JSON.stringify(body)} id: ${id}`);

  const query = db(BUSINESS)
    .update(body)
    .where(BUSINESS_COLUMNS.id, id)
    .returning(BUSINESS_COLUMNS);

  if (transaction) query.transacting(transaction);

  return query;
};

const findOwnerByNit = async (nit, ftechTransactionId, transaction = null) => {
  logger(logName, findOwnerByNit.name, ftechTransactionId, ` with property ${nit}`);

  const query = db(BUSINESS)
    .select(PERSONA_COLUMNS, USUARIO_COLUMNS)
    .join(PERSONA, PERSONA_COLUMNS.nit, BUSINESS_COLUMNS.nit)
    .join(USUARIO, USUARIO_COLUMNS.id, PERSONA_COLUMNS.id)
    .where(BUSINESS_COLUMNS.nit, nit)
    .first();

  if (transaction) query.transacting(transaction);

  return query;
};

const createBatchBusiness = async (business, transaction, ftechTransacionId) => {
  logger(logName, createBatchBusiness.name, ftechTransacionId, `total records: ${business.length}`);

  return db.batchInsert(BUSINESS, business, business.length)
    .returning(BUSINESS_COLUMNS)
    .transacting(transaction);
};

const getBusinessByIds = async (ids, ftechTransactionId) => {
  logger(logName, getBusinessByIds.name, ftechTransactionId, `with user id ${ids}`);

  return db(BUSINESS)
    .select(BUSINESS_COLUMNS)
    .whereIn(BUSINESS_COLUMNS.id, ids);
};

module.exports = {
  getBusinessByUserId,
  getBusinessById,
  getBusinessByNit,
  updateBusinessById,
  findOwnerByNit,
  createBatchBusiness,
  getBusinessByIds,
};
