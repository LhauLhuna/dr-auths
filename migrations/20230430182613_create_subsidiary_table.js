const { SUBSIDIARY, BUSINESS } = require('../src/repositories/tables');

exports.up = (knex) => knex.schema.createTable(SUBSIDIARY, (table) => {
  table.bigIncrements('id').primary().index();
  table.string('name').notNullable().index();
  table.string('department_code').notNullable().index();
  table.string('city_code').notNullable().index();
  table.string('department_name').notNullable().index();
  table.string('city_name').notNullable().index();
  table.string('address').notNullable().index();
  table.string('phone').index();
  table.string('email').notNullable().index();
  table.integer('business_id').unsigned().notNullable();
  table.foreign('business_id').references('id').inTable(BUSINESS).onUpdate('CASCADE')
    .onDelete('RESTRICT');
  table.boolean('status').notNullable().default(true).index();
  table.timestamps(true, true);
});

exports.down = (knex) => knex.schema.dropTable(SUBSIDIARY);
