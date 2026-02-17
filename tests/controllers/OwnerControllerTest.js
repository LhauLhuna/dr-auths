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

const BusinessRepository = require('../../src/repositories/BusinessRepository');

const db = require('../../src/utils/db');

const {
  rolesTableData,
  usersTableData,
  userLogTableData,
  personasTableData,
  userRoleTableData,
  businessTableData,
} = require('../constants/TablesDataSource');

const { ROOT_PATH, API_KEY } = require('../../src/configs');

const ftechTransactionId = '50f0e633-5953-471f-9e04-a2b4ebb0b8c3';
const AUTH_HEADER = { 'api-key': API_KEY, [TRANSACTION_ID_HEADER]: ftechTransactionId };

const { fakeUserCreateResponse } = require('../constants/response/UserControllerResponse');

const {
  USUARIO,
  ROLE,
  USER_LOG,
  USER_ROLE,
  PERSONA,
  BUSINESS,
  SUBSIDIARY,
} = require('../../src/repositories/tables');

let sandbox;
chai.use(chaiHttp);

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

describe('OwnerController - [TEST]', () => {
  after(async () => server.close());

  describe('GET /owner/nit/:nit', () => {
    const nit = 'nit0001';
    beforeEach(async () => {
      sandbox = sinon.createSandbox();
      await loadTestData();
    });

    afterEach(async () => {
      sandbox.restore();
    });

    it('Should get owner by nit - HTTP-200', async () => {
      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/owner/nit/${nit}`)
        .set(AUTH_HEADER);

      assert.strictEqual(response.status, 200);
      assert.deepStrictEqual(
        {
          ...response.body,
          secondSurname: null,
          ownerId: 1,
          subsidiaryId: null,
          createdAt: null,
          updatedAt: null,
        },
        fakeUserCreateResponse.user,
      );
    });

    it('Should get not found - HTTP-404', async () => {
      const erroMessage = `usuario con nit: ${nit} no existe`;

      await db.raw(`TRUNCATE TABLE public.${USUARIO} RESTART IDENTITY CASCADE`);

      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/owner/nit/${nit}`)
        .set(AUTH_HEADER);

      assert.strictEqual(response.status, 404);
      assert.deepStrictEqual(response.body.message, erroMessage);
    });

    it('Should get Internal Error - HTTP-500', async () => {
      sandbox.stub(BusinessRepository, 'findOwnerByNit').rejects();
      const erroMessage = 'Error on getOwnerByNit';

      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/owner/nit/${nit}`)
        .set(AUTH_HEADER);

      assert.strictEqual(response.status, 500);
      assert.strictEqual(response.body.message, erroMessage);
    });
  });
});
