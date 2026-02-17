const { logger } = require('@facturatech/utils/src/functions/logger');

const db = require('../utils/db');
const { SUBSIDIARY, SUBSIDIARY_USER } = require('./tables');
const { SUBSIDIARY_COLUMNS, SUBSIDIARY_USER_COLUMNS } = require('./columns');

const logName = 'SubsidiariesRepository';

const createSubsidiary = async (body, ftechTransactionId) => {
  logger(logName, createSubsidiary.name, ftechTransactionId, `with BODY ${JSON.stringify(body)}`);

  return db(SUBSIDIARY)
    .insert(body)
    .returning(SUBSIDIARY_COLUMNS);
};

const getSubsidiariesByBusinessId = async (businessId, ftechTransactionId) => {
  logger(logName, getSubsidiariesByBusinessId.name, ftechTransactionId, `with businessId: ${businessId} `);

  return db(SUBSIDIARY)
    .select(SUBSIDIARY_COLUMNS)
    .where(SUBSIDIARY_COLUMNS.businessId, businessId);
};

const getSubsidiaryById = async (subsidiaryId, ftechTransactionId) => {
  logger(logName, getSubsidiaryById.name, ftechTransactionId, `with subsidiaryId: ${subsidiaryId} `);

  return db(SUBSIDIARY)
    .select(SUBSIDIARY_COLUMNS)
    .where('id', subsidiaryId)
    .first();
};

const getSubsidiaryByIdAndBusinessId = async (subsidiaryId, businessId, ftechTransactionId) => {
  logger(logName, getSubsidiaryByIdAndBusinessId.name, ftechTransactionId, { businessId, subsidiaryId });

  return db(SUBSIDIARY)
    .select(SUBSIDIARY_COLUMNS)
    .where(SUBSIDIARY_COLUMNS.id, subsidiaryId)
    .andWhere(SUBSIDIARY_COLUMNS.businessId, businessId)
    .first();
};

const upsertSubsidiaryUser = async (subsidiaryId, businessId, userId, ftechTransactionId, transaction = null) => {
  logger(logName, upsertSubsidiaryUser.name, ftechTransactionId, `subsidiaryId ${subsidiaryId} 
    businessId: ${businessId}
    userId: ${userId}
  `);

  const query = db(SUBSIDIARY_USER)
    .insert({
      subsidiary_id: +subsidiaryId,
      business_id: +businessId,
      user_id: +userId,
    })
    .onConflict([
      'subsidiary_id',
      'business_id',
      'user_id',
    ])
    .merge()
    .returning(SUBSIDIARY_USER_COLUMNS);

  if (transaction) query.transacting(transaction);

  return query;
};

const updateSubsidiaryById = async (subsidiary, subsidiaryId, businessId, ftechTransactionId) => {
  logger(logName, updateSubsidiaryById.name, ftechTransactionId, `
    with : subsidiaryId:${subsidiaryId} 
    businessId: ${businessId}
    body: ${JSON.stringify(subsidiary)}
  `);

  return db(SUBSIDIARY)
    .where(SUBSIDIARY_COLUMNS.id, subsidiaryId)
    .andWhere(SUBSIDIARY_COLUMNS.businessId, businessId)
    .update(subsidiary)
    .returning(SUBSIDIARY_COLUMNS);
};

const getSubsidiariesByIds = async (subsidiariesIds, ftechTransactionId) => {
  logger(logName, getSubsidiariesByIds.name, ftechTransactionId, ` subsidiaryId: ${subsidiariesIds} `);

  return db(SUBSIDIARY)
    .select(SUBSIDIARY_COLUMNS)
    .whereIn('id', subsidiariesIds);
};

module.exports = {
  getSubsidiariesByBusinessId,
  getSubsidiaryById,
  upsertSubsidiaryUser,
  updateSubsidiaryById,
  createSubsidiary,
  getSubsidiaryByIdAndBusinessId,
  getSubsidiariesByIds,
};
