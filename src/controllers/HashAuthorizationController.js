const { getTransactionId } = require('@facturatech/middlewares/src/TransactionIdMiddleware');
const { errorHandler } = require('@facturatech/utils/src/handlers/ErrorHandler');
const { validateSchema } = require('@facturatech/utils/src/functions/schemas');
const { loggerDefault } = require('@facturatech/utils/src/functions/logger');

const { hashAuthorizationSchema } = require('../schemas/AuthorizationSchema');
const HashAuthorizationService = require('../services/HashAuthorizationService');

const logName = 'HashAuthorizationController';

const createHashAuthorization = async (req, res, next) => {
  const ftechTransactionId = getTransactionId(req);
  loggerDefault(logName, createHashAuthorization.name, req, ftechTransactionId);

  try {
    const { role = 'super_admin' } = req.params;
    const dataValidated = await validateSchema(hashAuthorizationSchema, req.body);
    const response = await HashAuthorizationService.createHashAuthorization(dataValidated, role, ftechTransactionId);

    return res.status(201).send(response);
  } catch (err) {
    return next(errorHandler(err, `Error on ${createHashAuthorization.name}`));
  }
};

module.exports = {
  createHashAuthorization,
};
