const axios = require('axios');

const { TRANSACTION_ID_HEADER } = require('@facturatech/middlewares/src/TransactionIdMiddleware');
const { logger } = require('@facturatech/utils/src/functions/logger');
const { FACTURATECH_INVENTORY } = require('@facturatech/utils/src/constants/general');
const { axiosErrorHandler } = require('@facturatech/utils/src/handlers/ErrorHandler');

const { FACTURATECH_INVENTORY_URL, FACTURATECH_INVENTORY_API_KEY } = require('../configs');

const BASE_URL = `${FACTURATECH_INVENTORY_URL}/internal/api/${FACTURATECH_INVENTORY}`;

const logName = 'PosFacturatechInventoryResource';

const defaultHeaders = {
  'api-key': FACTURATECH_INVENTORY_API_KEY,
};

const createWarehouse = async (body, ftechTransactionId) => {
  logger(logName, createWarehouse.name, ftechTransactionId, `body: ${JSON.stringify(body)}`);

  try {
    const headers = { ...defaultHeaders, [TRANSACTION_ID_HEADER]: ftechTransactionId };
    const requestUrl = `${BASE_URL}/cms/warehouse`;
    const { data } = await axios.post(requestUrl, body, { headers });

    return data;
  } catch (err) {
    throw axiosErrorHandler(err, createWarehouse.name);
  }
};

module.exports = {
  createWarehouse,
};
