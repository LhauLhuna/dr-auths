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

const {
  mockApiClear,
  mockApiPost,
} = require('../utils/ApiMock');

const SubsidiaryRepository = require('../../src/repositories/SubsidiaryRepository');

const SubsidiaryService = require('../../src/services/SubsidiaryService');

const db = require('../../src/utils/db');

const {
  ROOT_PATH,
  API_KEY,
  FACTURATECH_INVENTORY_URL,
} = require('../../src/configs');

const MS_INVENTORY_PATH = '/internal/api/facturatech-inventory';

const ftechTransactionId = '50f0e633-5953-471f-9e04-a2b4ebb0b8c3';
const AUTH_HEADER = { 'api-key': API_KEY, [TRANSACTION_ID_HEADER]: ftechTransactionId };

const {
  fakeSubsidiaryPayload,
  fakeUpdateSubsidiaryPayload,
} = require('../constants/request/SubsidiaryRequest');

const {
  fakeSubsidiaryResponse,
  fakeGetSubsidiaryResponse,
  fakeUpdateSubsidiaryResponse,
  fakeSubsidiaryUser,
  fakeGetSubsidiaryByBusinessIdResponse,
} = require('../constants/response/SubsidiaryResponse');

const {
  SUBSIDIARY,
  BUSINESS,
} = require('../../src/repositories/tables');

const {
  subsidiaryTableData,
  businessTableData,
} = require('../constants/TablesDataSource');

let sandbox;
chai.use(chaiHttp);

