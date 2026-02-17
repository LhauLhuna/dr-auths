// const { calculateCacheKey } = require('@facturatech/utils/src/functions/redis');
// const { Redis } = require('@facturatech/utils/src/redis/cacheManager');
const { logger } = require('@facturatech/utils/src/functions/logger');

const db = require('../utils/db');
// const { cacheKeyFilterSchema } = require('../schemas/CacheFilterSchema');
// const { REDIS_CACHE_TIME, ROOT_PATH } = require('../configs');

const {
  USUARIO_COLUMNS,
  PERSONA_COLUMNS,
  BUSINESS_COLUMNS,
  SUBSIDIARY_USER_COLUMNS,
  SUBSIDIARY_COLUMNS,
  PROVEEDOR_COLUMNS,
} = require('./columns');

const {
  USUARIO,
  PERSONA,
  BUSINESS,
  SUBSIDIARY_USER,
  SUBSIDIARY,
  PROVEEDOR,
} = require('./tables');

const logName = 'UserRepository';
const COUNT_AS_TOTAL_ROWS = 'count(*) over() as "totalRows"';

const userColumnsResponse = [
  'user.nit',
  'user.cell_phone AS cellPhone',
  'user.email',
  'user.picture',
  'user.active_role AS activeRole',
  'user.facturatech_id AS facturatechId',
  'user.status',
  'user.created_at AS createdAt',
  'user.updated_at AS updatedAt',
];

const personColumnsResponse = [
  'persona.id AS personId',
  'persona.first_name AS firstName',
  'persona.last_name AS lastName',
  'persona.surname',
  'persona.second_surname AS secondSurname',
  'persona.nit',
  'persona.person_type AS personType',
  'persona.country',
  'persona.department',
  'persona.municipality',
  'persona.address',
  'persona.zip_code AS zipCode',
  'persona.email',
  'persona.phone',
  'persona.cell_phone AS personCellPhone',
  'persona.source',
  'persona.business_id AS businessId',
  'persona.status',
  'persona.created_at AS createdAt',
  'persona.updated_at AS updateAt',
];

const businessColumnsResponse = [
  'business.id as businessId',
  'business.logo',
  'business.person_type AS businessPersonType',
  'business.document_type AS documentType',
  'business.nit',
  'business.verification_digit AS verificationDigit',
  'business.first_name AS firstName',
  'business.second_name AS secondName',
  'business.surname',
  'business.second_surname AS secondSurname',
  'business.business_name AS businessName',
  'business.trade_name AS tradeName',
  'business.address',
  'business.department',
  'business.municipality',
  'business.zip_code AS zipCode',
  'business.rut_name AS rutName',
  'business.ciiu_code AS ciiuCode',
  'business.commercial_registration AS commercialRegistration',
  'business.sector_id AS sectorId',
  'business.decimal_precision AS decimalPrecision',
  'business.multi_currency AS multiCurrency',
  'business.tax_details_code AS taxDetailsCode',
  'business.representation_types AS representationTypes',
  'business.status',
  'business.created_at AS createdAt',
  'business.updated_at AS updatedAt',
];

const getUserWhereClause = (queryParams) => {
  const {
    isActive = null, nit = null, facturatechId = null, businessId = null,
  } = queryParams;

  const whereClause = {};

  if (isActive) whereClause[USUARIO_COLUMNS.status] = +isActive === 1;
  if (nit) whereClause[USUARIO_COLUMNS.nit] = nit;
  if (facturatechId) whereClause[USUARIO_COLUMNS.facturatechId] = facturatechId;
  if (businessId) whereClause[PERSONA_COLUMNS.businessId] = businessId;

  return whereClause;
};

const getUsersQueryHelper = () => db(USUARIO)
  .select([...businessColumnsResponse, ...userColumnsResponse, ...personColumnsResponse])
  .join(PERSONA, PERSONA_COLUMNS.id, USUARIO_COLUMNS.id)
  .join(BUSINESS, BUSINESS_COLUMNS.id, PERSONA_COLUMNS.businessId);

const findUserById = async (id, ftechTransactionId, transaction = null) => {
  logger(logName, findUserById.name, ftechTransactionId, ` with id ${id}`);
  const subsidiaryNameQuery = `${SUBSIDIARY_COLUMNS.name} as subsidiaryName`;
  const subsidiaryIdQuery = `${SUBSIDIARY_USER_COLUMNS.subsidiaryId} as subsidiaryId`;

  const query = db(USUARIO)
    .select(PERSONA_COLUMNS, USUARIO_COLUMNS, subsidiaryNameQuery, subsidiaryIdQuery)
    .join(PERSONA, PERSONA_COLUMNS.id, USUARIO_COLUMNS.id)
    .leftJoin(SUBSIDIARY_USER, USUARIO_COLUMNS.id, SUBSIDIARY_USER_COLUMNS.userId)
    .leftJoin(SUBSIDIARY, SUBSIDIARY_USER_COLUMNS.subsidiaryId, SUBSIDIARY_COLUMNS.id)
    .where(USUARIO_COLUMNS.id, id)
    .first();

  if (transaction) query.transacting(transaction);

  return query;
};

