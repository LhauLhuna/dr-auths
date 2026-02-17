const { TRANSACTION_ID_HEADER } = require('@facturatech/middlewares').TransactionIdMiddleware;
const assert = require('assert');
const chai = require('chai');
const sinon = require('sinon');
const chaiHttp = require('chai-http');

const {
  describe,
  afterEach,
  beforeEach,
  it,
  after,
} = require('mocha');

const [app, server] = require('../../index');

// Repositories
const UserRepository = require('../../src/repositories/UserRepository');

const db = require('../../src/utils/db');

const JwtHelper = require('../../src/helpers/JwtHelper');

const {
  rolesTableData,
  usersTableData,
  userLogTableData,
  personasTableData,
  userRoleTableData,
  businessTableData,
} = require('../constants/TablesDataSource');

const {
  ROOT_PATH,
  API_KEY,
} = require('../../src/configs');

const ftechTransactionId = '50f0e633-5953-471f-9e04-a2b4ebb0b8c3';
const AUTH_HEADER = { 'api-key': API_KEY, [TRANSACTION_ID_HEADER]: ftechTransactionId };

const {
  USUARIO,
  ROLE,
  USER_LOG,
  USER_ROLE,
  PERSONA,
  BUSINESS,
  SUBSIDIARY,
} = require('../../src/repositories/tables');

const { hashAuthorization } = require('../constants/BaseConstants');

let sandbox;
chai.use(chaiHttp);

const {
  fakePayloadHashAuthorization,
} = require('../constants/request/HashAutorizationRequest');

const truncateBasicUserTestTables = async () => {
  await db.raw(`TRUNCATE TABLE ${ROLE} RESTART IDENTITY CASCADE`);
  await db.raw(`TRUNCATE TABLE ${USER_ROLE} RESTART IDENTITY CASCADE`);
  await db.raw(`TRUNCATE TABLE public.${USUARIO} RESTART IDENTITY CASCADE`);
  await db.raw(`TRUNCATE TABLE ${PERSONA} RESTART IDENTITY CASCADE`);
  await db.raw(`TRUNCATE TABLE ${USER_LOG} RESTART IDENTITY CASCADE`);
  await db.raw(`TRUNCATE TABLE ${BUSINESS} RESTART IDENTITY CASCADE`);
  await db.raw(`TRUNCATE TABLE ${SUBSIDIARY} RESTART IDENTITY CASCADE`);
};

const loadTestData = async () => {
  await truncateBasicUserTestTables();

  await db(ROLE).insert(rolesTableData);
  await db(BUSINESS).insert(businessTableData);
  await db(PERSONA).insert(personasTableData);
  await db(USUARIO).insert(usersTableData);
  await db(USER_ROLE).insert(userRoleTableData);
  await db(USER_LOG).insert(userLogTableData);
};

describe('HashAuthorizationController - [TEST]', () => {
  after(async () => server.close());
  describe('POST /cms/hash-authorization/role/:role', () => {
    const role = 'gerente';
    beforeEach(async () => {
      sandbox = sinon.createSandbox();
      await loadTestData();
    });

    afterEach(async () => {
      sandbox.restore();
      await truncateBasicUserTestTables();
    });

    it('Should create hash authorization - HTTP-201', async () => {
      const expectedHash = hashAuthorization;

      sandbox.stub(JwtHelper, 'generateToken').callsFake(() => new Promise((resolve) => resolve(expectedHash)));

      const response = await chai.request(app)
        .post(`${ROOT_PATH}/cms/hash-authorization/role/${role}`)
        .set(AUTH_HEADER)
        .send(fakePayloadHashAuthorization);

      assert.strictEqual(response.status, 201);
      assert.strictEqual(response.body.authorization, expectedHash);
    });

    it('Should get not found email - HTTP-404', async () => {
      const incorrectPayload = { ...fakePayloadHashAuthorization, user: 'lalala@lulu.lo' };
      const errorMessage = `Usuario con email: ${incorrectPayload.user} no existe`;

      const response = await chai.request(app)
        .post(`${ROOT_PATH}/cms/hash-authorization/role/${role}`)
        .set(AUTH_HEADER)
        .send(incorrectPayload);

      assert.strictEqual(response.status, 404);
      assert.deepStrictEqual(response.body.message, errorMessage);
    });

    it('Should get Internal Error - HTTP-500', async () => {
      sandbox.stub(UserRepository, 'findUserByEmailAndBusinessId').rejects();
      const erroMessage = 'Error on createHashAuthorization';

      const response = await chai.request(app)
        .post(`${ROOT_PATH}/cms/hash-authorization/role/${role}`)
        .set(AUTH_HEADER)
        .send(fakePayloadHashAuthorization);

      assert.strictEqual(response.status, 500);
      assert.strictEqual(response.body.message, erroMessage);
    });
  });
});
