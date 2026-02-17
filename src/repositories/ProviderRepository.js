const { logger } = require('@facturatech/utils/src/functions/logger');

const db = require('../utils/db');
const { PROVEEDOR_COLUMNS, PERSONA_COLUMNS } = require('./columns');
const { PROVEEDOR, PERSONA } = require('./tables');

const logName = 'ProviderRepository';

const COUNT_AS_TOTAL_ROWS = 'count(*) over() as "total"';

const personColumnsResponse = [
  'persona.id AS personId',
  'persona.first_name AS fistName',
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
  'persona.cell_phone AS cellPhone',
  'persona.source',
  'persona.business_id AS businessId',
  'persona.status',
  'persona.created_at AS createdAt',
  'persona.updated_at AS updateAt',
];

const proveedorColumnsResponse = [
  'proveedor.id AS providerId',
  'proveedor.nit',
  'proveedor.business_name AS businessName',
  'proveedor.business_id as businessId',
  'proveedor.identification_type AS identificationType',
  'proveedor.identification_number AS identificationNumber',
  'proveedor.verification_digit AS verificationDigit',
  'proveedor.tax_details AS taxDetails',
  'proveedor.accounts_receivable AS accountsReceivable',
  'proveedor.accounts_payable AS accountsPayable',
  'proveedor.payment_terms_id AS paymentTermsId',
  'proveedor.obligations_or_responsibilities AS obligationsOrResponsibilities',
  'proveedor.status',
  'proveedor.created_at AS createdAt',
  'proveedor.updated_at AS updateAt',
];

const getProviderWhereClause = (queryParams) => {
  const { isActive = null, nit = null, businessId = null } = queryParams;

  const whereClause = {};

  if (isActive) whereClause[PROVEEDOR_COLUMNS.status] = +isActive === 1;
  if (nit) whereClause[PROVEEDOR_COLUMNS.nit] = nit;
  if (businessId) whereClause[PROVEEDOR_COLUMNS.businessId] = businessId;

  return whereClause;
};

const getProviderQueryHelper = () => db(PROVEEDOR)
  .select([...personColumnsResponse, ...proveedorColumnsResponse])
  .join(PERSONA, PERSONA_COLUMNS.id, PROVEEDOR_COLUMNS.id);

const getTotalProvidersQueryHelper = () => db(PROVEEDOR)
  .select(db.raw(COUNT_AS_TOTAL_ROWS))
  .join(PERSONA, PERSONA_COLUMNS.id, PROVEEDOR_COLUMNS.id)
  .first();

const findProviderById = async (id, ftechTransactionId) => {
  logger(logName, findProviderById.name, ftechTransactionId, ` with id ${id}`);

  return db(PROVEEDOR)
    .select({ ...PROVEEDOR_COLUMNS, ...PERSONA_COLUMNS })
    .join(PERSONA, PERSONA_COLUMNS.id, PROVEEDOR_COLUMNS.id)
    .where(PROVEEDOR_COLUMNS.id, id)
    .first();
};

const getProviderByIdAndBusinessId = async (id, businessId, ftechTransactionId) => {
  logger(logName, getProviderByIdAndBusinessId.name, ftechTransactionId, ` with id ${id}, businessId: ${businessId}`);

  return db(PROVEEDOR)
    .select({ ...PROVEEDOR_COLUMNS, ...PERSONA_COLUMNS })
    .join(PERSONA, PERSONA_COLUMNS.id, PROVEEDOR_COLUMNS.id)
    .where(PROVEEDOR_COLUMNS.id, id)
    .andWhere(PROVEEDOR_COLUMNS.businessId, businessId)
    .first();
};

const findProviderByIdAndBusinessId = async (id, businessId, ftechTransactionId) => {
  logger(logName, findProviderByIdAndBusinessId.name, ftechTransactionId, ` with id ${id}, businessId: ${businessId}`);

  return db(PROVEEDOR)
    .select({ ...PROVEEDOR_COLUMNS })
    .where(PROVEEDOR_COLUMNS.id, id)
    .andWhere(PROVEEDOR_COLUMNS.businessId, businessId)
    .first();
};

const findProviderByEmailAndBusinessId = async (email, businessId, ftechTransactionId) => {
  logger(logName, findProviderByEmailAndBusinessId.name, ftechTransactionId, { email, businessId });

  return db(PROVEEDOR)
    .select({ ...PERSONA_COLUMNS, ...PROVEEDOR_COLUMNS })
    .join(PERSONA, PERSONA_COLUMNS.id, PROVEEDOR_COLUMNS.id)
    .where(PERSONA_COLUMNS.email, email)
    .andWhere(PERSONA_COLUMNS.businessId, businessId)
    .first();
};

