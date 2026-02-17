const { Router } = require('express');
const BusinessController = require('../controllers/BusinessController');

const router = Router();

router.get('/user/:id(\\d+)', BusinessController.getBusinessByUserId);
router.put('/:id(\\d+)/update', BusinessController.updateBusinessById);

module.exports = router;
