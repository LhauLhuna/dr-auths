const { PERSONA, BUSINESS } = require('../src/repositories/tables');

exports.up = (knex) => knex.schema.createTable(PERSONA, (table) => {
  table.bigIncrements('id').primary().index();
  table.string('nit').notNullable().index();

  table.string('first_name', 80).nullable();
  table.string('last_name', 80).nullable();
  table.string('surname', 80).nullable();
  table.string('second_surname', 80).nullable();

  table.integer('person_type').nullable();
  table.string('country', 80).nullable();
  table.string('department', 80).nullable();
  table.string('municipality', 80).nullable();
  table.string('city', 80).nullable();
  table.string('address', 120).nullable();
  table.string('zip_code', 10).nullable();
  table.string('email', 320).notNullable().index();
  table.string('phone', 20).nullable().index();
  table.string('cell_phone', 20).nullable().index();
  table.string('source', 20).notNullable().index();
  table.integer('business_id').unsigned().notNullable();

  table.foreign('business_id').references('id').inTable(BUSINESS).onUpdate('CASCADE')
    .onDelete('RESTRICT');

  table.string('status', 40).defaultTo('ACTIVE').notNullable();

  table.unique(['business_id', 'nit']);

  table.timestamps(true, true);
});

exports.down = (knex) => knex.schema.dropTable(PERSONA);
