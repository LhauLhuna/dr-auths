const axios = require('axios');

const { FACTURATECH_POS } = require('@facturatech/utils/src/constants/general');
const { axiosErrorHandler } = require('@facturatech/utils/src/handlers/ErrorHandler');
const { logger } = require('@facturatech/utils/src/functions/logger');
const { TRANSACTION_ID_HEADER } = require('@facturatech/middlewares/src/TransactionIdMiddleware');

const { FACTURATECH_POS_URL, FACTURATECH_POS_API_KEY } = require('../configs');

const BASE_URL = `${FACTURATECH_POS_URL}/internal/api/${FACTURATECH_POS}`;
const logName = 'PosFacturatechPosResource';

const defaultHeaders = {
  'api-key': FACTURATECH_POS_API_KEY,
};

const createMasiveBanks = async (ownerId, ftechTransactionId) => {
  logger(logName, createMasiveBanks.name, ftechTransactionId, `ownerId: ${ownerId}`);
  try {
    const body = { owner_id: ownerId };
    const headers = { ...defaultHeaders, [TRANSACTION_ID_HEADER]: ftechTransactionId };
    const requestUrl = `${BASE_URL}/cms/banks/create-masive`;
    const { data } = await axios.post(requestUrl, body, { headers });

    return data;
  } catch (err) {
    throw axiosErrorHandler(err, createMasiveBanks.name);
  }
};

module.exports = {
  createMasiveBanks,
};
