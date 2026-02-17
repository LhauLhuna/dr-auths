const { assert } = require('chai');
const {
  describe,
  it,
  beforeEach,
  after,
  afterEach,
} = require('mocha');
const { TRANSACTION_ID_HEADER } = require('@facturatech/middlewares/src/TransactionIdMiddleware');
const chai = require('chai');
const sinon = require('sinon');
const chaiHttp = require('chai-http');
const util = require('util');

const [app, server] = require('../../../index');
const { ROOT_PATH, API_KEY } = require('../../../src/configs');
const db = require('../../../src/utils/db');
const {
  USUARIO, PERSONA, USER_LOG, BUSINESS, SUBSIDIARY,
} = require('../../../src/repositories/tables');

const {
  usersTableData,
  userLogTableData,
  personasTableData,
  businessTableData,
} = require('../../constants/TablesDataSource');
const { fakeUserByIdResponse } = require('../../constants/response/UserControllerResponse');
const UserRepository = require('../../../src/repositories/UserRepository');

const ftechTransactionId = '50f0e633-5953-471f-9e04-a2b4ebb0b8c3';
const AUTH_HEADER = { 'api-key': API_KEY, [TRANSACTION_ID_HEADER]: ftechTransactionId };

let sandbox;
chai.use(chaiHttp);

describe('get user by id and business id', () => {
  const API_ROUTE = `${ROOT_PATH}/cms/user/%s/businesses/%s`;

  beforeEach(async () => {
    sandbox = sinon.createSandbox();

    await db.raw(`TRUNCATE TABLE public.${USUARIO} RESTART IDENTITY CASCADE`);
    await db.raw(`TRUNCATE TABLE ${PERSONA} RESTART IDENTITY CASCADE`);
    await db.raw(`TRUNCATE TABLE ${USER_LOG} RESTART IDENTITY CASCADE`);
    await db.raw(`TRUNCATE TABLE ${BUSINESS} RESTART IDENTITY CASCADE`);
    await db.raw(`TRUNCATE TABLE ${SUBSIDIARY} RESTART IDENTITY CASCADE`);

    await db(BUSINESS).insert(businessTableData);
    await db(PERSONA).insert(personasTableData);
    await db(USUARIO).insert(usersTableData);
    await db(USER_LOG).insert(userLogTableData);
  });

  afterEach(async () => {
    sandbox.restore();
  });

  after(async () => server.close());

  it('Should get user by id and business id - HTTP-200', async () => {
    const userId = 1;
    const businessId = 1;
    const response = await chai.request(app)
      .get(util.format(API_ROUTE, userId, businessId))
      .set(AUTH_HEADER);

    assert.strictEqual(response.status, 200);
    assert.deepStrictEqual(
      {
        ...response.body,
        createdAt: null,
        updatedAt: null,
      },
      fakeUserByIdResponse,
    );
  });

  it('Should get not found  - HTTP-404', async () => {
    const userId = 1;
    const businessId = 5;
    const response = await chai.request(app)
      .get(util.format(API_ROUTE, userId, businessId))
      .set(AUTH_HEADER);

    assert.strictEqual(response.status, 404);
    assert.strictEqual(response.body.message, `Usuario con id: ${userId} no existe`);
  });

  it('Should get Internal Error - HTTP-500', async () => {
    sandbox.stub(UserRepository, 'findUserByIdAndBusinessId').rejects();
    const userId = 1;
    const businessId = 5;
    const erroMessage = 'Error on getUserByIdAndBusinessId';

    const response = await chai.request(app)
      .get(util.format(API_ROUTE, userId, businessId))
      .set(AUTH_HEADER);

    assert.strictEqual(response.status, 500);
    assert.strictEqual(response.body.message, erroMessage);
  });
});
