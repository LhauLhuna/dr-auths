/* eslint-disable no-case-declarations */
const Bluebird = require('bluebird');
const FormData = require('form-data');

const { resolveBusinessOnboarding } = require('@facturatech/utils/src/functions/onboarding');
const { validateSchema } = require('@facturatech/utils/src/functions/schemas');
const { buildCsvBuffer } = require('@facturatech/utils/src/csvBuilders/buildFromArray');
const { info, warn } = require('@facturatech/utils/src/logger').getLogger();

const {
  BULK_LOAD_STATUS,
  BULK_LOAD_PROVIDERS_TYPE,
  BULK_LOAD_CUSTOMERS_TYPE,
} = require('@facturatech/utils/src/constants/general/bulks');

const NotificationsResource = require('../resources/PosFacturatechNotificationsResource');
const BusinessRepository = require('../repositories/BusinessRepository');
const UserRepository = require('../repositories/UserRepository');
const BulksRepository = require('../repositories/BulksRepository');

const PosFacturatechFilesResource = require('../resources/PosFacturatechFilesResource');

const { getPersonCreationMapper } = require('../mappers/UsersMappers');
const { getBulkRetryMapper, getBulkEmailMapper } = require('../mappers/BulksMappers');
const { CSV_CUSTOMER_HEADERS, CSV_PROVIDEERS_HEADERS } = require('../configs/constants');

const MSG_EMAIL_BULKS = {
  [BULK_LOAD_STATUS.ERROR]: {
    message: 'hubo un error al processar tu carga masiva, te devolvimos un csv con detalles del error',
    subject: 'Error carga masiva',
  },
  [BULK_LOAD_STATUS.PARTIAL]: {
    message: 'tu carga se realizó de forma parcial',
    subject: 'Parcial carga masiva',
  },
  [BULK_LOAD_STATUS.SUCCESS]: {
    message: 'tu carga se realizó de forma exitosa',
    subject: 'Exitosa carga masiva',
  },
};

const processRowsSchema = async (originalRecordsArr, schema, bulk, ftechTransactionId) => {
  const peopleArr = [];
  const successRecords = [];
  const failedRecords = [];
  const uniqueValues = {};
  const SOURCE_NAME = 'BULKLOAD';

  info(`[+] ${ftechTransactionId}:processRowsSchema ...`);
  await Bluebird.map(originalRecordsArr, async (record) => {
    if (!uniqueValues[record.nit]) {
      try {
        uniqueValues[record.nit] = true;
        const person = getPersonCreationMapper({ ...record, source: SOURCE_NAME }, bulk.businessId);
        const fiscalCustomAndExchangeInfo = record.fiscal_customs_and_exchange_information || null;
        const obligationsOrResponsibilities = record.obligations_or_responsibilities || null;
        const data = {
          ...record,
          ...person,
          municipality: String(record.municipality),
          verification_digit: String(record.verification_digit),
          identification_type: Number(record.identification_type),
          identification_number: String(record.identification_number),
          comercial_register: String(record.comercial_register),
          tax_details: String(record.tax_details),
          phone: String(record.phone).length < 10 ? null : String(record.phone),
          fiscal_customs_and_exchange_information: fiscalCustomAndExchangeInfo ? JSON.parse(fiscalCustomAndExchangeInfo) : null,
          obligations_or_responsibilities: obligationsOrResponsibilities ? JSON.parse(obligationsOrResponsibilities) : null,
          owner_id: bulk.ownerId,
          user_track_id: bulk.userTrackId,
        };
        await validateSchema(schema, data);
        peopleArr.push(person);
        successRecords.push(record);
      } catch (err) {
        const errorMessage = `Error con el nit: ${record.nit}, error: ${err.message}`;
        failedRecords.push({ ...record, error: errorMessage });
      }
    }
  });

  info('[+] processRowsSchema finished.');

  return {
    peopleArr,
    failedRecords,
    successRecords,
  };
};

const sendEmailRequest = async (payload, toEmail, ccEmail, type, ftechTransactionId) => {
  const sendCC = toEmail !== ccEmail;
  const bcc = sendCC ? [ccEmail] : [];

  const body = {
    ...payload,
    bcc,
  };

  return NotificationsResource.sendBulkEmail(body, type, ftechTransactionId);
};

