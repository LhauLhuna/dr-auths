const { Router } = require('express');
const OwnerController = require('../controllers/OwnerController');

const router = Router();

router.get('/nit/:nit', OwnerController.getOwnerByNit);

module.exports = router;
