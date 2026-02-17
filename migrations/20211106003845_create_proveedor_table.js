const { PROVEEDOR, PERSONA, BUSINESS } = require('../src/repositories/tables');

exports.up = (knex) => knex.schema.createTable(PROVEEDOR, (table) => {
  table.bigInteger('id').primary().notNullable().index();

  table.string('nit').nullable().index();
  table.string('business_name').nullable();

  table.string('identification_type').notNullable();
  table.string('identification_number').notNullable();
  table.string('verification_digit').nullable();
  table.string('tax_details').notNullable();
  table.string('accounts_receivable').nullable();
  table.string('accounts_payable').nullable();
  table.integer('payment_terms_id').nullable();

  table.specificType('obligations_or_responsibilities', 'text[]').nullable().defaultTo(null).index();

  table.foreign('id')
    .references('id')
    .inTable(PERSONA)
    .onUpdate('CASCADE')
    .onDelete('RESTRICT');

  table.integer('business_id').unsigned().notNullable();

  table.foreign('business_id').references('id').inTable(BUSINESS).onUpdate('CASCADE')
    .onDelete('RESTRICT');

  table.unique(['business_id', 'nit']);

  table.string('status', 40).defaultTo('ACTIVE').notNullable();

  table.timestamps(true, true);
});

exports.down = (knex) => knex.schema.dropTable(PROVEEDOR);
