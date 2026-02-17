const axios = require('axios');

const { TRANSACTION_ID_HEADER } = require('@facturatech/middlewares/src/TransactionIdMiddleware');
const { logger } = require('@facturatech/utils/src/functions/logger');
const { FACTURATECH_PROFILES } = require('@facturatech/utils/src/constants/general');
const { axiosErrorHandler } = require('@facturatech/utils/src/handlers/ErrorHandler');

const { FACTURATECH_PROFILES_URL, FACTURATECH_PROFILES_API_KEY } = require('../configs');

const BASE_URL = `${FACTURATECH_PROFILES_URL}/internal/api/${FACTURATECH_PROFILES}`;

const logName = 'PosFacturatechInventoryResource';

const defaultHeaders = {
  'api-key': FACTURATECH_PROFILES_API_KEY,
};

const createMasivePaymentTerms = async (businessId, ftechTransactionId) => {
  logger(logName, createMasivePaymentTerms.name, ftechTransactionId, `businessId: ${businessId}`);

  try {
    const body = { business_id: businessId };

    const headers = { ...defaultHeaders, [TRANSACTION_ID_HEADER]: ftechTransactionId };
    const requestUrl = `${BASE_URL}/cms/payment/create-masive`;
    const { data } = await axios.post(requestUrl, body, { headers });

    return data;
  } catch (err) {
    throw axiosErrorHandler(err, createMasivePaymentTerms.name);
  }
};

module.exports = {
  createMasivePaymentTerms,
};
