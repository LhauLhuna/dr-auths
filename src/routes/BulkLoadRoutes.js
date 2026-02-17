const router = require('express').Router();

const fileUpload = require('express-fileupload');

const { fileRequired, csvRequired } = require('@facturatech/middlewares/src/FilesMiddleware');
const BulkLoadController = require('../controllers/BulkLoadController');

router.use(fileUpload({}));

router.post(
  '/customers/create/business/:business_id/user/:user_id/owner/:owner_id',
  [fileRequired, csvRequired],
  BulkLoadController.createCustomersBulkFile,
);
router.post(
  '/providers/create/business/:business_id/user/:user_id/owner/:owner_id',
  [fileRequired, csvRequired],
  BulkLoadController.createProvidersBulkFile,
);

module.exports = router;
