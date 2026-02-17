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

const { POS_ROLES } = require('@facturatech/utils/src/constants/security/configRoles');
const [app, server] = require('../../index');

const UserRepository = require('../../src/repositories/UserRepository');

const AuthService = require('../../src/services/AuthService');

const db = require('../../src/utils/db');

const { ROOT_PATH, API_KEY } = require('../../src/configs');

const ftechTransactionId = '50f0e633-5953-471f-9e04-a2b4ebb0b8c3';
const AUTH_HEADER = { 'api-key': API_KEY, [TRANSACTION_ID_HEADER]: ftechTransactionId };

const { fakeUserLoginResponse } = require('../constants/response/UserControllerResponse');

const { fakeLoginPayload, fakeLoginRejectPayload } = require('../constants/request/AuthControllerRequest');

const {
  ROLE,
  USER_LOG,
  USER_ROLE,
  USUARIO,
  PERSONA,
  BUSINESS,
} = require('../../src/repositories/tables');

const JwtHelper = require('../../src/helpers/JwtHelper');

const { token } = require('../constants/BaseConstants');

const {
  rolesTableData,
  usersTableData,
  userLogTableData,
  personasTableData,
  userRoleTableData,
  businessTableData,
} = require('../constants/TablesDataSource');

let sandbox;
chai.use(chaiHttp);

