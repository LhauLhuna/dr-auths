const { error, warn, info } = require('@facturatech/utils/src/logger/index').getLogger();

const PersonRepository = require('../repositories/PersonaRepository');
const CustomersRepository = require('../repositories/ClienteRepository');
const { createCustomerSchema } = require('../schemas/BulkLoadSchema');
const { processRowsSchema } = require('../utils/bulkFunctions');
const db = require('../utils/db');

const logName = 'customersBulkTask';

const batchInsertPersons = async (originalRecordsArr, bulk, transaction, ftechTransactionId) => {
  const hashMapPeople = {};

  const {
    peopleArr,
    failedRecords,
    successRecords,
  } = await processRowsSchema(originalRecordsArr, createCustomerSchema, bulk, ftechTransactionId);

  if (peopleArr.length) {
    const personRecords = await PersonRepository.createBatchPersons(peopleArr, transaction, ftechTransactionId);
    personRecords.forEach((person) => {
      hashMapPeople[person.nit] = { ...person };
    });
  }

  return { hashMapPeople, successRecords, failedRecords };
};

const batchInsertCustomers = async (successRecords, hashMapPeople, transaction, ftechTransactionId) => {
  const customersArr = successRecords.map((record) => {
    const person = hashMapPeople[record.nit] || {};

    return {
      id: person.id,
      nit: record.nit,
      identification_type: record.identification_type,
      identification_number: String(record.identification_number),
      verification_digit: record.verification_digit,
      tax_details: record.tax_details,
      comercial_register: record.comercial_register,
      fiscal_responsability: record.fiscal_responsability,
      fiscal_customs_and_exchange_information: JSON.parse(record.fiscal_customs_and_exchange_information),
      business_name: record.business_name,
      business_id: person.businessId,
      status: record.status,
    };
  });

  return CustomersRepository.createBatchCustomers(customersArr, transaction, ftechTransactionId);
};

const processCustomerBulk = async (originalRecordsArr, bulk, ftechTransactionId) => {
  const methodLogName = `${logName}.${processCustomerBulk.name}`;
  info(`${ftechTransactionId}:${methodLogName} - BULK ${bulk.id},
    RECORDS: ${originalRecordsArr.length} BUSINESS: ${bulk.businessId}`);
  let successRecords = [];
  let failedRecords = [];

  if (originalRecordsArr.length) {
    const transaction = await db.transaction();
    try {
      const batchInsert = await batchInsertPersons(originalRecordsArr, bulk, transaction, ftechTransactionId);
      successRecords = batchInsert.successRecords;
      failedRecords = batchInsert.failedRecords;
      if (successRecords.length) {
        await batchInsertCustomers(successRecords, batchInsert.hashMapPeople, transaction, ftechTransactionId);
      }
      await transaction.commit();

      return { successRecords, failedRecords };
    } catch (err) {
      await transaction.rollback();
      const errorMessage = `Error al processar tu carga masiva, BULK: ${bulk.id}`;
      failedRecords = [{ errors: errorMessage || null, extra: err.detail || errorMessage }];
      error('processCustomerBulk', err);

      return { successRecords, failedRecords };
    }
  }
  warn(`${methodLogName} - skiping ${bulk.type} bulk load ...`);

  return { successRecords, failedRecords };
};

module.exports = {
  processCustomerBulk,
};