describe('SubsidiaryController - [TEST]', () => {
  describe('/cms/subsidiary, POST HTTP-201', () => {
    beforeEach(async () => {
      sandbox = sinon.createSandbox();
      await db.raw(`TRUNCATE TABLE ${SUBSIDIARY} RESTART IDENTITY CASCADE`);
      await db.raw(`TRUNCATE TABLE ${BUSINESS} RESTART IDENTITY CASCADE`);

      await db(BUSINESS).insert(businessTableData);
    });

    afterEach(async () => {
      sandbox.restore();
      mockApiClear();
    });

    it('Should get Internal Error - HTTP-500', async () => {
      sandbox.stub(SubsidiaryRepository, 'createSubsidiary').rejects();
      const erroMessage = 'Error on createSubsidiary';

      const response = await chai
        .request(app)
        .post(`${ROOT_PATH}/cms/subsidiary`)
        .set(AUTH_HEADER)
        .send(fakeSubsidiaryPayload);

      assert.strictEqual(response.status, 500);
      assert.strictEqual(response.body.message, erroMessage);
    });

    it('Create new subsidiary - HTTP-201', async () => {
      mockApiPost(
        FACTURATECH_INVENTORY_URL,
        `${MS_INVENTORY_PATH}/cms/warehouse`,
        {
          status: 201,
        },
      );

      const response = await chai
        .request(app)
        .post(`${ROOT_PATH}/cms/subsidiary`)
        .set(AUTH_HEADER)
        .send(fakeSubsidiaryPayload);

      assert.strictEqual(response.status, 201);
      assert.deepStrictEqual(
        { ...response.body, createdAt: null, updatedAt: null },
        fakeSubsidiaryResponse,
      );
    });
  });

  describe('/cms/subsidiary/:id, -GET HTTP-200', () => {
    const subsidiaryId = 1;
    beforeEach(async () => {
      sandbox = sinon.createSandbox();
      await db.raw(`TRUNCATE TABLE ${SUBSIDIARY} RESTART IDENTITY CASCADE`);

      await db(SUBSIDIARY).insert(subsidiaryTableData);
    });

    afterEach(async () => {
      sandbox.restore();
    });

    it('Should get Internal Error - HTTP-500', async () => {
      sandbox.stub(SubsidiaryService, 'getSubsidiaryById').rejects();
      const erroMessage = 'Error on getSubsidiaryById';

      const response = await chai
        .request(app)
        .get(`${ROOT_PATH}/cms/subsidiary/${subsidiaryId}`)
        .set(AUTH_HEADER);

      assert.strictEqual(response.status, 500);
      assert.strictEqual(response.body.message, erroMessage);
    });

    it('Should get Not found Error - HTTP-404', async () => {
      const inexistSubsidiaryId = 44;
      const erroMessage = `Sucursal con id: ${inexistSubsidiaryId} no encontrada`;

      const response = await chai
        .request(app)
        .get(`${ROOT_PATH}/cms/subsidiary/${inexistSubsidiaryId}`)
        .set(AUTH_HEADER);

      assert.strictEqual(response.status, 404);
      assert.strictEqual(response.body.message, erroMessage);
    });

    it('Get subsidiary by id- HTTP-200', async () => {
      const response = await chai
        .request(app)
        .get(`${ROOT_PATH}/cms/subsidiary/${subsidiaryId}`)
        .set(AUTH_HEADER);

      assert.strictEqual(response.status, 200);
      assert.deepStrictEqual(
        {
          ...response.body,
          createdAt: null,
          updatedAt: null,
        },
        fakeGetSubsidiaryResponse,
      );
    });
  });

  describe('/cms/subsidiary/:id(\\d+)/set/business/:business_id(\\d+)/user/:user_id(\\d+) SubsidiaryToUser, HTTP-201', () => {
    const userId = 1;
    const businessId = 1;
    const subsidiaryId = 1;

    beforeEach(async () => {
      sandbox = sinon.createSandbox();

      await db.raw(`TRUNCATE TABLE ${SUBSIDIARY} RESTART IDENTITY CASCADE`);

      await db(SUBSIDIARY).insert(subsidiaryTableData);
    });
    afterEach(async () => {
      sandbox.restore();
    });

    it('Should get Internal Error - HTTP-500', async () => {
      sandbox.stub(SubsidiaryService, 'setSubsidiaryToUser').rejects();
      const erroMessage = 'Error on setSubsidiaryToUser';

      const response = await chai
        .request(app)
        .post(`${ROOT_PATH}/cms/subsidiary/${subsidiaryId}/set/business/${businessId}/user/${userId}`)
        .set(AUTH_HEADER)
        .send();

      assert.strictEqual(response.status, 500);
      assert.strictEqual(response.body.message, erroMessage);
    });

    it('Create new subsidiary to user- HTTP-201', async () => {
      const response = await chai
        .request(app)
        .post(`${ROOT_PATH}/cms/subsidiary/${subsidiaryId}/set/business/${businessId}/user/${userId}`)
        .set(AUTH_HEADER)
        .send();

      assert.strictEqual(response.status, 201);
      assert.deepStrictEqual(
        { ...response.body, createdAt: null, updatedAt: null },
        fakeSubsidiaryUser,
      );
    });
  });

  describe('PUT /cms/subsidiary/business/:business_id/update/:id', () => {
    beforeEach(async () => {
      sandbox = sinon.createSandbox();

      await db.raw(`TRUNCATE TABLE ${SUBSIDIARY} RESTART IDENTITY CASCADE`);

      await db(SUBSIDIARY).insert(subsidiaryTableData);
    });

    afterEach(async () => {
      sandbox.restore();
    });

    it('Should get Internal Error - HTTP-500', async () => {
      sandbox.stub(SubsidiaryService, 'updateSubsidiaryById').rejects();
      const erroMessage = 'Error on updateSubsidiaryById';

      const businessId = 1;
      const subsidiaryId = 1;

      const response = await chai
        .request(app)
        .put(`${ROOT_PATH}/cms/subsidiary/${subsidiaryId}/business/${businessId}/update`)
        .set(AUTH_HEADER)
        .send(fakeUpdateSubsidiaryPayload);

      assert.strictEqual(response.status, 500);
      assert.strictEqual(response.body.message, erroMessage);
    });

    it('Update subsidiary by id, business id, user id - HTTP-201', async () => {
      const businessId = 1;
      const subsidiaryId = 1;

      const response = await chai
        .request(app)
        .put(`${ROOT_PATH}/cms/subsidiary/${subsidiaryId}/business/${businessId}/update`)
        .set(AUTH_HEADER)
        .send(fakeUpdateSubsidiaryPayload);

      assert.strictEqual(response.status, 200);
      assert.deepStrictEqual(
        { ...response.body, createdAt: null, updatedAt: null },
        fakeUpdateSubsidiaryResponse,
      );
    });

    it('it should throws not found error - HTTP-404', async () => {
      const businessId = 11;
      const subsidiaryId = 12;
      const erroMessage = 'Sucursal no encontrada';

      const response = await chai
        .request(app)
        .put(`${ROOT_PATH}/cms/subsidiary/${subsidiaryId}/business/${businessId}/update`)
        .set(AUTH_HEADER)
        .send(fakeUpdateSubsidiaryPayload);

      assert.strictEqual(response.status, 404);
      assert.deepStrictEqual(response.body.message, erroMessage);
    });
  });

  describe('GET /cms/subsidiary/business/:business_id', () => {
    const businessId = 1;
    beforeEach(async () => {
      sandbox = sinon.createSandbox();
      await db.raw(`TRUNCATE TABLE ${SUBSIDIARY} RESTART IDENTITY CASCADE`);

      await db(SUBSIDIARY).insert(subsidiaryTableData);
    });

    afterEach(async () => {
      sandbox.restore();
    });

    it('Should get Internal Error - HTTP-500', async () => {
      sandbox.stub(SubsidiaryService, 'getSubsidiariesByBusinessId').rejects();
      const erroMessage = 'Error on getSubsidiariesByBusinessId';

      const response = await chai
        .request(app)
        .get(`${ROOT_PATH}/cms/subsidiary/business/${businessId}`)
        .set(AUTH_HEADER);

      assert.strictEqual(response.status, 500);
      assert.strictEqual(response.body.message, erroMessage);
    });

    it('Get subsidiary by business_id- HTTP-200', async () => {
      const response = await chai
        .request(app)
        .get(`${ROOT_PATH}/cms/subsidiary/business/${businessId}`)
        .set(AUTH_HEADER);

      const subsidiaries = response.body.map((subsidiary) => ({
        ...subsidiary,
        createdAt: null,
        updatedAt: null,
      }));

      assert.strictEqual(response.status, 200);
      assert.deepStrictEqual(subsidiaries, fakeGetSubsidiaryByBusinessIdResponse);
    });
  });

  describe('/cms/subsidiary/subsidiaries/:ids', () => {
    const ids = [1];
    beforeEach(async () => {
      sandbox = sinon.createSandbox();
      await db.raw(`TRUNCATE TABLE ${SUBSIDIARY} RESTART IDENTITY CASCADE`);

      await db(SUBSIDIARY).insert(subsidiaryTableData);
    });

    afterEach(async () => {
      sandbox.restore();
    });

    it('Should get Internal Error - HTTP-500', async () => {
      sandbox.stub(SubsidiaryService, 'getSubsidiariesByIds').rejects();
      const erroMessage = 'Error on getSubsidiariesByIds';

      const response = await chai
        .request(app)
        .get(`${ROOT_PATH}/cms/subsidiary/subsidiaries/${ids}`)
        .set(AUTH_HEADER);

      assert.strictEqual(response.status, 500);
      assert.strictEqual(response.body.message, erroMessage);
    });

    it('Get subsidiary by business_id- HTTP-200', async () => {
      const response = await chai
        .request(app)
        .get(`${ROOT_PATH}/cms/subsidiary/subsidiaries/${ids}`)
        .set(AUTH_HEADER);

      const subsidiaries = response.body.map((subsidiary) => ({
        ...subsidiary,
        createdAt: null,
        updatedAt: null,
      }));

      assert.strictEqual(response.status, 200);
      assert.deepStrictEqual(subsidiaries, fakeGetSubsidiaryByBusinessIdResponse);
    });
  });
});
