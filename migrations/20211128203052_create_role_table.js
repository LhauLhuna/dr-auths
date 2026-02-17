const { ROLE } = require('../src/repositories/tables');

exports.up = (knex) => knex.schema.createTable(ROLE, (table) => {
  table.increments('id').primary();
  table.string('name', 45).unique().notNullable();
  table.boolean('status').defaultTo(true).notNullable();
  table.timestamps(true, true);
});

exports.down = (knex) => knex.schema.dropTable(ROLE);
