const { errorHandler } = require('@facturatech/utils/src/handlers/ErrorHandler');
const { getTransactionId } = require('@facturatech/middlewares/src/TransactionIdMiddleware');

const { validateSchema } = require('@facturatech/utils/src/functions/schemas');
const { loggerDefault } = require('@facturatech/utils/src/functions/logger');

const { validateToken } = require('../helpers/JwtHelper');
const { loginSchema } = require('../schemas/UserSchema');

const AuthService = require('../services/AuthService');

const logName = 'AuthController';

const login = async (req, res, next) => {
  const ftechTransactionId = getTransactionId(req);
  loggerDefault(logName, `${login.name}`, req, ftechTransactionId);
  try {
    const payload = await validateSchema(loginSchema, req.body);
    const response = await AuthService.login(payload, ftechTransactionId);

    return res.send(response);
  } catch (err) {
    return next(errorHandler(err, `Error on ${login.name}`));
  }
};

const validateTokenFtech = async (req, res, next) => {
  const ftechTransactionId = getTransactionId(req);
  loggerDefault(logName, `${validateTokenFtech.name}`, req, ftechTransactionId);
  const { body: { token } } = req;
  try {
    const response = await validateToken(token);

    return res.send(response);
  } catch (err) {
    return next(errorHandler(err, `Error on ${validateTokenFtech.name}`));
  }
};

const getRolesByMs = async (req, res, next) => {
  const ftechTransactionId = getTransactionId(req);
  loggerDefault(logName, `${getRolesByMs.name}`, req, ftechTransactionId);
  const { ms_role: msRole = 'FACTURATECH' } = req.params;
  try {
    const response = await AuthService.getRolesByMs(msRole, ftechTransactionId);

    return res.send(response);
  } catch (err) {
    return next(errorHandler(err, `Error on ${getRolesByMs.name}`));
  }
};

module.exports = {
  login,
  validateTokenFtech,
  getRolesByMs,
};
