const { BULK_LOAD_RETRIES_FILES, BULK_LOAD_FILES } = require('../src/repositories/tables');

exports.up = (knex) => knex.schema.createTable(BULK_LOAD_RETRIES_FILES, (table) => {
  table.bigIncrements('id').primary();
  table.bigInteger('bulk_id').notNullable().index();
  table.string('path').nullable();
  table.bigInteger('business_id').notNullable().index();
  table.bigInteger('owner_id').notNullable().index();
  table.integer('user_track_id').nullable().index();
  table.string('status').nullable().defaultTo('PENDING_SEND_TO_PARTNER').index();
  table.foreign('bulk_id')
    .references('id')
    .inTable(BULK_LOAD_FILES)
    .onUpdate('CASCADE')
    .onDelete('RESTRICT');
  table.string('type').notNullable();
  table.string('message').nullable();
  table.timestamps(true, true);
});

exports.down = (knex) => knex.schema.dropTable(BULK_LOAD_RETRIES_FILES);