const findUserByIdAndBusinessId = async (id, businessId, ftechTransactionId, transaction = null) => {
  logger(logName, findUserByIdAndBusinessId.name, ftechTransactionId, ` with id ${id}`);
  const subsidiaryNameQuery = `${SUBSIDIARY_COLUMNS.name} as subsidiaryName`;
  const subsidiaryIdQuery = `${SUBSIDIARY_USER_COLUMNS.subsidiaryId} as subsidiaryId`;

  const query = db(USUARIO)
    .select(PERSONA_COLUMNS, USUARIO_COLUMNS, subsidiaryNameQuery, subsidiaryIdQuery)
    .join(PERSONA, PERSONA_COLUMNS.id, USUARIO_COLUMNS.id)
    .join(BUSINESS, BUSINESS_COLUMNS.id, PERSONA_COLUMNS.businessId)
    .leftJoin(SUBSIDIARY_USER, USUARIO_COLUMNS.id, SUBSIDIARY_USER_COLUMNS.userId)
    .leftJoin(SUBSIDIARY, SUBSIDIARY_USER_COLUMNS.subsidiaryId, SUBSIDIARY_COLUMNS.id)
    .where(USUARIO_COLUMNS.id, id)
    .where(USUARIO_COLUMNS.businessId, businessId)
    .first();

  if (transaction) query.transacting(transaction);

  return query;
};

const findUserByEmailAndBusinessId = async (email, ftechTransactionId, businessId = null, transaction = null) => {
  logger(logName, findUserByEmailAndBusinessId.name, ftechTransactionId, ` with email ${email} ${businessId}`);

  const query = db(USUARIO)
    .select({ ...PERSONA_COLUMNS, ...USUARIO_COLUMNS })
    .join(PERSONA, PERSONA_COLUMNS.id, USUARIO_COLUMNS.id)
    .where(USUARIO_COLUMNS.email, email)
    .first();

  if (businessId) query.andWhere(USUARIO_COLUMNS.businessId, businessId);

  if (transaction) query.transacting(transaction);

  return query;
};

const findUserByNitAndBusinessId = async (nit, businessId, ftechTransactionId, transaction = null) => {
  logger(logName, findUserByNitAndBusinessId.name, ftechTransactionId, ` with property ${nit}`);

  const query = db(USUARIO)
    .select({ ...PERSONA_COLUMNS, ...USUARIO_COLUMNS })
    .join(PERSONA, PERSONA_COLUMNS.id, USUARIO_COLUMNS.id)
    .where(USUARIO_COLUMNS.nit, nit)
    .andWhere(USUARIO_COLUMNS.businessId, businessId)
    .first();

  if (transaction) query.transacting(transaction);

  return query;
};

const findUserByPhoneAndBusinessId = async (phone, businessId, ftechTransactionId, transaction = null) => {
  logger(logName, findUserByPhoneAndBusinessId.name, ftechTransactionId, ` with property ${phone}`);

  const query = db(USUARIO)
    .select({ ...PERSONA_COLUMNS, ...USUARIO_COLUMNS })
    .join(PERSONA, PERSONA_COLUMNS.id, USUARIO_COLUMNS.id)
    .where(USUARIO_COLUMNS.cellPhone, phone)
    .andWhere(USUARIO_COLUMNS.businessId, businessId)
    .first();

  if (transaction) query.transacting(transaction);

  return query;
};

const createUser = async (body, ftechTransactionId, transaction = null) => {
  logger(logName, createUser.name, ftechTransactionId, `with BODY ${JSON.stringify(body)}`);

  const query = db(USUARIO)
    .insert(body)
    .returning(USUARIO_COLUMNS);

  if (transaction) query.transacting(transaction);

  return query;
};

const getUsersByBusinessId = async (queryParams, ftechTransactionId, transaction = null) => {
  const {
    businessId, pagination, offset, role = null,
  } = queryParams;
  logger(logName, getUsersByBusinessId.name, ftechTransactionId, { businessId, pagination });

  /* const cacheKey = await calculateCacheKey({
    pagination,
    unique_id: businessId,
    url: `/cms/user/business/${businessId}/list`,
  }, cacheKeyFilterSchema, ROOT_PATH);

  const cacheResponse = await Redis.get(cacheKey);
  if (cacheResponse) return JSON.parse(cacheResponse);
  */

  const whereClause = {
    [USUARIO_COLUMNS.status]: 'ACTIVE',
    [USUARIO_COLUMNS.businessId]: businessId,
  };

  if (role) whereClause[[USUARIO_COLUMNS.activeRole]] = role;

  const query = db(USUARIO)
    .select({ ...PERSONA_COLUMNS, ...USUARIO_COLUMNS })
    .join(PERSONA, PERSONA_COLUMNS.id, USUARIO_COLUMNS.id)
    .where(whereClause)
    .orderBy(USUARIO_COLUMNS.createdAt, pagination.sort)
    .offset(offset)
    .limit(pagination.size);

  const queryTotal = db(USUARIO)
    .select(db.raw(COUNT_AS_TOTAL_ROWS))
    .join(PERSONA, PERSONA_COLUMNS.id, USUARIO_COLUMNS.id)
    .where(whereClause);

  if (transaction) query.transacting(transaction);

  const users = await query;
  const responseTotal = await queryTotal;
  const total = users.length ? responseTotal[0].totalRows : 0;
  // await Redis.set(cacheKey, JSON.stringify(response), 'EX', REDIS_CACHE_TIME);

  return {
    users,
    total,
  };
};

