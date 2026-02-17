const { Router } = require('express');
const SubsidiaryController = require('../controllers/SubsidiaryController');

const router = Router();

router.post('/', SubsidiaryController.createSubsidiary);
router.get('/:id(\\d+)', SubsidiaryController.getSubsidiaryById);
router.put('/:id(\\d+)/business/:business_id(\\d+)/update', SubsidiaryController.updateSubsidiaryById);
router.post('/:id(\\d+)/set/business/:business_id(\\d+)/user/:user_id(\\d+)', SubsidiaryController.setSubsidiaryToUser);
router.get('/business/:business_id(\\d+)', SubsidiaryController.getSubsidiariesByBusinessId);
router.get('/subsidiaries/:ids', SubsidiaryController.getSubsidiariesByIds);

module.exports = router;
