const {
  SUBSIDIARY_USER,
  SUBSIDIARY,
  BUSINESS,
} = require('../src/repositories/tables');

exports.up = (knex) => knex.schema.createTable(SUBSIDIARY_USER, (table) => {
  table.bigInteger('business_id').notNullable().index();
  table.bigInteger('subsidiary_id').notNullable().index();
  table.foreign('subsidiary_id').references('id').inTable(SUBSIDIARY);
  table.bigInteger('user_id').notNullable().index();
  table.boolean('status').notNullable().default(true).index();

  table.foreign('business_id').references('id').inTable(BUSINESS).onUpdate('CASCADE')
    .onDelete('RESTRICT');
  table.unique(['business_id', 'subsidiary_id', 'user_id']);

  table.timestamps(true, true);
});

exports.down = (knex) => knex.schema.dropTable(SUBSIDIARY_USER);
