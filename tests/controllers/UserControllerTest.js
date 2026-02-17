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

// const { OriginalRedis, Redis } = require('@facturatech/utils/src/redis/cacheManager');
const [app, server] = require('../../index');

const {
  mockApiClear,
  mockApiPost,
} = require('../utils/ApiMock');

const UserService = require('../../src/services/UserService');

const UserRepository = require('../../src/repositories/UserRepository');
const CustomerRepository = require('../../src/repositories/ClienteRepository');
const ProviderRepository = require('../../src/repositories/ProviderRepository');
const UserRoleRepository = require('../../src/repositories/UserRoleRepository');

const db = require('../../src/utils/db');

const JwtHelper = require('../../src/helpers/JwtHelper');

const {
  rolesTableData,
  usersTableData,
  userLogTableData,
  personasTableData,
  userRoleTableData,
  businessTableData,
  superAdminsTableData,
  clienteTableData,
  subsidiaryTableData,
  proveedorTableData,
  supervisorTableData,
  personFacturatechTableData,
  ownerFacturatechTableData,
} = require('../constants/TablesDataSource');

const {
  ROOT_PATH,
  API_KEY,
  FACTURATECH_INVENTORY_URL,
  FACTURATECH_POS_URL,
  FACTURATECH_PROFILES_URL,
} = require('../../src/configs');

const ftechTransactionId = '50f0e633-5953-471f-9e04-a2b4ebb0b8c3';
const AUTH_HEADER = { 'api-key': API_KEY, [TRANSACTION_ID_HEADER]: ftechTransactionId };

const {
  // Response
  fakeUserCreateResponse,
  fakeUpdateUserResponse,
  fakeUpdatePasswordUserResponse,
  fakeUserByIdResponse,
  fakeCustomerByIdResponse,
  fakeCustomerByIdResponsePersonType2,
  fakeUpdateCustomerResponsePersonType1,
  fakeUpdateCustomerResponsePersonType2,
  fakeCustomersByBusinessIdResponse,
  fakeUpdateProviderResponsePersonType1,
  fakeUpdateProviderResponsePersonType2,
  fakeProviderByIdAndBusinessIdResponse,
  fakeProviderByIdAndBusinessIdResponsePersonType2,
  fakeProvidersByBusinessIdResponse,
  fakeGetUserByFacturatechId,
  fakeCustomersByBusinessIdWithNitOrNameResponse,
  fakeGetUserByIds,
  fakeProvidersByBusinessIdFilteredResponse,
  fakeProvidersByBusinessIdFilteredBusinessNameResponse,
  fakeUserAsociationResponse,
  fakeUsersBySourceResponse,
  fakeCreateSupplierResponse,
  fakeUserLoginResponse,
  // Request
  fakeUserPayload,
  fakeUpdateUserPayload,
  fakeUpdatePasswordPayload,
  fakeUpdateCustomerPayloadPersonType1,
  fakeUpdateCustomerPayloadPersonType2,
  fakeUpdateProviderPayloadPersonType1,
  fakeUpdateProviderPayloadPersonType2,
  fakeUserResponse,
  fakeUserPayloadBackoffice,
  fakeSupplierPayloadCampus,
} = require('../constants');

const {
  USUARIO,
  ROLE,
  USER_LOG,
  USER_ROLE,
  PERSONA,
  BUSINESS,
  SUPER_ADMIN,
  CLIENTE,
  SUBSIDIARY,
  SUPERVISOR,
  PROVEEDOR,
} = require('../../src/repositories/tables');

const { token } = require('../constants/BaseConstants');
const { clearAllCache } = require('../../src/services/CacheService');

const MS_INVENTORY_PATH = '/internal/api/facturatech-inventory';
const MS_POS_PATH = '/internal/api/facturatech-pos';
const MS_PROFILES_PATH = '/internal/api/facturatech-profiles';

let sandbox;
chai.use(chaiHttp);

const payloadUser = { ...fakeUserPayload };

const truncateBasicUserTestTables = async () => {
  await db.raw(`TRUNCATE TABLE ${ROLE} RESTART IDENTITY CASCADE`);
  await db.raw(`TRUNCATE TABLE ${USER_ROLE} RESTART IDENTITY CASCADE`);
  await db.raw(`TRUNCATE TABLE public.${USUARIO} RESTART IDENTITY CASCADE`);
  await db.raw(`TRUNCATE TABLE ${PERSONA} RESTART IDENTITY CASCADE`);
  await db.raw(`TRUNCATE TABLE ${SUPERVISOR} RESTART IDENTITY CASCADE`);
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
  await db(SUPERVISOR).insert(supervisorTableData);
  await db(USER_ROLE).insert(userRoleTableData);
  await db(USER_LOG).insert(userLogTableData);
};