const truncateBasicUserTestTables = async () => {
  await db.raw(`TRUNCATE TABLE ${ROLE} RESTART IDENTITY CASCADE`);
  await db.raw(`TRUNCATE TABLE ${USER_ROLE} RESTART IDENTITY CASCADE`);
  await db.raw(`TRUNCATE TABLE public.${USUARIO} RESTART IDENTITY CASCADE`);
  await db.raw(`TRUNCATE TABLE ${PERSONA} RESTART IDENTITY CASCADE`);
  await db.raw(`TRUNCATE TABLE ${USER_LOG} RESTART IDENTITY CASCADE`);
  await db.raw(`TRUNCATE TABLE ${BUSINESS} RESTART IDENTITY CASCADE`);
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

describe('AuthController - [TEST]', () => {
  after(async () => server.close());
  describe('POST /cms/auth/login', () => {
    beforeEach(async () => {
      sandbox = sinon.createSandbox();
      await loadTestData();
    });

    afterEach(async () => {
      sandbox.restore();
    });

    it('Should throw invalid api key - HTTP-401', async () => {
      const errorMessage = 'invalid api-key';

      const response = await chai.request(app)
        .post(`${ROOT_PATH}/cms/auth/login`)
        .set({ 'api-key': 'invalid' })
        .send(fakeLoginPayload);

      assert.strictEqual(response.status, 401);
      assert.deepStrictEqual(response.body.message, errorMessage);
    });

    it('Should must send api-key - HTTP-400', async () => {
      const errorMessage = 'api-key must be sent';

      const response = await chai.request(app)
        .post(`${ROOT_PATH}/cms/auth/login`)
        .send(fakeLoginPayload);

      assert.strictEqual(response.status, 400);
      assert.deepStrictEqual(response.body.message, errorMessage);
    });

    it('Should be login - HTTP-200', async () => {
      sandbox.stub(JwtHelper, 'generateToken').callsFake(() => new Promise((resolve) => resolve(token)));

      const response = await chai.request(app)
        .post(`${ROOT_PATH}/cms/auth/login`)
        .set(AUTH_HEADER)
        .send(fakeLoginPayload);

      assert.strictEqual(response.status, 200);
      assert.deepStrictEqual(
        {
          ...response.body,
          user: {
            ...response.body.user,
            secondSurname: null,
            createdAt: null,
            updatedAt: null,
          },
        },
        fakeUserLoginResponse,
      );
    });

    it('Should be login, case no log - HTTP-200', async () => {
      sandbox.stub(JwtHelper, 'generateToken').callsFake(() => new Promise((resolve) => resolve(token)));
      await db.raw(`TRUNCATE TABLE ${USER_LOG} RESTART IDENTITY CASCADE`);
      const response = await chai.request(app)
        .post(`${ROOT_PATH}/cms/auth/login`)
        .set(AUTH_HEADER)
        .send(fakeLoginPayload);

      assert.strictEqual(response.status, 200);
      assert.deepStrictEqual(
        {
          ...response.body,
          user: {
            ...response.body.user,
            secondSurname: null,
            createdAt: null,
            updatedAt: null,
          },
        },
        { ...fakeUserLoginResponse, user: { ...fakeUserLoginResponse.user, businessId: null } },
      );
    });

    it('Should get user not found - HTTP-404', async () => {
      const erroMessage = `Usuario con email: ${fakeLoginRejectPayload.email} no existe`;

      const response = await chai.request(app)
        .post(`${ROOT_PATH}/cms/auth/login`)
        .set(AUTH_HEADER)
        .send(fakeLoginRejectPayload);

      assert.strictEqual(response.status, 404);
      assert.strictEqual(response.body.message, erroMessage);
    });

    it('Should get invalid password - HTTP-409', async () => {
      const erroMessage = 'Contraseña incorrecta';

      const response = await chai.request(app)
        .post(`${ROOT_PATH}/cms/auth/login`)
        .set(AUTH_HEADER)
        .send({ ...fakeLoginPayload, password: 'incorrect' });

      assert.strictEqual(response.status, 409);
      assert.strictEqual(response.body.message, erroMessage);
    });

    it('Should get Internal Error - HTTP-500', async () => {
      sandbox.stub(UserRepository, 'findUserByEmailAndBusinessId').rejects();
      const erroMessage = 'Error on login';

      const response = await chai.request(app)
        .post(`${ROOT_PATH}/cms/auth/login`)
        .set(AUTH_HEADER)
        .send(fakeLoginPayload);

      assert.strictEqual(response.status, 500);
      assert.strictEqual(response.body.message, erroMessage);
    });
  });

  describe('GET /cms/auth/roles', () => {
    const msPos = 'POS';

    beforeEach(async () => {
      sandbox = sinon.createSandbox();
      await db.raw(`TRUNCATE TABLE ${ROLE} RESTART IDENTITY CASCADE`);
      await db(ROLE).insert(rolesTableData);
    });

    afterEach(async () => {
      sandbox.restore();
    });

    it('Should return roles by ms logic, case POS - HTTP-200', async () => {
      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/auth/roles/${msPos}`)
        .set(AUTH_HEADER)
        .send();

      assert.strictEqual(response.status, 200);
      assert.deepStrictEqual(response.body, Object.keys(POS_ROLES));
    });

    it('Should get Internal Error - HTTP-500', async () => {
      sandbox.stub(AuthService, 'getRolesByMs').rejects();
      const erroMessage = 'Error on getRolesByMs';

      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/auth/roles/${msPos}`)
        .set(AUTH_HEADER)
        .send();

      assert.strictEqual(response.status, 500);
      assert.strictEqual(response.body.message, erroMessage);
    });
  });

  describe('GET /cms/auth/validate-token', () => {
    beforeEach(async () => {
      sandbox = sinon.createSandbox();
      await loadTestData();
    });

    afterEach(async () => {
      sandbox.restore();
    });

    it('Should return succes validation - HTTP-200', async () => {
      const login = await chai.request(app)
        .post(`${ROOT_PATH}/cms/auth/login`)
        .set(AUTH_HEADER)
        .send(fakeLoginPayload);

      const response = await chai.request(app)
        .post(`${ROOT_PATH}/cms/auth/validate-token`)
        .set(AUTH_HEADER)
        .send({ token: login.body.token });

      assert.strictEqual(response.status, 200);
      assert.deepStrictEqual({
        ...response.body,
        iat: null,
        exp: null,
      }, {
        user: {
          id: '1',
          activeRole: 'super_admin',
          area: 'CLIENTE',
          ownerId: 1,
          businessId: 1,
          subsidiaryId: null,
        },
        iat: null,
        exp: null,
      });
    });

    it('Should get Internal Error - HTTP-500', async () => {
      sandbox.stub(JwtHelper, 'validateToken').rejects();
      const erroMessage = 'Error on validateTokenFtech';

      const response = await chai.request(app)
        .post(`${ROOT_PATH}/cms/auth/validate-token`)
        .set(AUTH_HEADER)
        .send({ token: null });

      assert.strictEqual(response.status, 500);
      assert.strictEqual(response.body.message, erroMessage);
    });
  });

  describe('POST /cms/auth/login', () => {
    beforeEach(async () => {
      sandbox = sinon.createSandbox();
    });

    afterEach(async () => {
      sandbox.restore();
    });

    it('Should get succes message - HTTP-200', async () => {
      const successMessage = 'facturatech-auths - success';
      const response = await chai.request(app)
        .get(`${ROOT_PATH}/health-check`)
        .set(AUTH_HEADER)
        .send();

      assert.strictEqual(response.status, 200);
      assert.deepStrictEqual(response.text, successMessage);
    });

    it('Should get Internal Error - HTTP-500', async () => {
      const errorMessage = 'Internal Server Error';

      const consoleLogStub = sinon.stub(console, 'log');
      consoleLogStub.throws(new Error(errorMessage));

      const response = await chai.request(app)
        .get(`${ROOT_PATH}/health-check`)
        .set(AUTH_HEADER)
        .send({ invalidData: true });

      consoleLogStub.restore();

      assert.strictEqual(response.status, 500);
      assert.strictEqual(response.text, errorMessage);
    });
  });
});
