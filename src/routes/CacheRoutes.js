const { Router } = require('express');
const CacheController = require('../controllers/CacheController');

const router = Router();

router.delete('/clear', CacheController.clearCache);

module.exports = router;
