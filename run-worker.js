const cron = require('node-cron');

if (process.env.APP_ENV !== 'production') {
  require('dotenv').config();
}

const { error, warn, info } = require('@facturatech/utils/src/logger').getLogger();

const { WORKER_SCHEDULE_TIME } = require('./src/configs');

const { runWorker } = require('./src/worker');

let isProcessing = false;

info('[+] ### Iniciando worker ... [OK]');

cron.schedule(WORKER_SCHEDULE_TIME, async () => {
  if (!isProcessing) {
    isProcessing = true;
    try {
      await runWorker();
    } catch (err) {
      error('[-] Error en el procesamiento:', err);
    } finally {
      isProcessing = false;
      info('[+] Procesamiento completo ... [OK]');
    }
  } else {
    warn('[+] La tarea está en proceso. Esperando a que termine ... working');
  }
});
