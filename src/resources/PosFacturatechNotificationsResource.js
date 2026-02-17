const axios = require('axios');

const { TRANSACTION_ID_HEADER } = require('@facturatech/middlewares/src/TransactionIdMiddleware');
const { logger } = require('@facturatech/utils/src/functions/logger');
const { FACTURATECH_NOTIFICATIONS } = require('@facturatech/utils/src/constants/general');

const { FACTURATECH_NOTIFICATIONS_URL, FACTURATECH_NOTIFICATIONS_API_KEY } = require('../configs');

const BASE_URL = `${FACTURATECH_NOTIFICATIONS_URL}/internal/api/${FACTURATECH_NOTIFICATIONS}`;

const logName = 'PosFacturatechNotificationsResource';

const defaultHeaders = {
  'api-key': FACTURATECH_NOTIFICATIONS_API_KEY,
};

const sendBulkEmail = async (body, type, ftechTransactionId) => {
  logger(logName, sendBulkEmail.name, `body: ${JSON.stringify(body)}`);

  try {
    const headers = { ...defaultHeaders, [TRANSACTION_ID_HEADER]: ftechTransactionId };
    const requestUrl = `${BASE_URL}/cms/mail/bulk/send?type=${type}`;
    const { data } = await axios.post(requestUrl, body, { headers });

    return data;
  } catch (err) {
    console.log('ocurrió un error al intentar hacer el request de notificacion', err);

    return false;
  }
};

module.exports = {
  sendBulkEmail,
};
