const { logger } = require('@facturatech/utils/src/functions/logger');

const db = require('../utils/db');
const { ROLE_COLUMNS, USER_ROLE_COLUMNS, USUARIO_COLUMNS, PERSONA_COLUMNS } = require('./columns');
const { ROLE_TYPE, USER_ROLE, USUARIO, PERSONA } = require('./tables');

const logName = 'RoleTypeRepository';

const findUserRoleByUserId = async (id, ftechTransactionId) => {
  logger(logName, findUserRoleByUserId.name, ftechTransactionId, `id: ${id}`);

  return db(ROLE_TYPE).select(USER_ROLE_COLUMNS)
    .where({ [ROLE_COLUMNS.userId]: id })
    .first();
};

const createUserRole = async (body, ftechTransactionId, transaction = null) => {
  logger(logName, createUserRole.name, ftechTransactionId, body);

  const query = db(USER_ROLE)
    .insert(body)
    .returning(USER_ROLE_COLUMNS);

  if (transaction) query.transacting(transaction);

  return query;
};

const getUserRolesByPersonId = async (personId, ftechTransactionId) => {
  logger(logName, getUserRolesByPersonId.name, ftechTransactionId, `personId: ${personId}`);

  const userRoleColumnsResponse = [
    'user_role.status',
    'user_role.role_name AS roleName',
    'user_role.persona_id AS personaId',
    'user_role.created_at AS createdAt',
    'user_role.updated_at AS updatedAt',
  ];

  const userColumnsResponse = [
    'user.id',
    'user.status AS userStatus',
  ];

  return db(USER_ROLE)
    .select([...userColumnsResponse, ...userRoleColumnsResponse])
    .join(USUARIO, USUARIO_COLUMNS.id, USER_ROLE_COLUMNS.personaId)
    .where(USER_ROLE_COLUMNS.personaId, personId);
};

const findUserRoleBySourceAndUserId = async (source, userId, ftechTransactionId) => {
  logger(logName, findUserRoleBySourceAndUserId.name, ftechTransactionId, JSON.stringify({ source, userId }));

  return db(USER_ROLE).select(USER_ROLE_COLUMNS)
    .where(USER_ROLE_COLUMNS.source, source)
    .andWhere(USER_ROLE_COLUMNS.personaId, userId)
    .first();
};

const findUserRolesBySourceAndFilters = async (source, queryParams, ftechTransactionId) => {
  logger(logName, findUserRolesBySourceAndFilters.name, ftechTransactionId, `args: ${queryParams}`);

  const { area = null, name = null, facturatechIds = null } = queryParams;

  const userRoleColumnsResponse = [
    'user_role.source',
    'user_role.role_name AS roleName',
  ];

  const userColumnsResponse = [
    'user.email',
    'user.facturatech_id AS facturatechId',
  ];

  const personColumnsResponse = [
    'persona.id AS personId',
    'persona.first_name AS firstName',
    'persona.last_name AS lastName',
    'persona.surname',
    'persona.second_surname AS secondSurname',
    'persona.status AS status',
    'persona.nit AS nit',
  ];

  const query = db(USER_ROLE)
    .select([...userRoleColumnsResponse, ...personColumnsResponse, ...userColumnsResponse])
    .join(USUARIO, USUARIO_COLUMNS.id, USER_ROLE_COLUMNS.personaId)
    .join(PERSONA, PERSONA_COLUMNS.id, USUARIO_COLUMNS.id)
    .where('user_role.source', source)
    .where(PERSONA_COLUMNS.status, 'ACTIVE');

  if (area) query.where(USER_ROLE_COLUMNS.area, area);
  if (facturatechIds) {
    const ids = facturatechIds.split(',').map(Number);
    query.whereIn(USUARIO_COLUMNS.facturatechId, ids);
  }
  if (name) {
    query.andWhere(PERSONA_COLUMNS.firstName, 'ilike', `%${name}%`);
    query.orWhere(PERSONA_COLUMNS.surname, 'ilike', `%${name}%`);
    query.orWhere(PERSONA_COLUMNS.secondSurname, 'ilike', `%${name}%`);
    query.orWhere(PERSONA_COLUMNS.lastName, 'ilike', `%${name}%`);
  }

  return query;
};

const createBatchUsersRole = async (users, transaction, ftechTransacionId) => {
  logger(logName, createBatchUsersRole.name, ftechTransacionId, `total records: ${users.length}`);

  return db.batchInsert(USER_ROLE, users, users.length)
    .returning(USER_ROLE_COLUMNS)
    .transacting(transaction);
};

module.exports = {
  findUserRoleByUserId,
  createUserRole,
  getUserRolesByPersonId,
  findUserRoleBySourceAndUserId,
  findUserRolesBySourceAndFilters,
  createBatchUsersRole,
};
