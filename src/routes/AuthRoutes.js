const { Router } = require('express');
const AuthController = require('../controllers/AuthController');

const router = Router();
router.post('/login', AuthController.login);
router.post('/validate-token', AuthController.validateTokenFtech);
router.get('/roles/:ms_role', AuthController.getRolesByMs);

module.exports = router;
