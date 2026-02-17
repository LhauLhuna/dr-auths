const { TRANSACTION_ID_HEADER } = require('@facturatech/middlewares').TransactionIdMiddleware;
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const chai = require('chai');
const sinon = require('sinon');
const chaiHttp = require('chai-http');

const {
  describe, afterEach, beforeEach, it, after,
} = require('mocha');

const { FACTURATECH_FILES } = require('@facturatech/utils/src/constants/general');

const [app, server] = require('../../index');

const db = require('../../src/utils/db');

const {
  ROOT_PATH,
  API_KEY,
  CDN_URL,
  S3_BUCKET_NAME,
  FACTURATECH_FILES_URL,
} = require('../../src/configs');

const ftechTransactionId = '50f0e633-5953-471f-9e04-a2b4ebb0b8c3';
const AUTH_HEADER = { 'api-key': API_KEY, [TRANSACTION_ID_HEADER]: ftechTransactionId };

const {
  fakeUploadCreateBulkLoadSuccessResponse,
  fakeCreateBulkLoadCustomerResponse,
  fakeCreateBulkLoadProviderResponse,
} = require('../constants');

const {
  BULK_LOAD_FILES,
} = require('../../src/repositories/tables');

const BulksRepository = require('../../src/repositories/BulksRepository');

let sandbox;
chai.use(chaiHttp);

const { mockApiClear, mockApiPost } = require('../utils/ApiMock');

