const Bluebird = require('bluebird');

const { error, warn, info } = require('@facturatech/utils/src/logger/index').getLogger();
const { buildFromCsvAndGetJsonFormat } = require('@facturatech/utils/src/csvBuilders/buildFromCsv');

const {
  BULK_LOAD_STATUS,
  BULK_LOAD_PROVIDERS_TYPE,
  BULK_LOAD_CUSTOMERS_TYPE,
} = require('@facturatech/utils/src/constants/general/bulks');

const { sendNotificationStatus } = require('../utils/bulkFunctions');
const { processCustomerBulk } = require('./customersBulksTask');
const { processProvideerBulk } = require('./providersBulksTask');

const BulksRepository = require('../repositories/BulksRepository');
const PosFacturatechFilesResource = require('../resources/PosFacturatechFilesResource');

const { CSV_CUSTOMER_HEADERS, CSV_PROVIDEERS_HEADERS } = require('../configs/constants');

const processBulk = async (bulk, csvFile, ftechTransactionId) => {
  let responseProcess = null;
  let jsonData = [];

  switch (bulk.type) {
  case BULK_LOAD_PROVIDERS_TYPE:
    jsonData = await buildFromCsvAndGetJsonFormat(csvFile, CSV_PROVIDEERS_HEADERS);
    responseProcess = await processProvideerBulk(jsonData, bulk, ftechTransactionId);
    break;
  case BULK_LOAD_CUSTOMERS_TYPE:
    jsonData = await buildFromCsvAndGetJsonFormat(csvFile, CSV_CUSTOMER_HEADERS);
    responseProcess = await processCustomerBulk(jsonData, bulk, ftechTransactionId);
    break;
  default:
    warn(`skiping bulk load ... bulk load type not match with rule to process, actual type: ${bulk.type}`);
    break;
  }

  return { ...responseProcess, jsonData };
};

const updateBulkStatusAndSendNotification = async (
  bulk,
  successRecords,
  failedRecords,
  ftechTransactionId,
  errorMessage = '',
) => {
  const methodName = updateBulkStatusAndSendNotification.name;

  if (errorMessage) error(`Falló ${errorMessage}`);

  if (failedRecords.length > 0 && successRecords.length > 0) {
    await BulksRepository.updateBulkLoadById(bulk.id, { status: BULK_LOAD_STATUS.PARTIAL }, ftechTransactionId);
    warn(`[+] ${methodName}: BULK ${bulk.type} - ${bulk.id} ${BULK_LOAD_STATUS.PARTIAL} PROCESSED!`);
    await sendNotificationStatus(BULK_LOAD_STATUS.PARTIAL, bulk, failedRecords, successRecords.length, ftechTransactionId);
  } else if (!successRecords.length && failedRecords.length > 0) {
    await BulksRepository
      .updateBulkLoadById(bulk.id, { message: errorMessage, status: BULK_LOAD_STATUS.ERROR }, ftechTransactionId);
    error(`[-] ${methodName}: BULK ${bulk.type} - ${bulk.id} ${BULK_LOAD_STATUS.ERROR} PROCESSED!`);
    await sendNotificationStatus(BULK_LOAD_STATUS.ERROR, bulk, failedRecords, successRecords.length, ftechTransactionId);
  } else if (successRecords.length) {
    await BulksRepository.updateBulkLoadById(bulk.id, { status: BULK_LOAD_STATUS.SUCCESS }, ftechTransactionId);
    info(`[+] ${methodName}: BULK ${bulk.type} - ${bulk.id} ${BULK_LOAD_STATUS.SUCCESS} PROCESSED!`);
    await sendNotificationStatus(BULK_LOAD_STATUS.SUCCESS, bulk, failedRecords, successRecords.length, ftechTransactionId);
  } else {
    await BulksRepository
      .updateBulkLoadById(bulk.id, { message: errorMessage, status: BULK_LOAD_STATUS.ERROR }, ftechTransactionId);
    error(`[-] ${methodName}: BULK ${bulk.type} - ${bulk.id} ${BULK_LOAD_STATUS.ERROR} PROCESSED!`);
    await sendNotificationStatus(BULK_LOAD_STATUS.ERROR, bulk, failedRecords, successRecords.length, ftechTransactionId);
  }
};

const runWorker = async () => {
  const pendingBulks = await BulksRepository.getPendingBulks('getting pending bulk files...');
  if (pendingBulks.length === 0) {
    warn('[-] ### No hay bulks pendientes de procesar ...');

    return;
  }

  info(`${runWorker.name}: Procesando ${pendingBulks.length} bulks pendientes...`);
  const successRecords = [];
  const failedRecords = [];

  await Bluebird.map(pendingBulks, async (bulk) => {
    info(`${runWorker.name}: Iniciando carga ${bulk.type} BULK - ID: ${bulk.id}, ID del negocio: ${bulk.businessId} <==`);
    const ftechTransactionId = `bulk-negocio:${bulk.businessId}`;
    try {
      await BulksRepository.updateBulkLoadById(bulk.id, { status: BULK_LOAD_STATUS.RUNNING }, ftechTransactionId);
      const data = await PosFacturatechFilesResource.getAxiosCustomUrl(bulk.path, ftechTransactionId, `bulk.id ${bulk.id}`);
      if (!data) {
        const msgError = '¡No se pudo procesar, archivo faltante!';
        await updateBulkStatusAndSendNotification(bulk, successRecords, failedRecords, ftechTransactionId, msgError);

        return;
      }
      const csvFile = Buffer.from(data);
      const bulkProcessed = await processBulk(bulk, csvFile, ftechTransactionId);
      failedRecords.push(...bulkProcessed.failedRecords);
      successRecords.push(...bulkProcessed.successRecords);
      await updateBulkStatusAndSendNotification(bulk, successRecords, failedRecords, ftechTransactionId, '');
    } catch (err) {
      await updateBulkStatusAndSendNotification(bulk, successRecords, failedRecords, ftechTransactionId, err.message);
    }
  }, { concurrency: 1 });
};

module.exports = {
  runWorker,
};
