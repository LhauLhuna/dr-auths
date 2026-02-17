const { PASSWORD_RESET } = require('../src/repositories/tables');

exports.up = (knex) => knex.schema.createTable(PASSWORD_RESET, (table) => {
  table.increments('id').primary();
  table.string('email', 320).notNullable();
  table.string('token', 255).notNullable();
  table.boolean('status').defaultTo(true).notNullable();
  table.timestamps(true, true);
});

exports.down = (knex) => knex.schema.dropTable(PASSWORD_RESET);
