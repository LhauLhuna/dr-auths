const { logger } = require('@facturatech/utils/src/functions/logger');
const db = require('../utils/db');

const { CLIENTE_COLUMNS, PERSONA_COLUMNS } = require('./columns');
const { CLIENTE, PERSONA } = require('./tables');

const logName = 'CustomerRepository';
const COUNT_AS_TOTAL_ROWS = 'count(*) over() as "totalRows"';

const customerColumnsResponse = [
  'cliente.id',
  'cliente.nit',
  'cliente.business_id AS businessId',
  'cliente.identification_type AS identificationType',
  'cliente.identification_number AS identificationNumber',
  'cliente.verification_digit AS verificationDigit',
  'cliente.tax_details AS taxDetails',
  'cliente.accounts_receivable AS accountsReceivable',
  'cliente.accounts_payable AS accountsPayable',
  'cliente.comercial_register AS comercialRegister',
  'cliente.fiscal_responsability AS fiscalResponsability',
  'cliente.fiscal_customs_and_exchange_information AS fiscalCustomsAndExchangeInformation',
  'cliente.business_name AS businessName',
  'cliente.payment_terms_id AS paymentTermsId',
  'cliente.status',
  'cliente.created_at AS createdAt',
  'cliente.updated_at AS updatedAt',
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
  'persona.cell_phone AS cellPhone',
  'persona.source',
  'persona.business_id AS businessId',
  'persona.status',
  'persona.created_at AS createdAt',
  'persona.updated_at AS updateAt',
];

const createCustomer = async (body, ftechTransactionId, transaction = null) => {
  logger(logName, createCustomer.name, ftechTransactionId, `with BODY ${JSON.stringify(body)}`);

  const query = db(CLIENTE)
    .insert(body)
    .returning(CLIENTE_COLUMNS);

  if (transaction) query.transacting(transaction);

  return query;
};

const createBatchCustomers = async (customers, transaction, ftechTransactionId) => {
  logger(logName, createBatchCustomers.name, ftechTransactionId, `total records: ${customers.length}`);

  return db.batchInsert(CLIENTE, customers, customers.length)
    .returning(CLIENTE_COLUMNS)
    .transacting(transaction);
};

const findCustomerById = async (id, ftechTransactionId) => {
  logger(logName, findCustomerById.name, ftechTransactionId, ` with id ${id}`);

  return db(CLIENTE)
    .select({ ...CLIENTE_COLUMNS, ...PERSONA_COLUMNS })
    .join(PERSONA, PERSONA_COLUMNS.id, CLIENTE_COLUMNS.id)
    .where(CLIENTE_COLUMNS.id, id)
    .first();
};

const findCustomerByIdAndBusinessId = async (id, businessId, ftechTransactionId) => {
  logger(logName, findCustomerByIdAndBusinessId.name, ftechTransactionId, `with id ${id}, with businessId: ${businessId}`);

  return db(CLIENTE)
    .select({ ...CLIENTE_COLUMNS })
    .where(CLIENTE_COLUMNS.id, id)
    .andWhere(CLIENTE_COLUMNS.businessId, businessId)
    .first();
};

const findCustomerByEmailAndBusinessId = async (email, businessId, ftechTransactionId) => {
  logger(logName, findCustomerByEmailAndBusinessId.name, ftechTransactionId, ` with email: ${email}, businessId: ${businessId}`);

  return db(CLIENTE)
    .select({ ...PERSONA_COLUMNS, ...CLIENTE_COLUMNS })
    .join(PERSONA, PERSONA_COLUMNS.id, CLIENTE_COLUMNS.id)
    .where(PERSONA_COLUMNS.email, email)
    .andWhere(PERSONA_COLUMNS.businessId, businessId)
    .first();
};

const findCustomerByNitAndBusinessId = async (nit, businessId, ftechTransactionId) => {
  logger(logName, findCustomerByNitAndBusinessId.name, ftechTransactionId, { nit, businessId });

  return db(CLIENTE)
    .select({ ...PERSONA_COLUMNS, ...CLIENTE_COLUMNS })
    .join(PERSONA, PERSONA_COLUMNS.id, CLIENTE_COLUMNS.id)
    .where(PERSONA_COLUMNS.nit, nit)
    .andWhere(PERSONA_COLUMNS.businessId, businessId)
    .first();
};

const findCustomerByCellPhoneAndBusinessId = async (cellPhone, businessId, ftechTransactionId) => {
  logger(logName, findCustomerByCellPhoneAndBusinessId.name, ftechTransactionId, { cellPhone, businessId });

  return db(CLIENTE)
    .select({ ...PERSONA_COLUMNS, ...CLIENTE_COLUMNS })
    .join(PERSONA, PERSONA_COLUMNS.id, CLIENTE_COLUMNS.id)
    .where(PERSONA_COLUMNS.cellPhone, cellPhone)
    .andWhere(PERSONA_COLUMNS.businessId, businessId)
    .first();
};

