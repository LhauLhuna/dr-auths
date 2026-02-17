const { ROLES } = require('@facturatech/utils/src/constants/security/roles');
const { ROLE } = require('../src/repositories/tables');

exports.seed = async (knex) => {
  const roles = Object.keys(ROLES).map((role) => ({ name: role.toLowerCase() }));

  await knex(ROLE).del();
  await knex(ROLE).insert(roles);
};
