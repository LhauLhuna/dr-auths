const { USUARIO_STAFF, PERSONA, BUSINESS } = require('../src/repositories/tables');

exports.up = (knex) => knex.schema.createTable(USUARIO_STAFF, (table) => {
  table.bigInteger('id').primary().unsigned().notNullable();
  table.integer('business_id').unsigned().notNullable();
  table.integer('owner_id').unsigned().notNullable();
  table.timestamps(true, true);

  table.foreign('id').references('id').inTable(PERSONA).onUpdate('CASCADE').onDelete('RESTRICT');
  table.foreign('business_id').references('id').inTable(BUSINESS).onUpdate('CASCADE').onDelete('RESTRICT');
  table.foreign('owner_id').references('id').inTable(PERSONA).onUpdate('CASCADE').onDelete('RESTRICT');
});

exports.down = (knex) => knex.schema.dropTable(USUARIO_STAFF);
