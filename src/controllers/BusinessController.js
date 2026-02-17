const { errorHandler } = require('@facturatech/utils/src/handlers/ErrorHandler');
const { getTransactionId } = require('@facturatech/middlewares/src/TransactionIdMiddleware');

const { validateSchema } = require('@facturatech/utils/src/functions/schemas');
const { loggerDefault } = require('@facturatech/utils/src/functions/logger');

const BusinessService = require('../services/BusinessService');

const { businessUpdateSchema } = require('../schemas/BusinessSchema');

const logName = 'BusinessController';

const getBusinessByUserId = async (req, res, next) => {
  const ftechTransactionId = getTransactionId(req);
  loggerDefault(logName, getBusinessByUserId.name, req, ftechTransactionId);
  const { id: userId } = req.params;
  try {
    const response = await BusinessService.getBusinessByUserId(userId, ftechTransactionId);

    return res.send(response);
  } catch (err) {
    return next(errorHandler(err, `Error on ${getBusinessByUserId.name}`));
  }
};

const updateBusinessById = async (req, res, next) => {
  const ftechTransactionId = getTransactionId(req);
  loggerDefault(logName, updateBusinessById.name, req, ftechTransactionId);
  const { id: businessId } = req.params;
  try {
    const body = await validateSchema(businessUpdateSchema, req.body);
    const [response] = await BusinessService.updateBusinessById(body, businessId, ftechTransactionId);

    return res.send(response);
  } catch (err) {
    return next(errorHandler(err, `Error on ${updateBusinessById.name}`));
  }
};

module.exports = {
  getBusinessByUserId,
  updateBusinessById,
};
