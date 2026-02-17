const router = require('express').Router();
const { apiKeyMidd, setApiKey } = require('@facturatech/middlewares').ApiKeyOrAuthKeyMiddleware;
const { requireTransactionId } = require('@facturatech/middlewares').TransactionIdMiddleware;
const { API_KEY } = require('./configs');

require('express-async-errors');

const UserRoutes = require('./routes/UserRoutes');
const AuthRoutes = require('./routes/AuthRoutes');
const CacheRoutes = require('./routes/CacheRoutes');
const BusinessRoutes = require('./routes/BusinessRoutes');
const SubsidiaryRoutes = require('./routes/SubsidiaryRoutes');
const BulkLoadRoutes = require('./routes/BulkLoadRoutes');
const OwnerRoutes = require('./routes/OwnerRoutes');
const HashAuthorizationRouter = require('./routes/HashAuthorizationRouter');

const HealthController = require('./controllers/HealthController');

setApiKey(API_KEY);

router.use('/cms/user', [apiKeyMidd, requireTransactionId], UserRoutes);
router.use('/cms/auth', [apiKeyMidd, requireTransactionId], AuthRoutes);
router.use('/cache', [apiKeyMidd, requireTransactionId], CacheRoutes);
router.use('/cms/business', [apiKeyMidd, requireTransactionId], BusinessRoutes);
router.use('/cms/subsidiary', [apiKeyMidd, requireTransactionId], SubsidiaryRoutes);
router.use('/cms/bulk-load', [apiKeyMidd, requireTransactionId], BulkLoadRoutes);
router.use('/cms/owner', [apiKeyMidd, requireTransactionId], OwnerRoutes);
router.use('/cms/hash-authorization', [apiKeyMidd, requireTransactionId], HashAuthorizationRouter);

router.get('/health-check', HealthController.healthCheck);

module.exports = router;
