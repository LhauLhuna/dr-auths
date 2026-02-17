const { BULK_LOAD_FILES } = require('../src/repositories/tables');

exports.up = (knex) => knex.schema.createTable(BULK_LOAD_FILES, (table) => {
  table.bigIncrements('id').primary();
  table.string('path').nullable();
  table.bigInteger('business_id').notNullable().index();
  table.bigInteger('owner_id').notNullable().index();
  table.integer('user_track_id').notNullable().index();
  table.string('status').nullable().defaultTo('PENDING').index();
  table.string('type').notNullable();
  table.string('message').nullable();
  table.timestamps(true, true);
});

exports.down = (knex) => knex.schema.dropTable(BULK_LOAD_FILES);