describe('UserController - [TEST]', () => {
  const userId = 1;
  after(async () => server.close());
  describe('POST /user', () => {
    beforeEach(async () => {
      sandbox = sinon.createSandbox();
      await truncateBasicUserTestTables();
      await db(ROLE).insert(rolesTableData);
      mockApiClear();
    });

    afterEach(async () => {
      sandbox.restore();
      mockApiClear();
    });

    it('Should throws supervisor already exist (type insert CREATE_USER_POS) - HTTP-400', async () => {
      await db(BUSINESS).insert(businessTableData);
      await db(SUBSIDIARY).insert(subsidiaryTableData);
      await db(PERSONA).insert(personasTableData);
      await db(SUPERVISOR).insert({
        id: 1,
        business_id: 1,
      });
      await db(USUARIO).insert(usersTableData);
      await db(USER_ROLE).insert(userRoleTableData);
      await db(USER_LOG).insert(userLogTableData);

      const erroMessage = 'supervisor ya existe';

      const response = await chai.request(app)
        .post(`${ROOT_PATH}/cms/user`)
        .set(AUTH_HEADER)
        .send({
          ...payloadUser,
          role: 'supervisor',
          meta_data: {
            ...payloadUser.meta_data,
            insert_type: 'CREATE_USER_POS',
            owner_id: 1,
            business_id: 1,
            user_track_id: 1,
            subsidiary_id: 1,
            create_business: false,
            create_credentials: false,
          },
        });

      assert.strictEqual(response.status, 409);
      assert.deepStrictEqual(response.body.message, erroMessage);
    });

    it('Should throws user with NIT already exist (type insert CREATE_USER_POS) - HTTP-409', async () => {
      await db(BUSINESS).insert(businessTableData);
      await db(SUBSIDIARY).insert(subsidiaryTableData);
      await db(PERSONA).insert(personasTableData);
      await db(SUPERVISOR).insert({
        id: 1,
        business_id: 1,
      });
      await db(USUARIO).insert(usersTableData);
      await db(USER_ROLE).insert(userRoleTableData);
      await db(USER_LOG).insert(userLogTableData);

      const erroMessage = `user with NIT: ${payloadUser.nit} already exist`;

      const response = await chai.request(app)
        .post(`${ROOT_PATH}/cms/user`)
        .set(AUTH_HEADER)
        .send({
          ...payloadUser,
          email: 'johndoe1@example.com',
          role: 'cajero',
          meta_data: {
            ...payloadUser.meta_data,
            insert_type: 'CREATE_USER_POS',
            owner_id: 1,
            business_id: 1,
            user_track_id: 1,
            subsidiary_id: 1,
            create_business: false,
            create_credentials: true,
          },
        });

      assert.strictEqual(response.status, 409);
      assert.deepStrictEqual(response.body.message, erroMessage);
    });

    it('Should create new user (type insert CREATE_USER_POS) - HTTP-201', async () => {
      await db(BUSINESS).insert(businessTableData);
      await db(SUBSIDIARY).insert(subsidiaryTableData);

      mockApiPost(
        FACTURATECH_POS_URL,
        `${MS_POS_PATH}/cms/banks/default/owner/${userId}`,
        {
          status: 201,
        },
      );

      const response = await chai.request(app)
        .post(`${ROOT_PATH}/cms/user`)
        .set(AUTH_HEADER)
        .send({
          ...payloadUser,
          role: 'supervisor',
          meta_data: {
            ...payloadUser.meta_data,
            insert_type: 'CREATE_USER_POS',
            owner_id: 1,
            business_id: 1,
            user_track_id: 1,
            subsidiary_id: 1,
            create_business: false,
            create_credentials: true, // optional
          },
        });

      assert.strictEqual(response.status, 201);
      assert.deepStrictEqual(
        {
          ...response.body,
          createdAt: null,
          updatedAt: null,
        },
        {
          ...fakeUserCreateResponse.user,
          activeRole: 'supervisor',
          area: null,
          subsidiaryId: 1,
        },
      );
    });

    it('Should create new user (type insert CREATE_USER_POS cliente) - HTTP-201', async () => {
      await db(BUSINESS).insert(businessTableData);
      const response = await chai.request(app)
        .post(`${ROOT_PATH}/cms/user`)
        .set(AUTH_HEADER)
        .send({
          ...payloadUser,
          verification_digit: 'digit',
          tax_details: 'ZZ',
          business_name: 'Acme Inc.',
          identification_type: 'Passport',
          identification_number: '123456789',
          comercial_register: 'comercial 1',
          accounts_payable: 'acounts payable',
          accounts_receivable: 'receible payable',
          fiscal_responsability: 'fiscal 1',
          fiscal_customs_and_exchange_information: ['C3', 'G5'],
          role: 'cliente',
          meta_data: {
            ...payloadUser.meta_data,
            insert_type: 'CREATE_USER_POS',
            owner_id: 1,
            business_id: 1,
            user_track_id: 1,
            create_business: false,
          },
        });

      assert.strictEqual(response.status, 201);
      assert.deepStrictEqual(
        {
          ...response.body,
          createdAt: null,
          updatedAt: null,
        },
        {
          ...fakeUserCreateResponse.user,
          activeRole: 'cliente',
          subsidiaryId: null,
          area: null,
        },
      );
    });

    it('Should create new user (type insert CREATE_USER_POS proveedor) - HTTP-201', async () => {
      await db(BUSINESS).insert(businessTableData);
      await db.raw(`TRUNCATE TABLE ${SUBSIDIARY} RESTART IDENTITY CASCADE`);
      const response = await chai.request(app)
        .post(`${ROOT_PATH}/cms/user`)
        .set(AUTH_HEADER)
        .send({
          ...payloadUser,
          role: 'proveedor',
          verification_digit: 'digit',
          tax_details: 'ZZ',
          accounts_receivable: 'receible payable',
          accounts_payable: 'acounts payable',
          business_name: 'Acme Inc.',
          identification_type: 'Passport',
          identification_number: '123456789',
          obligations_or_responsibilities: ['C3', 'G5'],
          tribute_id: 'tribute x',
          meta_data: {
            ...payloadUser.meta_data,
            insert_type: 'CREATE_USER_POS',
            owner_id: 1,
            business_id: 1,
            user_track_id: 1,
            create_business: false,
            create_credentials: true, // should return status user ACTIVE NOTE: default this flag FALSE
          },
        });

      const [proveedorUser] = await db(USUARIO).select('*');

      assert.strictEqual(proveedorUser.status, 'ACTIVE');
      assert.strictEqual(response.status, 201);
      assert.deepStrictEqual(
        {
          ...response.body,
          createdAt: null,
          updatedAt: null,
        },
        {
          ...fakeUserCreateResponse.user,
          activeRole: 'proveedor',
          subsidiaryId: null,
          area: null,
        },
      );
    });

    it('Should create user (type insert CREATE_USER_POS proveedor) case person exist - HTTP-201', async () => {
      await db(BUSINESS).insert(businessTableData);
      await db(SUBSIDIARY).insert(subsidiaryTableData);
      await db(PERSONA).insert({ ...personasTableData[0] });

      await db.raw(`TRUNCATE TABLE ${PROVEEDOR} RESTART IDENTITY CASCADE`);
      const response = await chai.request(app)
        .post(`${ROOT_PATH}/cms/user`)
        .set(AUTH_HEADER)
        .send({
          ...payloadUser,
          role: 'proveedor',
          verification_digit: 'digit',
          tax_details: 'ZZ',
          accounts_receivable: 'receible payable',
          accounts_payable: 'acounts payable',
          business_name: 'Acme Inc.',
          identification_type: 'Passport',
          identification_number: '123456789',
          obligations_or_responsibilities: ['C3', 'G5'],
          tribute_id: 'tribute x',
          meta_data: {
            ...payloadUser.meta_data,
            insert_type: 'CREATE_USER_POS',
            owner_id: 1,
            business_id: 1,
            user_track_id: 1,
            create_business: false,
            create_credentials: true, // should return status user ACTIVE NOTE: default this flag FALSE
          },
        });

      const [userProvider] = await db(USUARIO).select('*');

      assert.strictEqual(userProvider.status, 'ACTIVE');
      assert.strictEqual(response.status, 201);
      assert.deepStrictEqual(
        {
          ...response.body,
          secondSurname: null,
          createdAt: null,
          updatedAt: null,
        },
        {
          ...fakeUserCreateResponse.user,
          activeRole: 'proveedor',
          subsidiaryId: null,
          area: null,
        },
      );
    });

    it('Should create new user (type insert SIGNUP) - HTTP-201', async () => {
      sandbox.stub(JwtHelper, 'generateToken').callsFake(() => new Promise((resolve) => resolve(token)));

      mockApiPost(
        FACTURATECH_INVENTORY_URL,
        `${MS_INVENTORY_PATH}/cms/warehouse`,
        {
          status: 201,
        },
      );

      mockApiPost(
        FACTURATECH_POS_URL,
        `${MS_POS_PATH}/cms/banks/create-masive`,
        {
          status: 201,
        },
      );

      mockApiPost(
        FACTURATECH_PROFILES_URL,
        `${MS_PROFILES_PATH}/cms/payment/create-masive`,
        { status: 201 },
      );

      const response = await chai.request(app)
        .post(`${ROOT_PATH}/cms/user`)
        .set(AUTH_HEADER)
        .send(payloadUser);

      assert.strictEqual(response.status, 201);
      assert.deepStrictEqual(
        {
          ...response.body,
          user: {
            ...response.body.user,
            createdAt: null,
            updatedAt: null,
          },
        },
        {
          ...fakeUserLoginResponse,
          user: {
            ...fakeUserLoginResponse.user,
            subsidiaryId: null,
            area: null,
          },
        },
      );
    });

    it('Should create new user BACKOFFICE - HTTP-201', async () => {
      await db(BUSINESS).insert({ ...businessTableData[0], nit: '12345678' });
      await db(PERSONA).insert(personFacturatechTableData);
      await db(USUARIO).insert(ownerFacturatechTableData);

      const response = await chai.request(app)
        .post(`${ROOT_PATH}/cms/user/facturatech`)
        .set(AUTH_HEADER)
        .send(fakeUserPayloadBackoffice);

      assert.strictEqual(response.status, 201);
      assert.deepStrictEqual(
        {
          ...response.body,
          createdAt: null,
          updatedAt: null,
        },
        {
          ...fakeUserCreateResponse.user,
          activeRole: 'super_admin',
          address: null,
          area: 'SOPORTE',
          subsidiaryId: null,
          country: null,
          department: null,
          id: '2',
          municipality: null,
          personType: null,
          phone: '',
          picture: null,
          zipCode: '',
          source: 'BACKOFFICE',
        },
      );
    });

    it('Should get Internal Error when create new user (type insert SIGNUP) - HTTP-500', async () => {
      sandbox.stub(JwtHelper, 'generateToken').callsFake(() => new Promise((resolve) => resolve(token)));

      const errMessage = 'InternalError';

      mockApiPost(
        FACTURATECH_INVENTORY_URL,
        `${MS_INVENTORY_PATH}/cms/warehouse`,
        {
          status: 500,
        },
      );

      mockApiPost(
        FACTURATECH_POS_URL,
        `${MS_POS_PATH}/cms/banks/create-masive`,
        {
          status: 500,
          body: { owner_id: 1 },
        },
      );

      mockApiPost(
        FACTURATECH_PROFILES_URL,
        `${MS_PROFILES_PATH}/cms/payment/create-masive`,
        {
          status: 500,
          body: { business_id: 1 },
        },
      );

      const response = await chai.request(app)
        .post(`${ROOT_PATH}/cms/user`)
        .set(AUTH_HEADER)
        .send(payloadUser);

      assert.strictEqual(response.status, 500);
      assert.strictEqual(response.body.message.status, errMessage);
    });

    it('Should get role not allowed - HTTP-400', async () => {
      const erroMessage = 'rol otro no permitido';
      const response = await chai.request(app)
        .post(`${ROOT_PATH}/cms/user`)
        .set(AUTH_HEADER)
        .send({
          ...payloadUser,
          role: 'otro',
        });

      assert.strictEqual(response.status, 409);
      assert.strictEqual(response.body.message, erroMessage);
    });

    it('Should return conflict, business with nit nit0001 already exist - HTTP-409', async () => {
      const erroMessage = `Empresa con nit ${payloadUser.nit} ya existe`;

      await db(BUSINESS).insert(businessTableData);
      await db(PERSONA).insert(personasTableData);
      await db(SUPER_ADMIN).insert(superAdminsTableData);
      await db(USUARIO).insert(usersTableData);
      await db(USER_LOG).insert(userLogTableData);

      const response = await chai.request(app)
        .post(`${ROOT_PATH}/cms/user`)
        .set(AUTH_HEADER)
        .send(payloadUser);

      assert.strictEqual(response.status, 409);
      assert.deepStrictEqual(response.body.message, erroMessage);
    });

    it('Should return conflict, business with email already exist - HTTP-409', async () => {
      const erroMessage = `Usuario con correo electrónico: ${payloadUser.email} ya existe`;
      mockApiPost(
        FACTURATECH_INVENTORY_URL,
        `${MS_INVENTORY_PATH}/cms/warehouse`,
        {
          status: 201,
        },
      );

      mockApiPost(
        FACTURATECH_POS_URL,
        `${MS_POS_PATH}/cms/banks/create-masive`,
        {
          status: 201,
        },
      );

      mockApiPost(
        FACTURATECH_PROFILES_URL,
        `${MS_PROFILES_PATH}/cms/payment/create-masive`,
        { status: 201 },
      );

      await chai.request(app)
        .post(`${ROOT_PATH}/cms/user`)
        .set(AUTH_HEADER)
        .send(payloadUser);

      mockApiPost(
        FACTURATECH_INVENTORY_URL,
        `${MS_INVENTORY_PATH}/cms/warehouse`,
        {
          status: 201,
        },
      );

      mockApiPost(
        FACTURATECH_POS_URL,
        `${MS_POS_PATH}/cms/banks/create-masive`,
        {
          status: 201,
        },
      );

      mockApiPost(
        FACTURATECH_PROFILES_URL,
        `${MS_PROFILES_PATH}/cms/payment/create-masive`,
        { status: 201 },
      );

      const response = await chai.request(app)
        .post(`${ROOT_PATH}/cms/user`)
        .set(AUTH_HEADER)
        .send({ ...payloadUser, nit: '00nit000' });

      assert.strictEqual(response.body.code, 409);
      assert.deepStrictEqual(response.body.message, erroMessage);
    });

    it('Should get Internal Error - HTTP-500', async () => {
      sandbox.stub(UserRepository, 'findUserByEmailAndBusinessId').rejects();

      mockApiPost(
        FACTURATECH_INVENTORY_URL,
        `${MS_INVENTORY_PATH}/cms/warehouse`,
        {
          status: 201,
        },
      );

      const erroMessage = 'Error on createUser';

      const response = await chai.request(app)
        .post(`${ROOT_PATH}/cms/user`)
        .set(AUTH_HEADER)
        .send(payloadUser);

      assert.strictEqual(response.status, 500);
      assert.strictEqual(response.body.message, erroMessage);
    });

    it('Should return api_key must be sent - HTTP-400', async () => {
      const errorMessage = 'api-key must be sent';

      const response = await chai.request(app)
        .post(`${ROOT_PATH}/cms/user`)
        .send(payloadUser);

      assert.strictEqual(response.status, 400);
      assert.deepStrictEqual(response.body.message, errorMessage);
    });

    it('Should return api_key invalid - HTTP-400', async () => {
      const errorMessage = 'invalid api-key';

      const response = await chai.request(app)
        .post(`${ROOT_PATH}/cms/user`)
        .set({ 'api-key': 'mal' })
        .send(payloadUser);

      assert.strictEqual(response.status, 401);
      assert.deepStrictEqual(response.body.message, errorMessage);
    });
  });

  describe('GET /user/:id', () => {
    beforeEach(async () => {
      sandbox = sinon.createSandbox();
      await loadTestData();
    });

    afterEach(async () => {
      sandbox.restore();
      await truncateBasicUserTestTables();
    });

    it('Should get user by id - HTTP-200', async () => {
      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/user/${userId}`)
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

    it('Should get not found - HTTP-404', async () => {
      const erroMessage = `Usuario con id: ${userId} no existe`;

      await db.raw(`TRUNCATE TABLE public.${USUARIO} RESTART IDENTITY CASCADE`);

      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/user/${userId}`)
        .set(AUTH_HEADER);

      assert.strictEqual(response.status, 404);
      assert.deepStrictEqual(response.body.message, erroMessage);
    });

    it('Should get Internal Error - HTTP-500', async () => {
      sandbox.stub(UserRepository, 'findUserById').rejects();
      const erroMessage = 'Error on getUserById';

      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/user/${userId}`)
        .set(AUTH_HEADER);

      assert.strictEqual(response.status, 500);
      assert.strictEqual(response.body.message, erroMessage);
    });
  });

  describe('GET /user/businesss/:id/list', () => {
    const businessId = 1;
    beforeEach(async () => {
      sandbox = sinon.createSandbox();

      await loadTestData();

      // await OriginalRedis.flushdb();
      await clearAllCache();
    });

    afterEach(async () => {
      sandbox.restore();

      // await OriginalRedis.flushdb();
      await clearAllCache();
    });

    it('Should get users by business id without redis match - HTTP-200', async () => {
      // const redisSetSpy = sandbox.spy(Redis, 'set');

      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/user/business/${businessId}/list`)
        .set(AUTH_HEADER);

      // assert.strictEqual(redisSetSpy.called, true);
      // revisar este endpoint porque regresa 8 datos y se insertan 9 que pertenecen a ese business_id
      assert.strictEqual(response.status, 200);
      assert.strictEqual(response.body.users.length, 8);
    });

    it('Should get users by business id and role without redis - HTTP-200', async () => {
      const page = 1;
      const size = 1;
      const sort = -1;
      const role = 'super_admin';
      const queryParams = `page=${page}&size=${size}&sort=${sort}&role=${role}`;

      await chai.request(app)
        .post(`${ROOT_PATH}/cms/user`)
        .set(AUTH_HEADER)
        .send(payloadUser);

      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/user/business/${businessId}/list?${queryParams}`)
        .set(AUTH_HEADER);
      const { users, pagination } = response.body;
      const userResponse = {
        users: [{
          ...users[0],
          updatedAt: null,
          createdAt: null,
        }],
        pagination,
      };

      assert.strictEqual(response.status, 200);
      assert.deepStrictEqual(userResponse, fakeUserResponse);
    });

    it('Should get users by business id with redis match - HTTP-200', async () => {
      // const redisSetSpy = sandbox.spy(Redis, 'set');

      await chai.request(app)
        .get(`${ROOT_PATH}/cms/user/business/${businessId}/list`)
        .set(AUTH_HEADER);

      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/user/business/${businessId}/list`)
        .set(AUTH_HEADER);

      // assert.strictEqual(redisSetSpy.calledTwice, false);
      assert.strictEqual(response.status, 200);
      assert.strictEqual(response.body.users.length, 8);
    });

    it('Should get Internal Error - HTTP-500', async () => {
      sandbox.stub(UserRepository, 'getUsersByBusinessId').rejects();
      const erroMessage = 'Error on getUsersByBusinessId';

      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/user/business/${businessId}/list`)
        .set(AUTH_HEADER);

      assert.strictEqual(response.status, 500);
      assert.strictEqual(response.body.message, erroMessage);
    });
  });

  describe('PUT /cms/user/:id', () => {
    const id = 1;

    beforeEach(async () => {
      sandbox = sinon.createSandbox();
      await loadTestData();
    });

    afterEach(async () => {
      sandbox.restore();
    });

    it('Update user by id - HTTP-200', async () => {
      const response = await chai
        .request(app)
        .put(`${ROOT_PATH}/cms/user/${id}`)
        .set(AUTH_HEADER)
        .send(fakeUpdateUserPayload);

      assert.strictEqual(response.status, 200);
      assert.deepStrictEqual({
        ...response.body,
        createdAt: null,
        updatedAt: null,
      }, fakeUpdateUserResponse);
    });

    it('Should get conflict with email - HTTP-409', async () => {
      const fakeUpdatePayload = { ...fakeUpdateUserPayload, email: personasTableData[1].email };

      const errorMessage = `Usuario con email: ${fakeUpdatePayload.email} ya existe`;
      const response = await chai
        .request(app)
        .put(`${ROOT_PATH}/cms/user/${id}`)
        .set(AUTH_HEADER)
        .send(fakeUpdatePayload);

      assert.strictEqual(response.status, 409);
      assert.deepStrictEqual(response.body.message, errorMessage);
    });

    it('Should get conflict with phone - HTTP-409', async () => {
      const fakeUpdatePayload = { ...fakeUpdateUserPayload, cell_phone: personasTableData[1].phone };

      const errorMessage = `Usuario con telefono: ${fakeUpdatePayload.cell_phone} ya existe`;
      const response = await chai
        .request(app)
        .put(`${ROOT_PATH}/cms/user/${id}`)
        .set(AUTH_HEADER)
        .send(fakeUpdatePayload);

      assert.strictEqual(response.status, 409);
      assert.deepStrictEqual(response.body.message, errorMessage);
    });

    it('Should get Internal Error - HTTP-500', async () => {
      sandbox.stub(UserRepository, 'updateUserById').rejects();
      const errorMessage = 'Error on updateUserById';

      const response = await chai
        .request(app)
        .put(`${ROOT_PATH}/cms/user/${id}`)
        .set(AUTH_HEADER)
        .send(fakeUpdateUserPayload);

      assert.strictEqual(response.status, 500);
      assert.strictEqual(response.body.message, errorMessage);
    });
  });

  describe('PUT /cms/user/password/user/:user_id', () => {
    const userIdInvalid = 20;

    beforeEach(async () => {
      sandbox = sinon.createSandbox();
      await loadTestData();
    });

    afterEach(async () => {
      sandbox.restore();
    });

    it('update password by userId - HTTP-200', async () => {
      const response = await chai
        .request(app)
        .put(`${ROOT_PATH}/cms/user/password/user/${userId}`)
        .set(AUTH_HEADER)
        .send(fakeUpdatePasswordPayload);

      assert.strictEqual(response.status, 200);
      assert.deepStrictEqual(response.body, fakeUpdatePasswordUserResponse);
    });

    it('Should get conflict Invalid current password - HTTP-409', async () => {
      const errorMessage = 'Contraseña actual inválida';

      const response = await chai
        .request(app)
        .put(`${ROOT_PATH}/cms/user/password/user/${userId}`)
        .set(AUTH_HEADER)
        .send({ ...fakeUpdatePasswordPayload, current_password: 'rayos' });

      assert.strictEqual(response.status, 409);
      assert.deepStrictEqual(response.body.message, errorMessage);
    });

    it('Should get conflict New passwords do not match - HTTP-409', async () => {
      const errorMessage = 'Las nuevas contraseñas no coinciden';

      const response = await chai
        .request(app)
        .put(`${ROOT_PATH}/cms/user/password/user/${userId}`)
        .set(AUTH_HEADER)
        .send({ ...fakeUpdatePasswordPayload, verify_password: 'rayos' });

      assert.strictEqual(response.status, 409);
      assert.deepStrictEqual(response.body.message, errorMessage);
    });

    it('Should get not found - HTTP-404', async () => {
      const errorMessage = 'Usuario con id: 20 no existe';

      const response = await chai
        .request(app)
        .put(`${ROOT_PATH}/cms/user/password/user/${userIdInvalid}`)
        .set(AUTH_HEADER)
        .send(fakeUpdatePasswordPayload);

      assert.strictEqual(response.status, 404);
      assert.deepStrictEqual(response.body.message, errorMessage);
    });

    it('Should get Internal Error - HTTP-500', async () => {
      sandbox.stub(UserRepository, 'updatePasswordByUserId').rejects();
      const errorMessage = 'Error on updatePasswordByUserId';

      const response = await chai
        .request(app)
        .put(`${ROOT_PATH}/cms/user/password/user/${userId}`)
        .set(AUTH_HEADER)
        .send(fakeUpdatePasswordPayload);

      assert.strictEqual(response.status, 500);
      assert.strictEqual(response.body.message, errorMessage);
    });
  });

  describe('GET /user/nit/:nit', () => {
    const userNit = 'nit0001';
    const businessId = 1;
    beforeEach(async () => {
      sandbox = sinon.createSandbox();
      await loadTestData();
    });

    afterEach(async () => {
      sandbox.restore();
    });

    it('Should get user by nit - HTTP-200', async () => {
      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/user/nit/${userNit}/business/${businessId}`)
        .set(AUTH_HEADER);

      assert.strictEqual(response.status, 200);
      assert.deepStrictEqual(
        {
          ...response.body,
          secondSurname: null,
          createdAt: null,
          updatedAt: null,
          subsidiaryId: null,
          area: null,
        },
        {
          ...fakeUserCreateResponse.user,
          area: null,
        },
      );
    });

    it('Should get not found - HTTP-404', async () => {
      const erroMessage = `Usuario con nit: ${userNit} y empresa id 1 no existe`;

      await db.raw(`TRUNCATE TABLE public.${USUARIO} RESTART IDENTITY CASCADE`);

      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/user/nit/${userNit}/business/${businessId}`)
        .set(AUTH_HEADER);

      assert.strictEqual(response.status, 404);
      assert.deepStrictEqual(response.body.message, erroMessage);
    });

    it('Should get Internal Error - HTTP-500', async () => {
      sandbox.stub(UserRepository, 'findUserByNitAndBusinessId').rejects();
      const erroMessage = 'Error on getUserByNitAndBusinessId';

      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/user/nit/${userNit}/business/${businessId}`)
        .set(AUTH_HEADER);

      assert.strictEqual(response.status, 500);
      assert.strictEqual(response.body.message, erroMessage);
    });
  });

  describe('GET /user/customer/:id', () => {
    const customerId = 1;
    const customerIdNot = 11;

    beforeEach(async () => {
      sandbox = sinon.createSandbox();
      await truncateBasicUserTestTables();
      await db.raw(`TRUNCATE TABLE ${CLIENTE} RESTART IDENTITY CASCADE`);
    });

    afterEach(async () => {
      sandbox.restore();
      await truncateBasicUserTestTables();
    });

    it('Should get customer by id - HTTP-200', async () => {
      await db(ROLE).insert(rolesTableData);
      await db(BUSINESS).insert(businessTableData);
      await db(PERSONA).insert(personasTableData);
      await db(USUARIO).insert(usersTableData);
      await db(USER_ROLE).insert(userRoleTableData);
      await db(USER_LOG).insert(userLogTableData);
      await db(CLIENTE).insert(clienteTableData);

      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/user/customer/${customerId}`)
        .set(AUTH_HEADER);

      assert.strictEqual(response.status, 200);
      assert.deepStrictEqual(
        { ...response.body, createdAt: null, updatedAt: null },
        fakeCustomerByIdResponse,
      );
    });

    it('Should get customer by id case person type 2 - HTTP-200', async () => {
      const persons = [...personasTableData];
      const person = { ...personasTableData[0] };
      persons.shift();

      await db.raw(`TRUNCATE TABLE ${PERSONA} RESTART IDENTITY CASCADE`);
      await db(ROLE).insert(rolesTableData);
      await db(BUSINESS).insert(businessTableData);
      await db(PERSONA).insert([...persons, { ...person, person_type: 2 }]);
      await db(USUARIO).insert(usersTableData);
      await db(USER_ROLE).insert(userRoleTableData);
      await db(USER_LOG).insert(userLogTableData);
      await db(CLIENTE).insert(clienteTableData);

      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/user/customer/${customerId}`)
        .set(AUTH_HEADER);

      assert.strictEqual(response.status, 200);
      assert.deepStrictEqual(
        { ...response.body, createdAt: null, updatedAt: null },
        fakeCustomerByIdResponsePersonType2,
      );
    });

    it('Should get not found - HTTP-404', async () => {
      const erroMessage = `Cliente con id: ${customerIdNot} no existe`;

      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/user/customer/${customerIdNot}`)
        .set(AUTH_HEADER);

      assert.strictEqual(response.status, 404);
      assert.deepStrictEqual(response.body.message, erroMessage);
    });

    it('Should get Internal Error - HTTP-500', async () => {
      sandbox.stub(CustomerRepository, 'findCustomerById').rejects();
      const erroMessage = 'Error on getCustomerById';

      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/user/customer/${customerId}`)
        .set(AUTH_HEADER);

      assert.strictEqual(response.status, 500);
      assert.strictEqual(response.body.message, erroMessage);
    });
  });

  describe('PUT customer /cms/user/customer/:id/business/:id', () => {
    const customerId = 1;
    const businessId = 1;

    beforeEach(async () => {
      sandbox = sinon.createSandbox();
      await loadTestData();
      await db.raw(`TRUNCATE TABLE ${CLIENTE} RESTART IDENTITY CASCADE`);
      await db(CLIENTE).insert(clienteTableData);
    });

    afterEach(async () => {
      sandbox.restore();
    });

    it('Update customer by id and businessId personType = 1 -HTTP-200', async () => {
      const response = await chai
        .request(app)
        .put(`${ROOT_PATH}/cms/user/customer/${customerId}/business/${businessId}`)
        .set(AUTH_HEADER)
        .send(fakeUpdateCustomerPayloadPersonType1);

      assert.strictEqual(response.status, 200);
      assert.deepStrictEqual({
        ...response.body,
        createdAt: null,
        updatedAt: null,
      }, fakeUpdateCustomerResponsePersonType1);
    });

    it('Update customer by id and businessId personType = 2 -HTTP-200', async () => {
      const response = await chai
        .request(app)
        .put(`${ROOT_PATH}/cms/user/customer/${customerId}/business/${businessId}`)
        .set(AUTH_HEADER)
        .send(fakeUpdateCustomerPayloadPersonType2);

      assert.strictEqual(response.status, 200);
      assert.deepStrictEqual({
        ...response.body,
        createdAt: null,
        updatedAt: null,
      }, fakeUpdateCustomerResponsePersonType2);
    });

    it('Should get error, not foud customer - HTTP-404', async () => {
      const customerIdNot = 5;
      const errorMessage = `Cliente con id: ${customerIdNot} no existe`;

      const response = await chai
        .request(app)
        .put(`${ROOT_PATH}/cms/user/customer/${customerIdNot}/business/${businessId}`)
        .set(AUTH_HEADER)
        .send(fakeUpdateCustomerPayloadPersonType2);

      assert.strictEqual(response.status, 404);
      assert.deepStrictEqual(response.body.message, errorMessage);
    });

    it('Should get conflict with email - HTTP-409', async () => {
      const fakeUpdateCustomerPersonType1 = { ...fakeUpdateCustomerPayloadPersonType1, email: personasTableData[1].email };

      const errorMessage = `Cliente con email: ${fakeUpdateCustomerPersonType1.email} ya existe`;
      const response = await chai
        .request(app)
        .put(`${ROOT_PATH}/cms/user/customer/${customerId}/business/${businessId}`)
        .set(AUTH_HEADER)
        .send(fakeUpdateCustomerPersonType1);

      assert.strictEqual(response.status, 409);
      assert.deepStrictEqual(response.body.message, errorMessage);
    });

    it('Should get Internal Error - HTTP-500', async () => {
      sandbox.stub(CustomerRepository, 'updateCustomerById').rejects();
      const errorMessage = 'Error on updateCustomerByIdAndBusinessId';

      const response = await chai
        .request(app)
        .put(`${ROOT_PATH}/cms/user/customer/${customerId}/business/${businessId}`)
        .set(AUTH_HEADER)
        .send(fakeUpdateUserPayload);

      assert.strictEqual(response.status, 500);
      assert.strictEqual(response.body.message, errorMessage);
    });
  });

  describe('GET /user/customer/business/:id', () => {
    const businessId = 1;

    beforeEach(async () => {
      sandbox = sinon.createSandbox();
      await loadTestData();
      await db.raw(`TRUNCATE TABLE ${CLIENTE} RESTART IDENTITY CASCADE`);
      await db(CLIENTE).insert(clienteTableData);
    });

    afterEach(async () => {
      sandbox.restore();
      await truncateBasicUserTestTables();
    });

    it('Should get customers by businessId - HTTP-200', async () => {
      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/user/customer/business/${businessId}`)
        .set(AUTH_HEADER);

      const customers = response.body.customers.map((customer) => ({
        ...customer,
        createdAt: null,
        updatedAt: null,
      }));

      const customerResponse = {
        customers,
        pagination: {
          size: 10, page: 1, total: 1, totalPages: 1,
        },
      };

      assert.strictEqual(response.status, 200);
      assert.deepStrictEqual(customerResponse, fakeCustomersByBusinessIdResponse);
    });

    it('Should get Internal Error - HTTP-500', async () => {
      sandbox.stub(CustomerRepository, 'getCustomersByBusinessId').rejects();
      const erroMessage = 'Error on getCustomersByBusinessId';

      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/user/customer/business/${businessId}`)
        .set(AUTH_HEADER);
      assert.strictEqual(response.status, 500);
      assert.strictEqual(response.body.message, erroMessage);
    });
  });

  describe('PUT provider /cms/user/provider/:id/business/:id/update', () => {
    const providerId = 1;
    const businessId = 1;

    beforeEach(async () => {
      sandbox = sinon.createSandbox();
      await loadTestData();
      await db.raw(`TRUNCATE TABLE ${PROVEEDOR} RESTART IDENTITY CASCADE`);
      await db(PROVEEDOR).insert(proveedorTableData);
    });

    afterEach(async () => {
      sandbox.restore();
    });

    it('Update provider by id and businessId personType = 1 -HTTP-200', async () => {
      const response = await chai
        .request(app)
        .put(`${ROOT_PATH}/cms/user/provider/${providerId}/business/${businessId}/update`)
        .set(AUTH_HEADER)
        .send(fakeUpdateProviderPayloadPersonType1);

      assert.strictEqual(response.status, 200);
      assert.deepStrictEqual({
        ...response.body,
        createdAt: null,
        updatedAt: null,
      }, fakeUpdateProviderResponsePersonType1);
    });

    it('Update provider by id and businessId personType = 2 -HTTP-200', async () => {
      const response = await chai
        .request(app)
        .put(`${ROOT_PATH}/cms/user/provider/${providerId}/business/${businessId}/update`)
        .set(AUTH_HEADER)
        .send(fakeUpdateProviderPayloadPersonType2);

      assert.strictEqual(response.status, 200);
      assert.deepStrictEqual({
        ...response.body,
        createdAt: null,
        updatedAt: null,
      }, fakeUpdateProviderResponsePersonType2);
    });

    it('Should get error, not foud provider - HTTP-404', async () => {
      const providerIdNot = 5;
      const errorMessage = `Proveedor con id: ${providerIdNot} no existe`;

      const response = await chai
        .request(app)
        .put(`${ROOT_PATH}/cms/user/provider/${providerIdNot}/business/${businessId}/update`)
        .set(AUTH_HEADER)
        .send(fakeUpdateProviderPayloadPersonType2);

      assert.strictEqual(response.status, 404);
      assert.deepStrictEqual(response.body.message, errorMessage);
    });

    it('Should get conflict with email - HTTP-409', async () => {
      const fakeUpdateProviderPersonType1 = { ...fakeUpdateProviderPayloadPersonType1, email: personasTableData[1].email };

      const errorMessage = `Proveedor con email: ${fakeUpdateProviderPersonType1.email} ya existe`;
      const response = await chai
        .request(app)
        .put(`${ROOT_PATH}/cms/user/provider/${providerId}/business/${businessId}/update`)
        .set(AUTH_HEADER)
        .send(fakeUpdateProviderPersonType1);

      assert.strictEqual(response.status, 409);
      assert.deepStrictEqual(response.body.message, errorMessage);
    });

    it('Should get Internal Error - HTTP-500', async () => {
      sandbox.stub(ProviderRepository, 'updateProviderById').rejects();
      const errorMessage = 'Error on updateProviderByIdAndBusinessId';

      const response = await chai
        .request(app)
        .put(`${ROOT_PATH}/cms/user/provider/${providerId}/business/${businessId}/update`)
        .set(AUTH_HEADER)
        .send(fakeUpdateProviderPayloadPersonType1);

      assert.strictEqual(response.status, 500);
      assert.strictEqual(response.body.message, errorMessage);
    });
  });

  describe('GET provider /user/provider/:id/business/:business_id', () => {
    const providerId = 1;
    const businessId = 1;
    const providerIdNot = 11;

    beforeEach(async () => {
      sandbox = sinon.createSandbox();
      await truncateBasicUserTestTables();
      await db.raw(`TRUNCATE TABLE ${PROVEEDOR} RESTART IDENTITY CASCADE`);
    });

    afterEach(async () => {
      sandbox.restore();
      await truncateBasicUserTestTables();
    });

    it('Should get provider by id - HTTP-200', async () => {
      await db(ROLE).insert(rolesTableData);
      await db(BUSINESS).insert(businessTableData);
      await db(PERSONA).insert(personasTableData);
      await db(USUARIO).insert(usersTableData);
      await db(USER_ROLE).insert(userRoleTableData);
      await db(USER_LOG).insert(userLogTableData);
      await db(PROVEEDOR).insert(proveedorTableData);

      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/user/provider/${providerId}/business/${businessId}`)
        .set(AUTH_HEADER);

      assert.strictEqual(response.status, 200);
      assert.deepStrictEqual(
        { ...response.body, createdAt: null, updatedAt: null },
        fakeProviderByIdAndBusinessIdResponse,
      );
    });

    it('Should get provider by id case person type 2 - HTTP-200', async () => {
      const persons = [...personasTableData];
      const person = { ...personasTableData[0] };
      persons.shift();

      await db.raw(`TRUNCATE TABLE ${PERSONA} RESTART IDENTITY CASCADE`);
      await db(ROLE).insert(rolesTableData);
      await db(BUSINESS).insert(businessTableData);
      await db(PERSONA).insert([...persons, { ...person, person_type: 2 }]);
      await db(USUARIO).insert(usersTableData);
      await db(USER_ROLE).insert(userRoleTableData);
      await db(USER_LOG).insert(userLogTableData);
      await db(PROVEEDOR).insert(proveedorTableData);

      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/user/provider/${providerId}/business/${businessId}`)
        .set(AUTH_HEADER);

      assert.strictEqual(response.status, 200);
      assert.deepStrictEqual(
        { ...response.body, createdAt: null, updatedAt: null },
        fakeProviderByIdAndBusinessIdResponsePersonType2,
      );
    });

    it('Should get not found - HTTP-404', async () => {
      const erroMessage = `Proveedor con id: ${providerIdNot} no existe`;

      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/user/provider/${providerIdNot}/business/${businessId}`)
        .set(AUTH_HEADER);

      assert.strictEqual(response.status, 404);
      assert.deepStrictEqual(response.body.message, erroMessage);
    });

    it('Should get Internal Error - HTTP-500', async () => {
      sandbox.stub(ProviderRepository, 'getProviderByIdAndBusinessId').rejects();
      const erroMessage = 'Error on getProviderByIdAndBusinessId';

      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/user/provider/${providerId}/business/${businessId}`)
        .set(AUTH_HEADER);

      assert.strictEqual(response.status, 500);
      assert.strictEqual(response.body.message, erroMessage);
    });
  });

  describe('GET providers /user/provider/business/:business_id', () => {
    const businessId = 1;
    const page = 1;
    const size = 4;
    const sort = -1;
    const queryParams = `page=${page}&size=${size}&sort=${sort}`;
    beforeEach(async () => {
      sandbox = sinon.createSandbox();
      await loadTestData();
      await db.raw(`TRUNCATE TABLE ${PROVEEDOR} RESTART IDENTITY CASCADE`);
      await db(PROVEEDOR).insert(proveedorTableData);
    });

    afterEach(async () => {
      sandbox.restore();
      await truncateBasicUserTestTables();
    });

    it('Should get providers by businessId - HTTP-200', async () => {
      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/user/provider/business/${businessId}?${queryParams}`)
        .set(AUTH_HEADER);

      const providers = response.body.providers.map((provider) => ({
        ...provider,
        createdAt: null,
        updatedAt: null,
      }));

      const { pagination } = response.body;
      const providerResponse = {
        providers,
        pagination,
      };

      assert.strictEqual(response.status, 200);
      assert.deepStrictEqual(providerResponse, fakeProvidersByBusinessIdResponse);
    });

    it('Should get Internal Error - HTTP-500', async () => {
      sandbox.stub(ProviderRepository, 'getProvidersByBusinessId').rejects();
      const erroMessage = 'Error on getProvidersByBusinessId';

      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/user/provider/business/${businessId}`)
        .set(AUTH_HEADER);

      assert.strictEqual(response.status, 500);
      assert.strictEqual(response.body.message, erroMessage);
    });
  });

  describe('GET providers by filters /user/provider/business/:business_id/filters', () => {
    const businessId = 1;

    beforeEach(async () => {
      sandbox = sinon.createSandbox();
      await loadTestData();
      await db.raw(`TRUNCATE TABLE ${PROVEEDOR} RESTART IDENTITY CASCADE`);
      await db(PROVEEDOR).insert(proveedorTableData);
    });

    afterEach(async () => {
      sandbox.restore();
      await truncateBasicUserTestTables();
    });

    it('Should get providers by businessId with filters by nit - HTTP-200', async () => {
      const nit = 'nit0002';
      const sort = 1;

      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/user/provider/business/${businessId}/list`)
        .query({ nit, sort })
        .set(AUTH_HEADER);

      const providers = response.body.providers.map((provider) => ({
        ...provider,
        createdAt: null,
        updatedAt: null,
      }));

      const providerResponse = {
        providers,
        pagination: {
          size: 10, page: 1, total: 1, totalPages: 1,
        },
      };

      assert.strictEqual(response.status, 200);
      assert.deepStrictEqual(providerResponse, fakeProvidersByBusinessIdFilteredResponse);
    });

    it('Should get providers by businessId with filters by businessName - HTTP-200', async () => {
      const names = 'tres';
      const sort = 1;

      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/user/provider/business/${businessId}/list`)
        .query({ names, sort })
        .set(AUTH_HEADER);

      const providers = response.body.providers.map((provider) => ({
        ...provider,
        createdAt: null,
        updatedAt: null,
      }));

      const providerResponse = {
        providers,
        pagination: {
          size: 10, page: 1, total: 1, totalPages: 1,
        },
      };

      assert.strictEqual(response.status, 200);
      assert.deepStrictEqual(providerResponse, fakeProvidersByBusinessIdFilteredBusinessNameResponse);
    });

    it('Should get providers by businessId with filters by names - HTTP-200', async () => {
      const names = 'a';
      const sort = 1;

      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/user/provider/business/${businessId}/list`)
        .query({ names, sort })
        .set(AUTH_HEADER);

      const providers = response.body.providers.map((provider) => ({
        ...provider,
        createdAt: null,
        updatedAt: null,
      }));

      const providerResponse = {
        providers,
        pagination: {
          size: 4, page: 1, total: '4', totalPages: 1,
        },
      };

      assert.strictEqual(response.status, 200);
      assert.deepStrictEqual(providerResponse, fakeProvidersByBusinessIdResponse);
    });

    it('Should get Internal Error - HTTP-500', async () => {
      sandbox.stub(ProviderRepository, 'getProvidersByBusinessIdAndFilters').rejects();
      const erroMessage = 'Error on getProvidersByBusinessIdAndFilters';

      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/user/provider/business/${businessId}/list`)
        .set(AUTH_HEADER);

      assert.strictEqual(response.status, 500);
      assert.strictEqual(response.body.message, erroMessage);
    });
  });

  describe('GET get User By Facturatech Id', () => {
    const facturatechId = 15;

    beforeEach(async () => {
      sandbox = sinon.createSandbox();
      await loadTestData();
    });

    afterEach(async () => {
      sandbox.restore();
      await truncateBasicUserTestTables();
    });

    it('Should get user by facturatech id - HTTP-200', async () => {
      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/user/facturatech/${facturatechId}`)
        .set(AUTH_HEADER);

      assert.strictEqual(response.status, 200);
      assert.deepStrictEqual(
        { ...response.body, createdAt: null, updatedAt: null },
        fakeGetUserByFacturatechId,
      );
    });

    it('Should get Internal Error - HTTP-500', async () => {
      sandbox.stub(UserRepository, 'getUserByFacturatechId').rejects();
      const erroMessage = 'Error on getUserByFacturatechId';

      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/user/facturatech/${facturatechId}`)
        .set(AUTH_HEADER);

      assert.strictEqual(response.status, 500);
      assert.strictEqual(response.body.message, erroMessage);
    });
  });

  describe('GET /user/customer/partial-list/business/:id?nombre=nombre', () => {
    const businessId = 1;
    const name = 'Jho';

    beforeEach(async () => {
      sandbox = sinon.createSandbox();
      await truncateBasicUserTestTables();
      await db.raw(`TRUNCATE TABLE ${CLIENTE} RESTART IDENTITY CASCADE`);
    });

    afterEach(async () => {
      sandbox.restore();
      await truncateBasicUserTestTables();
    });

    it('Should get customers by businessId with nit or name- HTTP-200', async () => {
      await db.raw(`TRUNCATE TABLE ${PERSONA} RESTART IDENTITY CASCADE`);
      await db(ROLE).insert(rolesTableData);
      await db(BUSINESS).insert(businessTableData);
      await db(PERSONA).insert(personasTableData);
      await db(USUARIO).insert(usersTableData);
      await db(USER_ROLE).insert(userRoleTableData);
      await db(USER_LOG).insert(userLogTableData);
      await db(CLIENTE).insert(clienteTableData);

      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/user/customer/partial-list/business/${businessId}?nombre=${name}`)
        .set(AUTH_HEADER);

      const customers = response.body.customers.map((customer) => ({
        ...customer,
        createdAt: null,
        updatedAt: null,
      }));

      const customersResponse = {
        customers,
        pagination: {
          size: 10, page: 1, total: 1, totalPages: 1,
        },
      };

      assert.strictEqual(response.status, 200);
      assert.deepStrictEqual(customersResponse, fakeCustomersByBusinessIdWithNitOrNameResponse);
    });

    it('Should get Internal Error - HTTP-500', async () => {
      sandbox.stub(CustomerRepository, 'getCustomersByBusinessIdWithNitOrName').rejects();
      const erroMessage = 'Error on getCustomersByBusinessIdWithNitOrName';

      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/user/customer/partial-list/business/${businessId}?nombre=${name}`)
        .set(AUTH_HEADER);

      assert.strictEqual(response.status, 500);
      assert.strictEqual(response.body.message, erroMessage);
    });
  });

  describe('GET /user/users-ids/:ids/business/:business_id', () => {
    const businessId = 1;
    const ids = [1];

    beforeEach(async () => {
      sandbox = sinon.createSandbox();

      await db.raw(`TRUNCATE TABLE ${ROLE} RESTART IDENTITY CASCADE`);
      await db.raw(`TRUNCATE TABLE ${BUSINESS} RESTART IDENTITY CASCADE`);
      await db.raw(`TRUNCATE TABLE ${PERSONA} RESTART IDENTITY CASCADE`);
      await db(ROLE).insert(rolesTableData);
      await db(BUSINESS).insert(businessTableData);
      await db(PERSONA).insert(personasTableData);
      await db(USUARIO).insert(usersTableData);
      await db(USER_ROLE).insert(userRoleTableData);
      await db(USER_LOG).insert(userLogTableData);
      await db(CLIENTE).insert(clienteTableData);
    });

    afterEach(async () => {
      sandbox.restore();
    });

    it('Should get user people by Ids  - HTTP-200', async () => {
      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/user/users-ids/${ids}?businessId=${businessId}`)
        .set(AUTH_HEADER);

      assert.strictEqual(response.status, 200);
      assert.deepStrictEqual([{ ...response.body[0], createdAt: null, updatedAt: null }], fakeGetUserByIds);
    });

    it('Should get internal error - HTTP-500', async () => {
      sandbox.stub(UserService, 'getUsersByIds').rejects();

      const erroMessage = 'Error on getUsersByIds';

      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/user/users-ids/${ids}?businessId=${businessId}`)
        .set(AUTH_HEADER);

      assert.strictEqual(response.status, 500);
      assert.strictEqual(response.body.message, erroMessage);
    });
  });

  describe('GET /cms/user/customers-ids/:ids', () => {
    beforeEach(async () => {
      sandbox = sinon.createSandbox();
      await loadTestData();
    });

    afterEach(async () => {
      sandbox.restore();
      await truncateBasicUserTestTables();
    });

    const ids = [1];

    it('Should get customers by ids --HTTP-200--', async () => {
      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/user/customers-ids/${ids}`)
        .set(AUTH_HEADER);

      assert.strictEqual(response.status, 200);
    });

    it('Should get internal error - HTTP-500', async () => {
      sandbox.stub(UserService, 'getCustomersByIds').rejects();

      const erroMessage = 'Error on getCustomersByIds';

      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/user/customers-ids/${ids}`)
        .set(AUTH_HEADER);

      assert.strictEqual(response.status, 500);
      assert.strictEqual(response.body.message, erroMessage);
    });
  });

  describe('POST /user/asociation', () => {
    beforeEach(async () => {
      sandbox = sinon.createSandbox();
      await loadTestData();
    });

    afterEach(async () => {
      sandbox.restore();
      await truncateBasicUserTestTables();
    });

    it('Should create user asociation - HTTP-201', async () => {
      const response = await chai.request(app)
        .post(`${ROOT_PATH}/cms/user/asociation`)
        .set(AUTH_HEADER)
        .send({
          source: 'POS',
          role: 'vendedor',
          user_id: 2,
          owner_id: 2,
          subsidiary_id: 1,
          business_id: 1,
        });

      assert.strictEqual(response.status, 201);
      assert.deepStrictEqual(
        {
          ...response.body,
          createdAt: null,
          updatedAt: null,
        },
        fakeUserAsociationResponse,
      );
    });

    it('Should get conflict invalid role- HTTP-409', async () => {
      const erroMessage = 'Rol: futbolista no permitido';

      const response = await chai.request(app)
        .post(`${ROOT_PATH}/cms/user/asociation`)
        .set(AUTH_HEADER)
        .send({
          source: 'POS',
          role: 'futbolista',
          user_id: 2,
          owner_id: 2,
          subsidiary_id: 1,
          business_id: 1,
        });

      assert.strictEqual(response.status, 409);
      assert.deepStrictEqual(response.body.message, erroMessage);
    });

    it('Should get not found person- HTTP-404', async () => {
      const erroMessage = 'Persona no encontrada';

      await db.raw(`TRUNCATE TABLE public.${PERSONA} RESTART IDENTITY CASCADE`);

      const response = await chai.request(app)
        .post(`${ROOT_PATH}/cms/user/asociation`)
        .set(AUTH_HEADER)
        .send({
          source: 'POS',
          role: 'vendedor',
          user_id: 2,
          owner_id: 2,
          subsidiary_id: 1,
          business_id: 1,
        });

      assert.strictEqual(response.status, 404);
      assert.deepStrictEqual(response.body.message, erroMessage);
    });

    it('Should get not found user- HTTP-404', async () => {
      const erroMessage = 'Usuario no encontrado';

      await db.raw(`TRUNCATE TABLE public.${USUARIO} RESTART IDENTITY CASCADE`);

      const response = await chai.request(app)
        .post(`${ROOT_PATH}/cms/user/asociation`)
        .set(AUTH_HEADER)
        .send({
          source: 'POS',
          role: 'vendedor',
          user_id: 2,
          owner_id: 2,
          subsidiary_id: 1,
          business_id: 1,
        });

      assert.strictEqual(response.status, 404);
      assert.deepStrictEqual(response.body.message, erroMessage);
    });

    it('Should get conflict role exist- HTTP-409', async () => {
      const erroMessage = 'Tu usuario ya esta asociado a un rol supervisor';

      const response = await chai.request(app)
        .post(`${ROOT_PATH}/cms/user/asociation`)
        .set(AUTH_HEADER)
        .send({
          source: 'POS',
          role: 'supervisor',
          user_id: 2,
          owner_id: 2,
          subsidiary_id: 1,
          business_id: 1,
        });

      assert.strictEqual(response.status, 409);
      assert.deepStrictEqual(response.body.message, erroMessage);
    });

    it('Should get Internal Error - HTTP-500', async () => {
      sandbox.stub(UserRepository, 'findEntityById').rejects();
      const erroMessage = 'Error on createUserAsociation';

      const response = await chai.request(app)
        .post(`${ROOT_PATH}/cms/user/asociation`)
        .set(AUTH_HEADER)
        .send({
          source: 'POS',
          role: 'supervisor',
          user_id: 2,
          owner_id: 2,
          subsidiary_id: 1,
          business_id: 1,
        });

      assert.strictEqual(response.status, 500);
      assert.strictEqual(response.body.message, erroMessage);
    });
  });

  describe('GET /user/source/:source', () => {
    beforeEach(async () => {
      sandbox = sinon.createSandbox();
      await loadTestData();
    });

    afterEach(async () => {
      sandbox.restore();
    });

    it('Should get user roles by source and filters - HTTP-200', async () => {
      const source = 'POS';
      const name = 'bruno';

      await chai.request(app)
        .post(`${ROOT_PATH}/cms/user`)
        .set(AUTH_HEADER)
        .send(payloadUser);

      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/user/source/${source}`)
        .query({ name })
        .set(AUTH_HEADER);

      assert.strictEqual(response.status, 200);
      assert.deepStrictEqual(response.body, fakeUsersBySourceResponse);
    });

    it('Should get Internal Error - HTTP-500', async () => {
      const source = 'BACKOFFICE';
      sandbox.stub(UserRoleRepository, 'findUserRolesBySourceAndFilters').rejects();
      const erroMessage = 'Error on getUsersBySourceAndFilters';

      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/user/source/${source}`)
        .set(AUTH_HEADER);

      assert.strictEqual(response.status, 500);
      assert.strictEqual(response.body.message, erroMessage);
    });
  });

  describe('POST /user/suppliers', () => {
    beforeEach(async () => {
      await truncateBasicUserTestTables();
      await db(ROLE).insert(rolesTableData);
      sandbox = sinon.createSandbox();
    });

    afterEach(async () => {
      sandbox.restore();
    });

    it('Should create suppliers - HTTP-201', async () => {
      const response = await chai.request(app)
        .post(`${ROOT_PATH}/cms/user/suppliers`)
        .send(fakeSupplierPayloadCampus)
        .set(AUTH_HEADER);

      assert.strictEqual(response.status, 201);
      assert.deepStrictEqual(
        {
          token: '...',
          user: {
            ...response.body.user,
            createdAt: null,
            updatedAt: null,
          },
        },
        fakeCreateSupplierResponse);
    });


    it('Should get Internal Error - HTTP-500', async () => {
      sandbox.stub(UserService, 'createSuppliers').rejects();
      const erroMessage = 'Error on createSuppliers';

      const response = await chai.request(app)
        .post(`${ROOT_PATH}/cms/user/suppliers`)
        .send(fakeSupplierPayloadCampus)
        .set(AUTH_HEADER);

      assert.strictEqual(response.status, 500);
      assert.strictEqual(response.body.message, erroMessage);
    });
  });
});
