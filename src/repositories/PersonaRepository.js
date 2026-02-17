const { logger } = require('@facturatech/utils/src/functions/logger');

const db = require('../utils/db');
const { PERSONA_COLUMNS } = require('./columns');
const { PERSONA } = require('./tables');

const logName = 'PersonaRepository';

const createPerson = async (body, ftechTransacionId, transaction = null) => {
  logger(logName, createPerson.name, ftechTransacionId, `BODY ${JSON.stringify(body)}`);

  const query = db(PERSONA)
    .insert(body)
    .returning(PERSONA_COLUMNS);

  if (transaction) query.transacting(transaction);

  return query;
};

const findPersonaByEmailAndBusinessId = async (email, businessId, ftechTransacionId, transaction = null) => {
  logger(logName, findPersonaByEmailAndBusinessId.name, ftechTransacionId, `with email ${email} businessId: ${businessId}`);

  const query = db(PERSONA)
    .select(PERSONA_COLUMNS)
    .where(PERSONA_COLUMNS.email, email)
    .andWhere(PERSONA_COLUMNS.businessId, businessId)
    .first();

  if (transaction) query.transacting(transaction);

  return query;
};

const findPersonaByNitAndBusinessId = async (nit, businessId, ftechTransacionId, transaction = null) => {
  logger(logName, findPersonaByNitAndBusinessId.name, ftechTransacionId, `with nit ${nit} businessId: ${businessId}`);

  const query = db(PERSONA)
    .select(PERSONA_COLUMNS)
    .where(PERSONA_COLUMNS.nit, nit)
    .andWhere(PERSONA_COLUMNS.businessId, businessId)
    .first();

  if (transaction) query.transacting(transaction);

  return query;
};

const findPersonaByPhoneAndBusinessId = async (phone, businessId, ftechTransacionId, transaction = null) => {
  logger(logName, findPersonaByPhoneAndBusinessId.name, ftechTransacionId, `with phone ${phone} businessId: ${businessId}`);

  const query = db(PERSONA)
    .select(PERSONA_COLUMNS)
    .where(PERSONA_COLUMNS.cellPhone, phone)
    .andWhere(PERSONA_COLUMNS.businessId, businessId)
    .first();

  if (transaction) query.transacting(transaction);

  return query;
};

const createBatchPersons = async (persons, transaction, ftechTransacionId) => {
  logger(logName, createBatchPersons.name, ftechTransacionId, `total records: ${persons.length}`);

  return db.batchInsert(PERSONA, persons, persons.length)
    .returning(PERSONA_COLUMNS)
    .transacting(transaction);
};

const getPersonById = async (id, ftechTransacionId, businessId = null) => {
  logger(logName, getPersonById.name, ftechTransacionId, `id: ${id}`);

  const whereClause = { [PERSONA_COLUMNS.id]: id };

  if (businessId) whereClause[PERSONA_COLUMNS.businessId] = businessId;

  return db(PERSONA)
    .select({ ...PERSONA_COLUMNS })
    .where(whereClause)
    .first();
};

module.exports = {
  findPersonaByEmailAndBusinessId,
  findPersonaByNitAndBusinessId,
  findPersonaByPhoneAndBusinessId,
  createPerson,
  getPersonById,
  createBatchPersons,
};