const updateCustomerById = async (body, id, ftechTransactionId, transaction = null) => {
  logger(logName, updateCustomerById.name, ftechTransactionId, ` with body: ${JSON.stringify(body)} with id: ${id}`);

  const query = db(CLIENTE)
    .where(CLIENTE_COLUMNS.id, id)
    .update({ ...body, updated_at: db.fn.now() })
    .returning(CLIENTE_COLUMNS);

  if (transaction) query.transacting(transaction);

  return query;
};

const getCustomersByBusinessId = async (businessId, pagination, offset, ftechTransactionId) => {
  logger(logName, getCustomersByBusinessId.name, ftechTransactionId, { businessId, pagination });

  return db(CLIENTE)
    .select(
      CLIENTE_COLUMNS.id,
      `${PERSONA_COLUMNS.firstName} as firstName`,
      `${PERSONA_COLUMNS.lastName} as lastName`,
      PERSONA_COLUMNS.surname,
      `${PERSONA_COLUMNS.secondSurname} as secondSurname`,
      `${PERSONA_COLUMNS.personType} as personType`,
      `${PERSONA_COLUMNS.cellPhone} as cellPhone`,
      `${CLIENTE_COLUMNS.identificationNumber} as identificationNumber`,
      `${CLIENTE_COLUMNS.businessName} as businessName`,
      `${CLIENTE_COLUMNS.createdAt} as createdAt`,
      `${CLIENTE_COLUMNS.updatedAt} as updatedAt`,
      db.raw(COUNT_AS_TOTAL_ROWS),
    )
    .join(PERSONA, PERSONA_COLUMNS.id, CLIENTE_COLUMNS.id)
    .where(CLIENTE_COLUMNS.businessId, businessId)
    .orderBy(CLIENTE_COLUMNS.createdAt, pagination.sort)
    .offset(offset)
    .limit(pagination.size);
};

const getCustomersByBusinessIdWithNitOrName = async (businessId, pagination, offset, name, nit, ftechTransactionId) => {
  logger(
    logName,
    getCustomersByBusinessIdWithNitOrName.name,
    ftechTransactionId,
    `with args: ${businessId}, ${name}, ${nit}, ${ftechTransactionId}`,
  );

  const whereClause = {
    [CLIENTE_COLUMNS.businessId]: businessId,
  };

  if (nit) whereClause[CLIENTE_COLUMNS.nit] = nit;

  const query = db(CLIENTE)
    .select({
      ...CLIENTE_COLUMNS,
      ...PERSONA_COLUMNS,
    })
    .join(PERSONA, PERSONA_COLUMNS.id, CLIENTE_COLUMNS.id)
    .where(whereClause)
    .orderBy(CLIENTE_COLUMNS.createdAt, pagination.sort)
    .offset(offset)
    .limit(pagination.size);

  const queryTotal = db(CLIENTE)
    .select(db.raw('COUNT(*) AS "totalRows"'))
    .join(PERSONA, PERSONA_COLUMNS.id, CLIENTE_COLUMNS.id)
    .where(whereClause)
    .first();

  if (name) {
    query.andWhere(PERSONA_COLUMNS.firstName, 'ilike', `%${name}%`);
    query.orWhere(CLIENTE_COLUMNS.businessName, 'ilike', `%${name}%`);
    queryTotal.andWhere(PERSONA_COLUMNS.firstName, 'ilike', `%${name}%`);
    queryTotal.orWhere(CLIENTE_COLUMNS.businessName, 'ilike', `%${name}%`);
  }

  const customers = await query;
  const total = await queryTotal;

  return {
    customers,
    total: +total.totalRows,
  };
};

const getCustomersByIds = async (ids, ftechTransactionId) => {
  logger(logName, getCustomersByIds.name, ftechTransactionId, ` subsidiaryId: ${ids} `);

  return db(CLIENTE)
    .select([
      ...customerColumnsResponse,
      ...personColumnsResponse,
    ])
    .join(PERSONA, PERSONA_COLUMNS.id, CLIENTE_COLUMNS.id)
    .whereIn(CLIENTE_COLUMNS.id, ids);
};

module.exports = {
  createCustomer,
  createBatchCustomers,
  findCustomerById,
  findCustomerByIdAndBusinessId,
  findCustomerByEmailAndBusinessId,
  findCustomerByNitAndBusinessId,
  findCustomerByCellPhoneAndBusinessId,
  updateCustomerById,
  getCustomersByBusinessId,
  getCustomersByBusinessIdWithNitOrName,
  getCustomersByIds,
};
