const { ROLES } = require('@facturatech/utils/src/constants/security/roles');
const { USUARIO, PERSONA, BUSINESS } = require('../src/repositories/tables');

exports.up = (knex) => knex.schema.createTable(USUARIO, (table) => {
  table.bigIncrements('id').primary().index();

  table.string('nit').notNullable().index();
  table.string('cell_phone').notNullable();
  table.string('email', 320).unique().notNullable().index();
  table.string('password').nullable().defaultTo(null);
  table.string('picture', 600).nullable().defaultTo(null);
  table.string('active_role').notNullable().defaultTo(ROLES.guest);
  table.bigInteger('facturatech_id').nullable().defaultTo(null);
  table.integer('business_id').unsigned().notNullable();
  table.foreign('business_id').references('id').inTable(BUSINESS).onUpdate('CASCADE')
    .onDelete('RESTRICT');

  table.string('status', 40).defaultTo('ACTIVE').notNullable();

  table
    .foreign('id')
    .references('id')
    .inTable(PERSONA)
    .onUpdate('CASCADE')
    .onDelete('RESTRICT');

  table.unique(['business_id', 'nit']);

  table.timestamps(true, true);
});

exports.down = (knex) => knex.schema.dropTable(USUARIO);
