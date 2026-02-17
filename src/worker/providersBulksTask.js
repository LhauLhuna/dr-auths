const { error, warn, info } = require('@facturatech/utils/src/logger/index').getLogger();

const PersonRepository = require('../repositories/PersonaRepository');
const ProvidersRepository = require('../repositories/ProveedorRepository');

const db = require('../utils/db');

const { createProviderSchema } = require('../schemas/BulkLoadSchema');
const { processRowsSchema } = require('../utils/bulkFunctions');

const logName = 'providersBulkTask';

const batchInsertPersons = async (originalRecordsArr, bulk, transaction, ftechTransactionId) => {
  const hashMapPeople = {};

  const {
    peopleArr,
    failedRecords,
    successRecords,
  } = await processRowsSchema(originalRecordsArr, createProviderSchema, bulk, ftechTransactionId);

  if (peopleArr.length) {
    const personRecords = await PersonRepository.createBatchPersons(peopleArr, transaction, ftechTransactionId);
    personRecords.forEach((person) => {
      hashMapPeople[person.nit] = { ...person };
    });
  }

  return { hashMapPeople, successRecords, failedRecords };
};

const batchInsertProviders = async (successRecords, hashMapPeople, transaction, ftechTransactionId) => {
  const providersAsArray = successRecords.map((record) => {
    const person = hashMapPeople[record.nit] || {};

    return {
      id: person.id,
      nit: record.nit,
      business_name: record.business_name,
      identification_type: record.identification_type,
      identification_number: record.identification_number,
      verification_digit: record.verification_digit,
      tax_details: record.tax_details,
      obligations_or_responsibilities: JSON.parse(record.obligations_or_responsibilities),
      business_id: person.businessId,
      status: record.status,
    };
  });

  return ProvidersRepository.createBatchProviders(providersAsArray, transaction, ftechTransactionId);
};

const processProvideerBulk = async (originalRecordsArr, bulk, ftechTransactionId) => {
  const methodLogName = `${logName}.${processProvideerBulk.name}`;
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
        await batchInsertProviders(successRecords, batchInsert.hashMapPeople, transaction, ftechTransactionId);
      }
      await transaction.commit();

      return { successRecords, failedRecords };
    } catch (err) {
      await transaction.rollback();
      const errorMessage = `Error al processar tu carga masiva, BULK: ${bulk.id}`;
      successRecords = [];
      failedRecords = [{ errors: errorMessage || null, extra: err.detail || errorMessage }];
      error('processProvideerBulk', err);

      return { successRecords, failedRecords };
    }
  }
  warn(`${methodLogName} - skiping ${bulk.type} bulk load ...`);

  return { successRecords, failedRecords };
};
module.exports = {
  processProvideerBulk,
};
