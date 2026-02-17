const { PROJECT_MANAGEMENT, PERSONA, BUSINESS } = require('../src/repositories/tables');

exports.up = (knex) => knex.schema.createTable(PROJECT_MANAGEMENT, (table) => {
  table.bigInteger('id').primary().unsigned().notNullable();
  table.foreign('id')
    .references('id')
    .inTable(PERSONA)
    .onUpdate('CASCADE')
    .onDelete('RESTRICT');

  table.integer('business_id').unsigned().notNullable();
  table.foreign('business_id').references('id').inTable(BUSINESS).onUpdate('CASCADE')
    .onDelete('RESTRICT');
  table.timestamps(true, true);
});

exports.down = (knex) => knex.schema.dropTable(PROJECT_MANAGEMENT);
