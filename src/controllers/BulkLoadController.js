const BULK_CONSTANTS = require('@facturatech/utils/src/constants/general/bulks');

const { getTransactionId } = require('@facturatech/middlewares/src/TransactionIdMiddleware');
const { errorHandler } = require('@facturatech/utils/src/handlers/ErrorHandler');
const { loggerDefault } = require('@facturatech/utils/src/functions/logger/index');
const { validateSchema } = require('@facturatech/utils/src/functions/schemas/index');
const { validateHeadersFromCsv } = require('@facturatech/utils/src/csvBuilders/buildFromCsv');
const { createBulkLoadSchema } = require('../schemas/BulkLoadSchema');

const { BULK_LOAD_PROVIDERS_TYPE, BULK_LOAD_CUSTOMERS_TYPE } = BULK_CONSTANTS;

const BulkLoadService = require('../services/BulkLoadService');
const { CSV_PROVIDEERS_HEADERS, CSV_CUSTOMER_HEADERS } = require('../configs/constants');

const logName = 'BulkLoadController';

const createProvidersBulkFile = async (req, res, next) => {
  const ftechTransactionId = getTransactionId(req);
  loggerDefault(logName, createProvidersBulkFile.name, req, ftechTransactionId);
  try {
    const { business_id: businessId, user_id: userTrackId, owner_id: ownerId } = req.params;

    const { file } = req.files;
    const csvArrayBuffer = Buffer.from(file.data);

    await validateHeadersFromCsv(csvArrayBuffer, CSV_PROVIDEERS_HEADERS);

    const body = {
      business_id: businessId, user_track_id: userTrackId, owner_id: ownerId, type: BULK_LOAD_PROVIDERS_TYPE,
    };

    const dataValidated = await validateSchema(createBulkLoadSchema, body);
    const response = await BulkLoadService
      .createProvidersBulkFileAndSaveToBucket(dataValidated, csvArrayBuffer, file.name, ftechTransactionId);

    return res.status(201).send(response);
  } catch (err) {
    return next(errorHandler(err, 'Error on createProvidersBulkFile'));
  }
};

const createCustomersBulkFile = async (req, res, next) => {
  const ftechTransactionId = getTransactionId(req);
  loggerDefault(logName, createCustomersBulkFile.name, req, ftechTransactionId);
  try {
    const { business_id: businessId, user_id: userTrackId, owner_id: ownerId } = req.params;

    const { file } = req.files;
    const csvArrayBuffer = Buffer.from(file.data);

    await validateHeadersFromCsv(csvArrayBuffer, CSV_CUSTOMER_HEADERS);

    const body = {
      business_id: businessId, user_track_id: userTrackId, owner_id: ownerId, type: BULK_LOAD_CUSTOMERS_TYPE,
    };

    const dataValidated = await validateSchema(createBulkLoadSchema, body);
    const response = await BulkLoadService
      .createCustomersBulkFileAndSaveToBucket(dataValidated, csvArrayBuffer, file.name, ftechTransactionId);

    return res.status(201).send(response);
  } catch (err) {
    return next(errorHandler(err, 'Error on createCustomersBulkFile'));
  }
};

module.exports = {
  createProvidersBulkFile,
  createCustomersBulkFile,
};