const updatePersonById = async (body, id, ftechTransactionId, transaction = null) => {
  logger(logName, updatePersonById.name, ftechTransactionId, `body: ${JSON.stringify(body)} with id: ${id}`);

  const query = db(PERSONA)
    .where(PERSONA_COLUMNS.id, id)
    .update({ ...body, updated_at: db.fn.now() })
    .returning(PERSONA_COLUMNS);

  if (transaction) query.transacting(transaction);

  return query;
};

const updateUserById = async (body, id, ftechTransactionId, transaction = null) => {
  logger(logName, updateUserById.name, ftechTransactionId, `body: ${JSON.stringify(body)} with id: ${id}`);

  const userColumnns = { ...USUARIO_COLUMNS };
  delete userColumnns.password;

  const query = db(USUARIO)
    .where(USUARIO_COLUMNS.id, id)
    .update({ ...body, updated_at: db.fn.now() })
    .returning(userColumnns);

  if (transaction) query.transacting(transaction);

  return query;
};

const updatePasswordByUserId = async (password, id, ftechTransactionId, transaction = null) => {
  logger(logName, updatePasswordByUserId.name, ftechTransactionId, `password: ${JSON.stringify(password)} with id: ${id}`);

  const query = db(USUARIO)
    .where(USUARIO_COLUMNS.id, id)
    .update({ ...password, updated_at: db.fn.now() })
    .returning(USUARIO_COLUMNS);

  if (transaction) query.transacting(transaction);

  return query;
};

const createEntityOfPerson = async (table, body, ftechTransactionId, transaction = null) => {
  logger(logName, createEntityOfPerson.name, ftechTransactionId, `table ${table} and BODY ${JSON.stringify(body)}`);

  const query = db(table)
    .insert(body)
    .returning('*');

  if (transaction) query.transacting(transaction);

  return query;
};

const findEntityById = async (table, columns, id, ftechTransactionId, transaction = null, businessId = null) => {
  logger(logName, findEntityById.name, ftechTransactionId, `table ${table} and BODY ${JSON.stringify(columns)}`);

  const whereClause = { id };

  if (businessId) whereClause.business_id = businessId;

  const query = db(table)
    .select(columns)
    .where(whereClause)
    .first();

  if (transaction) query.transacting(transaction);

  return query;
};

const createProvider = async (body, ftechTransactionId, transaction = null) => {
  logger(logName, createProvider.name, ftechTransactionId, `with BODY ${JSON.stringify(body)}`);

  const query = db(PROVEEDOR)
    .insert(body)
    .returning(PROVEEDOR_COLUMNS);

  if (transaction) query.transacting(transaction);

  return query;
};

const createBusiness = async (body, ftechTransactionId, transaction = null) => {
  logger(logName, createBusiness.name, ftechTransactionId, `with BODY ${JSON.stringify(body)}`);

  const query = db(BUSINESS)
    .insert(body)
    .returning(BUSINESS_COLUMNS);

  if (transaction) query.transacting(transaction);

  return query;
};

const getUserByFacturatechId = async (facturatechId, ftechTransactionId) => {
  logger(logName, getUserByFacturatechId.name, ftechTransactionId, `with facturatechId ${JSON.stringify(facturatechId)}`);

  return db(USUARIO)
    .select(USUARIO_COLUMNS)
    .where(USUARIO_COLUMNS.facturatechId, facturatechId)
    .first();
};

const getUsersByIds = async (ids, queryParams, ftechTransactionId) => {
  logger(logName, getUsersByIds.name, ftechTransactionId, `args: ${JSON.stringify(ids, queryParams)}`);

  const whereClause = getUserWhereClause(queryParams);

  const query = getUsersQueryHelper()
    .whereIn(USUARIO_COLUMNS.id, ids);

  if (Object.keys(whereClause).length) query.where(whereClause);
  const users = await query;

  return users;
};

const createBatchUsers = async (users, transaction, ftechTransacionId) => {
  logger(logName, createBatchUsers.name, ftechTransacionId, `total records: ${users.length}`);

  return db.batchInsert(USUARIO, users, users.length)
    .returning(USUARIO_COLUMNS)
    .transacting(transaction);
};

module.exports = {
  findUserById,
  findUserByEmailAndBusinessId,
  findUserByNitAndBusinessId,
  findUserByPhoneAndBusinessId,
  createUser,
  getUsersByBusinessId,
  updatePersonById,
  updateUserById,
  updatePasswordByUserId,
  createEntityOfPerson,
  findEntityById,
  createBusiness,
  getUserByFacturatechId,
  getUsersByIds,
  createProvider,
  findUserByIdAndBusinessId,
  createBatchUsers,
};
