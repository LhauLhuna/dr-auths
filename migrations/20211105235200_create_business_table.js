const { BUSINESS } = require('../src/repositories/tables');

exports.up = (knex) => knex.schema.createTable(BUSINESS, (table) => {
  table.bigIncrements('id').primary().index();
  table.string('logo').nullable().defaultTo(null);
  table.enum('person_type', [1, 2]).nullable();
  table.string('document_type').notNullable().index();
  table.string('nit').notNullable().unique().index();
  table.string('verification_digit').nullable().defaultTo(null);
  table.string('first_name').nullable();
  table.string('second_name').nullable();
  table.string('surname').nullable();
  table.string('second_surname').nullable();
  table.string('business_name').nullable();
  table.string('trade_name').nullable().defaultTo(null);
  table.string('country').notNullable().defaultTo('CO').index();
  table.string('address').nullable();
  table.string('department').nullable();
  table.string('municipality').nullable();
  table.string('zip_code').nullable().defaultTo(null);
  table.string('rut_name').nullable();
  table.string('ciiu_code').nullable();
  table.string('commercial_registration').nullable();
  table.integer('sector_id').nullable().defaultTo(null);
  table.integer('decimal_precision').nullable().defaultTo(null);
  table.boolean('multi_currency').nullable().defaultTo(false);
  table.string('tax_details_code').nullable().defaultTo(null);
  table.specificType('representation_types', 'text[]').nullable().defaultTo(null);
  table.boolean('status').nullable().defaultTo(true);
  table.timestamps(true, true);
});

exports.down = (knex) => knex.schema.dropTable(BUSINESS);
