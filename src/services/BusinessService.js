const { notFoundError } = require('@facturatech/utils/src/errors/HttpErrorFactory');
const { logger } = require('@facturatech/utils/src/functions/logger');

const BusinessRepository = require('../repositories/BusinessRepository');

const logName = 'BusinessService';

const getBusinessByUserId = async (userId, ftechTransactionId) => {
  logger(logName, getBusinessByUserId.name, ftechTransactionId, `user id: ${userId}`);

  const business = await BusinessRepository.getBusinessByUserId(userId, ftechTransactionId);
  if (!business) throw notFoundError('Empresa no encontrada');

  return business;
};

const updateBusinessById = async (body, id, ftechTransactionId) => {
  logger(logName, updateBusinessById.name, ftechTransactionId, `body: ${JSON.stringify(body)}`);

  const business = await BusinessRepository.getBusinessById(id, ftechTransactionId);
  if (!business) throw notFoundError('Empresa no encontrada');

  const represetationTypes = typeof body.representation_types === 'string' ?
    JSON.stringify([body.representation_types]) : body.representation_types;

  return BusinessRepository.updateBusinessById({
    ...body,
    representation_types: represetationTypes,
  }, id, ftechTransactionId);
};

module.exports = {
  getBusinessByUserId,
  updateBusinessById,
};
