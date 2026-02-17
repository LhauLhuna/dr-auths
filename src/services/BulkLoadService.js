const FormData = require('form-data');

const { BULK_LOAD_STATUS } = require('@facturatech/utils/src/constants/general/bulks');
const { badRequestError } = require('@facturatech/utils/src/errors/HttpErrorFactory');
const { logger } = require('@facturatech/utils/src/functions/logger');

const PosFacturatechFilesResource = require('../resources/PosFacturatechFilesResource');

const BulksRepository = require('../repositories/BulksRepository');

const logName = 'BulkLoadService';

const createProvidersBulkFileAndSaveToBucket = async (bulkLoadPayload, csvArrayBuffer, filename, ftechTransactionId) => {
  logger(logName, createProvidersBulkFileAndSaveToBucket.name, ftechTransactionId, `payload ${JSON.stringify(bulkLoadPayload)}`);

  const formData = new FormData();
  formData.append('file', csvArrayBuffer, filename);

  const uploadFile = await PosFacturatechFilesResource.createProviderBulkLoad(
    bulkLoadPayload.business_id,
    bulkLoadPayload.owner_id,
    formData,
    ftechTransactionId,
  );

  if (!uploadFile) throw badRequestError('Ruta de bucket no válida');

  const [dbBulkLoad] = await BulksRepository.createBulkLoad({
    ...bulkLoadPayload,
    path: uploadFile.fullPath,
    status: uploadFile.fullPath ? BULK_LOAD_STATUS.PENDING : BULK_LOAD_STATUS.ERROR,
  }, ftechTransactionId);

  return dbBulkLoad;
};

const createCustomersBulkFileAndSaveToBucket = async (bulkLoadPayload, csvArrayBuffer, filename, ftechTransactionId) => {
  logger(logName, createCustomersBulkFileAndSaveToBucket.name, ftechTransactionId, `payload ${JSON.stringify(bulkLoadPayload)}`);

  const formData = new FormData();
  formData.append('file', csvArrayBuffer, filename);

  const uploadFile = await PosFacturatechFilesResource.createCustomerBulkLoad(
    bulkLoadPayload.business_id,
    bulkLoadPayload.owner_id,
    formData,
    ftechTransactionId,
  );

  if (!uploadFile) throw badRequestError('Ruta de bucket no válida');

  const [dbBulkLoad] = await BulksRepository.createBulkLoad({
    ...bulkLoadPayload,
    path: uploadFile.fullPath,
    status: uploadFile.fullPath ? BULK_LOAD_STATUS.PENDING : BULK_LOAD_STATUS.ERROR,
  }, ftechTransactionId);

  return dbBulkLoad;
};

module.exports = {
  createProvidersBulkFileAndSaveToBucket,
  createCustomersBulkFileAndSaveToBucket,
};
