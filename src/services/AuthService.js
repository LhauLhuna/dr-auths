const { notFoundError, conflictError } = require('@facturatech/utils/src/errors/HttpErrorFactory');
const { logger } = require('@facturatech/utils/src/functions/logger');

const { compareSync } = require('bcryptjs');
const UserRepository = require('../repositories/UserRepository');
const UserLogRepository = require('../repositories/UserLogRepository');
const UserRoleRepository = require('../repositories/UserRoleRepository');

const { encodeUser } = require('../utils/functions');
const { getMatrixRoleValidation } = require('../utils/security');

const logName = 'AuthService';

const login = async (payload, ftechTransactionId) => {
  logger(logName, `${login.name}`, ftechTransactionId, `body: ${JSON.stringify(payload)}`);

  const { email, password, source = null } = payload;
  const user = await UserRepository.findUserByEmailAndBusinessId(email, ftechTransactionId, null, null);

  if (!user) throw notFoundError(`Usuario con email: ${email} no existe`);

  if (!compareSync(password, user.password)) throw conflictError('Contraseña incorrecta');

  const userRole = await UserRoleRepository.findUserRoleBySourceAndUserId(source, +user.id, ftechTransactionId);
  if (!userRole) throw notFoundError(`Usuario con email: ${email} no existe`);

  const userLog = await UserLogRepository.getUserLogByUserIdCreated(+user.id, ftechTransactionId);

  const ownerId = userLog ? userLog.ownerId : +user.id;
  const businessId = userLog ? userLog.userCreatedBusinessId : null;
  const subsidiaryId = userLog ? userLog.userCreatedSubsidiaryId : null;

  return encodeUser({
    ...user, ownerId, businessId, subsidiaryId, area: userRole.area,
  });
};

const getRolesByMs = async (ms, ftechTransactionId) => {
  logger(logName, `${getRolesByMs.name}`, ftechTransactionId, `body: ${ms}`);

  return Object.keys(getMatrixRoleValidation(ms));
};

module.exports = {
  login,
  getRolesByMs,
};
