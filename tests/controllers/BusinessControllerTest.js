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
} = require('mocha');

const [app] = require('../../index');

// Repositories
const BusinessRepository = require('../../src/repositories/BusinessRepository');

const db = require('../../src/utils/db');

const {
  businessTableData, personasTableData,
} = require('../constants/TablesDataSource');

const { ROOT_PATH, API_KEY } = require('../../src/configs');

const ftechTransactionId = '50f0e633-5953-471f-9e04-a2b4ebb0b8c3';
const AUTH_HEADER = { 'api-key': API_KEY, [TRANSACTION_ID_HEADER]: ftechTransactionId };

const {
  fakeBusinessResponse,
  fakeBusinessResponsePersonaJuridica,
  fakeBusinessResponsePersonaNatural,
} = require('../constants/response/BusinessResponse');

const {
  fakeBusinessPayloadPersonaJuridica,
  fakeBusinessPayloadPersonaNatural,
} = require('../constants/request/BusinessRequest');

const {
  BUSINESS, PERSONA,
} = require('../../src/repositories/tables');

let sandbox;
chai.use(chaiHttp);

describe('BusinessController - [TEST]', () => {
  describe('GET business/user/:id', () => {
    const userId = 1;

    beforeEach(async () => {
      sandbox = sinon.createSandbox();
      await db.raw(`TRUNCATE TABLE ${BUSINESS} RESTART IDENTITY CASCADE`);

      await db(BUSINESS).insert(businessTableData);
      await db(PERSONA).insert(personasTableData);
    });

    afterEach(async () => {
      sandbox.restore();
    });

    it('Should get business by userId - HTTP-200', async () => {
      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/business/user/${userId}`)
        .set(AUTH_HEADER);

      assert.strictEqual(response.status, 200);
      assert.deepStrictEqual(
        { ...response.body, createdAt: null, updatedAt: null },
        fakeBusinessResponse,
      );
    });

    it('Should get business not found - HTTP-404', async () => {
      await db.raw(`TRUNCATE TABLE public.${BUSINESS} RESTART IDENTITY CASCADE`);

      const erroMessage = 'Empresa no encontrada';

      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/business/user/${userId}`)
        .set(AUTH_HEADER);

      assert.strictEqual(response.status, 404);
      assert.deepStrictEqual(response.body.message, erroMessage);
    });

    it('Should get Internal Error - HTTP-500', async () => {
      sandbox.stub(BusinessRepository, 'getBusinessByUserId').rejects();
      const erroMessage = 'Error on getBusinessByUserId';

      const response = await chai.request(app)
        .get(`${ROOT_PATH}/cms/business/user/${userId}`)
        .set(AUTH_HEADER);

      assert.strictEqual(response.status, 500);
      assert.strictEqual(response.body.message, erroMessage);
    });
  });

  describe('PUT /cms/business/:id/user/:id/update', () => {
    const businessId = 1;

    beforeEach(async () => {
      sandbox = sinon.createSandbox();

      await db.raw(`TRUNCATE TABLE ${BUSINESS} RESTART IDENTITY CASCADE`);
      await db(BUSINESS).insert(businessTableData);
    });

    afterEach(async () => {
      sandbox.restore();
    });

    it('update business persona juridica- HTTP-200', async () => {
      const response = await chai
        .request(app)
        .put(`${ROOT_PATH}/cms/business/${businessId}/update`)
        .set(AUTH_HEADER)
        .send(fakeBusinessPayloadPersonaJuridica);

      assert.strictEqual(response.status, 200);
      assert.deepStrictEqual({
        ...response.body,
        createdAt: null,
        updatedAt: null,
      }, fakeBusinessResponsePersonaJuridica);
    });

    it('update business persona juridica- HTTP-404', async () => {
      await db.raw(`TRUNCATE TABLE ${BUSINESS} RESTART IDENTITY CASCADE`);
      const errorMessage = 'Empresa no encontrada';

      const response = await chai
        .request(app)
        .put(`${ROOT_PATH}/cms/business/${businessId}/update`)
        .set(AUTH_HEADER)
        .send(fakeBusinessPayloadPersonaJuridica);

      assert.strictEqual(response.status, 404);
      assert.deepStrictEqual(response.body.message, errorMessage);
    });

    it('update business persona natural- HTTP-200', async () => {
      const response = await chai
        .request(app)
        .put(`${ROOT_PATH}/cms/business/${businessId}/update`)
        .set(AUTH_HEADER)
        .send(fakeBusinessPayloadPersonaNatural);

      assert.strictEqual(response.status, 200);
      assert.deepStrictEqual({
        ...response.body,
        createdAt: null,
        updatedAt: null,
      }, fakeBusinessResponsePersonaNatural);
    });

    it('Should get Internal Error - HTTP-500', async () => {
      sandbox.stub(BusinessRepository, 'updateBusinessById').rejects();
      const errorMessage = 'Error on updateBusinessById';

      const response = await chai
        .request(app)
        .put(`${ROOT_PATH}/cms/business/${businessId}/update`)
        .set(AUTH_HEADER)
        .send(fakeBusinessPayloadPersonaNatural);

      assert.strictEqual(response.status, 500);
      assert.strictEqual(response.body.message, errorMessage);
    });
  });
});
