const { notFoundError } = require('@facturatech/utils/src/errors/HttpErrorFactory');
const { logger } = require('@facturatech/utils/src/functions/logger');

const BusinessRepository = require('../repositories/BusinessRepository');

const logName = 'OwnerService';

const getOwnerByNit = async (nit, ftechTransactionId) => {
  logger(logName, getOwnerByNit.name, ftechTransactionId, `nit: ${nit}`);

  const user = await BusinessRepository.findOwnerByNit(nit, ftechTransactionId);
  if (!user) throw notFoundError(`usuario con nit: ${nit} no existe`);

  delete user.password;

  return user;
};

module.exports = {
  getOwnerByNit,
};
