const { USER_ROLE, ROLE, PERSONA } = require('../src/repositories/tables');
const { SOURCES_WHITE_LIST } = require('../src/configs/constants');

exports.up = (knex) => knex.schema.createTable(USER_ROLE, (table) => {
  table.bigIncrements('id').primary().unsigned().notNullable();
  table.string('role_name', 45).notNullable();
  table.integer('persona_id').notNullable();
  table.string('area', 45).notNullable().defaultTo('CLIENTE');
  table.string('source', 45).notNullable().defaultTo(SOURCES_WHITE_LIST.POS);

  table.foreign('persona_id')
    .references('id')
    .inTable(PERSONA)
    .onUpdate('CASCADE')
    .onDelete('RESTRICT');

  table.foreign('role_name')
    .references('name')
    .inTable(ROLE)
    .onUpdate('CASCADE')
    .onDelete('RESTRICT');

  table.unique(['role_name', 'persona_id', 'area', 'source']);
  table.boolean('status').defaultTo(true).notNullable();
  table.timestamps(true, true);
});

exports.down = (knex) => knex.schema.dropTable(USER_ROLE);
