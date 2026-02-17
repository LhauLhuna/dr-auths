const { Router } = require('express');
const UserController = require('../controllers/UserController');

const router = Router();

router.post('/', UserController.createUser);
router.post('/facturatech', UserController.createUserFacturatech);
router.post('/asociation', UserController.createUserAsociation);

router.put('/:id(\\d+)', UserController.updateUserById);
router.put('/password/user/:user_id(\\d+)', UserController.updatePasswordByUserId);
router.get('/:id(\\d+)', UserController.getUserById);
router.get('/:id(\\d+)/businesses/:businessId(\\d+)', UserController.getUserByIdAndBusinessId);
router.get('/nit/:nit/business/:id(\\d+)', UserController.getUserByNitAndBusinessId);
router.get('/business/:id(\\d+)/list', UserController.getUsersByBusinessId);

router.get('/customer/:id(\\d+)', UserController.getCustomerById);
router.put('/customer/:id(\\d+)/business/:business_id(\\d+)', UserController.updateCustomerByIdAndBusinessId);
router.get('/customer/business/:id(\\d+)', UserController.getCustomersByBusinessId);
router.get('/customer/partial-list/business/:id(\\d+)', UserController.getCustomersByBusinessIdWithNitOrName);

router.put('/provider/:id(\\d+)/business/:business_id(\\d+)/update', UserController.updateProviderByIdAndBusinessId);
router.get('/provider/:id(\\d+)/business/:business_id(\\d+)', UserController.getProviderByIdAndBusinessId);
router.get('/provider/business/:business_id(\\d+)', UserController.getProvidersByBusinessId);
router.get('/provider/business/:business_id(\\d+)/list', UserController.getProvidersByBusinessIdAndFilters);
router.get('/facturatech/:facturatech_id(\\d+)', UserController.getUserByFacturatechId);
router.get('/users-ids/:ids', UserController.getUsersByIds);
router.get('/customers-ids/:ids', UserController.getCustomersByIds);
router.get('/source/:source', UserController.getUsersBySourceAndFilters);
router.post('/suppliers', UserController.createSuppliers);

module.exports = router;