const updateOnboardingStep = async (business, bulkType, ftechTransactionId) => {
  info(`${updateOnboardingStep.name}:${ftechTransactionId}`);
  const { onboarding } = business;
  if (bulkType === BULK_LOAD_CUSTOMERS_TYPE || bulkType === BULK_LOAD_PROVIDERS_TYPE) {
    const stepName = 'users';
    if (!onboarding.is_onboarding_complete) {
      let subStepName = null;
      if (bulkType === BULK_LOAD_CUSTOMERS_TYPE) subStepName = 'users_shift_list';
      if (bulkType === BULK_LOAD_PROVIDERS_TYPE) subStepName = 'expenses_frequent_payment';
      if (subStepName) {
        const isComplete = true;
        const newOnboarding = await resolveBusinessOnboarding(onboarding, stepName, subStepName, isComplete);
        await BusinessRepository.updateBusinessById({ onboarding: newOnboarding }, business.id, ftechTransactionId);
      }
    }
  }
};

const makePayloadAndSendEmailNotification = async (
  status,
  bulk,
  totalError,
  totalSucces,
  ftechTransactionId,
  urlCsvError = '',
) => {
  const business = await BusinessRepository.getBusinessById(bulk.businessId, ftechTransactionId);
  const user = await UserRepository.findUserById(bulk.userTrackId, ftechTransactionId);
  const owner = await UserRepository.findUserById(bulk.ownerId, ftechTransactionId);

  const toEmail = user.email;
  const ccEmail = owner.email;

  const subject = `${MSG_EMAIL_BULKS[status].subject} - ${bulk.type}`;
  const { message } = MSG_EMAIL_BULKS[status];

  const payload = getBulkEmailMapper(toEmail, subject, message, user, owner, business, totalSucces, totalError, urlCsvError);

  switch (status) {
  case BULK_LOAD_STATUS.PARTIAL:
    await updateOnboardingStep(business, bulk.type, ftechTransactionId);
    const responsePartial = await sendEmailRequest(payload, toEmail, ccEmail, 'BULK_PARTIAL', ftechTransactionId);
    info(responsePartial);
    break;
  case BULK_LOAD_STATUS.ERROR:
    const responseError = await sendEmailRequest(payload, toEmail, ccEmail, 'BULK_ERROR', ftechTransactionId);
    info(responseError);
    break;
  case BULK_LOAD_STATUS.SUCCESS:
    await updateOnboardingStep(business, bulk.type, ftechTransactionId);
    const responseSuccces = await sendEmailRequest(payload, toEmail, ccEmail, 'BULK_SUCCESS', ftechTransactionId);
    info(responseSuccces);
    break;
  default:
    warn('no request email sent!!');
    break;
  }
};

const sendNotificationStatus = async (status, bulk, failedRecords, totalSucces, ftechTransactionId) => {
  info(`${ftechTransactionId}: ${sendNotificationStatus.name}`);
  let urlCsvError = '';

  if (failedRecords.length) {
    let headers = ['error general'];

    if (bulk.type === BULK_LOAD_PROVIDERS_TYPE) headers = [...CSV_PROVIDEERS_HEADERS, 'ERROR'];
    if (bulk.type === BULK_LOAD_CUSTOMERS_TYPE) headers = [...CSV_CUSTOMER_HEADERS, 'ERROR'];

    const csvBuffer = await buildCsvBuffer(failedRecords, headers);
    const formData = new FormData();

    const dateNow = new Date();
    const dateMilliseconds = Date.parse(dateNow);
    formData.append('file', csvBuffer, `fallidos${dateMilliseconds}.csv`);

    const awsFile = await PosFacturatechFilesResource
      .createCustomerBulkLoad(bulk.businessId, bulk.ownerId, formData, ftechTransactionId);

    urlCsvError = awsFile.fullPath;

    const bulkRetryBody = getBulkRetryMapper(bulk, `${MSG_EMAIL_BULKS[status].message}`, urlCsvError);
    await BulksRepository.createBulkRetryFile(bulkRetryBody, ftechTransactionId);
  } else {
    info('skiping build csv failed');
  }
  await makePayloadAndSendEmailNotification(status, bulk, failedRecords.length, totalSucces, ftechTransactionId, urlCsvError);

  return true;
};

module.exports = {
  processRowsSchema,
  sendNotificationStatus,
};