describe('BulkLoadControllerTest - [TEST]', () => {
  after(async () => server.close());

  describe('/cms/customers', () => {
    const businessId = 1;
    const ownerId = 1;
    const userTrackId = 1;
    const fileName = 'fakeFile.csv';

    beforeEach(async () => {
      sandbox = sinon.createSandbox();
      await db.raw(`TRUNCATE TABLE ${BULK_LOAD_FILES} RESTART IDENTITY CASCADE`);
      mockApiClear();
      const successCreateUploadFileResponse = fakeUploadCreateBulkLoadSuccessResponse(
        businessId,
        fileName,
        CDN_URL,
        S3_BUCKET_NAME,
        'customers',
      );

      mockApiPost(
        FACTURATECH_FILES_URL,
        `/internal/api/${FACTURATECH_FILES}/cms/bulks/customers-bulk-file/businesses/${businessId}/users/${ownerId}`,
        {
          status: 200,
          body: successCreateUploadFileResponse,
        },
      );
    });

    afterEach(async () => {
      sandbox.restore();
      mockApiClear();
    });

    it('Create bulk load customer file - HTTP-201', async () => {
      const response = await chai
        .request(app)
        .post(`${ROOT_PATH}/cms/bulk-load/customers/create/business/${businessId}/user/${userTrackId}/owner/${ownerId}`)
        .set(AUTH_HEADER)
        .attach(
          'file',
          fs.readFileSync(
            path.resolve(__dirname, '../assets/customerBulkLoad.csv'),
          ),
          'customerBulkLoad.csv',
        );

      assert.strictEqual(response.status, 201);
      assert.deepStrictEqual(
        {
          ...response.body.path,
          ...response.body.status,
        },
        {
          ...fakeCreateBulkLoadCustomerResponse(CDN_URL, businessId, fileName).path,
          ...fakeCreateBulkLoadCustomerResponse(CDN_URL, businessId, fileName).status,
        },
      );
    });

    it('Should get BadRequestError when create bulk load without attach customer file - HTTP-400', async () => {
      const errMessage = 'File is required';

      const response = await chai
        .request(app)
        .post(`${ROOT_PATH}/cms/bulk-load/customers/create/business/${businessId}/user/${userTrackId}/owner/${ownerId}`)
        .set(AUTH_HEADER);

      assert.strictEqual(response.status, 400);
      assert.strictEqual(response.body.message, errMessage);
    });

    it('Should get Internal Error from resource when create bulk load customer file - HTTP-500', async () => {
      sandbox.stub(BulksRepository, 'createBulkLoad').rejects();

      mockApiPost(
        FACTURATECH_FILES_URL,
        `/internal/api/${FACTURATECH_FILES}/cms/bulks/customers-bulk-file/${ownerId}/businesses/${businessId}`,
        {
          status: 500,
        },
      );

      const response = await chai
        .request(app)
        .post(`${ROOT_PATH}/cms/bulk-load/customers/create/business/${businessId}/user/${userTrackId}/owner/${ownerId}`)
        .set(AUTH_HEADER)
        .attach(
          'file',
          fs.readFileSync(
            path.resolve(__dirname, '../assets/customerBulkLoad.csv'),
          ),
          'customerBulkLoad.csv',
        );

      assert.strictEqual(response.status, 500);
    });

    it('Create bulk load customer file should return error because invalid csv file - HTTP-400', async () => {
      const responseMessage = 'Only CSV files are allowed';
      const response = await chai
        .request(app)
        .post(`${ROOT_PATH}/cms/bulk-load/customers/create/business/${businessId}/user/${userTrackId}/owner/${ownerId}`)
        .set(AUTH_HEADER)
        .attach(
          'file',
          Buffer.from('test fake file'),
        );

      assert.strictEqual(response.status, 400);
      assert.strictEqual(response.body.message, responseMessage);
    });
  });

  describe('/cms/providers', () => {
    const businessId = 1;
    const ownerId = 1;
    const userTrackId = 1;
    const fileName = 'fakeFile.csv';

    beforeEach(async () => {
      sandbox = sinon.createSandbox();
      await db.raw(`TRUNCATE TABLE ${BULK_LOAD_FILES} RESTART IDENTITY CASCADE`);
      mockApiClear();
      const successCreateUploadFileResponse = fakeUploadCreateBulkLoadSuccessResponse(
        businessId,
        fileName,
        CDN_URL,
        S3_BUCKET_NAME,
        'providers',
      );

      mockApiPost(
        FACTURATECH_FILES_URL,
        `/internal/api/${FACTURATECH_FILES}/cms/bulks/providers-bulk-file/businesses/${businessId}/users/${ownerId}`,
        {
          status: 200,
          body: successCreateUploadFileResponse,
        },
      );
    });

    afterEach(async () => {
      sandbox.restore();
      mockApiClear();
    });

    it('Create bulk load Provider file - HTTP-201', async () => {
      const response = await chai
        .request(app)
        .post(`${ROOT_PATH}/cms/bulk-load/providers/create/business/${businessId}/user/${userTrackId}/owner/${ownerId}`)
        .set(AUTH_HEADER)
        .attach(
          'file',
          fs.readFileSync(
            path.resolve(__dirname, '../assets/providerBulkLoad.csv'),
          ),
          'providerBulkLoad.csv',
        );

      assert.strictEqual(response.status, 201);
      assert.deepStrictEqual(
        {
          ...response.body.path,
          ...response.body.status,
        },
        {
          ...fakeCreateBulkLoadProviderResponse(CDN_URL, businessId, fileName).path,
          ...fakeCreateBulkLoadProviderResponse(CDN_URL, businessId, fileName).status,
        },
      );
    });

    it('Should get BadRequestError when create bulk load without attach provider file - HTTP-400', async () => {
      const errMessage = 'File is required';

      const response = await chai
        .request(app)
        .post(`${ROOT_PATH}/cms/bulk-load/providers/create/business/${businessId}/user/${userTrackId}/owner/${ownerId}`)
        .set(AUTH_HEADER);

      assert.strictEqual(response.status, 400);
      assert.strictEqual(response.body.message, errMessage);
    });

    it('Create bulk load Provider file should return error because invalid csv file - HTTP-400', async () => {
      const responseMessage = 'Only CSV files are allowed';
      const response = await chai
        .request(app)
        .post(`${ROOT_PATH}/cms/bulk-load/providers/create/business/${businessId}/user/${userTrackId}/owner/${ownerId}`)
        .set(AUTH_HEADER)
        .attach(
          'file',
          Buffer.from('test fake file'),
        );

      assert.strictEqual(response.status, 400);
      assert.strictEqual(response.body.message, responseMessage);
    });
  });

  describe('Get internal Error from resource,  BulkLoad Customer', () => {
    const businessId = 1;
    const ownerId = 1;
    const userTrackId = 1;
    const errMessage = 'InternalError';

    beforeEach(async () => {
      sandbox = sinon.createSandbox();
      await db.raw(`TRUNCATE TABLE ${BULK_LOAD_FILES} RESTART IDENTITY CASCADE`);
      mockApiClear();

      mockApiPost(
        FACTURATECH_FILES_URL,
        `/internal/api/${FACTURATECH_FILES}/cms/bulks/customers-bulk-file/businesses/${businessId}/users/${ownerId}`,
        {
          status: 500,
        },
      );
    });

    afterEach(async () => {
      sandbox.restore();
      mockApiClear();
    });

    it('Should get Internal Error from resource when create bulk load customer file - HTTP-500', async () => {
      const response = await chai
        .request(app)
        .post(`${ROOT_PATH}/cms/bulk-load/customers/create/business/${businessId}/user/${userTrackId}/owner/${ownerId}`)
        .set(AUTH_HEADER)
        .attach(
          'file',
          fs.readFileSync(
            path.resolve(__dirname, '../assets/customerBulkLoad.csv'),
          ),
          'customerBulkLoad.csv',
        );

      assert.strictEqual(response.status, 500);
      assert.deepStrictEqual(response.body.message.status, errMessage);
    });
  });

  describe('Get internal Error from resource, BulkLoad Providers', () => {
    const businessId = 1;
    const ownerId = 1;
    const userTrackId = 1;
    const errMessage = 'InternalError';

    beforeEach(async () => {
      sandbox = sinon.createSandbox();
      await db.raw(`TRUNCATE TABLE ${BULK_LOAD_FILES} RESTART IDENTITY CASCADE`);
      mockApiClear();

      mockApiPost(
        FACTURATECH_FILES_URL,
        `/internal/api/${FACTURATECH_FILES}/cms/bulks/providers-bulk-file/businesses/${businessId}/users/${ownerId}`,
        {
          status: 500,
        },
      );
    });

    afterEach(async () => {
      sandbox.restore();
      mockApiClear();
    });

    it('Should get Internal Error from resource when create bulk load customer file - HTTP-500', async () => {
      const response = await chai
        .request(app)
        .post(`${ROOT_PATH}/cms/bulk-load/providers/create/business/${businessId}/user/${userTrackId}/owner/${ownerId}`)
        .set(AUTH_HEADER)
        .attach(
          'file',
          fs.readFileSync(
            path.resolve(__dirname, '../assets/providerBulkLoad.csv'),
          ),
          'providerBulkLoad.csv',
        );

      assert.strictEqual(response.status, 500);
      assert.deepStrictEqual(response.body.message.status, errMessage);
    });
  });
});
