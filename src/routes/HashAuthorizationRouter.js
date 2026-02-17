const { Router } = require('express');
const HashAuthorizationController = require('../controllers/HashAuthorizationController');

const router = Router();
router.post('/role/:role', HashAuthorizationController.createHashAuthorization);

module.exports = router;
