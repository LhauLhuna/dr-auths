const { USER_LOG } = require('../src/repositories/tables');
const { USER_LOG_COLUMNS } = require('../src/repositories/columns');

exports.up = (knex) => knex.schema.createTable(USER_LOG, (table) => {
  table.increments(USER_LOG_COLUMNS.id).primary();
  table.integer(USER_LOG_COLUMNS.ownerId).notNullable(); // dueño
  table.integer(USER_LOG_COLUMNS.idWhoCreateId).notNullable();
  table.integer(USER_LOG_COLUMNS.userIdCreated).notNullable();
  table.string(USER_LOG_COLUMNS.roleWhoCreate).nullable();
  table.string(USER_LOG_COLUMNS.roleCreated).notNullable();
  table.integer(USER_LOG_COLUMNS.userCreatedBusinessId).notNullable();
  table.boolean(USER_LOG_COLUMNS.isOwner).notNullable().defaultTo(false);
  table.integer(USER_LOG_COLUMNS.userCreatedSubsidiaryId).nullable();
  table.timestamps(true, true);
});

exports.down = (knex) => knex.schema.dropTable(USER_LOG);
