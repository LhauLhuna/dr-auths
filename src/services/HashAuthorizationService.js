const { notFoundError, conflictError } = require('@facturatech/utils/src/errors/HttpErrorFactory');
const { logger } = require('@facturatech/utils/src/functions/logger');

const { compareSync } = require('bcryptjs');
const { AUTHORIZATION_SECRET_EXPIRATION } = require('../configs');
const UserRepository = require('../repositories/UserRepository');
const UserRoleRepository = require('../repositories/UserRoleRepository');
const JwtHelper = require('../helpers/JwtHelper');

const logName = 'HashAuthorizationService';

const createHashAuthorization = async (body, role, ftechTransactionId) => {
  logger(logName, createHashAuthorization.name, ftechTransactionId, `body: ${JSON.stringify({ body })}`);

  const { user: email, password, authorized_for: authorizedFor } = body;
  const user = await UserRepository.findUserByEmailAndBusinessId(email, ftechTransactionId);

  if (!user) throw notFoundError(`Usuario con email: ${email} no existe`);
  if (!compareSync(password, user.password)) throw conflictError('Contraseña incorrecta');

  const roles = await UserRoleRepository.getUserRolesByPersonId(user.id, ftechTransactionId);
  if (!roles.find((rol) => rol.roleName === role && rol.userStatus === 'ACTIVE')) throw conflictError('Autorización no valida');

  const data = {
    authorized_by_id: +user.id,
    authorized_user_id: authorizedFor,
  };

  const hashAuthorization = await JwtHelper.generateToken(data, AUTHORIZATION_SECRET_EXPIRATION, true);

  return {
    authorization: hashAuthorization,
  };
};

module.exports = {
  createHashAuthorization,
};
