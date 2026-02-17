const { TRANSACTION_ID_HEADER } = require('@facturatech/middlewares').TransactionIdMiddleware;
const assert = require('assert');
const chai = require('chai');
const chaiHttp = require('chai-http');
const sinon = require('sinon');
const {
  describe,
  afterEach,
  beforeEach,
  it,
  after,
} = require('mocha');

const { OriginalRedis } = require('@facturatech/utils/src/redis/cacheManager');

const [app, server] = require('../../index');

const CacheController = require('../../src/controllers/CacheController');
const CacheService = require('../../src/services/CacheService');

let sandbox = sinon.createSandbox();

const {
  ROOT_PATH,
  API_KEY,
} = require('../../src/configs');

const ftechTransactionId = '50f0e633-5953-471f-9e04-a2b4ebb0b8c3';
const AUTH_HEADER = { 'api-key': API_KEY, [TRANSACTION_ID_HEADER]: ftechTransactionId };

chai.use(chaiHttp);

describe('CacheController', () => {
  after(async () => server.close());
  describe(' /clear-cache stub', () => {
    beforeEach(async () => {
      sandbox = sinon.createSandbox();
      await OriginalRedis.flushdb();
      await CacheService.clearAllCache({});
    });

    afterEach(async () => {
      sandbox.restore();
    });

    it('It should get a 500', async () => {
      sandbox.stub(CacheService, 'clearAllCache').rejects();
      const response = await chai.request(app)
        .delete(`${ROOT_PATH}/cache/clear`)
        .set(AUTH_HEADER);

      assert.strictEqual(response.body.message, 'Error on clearCache');
      assert.strictEqual(response.status, 500);
    });

    it('It should get a 500 Could not clearCache', async () => {
      sandbox.stub(CacheService, 'clearAllCache').rejects();

      const res = {
        send: (responseInfo) => responseInfo,
      };

      const response = await CacheController.clearCache(
        {
          headers: AUTH_HEADER,
        },
        res,
        (next) => next,
      );

      assert.deepStrictEqual(response.message, 'Error on clearCache');
    });
  });
});
