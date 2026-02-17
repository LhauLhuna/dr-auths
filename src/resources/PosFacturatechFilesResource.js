const axios = require('axios');

const { TRANSACTION_ID_HEADER } = require('@facturatech/middlewares/src/TransactionIdMiddleware');
const { logger } = require('@facturatech/utils/src/functions/logger');
const { FACTURATECH_FILES } = require('@facturatech/utils/src/constants/general');
const { badRequestError } = require('@facturatech/utils/src/errors/HttpErrorFactory');
const { axiosErrorHandler } = require('@facturatech/utils/src/handlers/ErrorHandler');

const { FACTURATECH_FILES_URL, FACTURATECH_FILES_API_KEY } = require('../configs');

const BASE_URL = `${FACTURATECH_FILES_URL}/internal/api/${FACTURATECH_FILES}`;

const logName = 'PosFacturatechFilesResource';

const defaultHeaders = {
  'api-key': FACTURATECH_FILES_API_KEY,
};

const createCustomerBulkLoad = async (businessId, userId, formData, ftechTransactionId) => {
  logger(logName, createCustomerBulkLoad.name, ftechTransactionId, `businessId: ${businessId}`);

  try {
    const headers = { ...defaultHeaders, [TRANSACTION_ID_HEADER]: ftechTransactionId };
    const requestUrl = `${BASE_URL}/cms/bulks/customers-bulk-file/businesses/${businessId}/users/${userId}`;
    const { data } = await axios.post(requestUrl, formData, { headers });

    return data;
  } catch (err) {
    throw axiosErrorHandler(err, createCustomerBulkLoad.name);
  }
};

const createProviderBulkLoad = async (businessId, userId, formData, ftechTransactionId) => {
  logger(logName, createProviderBulkLoad.name, ftechTransactionId, `businessId: ${businessId}`);

  try {
    const headers = { ...defaultHeaders, [TRANSACTION_ID_HEADER]: ftechTransactionId };
    const requestUrl = `${BASE_URL}/cms/bulks/providers-bulk-file/businesses/${businessId}/users/${userId}`;
    const { data } = await axios.post(requestUrl, formData, { headers });

    return data;
  } catch (err) {
    throw axiosErrorHandler(err, createProviderBulkLoad.name);
  }
};

const getAxiosCustomUrl = async (url, ftechTransactionId = null, extraMsg = '') => {
  logger(logName, getAxiosCustomUrl.name, ftechTransactionId, url);
  try {
    if (!url) throw badRequestError(`Invalid url ${url} ${extraMsg}`);

    const { data } = await axios.get(url, {
      responseType: 'arraybuffer',
      timeout: 3000,
    });

    return data || null;
  } catch (err) {
    throw axiosErrorHandler(err, createProviderBulkLoad.name);
  }
};

const createCustomerByDefault = async (body, ftechTransactionId) => {
  logger(logName, createCustomerByDefault.name, ftechTransactionId, `body: ${JSON.stringify(body)}`);

  try {
    const headers = { ...defaultHeaders, [TRANSACTION_ID_HEADER]: ftechTransactionId };
    const requestUrl = `${BASE_URL}/cms/customer`;
    const { data } = await axios.post(requestUrl, body, { headers });

    return data;
  } catch (err) {
    throw axiosErrorHandler(err, createCustomerByDefault.name);
  }
};

module.exports = {
  createCustomerBulkLoad,
  createProviderBulkLoad,
  getAxiosCustomUrl,
  createCustomerByDefault,
};