const findProviderByNitAndBusinessId = async (nit, businessId, ftechTransactionId) => {
  logger(logName, findProviderByNitAndBusinessId.name, ftechTransactionId, { nit, businessId });

  return db(PROVEEDOR)
    .select({ ...PERSONA_COLUMNS, ...PROVEEDOR_COLUMNS })
    .join(PERSONA, PERSONA_COLUMNS.id, PROVEEDOR_COLUMNS.id)
    .where(PERSONA_COLUMNS.nit, nit)
    .andWhere(PERSONA_COLUMNS.businessId, businessId)
    .first();
};

const findProviderByCellPhoneAndBusinessId = async (cellPhone, businessId, ftechTransactionId) => {
  logger(logName, findProviderByCellPhoneAndBusinessId.name, ftechTransactionId, { cellPhone, businessId });

  return db(PROVEEDOR)
    .select({ ...PERSONA_COLUMNS, ...PROVEEDOR_COLUMNS })
    .join(PERSONA, PERSONA_COLUMNS.id, PROVEEDOR_COLUMNS.id)
    .where(PERSONA_COLUMNS.cellPhone, cellPhone)
    .andWhere(PERSONA_COLUMNS.businessId, businessId)
    .first();
};

const updateProviderById = async (body, id, ftechTransactionId, transaction = null) => {
  logger(logName, updateProviderById.name, ftechTransactionId, { body, id });

  const query = db(PROVEEDOR)
    .where(PROVEEDOR_COLUMNS.id, id)
    .update({ ...body, updated_at: db.fn.now() })
    .returning(PROVEEDOR_COLUMNS);

  if (transaction) query.transacting(transaction);

  return query;
};

const getProvidersByBusinessId = async (queryParams, pagination, ftechTransactionId) => {
  logger(logName, getProvidersByBusinessId.name, ftechTransactionId, { queryParams, pagination });

  const whereClause = getProviderWhereClause(queryParams);

  const offset = (pagination.page - 1) * pagination.size;

  const query = getProviderQueryHelper()
    .orderBy(PROVEEDOR_COLUMNS.createdAt, pagination.sort)
    .offset(offset)
    .limit(pagination.size);

  const queryTotal = getTotalProvidersQueryHelper();

  if (Object.keys(whereClause).length) query.where(whereClause);
  if (Object.keys(whereClause).length) queryTotal.where(whereClause);

  const providers = await query;
  const responseTotal = await queryTotal;

  const total = providers.length ? responseTotal.total : 0;

  return {
    providers,
    total,
  };
};

const getProvidersByBusinessIdAndFilters = async (queryParams, pagination, ftechTransactionId) => {
  logger(
    logName,
    getProvidersByBusinessIdAndFilters.name,
    ftechTransactionId,
    `args: ${queryParams}, ${pagination}, ${ftechTransactionId}`,
  );

  const { names } = queryParams;

  const whereClause = getProviderWhereClause(queryParams);

  const offset = (pagination.page - 1) * pagination.size;

  const query = getProviderQueryHelper()
    .orderBy(PROVEEDOR_COLUMNS.createdAt, pagination.sort)
    .offset(offset)
    .limit(pagination.size);

  const queryTotal = getTotalProvidersQueryHelper();

  if (Object.keys(whereClause).length) query.where(whereClause);
  if (Object.keys(whereClause).length) queryTotal.where(whereClause);

  if (names) {
    query.andWhere(PERSONA_COLUMNS.firstName, 'ilike', `%${names}%`);
    query.orWhere(PERSONA_COLUMNS.surname, 'ilike', `%${names}%`);
    query.orWhere(PERSONA_COLUMNS.secondSurname, 'ilike', `%${names}%`);
    query.orWhere(PROVEEDOR_COLUMNS.businessName, 'ilike', `%${names}%`);
    query.orWhere(PERSONA_COLUMNS.lastName, 'ilike', `%${names}%`);
    query.orWhere(PERSONA_COLUMNS.email, 'ilike', `%${names}%`);
    queryTotal.andWhere(PERSONA_COLUMNS.firstName, 'ilike', `%${names}%`);
    queryTotal.orWhere(PERSONA_COLUMNS.surname, 'ilike', `%${names}%`);
    queryTotal.orWhere(PERSONA_COLUMNS.secondSurname, 'ilike', `%${names}%`);
    queryTotal.orWhere(PERSONA_COLUMNS.lastName, 'ilike', `%${names}%`);
    queryTotal.orWhere(PERSONA_COLUMNS.email, 'ilike', `%${names}%`);
    queryTotal.orWhere(PROVEEDOR_COLUMNS.businessName, 'ilike', `%${names}%`);
  }

  const providers = await query;
  const { total } = await queryTotal;

  return {
    providers,
    total: +total,
  };
};

module.exports = {
  findProviderById,
  findProviderByIdAndBusinessId,
  findProviderByEmailAndBusinessId,
  findProviderByNitAndBusinessId,
  findProviderByCellPhoneAndBusinessId,
  updateProviderById,
  getProviderByIdAndBusinessId,
  getProvidersByBusinessId,
  getProvidersByBusinessIdAndFilters,
};
