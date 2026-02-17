const { getTransactionId } = require('@facturatech/middlewares/src/TransactionIdMiddleware');
const { errorHandler } = require('@facturatech/utils/src/handlers/ErrorHandler');
const { loggerDefault } = require('@facturatech/utils/src/functions/logger');

const OwnerService = require('../services/OwnerService');

const logName = 'UserController';

const getOwnerByNit = async (req, res, next) => {
  const ftechTransactionId = getTransactionId(req);
  loggerDefault(logName, getOwnerByNit.name, req, ftechTransactionId);
  const { nit = null } = req.params;
  try {
    const response = await OwnerService.getOwnerByNit(nit, ftechTransactionId);

    return res.send(response);
  } catch (err) {
    return next(errorHandler(err, `Error on ${getOwnerByNit.name}`));
  }
};

module.exports = {
  getOwnerByNit,
};
