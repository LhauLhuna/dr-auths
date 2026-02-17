const { errorHandler } = require('@facturatech/utils/src/handlers/ErrorHandler');
const { validateSchema } = require('@facturatech/utils/src/functions/schemas');
const { loggerDefault } = require('@facturatech/utils/src/functions/logger');
const { getTransactionId } = require('@facturatech/middlewares').TransactionIdMiddleware;
const {
  updateUserSchema,
  updatePassword,
  personSchema,
  userAsociationSchema,
  createUserFacturatechSchema,
} = require('../schemas/UserSchema');

const UserService = require('../services/UserService');

const logName = 'UserController';

const createUser = async (req, res, next) => {
  const ftechTransactionId = getTransactionId(req);
  loggerDefault(logName, createUser.name, req, ftechTransactionId);
  try {
    await validateSchema(personSchema, req.body);
    const response = await UserService.createUser(req.body, ftechTransactionId);

    return res.status(201).send(response);
  } catch (err) {
    return next(errorHandler(err, `Error on ${createUser.name}`));
  }
};

const getUserById = async (req, res, next) => {
  const ftechTransactionId = getTransactionId(req);
  loggerDefault(logName, getUserById.name, req, ftechTransactionId);
  try {
    const { id: userId } = req.params;
    const response = await UserService.getUserById(+userId, ftechTransactionId);

    return res.send(response);
  } catch (err) {
    return next(errorHandler(err, `Error on ${getUserById.name}`));
  }
};

const getUserByIdAndBusinessId = async (req, res, next) => {
  const ftechTransactionId = getTransactionId(req);
  loggerDefault(logName, getUserByIdAndBusinessId.name, req, ftechTransactionId);
  try {
    const { id: userId, businessId } = req.params;
    const response = await UserService.getUserByIdAndBusinessId(+userId, +businessId, ftechTransactionId);

    return res.send(response);
  } catch (err) {
    return next(errorHandler(err, `Error on ${getUserByIdAndBusinessId.name}`));
  }
};

const getUsersByBusinessId = async (req, res, next) => {
  const ftechTransactionId = getTransactionId(req);
  loggerDefault(logName, getUsersByBusinessId.name, req, ftechTransactionId);
  try {
    const {
      size = 10, page = 1, sort = -1, role = null,
    } = req.query;
    const { id } = req.params;

    const pagination = {
      size: parseInt(size, 10) > 0 ? parseInt(size, 10) : 10,
      page: parseInt(page, 10) > 0 ? parseInt(page, 10) : 1,
    };

    const response = await UserService.getUsersByBusinessId(id, pagination, sort, ftechTransactionId, role);

    return res.send(response);
  } catch (err) {
    return next(errorHandler(err, `Error on ${getUsersByBusinessId.name}`));
  }
};

const updateUserById = async (req, res, next) => {
  const ftechTransactionId = getTransactionId(req);
  loggerDefault(logName, updateUserById.name, req, ftechTransactionId);
  try {
    const { id } = req.params;
    const body = await validateSchema(updateUserSchema, req.body);
    const response = await UserService.updateUserById(body, id, ftechTransactionId);

    return res.send(response);
  } catch (err) {
    return next(errorHandler(err, `Error on ${updateUserById.name}`));
  }
};

const updatePasswordByUserId = async (req, res, next) => {
  const ftechTransactionId = getTransactionId(req);
  loggerDefault(logName, updatePasswordByUserId.name, req);
  try {
    const { user_id: userId } = req.params;
    const payloadPasswords = await validateSchema(updatePassword, req.body);
    const response = await UserService.updatePasswordByUserId(payloadPasswords, userId, ftechTransactionId);

    return res.send(response);
  } catch (err) {
    return next(errorHandler(err, `Error on ${updatePasswordByUserId.name}`));
  }
};

const getUserByNitAndBusinessId = async (req, res, next) => {
  const ftechTransactionId = getTransactionId(req);
  loggerDefault(logName, getUserByNitAndBusinessId.name, req, ftechTransactionId);
  try {
    const { nit, id: businessId } = req.params;
    const response = await UserService.getUserByNitAndBusinessId(nit, +businessId, ftechTransactionId);

    return res.send(response);
  } catch (err) {
    return next(errorHandler(err, `Error on ${getUserByNitAndBusinessId.name}`));
  }
};

const getCustomerById = async (req, res, next) => {
  const ftechTransactionId = getTransactionId(req);
  loggerDefault(logName, getCustomerById.name, req, ftechTransactionId);
  try {
    const { id } = req.params;
    const response = await UserService.getCustomerById(id, ftechTransactionId);

    return res.send(response);
  } catch (err) {
    return next(errorHandler(err, `Error on ${getCustomerById.name}`));
  }
};

const updateCustomerByIdAndBusinessId = async (req, res, next) => {
  const ftechTransactionId = getTransactionId(req);
  loggerDefault(logName, updateCustomerByIdAndBusinessId.name, req, ftechTransactionId);
  try {
    const { id, business_id: businessId } = req.params;
    const customer = await validateSchema(updateUserSchema, req.body);
    const response = await UserService.updateCustomerByIdAndBusinessId(customer, id, businessId, ftechTransactionId);

    return res.send(response);
  } catch (err) {
    return next(errorHandler(err, `Error on ${updateCustomerByIdAndBusinessId.name}`));
  }
};

const getCustomersByBusinessId = async (req, res, next) => {
  const ftechTransactionId = getTransactionId(req);
  loggerDefault(logName, getCustomersByBusinessId.name, req, ftechTransactionId);
  try {
    const { size = 10, page = 1, sort = -1 } = req.query;
    const { id: businessId } = req.params;

    const pagination = {
      size: parseInt(size, 10) > 0 ? parseInt(size, 10) : 10,
      page: parseInt(page, 10) > 0 ? parseInt(page, 10) : 1,
    };

    const response = await UserService.getCustomersByBusinessId(businessId, pagination, sort, ftechTransactionId);

    return res.send(response);
  } catch (err) {
    return next(errorHandler(err, `Error on ${getCustomersByBusinessId.name}`));
  }
};

const updateProviderByIdAndBusinessId = async (req, res, next) => {
  const ftechTransactionId = getTransactionId(req);
  loggerDefault(logName, updateProviderByIdAndBusinessId.name, req, ftechTransactionId);
  try {
    const { id, business_id: businessId } = req.params;
    const provider = await validateSchema(updateUserSchema, req.body);
    const response = await UserService.updateProviderByIdAndBusinessId(provider, id, businessId, ftechTransactionId);

    return res.send(response);
  } catch (err) {
    return next(errorHandler(err, `Error on ${updateProviderByIdAndBusinessId.name}`));
  }
};

const getProviderByIdAndBusinessId = async (req, res, next) => {
  const ftechTransactionId = getTransactionId(req);
  loggerDefault(logName, getProviderByIdAndBusinessId.name, req, ftechTransactionId);
  try {
    const { id, business_id: businessId } = req.params;
    const response = await UserService.getProviderByIdAndBusinessId(id, businessId, ftechTransactionId);

    return res.send(response);
  } catch (err) {
    return next(errorHandler(err, `Error on ${getProviderByIdAndBusinessId.name}`));
  }
};

const getProvidersByBusinessId = async (req, res, next) => {
  const ftechTransactionId = getTransactionId(req);
  loggerDefault(logName, getProvidersByBusinessId.name, req, ftechTransactionId);
  try {
    const { size = 10, page = 1, sort = -1 } = req.query;
    const { business_id: businessId } = req.params;

    const pagination = {
      size: parseInt(size, 10) > 0 ? parseInt(size, 10) : 10,
      page: parseInt(page, 10) > 0 ? parseInt(page, 10) : 1,
    };

    const response = await UserService.getProvidersByBusinessId(businessId, pagination, sort, ftechTransactionId);

    return res.send(response);
  } catch (err) {
    return next(errorHandler(err, `Error on ${getProvidersByBusinessId.name}`));
  }
};

const getProvidersByBusinessIdAndFilters = async (req, res, next) => {
  const ftechTransactionId = getTransactionId(req);
  loggerDefault(logName, getProvidersByBusinessIdAndFilters.name, req, ftechTransactionId);

  try {
    const { business_id: businessId } = req.params;

    const {
      size = 10, page = 1, sort = -1, nit = null, names = null,
    } = req.query;

    const pagination = {
      size: parseInt(size, 10) > 0 ? parseInt(size, 10) : 10,
      page: parseInt(page, 10) > 0 ? parseInt(page, 10) : 1,
    };

    const response = await UserService
      .getProvidersByBusinessIdAndFilters(
        businessId,
        ftechTransactionId,
        nit,
        names,
        pagination,
        sort,
      );

    return res.send(response);
  } catch (err) {
    return next(errorHandler(err, `Error on ${getProvidersByBusinessIdAndFilters.name}`));
  }
};

const getUserByFacturatechId = async (req, res, next) => {
  const ftechTransactionId = getTransactionId(req);
  loggerDefault(logName, getUserByFacturatechId.name, req, ftechTransactionId);
  try {
    const { facturatech_id: facturatechId } = req.params;
    const response = await UserService.getUserByFacturatechId(facturatechId, ftechTransactionId);

    return res.send(response);
  } catch (err) {
    return next(errorHandler(err, `Error on ${getUserByFacturatechId.name}`));
  }
};

const getCustomersByBusinessIdWithNitOrName = async (req, res, next) => {
  const ftechTransactionId = getTransactionId(req);
  loggerDefault(logName, getCustomersByBusinessIdWithNitOrName.name, req, ftechTransactionId);
  try {
    const {
      size = 10, page = 1, sort = -1, nombre = null, nit = null,
    } = req.query;

    const { id: businessId } = req.params;

    const pagination = {
      size: parseInt(size, 10) > 0 ? parseInt(size, 10) : 10,
      page: parseInt(page, 10) > 0 ? parseInt(page, 10) : 1,
    };

    const response = await UserService
      .getCustomersByBusinessIdWithNitOrName(businessId, pagination, sort, nombre, nit, ftechTransactionId);

    return res.send(response);
  } catch (err) {
    return next(errorHandler(err, `Error on ${getCustomersByBusinessIdWithNitOrName.name}`));
  }
};

const getUsersByIds = async (req, res, next) => {
  const ftechTransactionId = getTransactionId(req);
  loggerDefault(logName, getUsersByIds.name, req, ftechTransactionId);
  const { ids } = req.params;
  try {
    const response = await UserService.getUsersByIds(ids, req.query, ftechTransactionId);

    return res.send(response);
  } catch (err) {
    return next(errorHandler(err, `Error on ${getUsersByIds.name}`));
  }
};

const getCustomersByIds = async (req, res, next) => {
  const ftechTransactionId = getTransactionId(req);
  loggerDefault(logName, getCustomersByIds.name, req, ftechTransactionId);
  const { ids } = req.params;
  try {
    const response = await UserService.getCustomersByIds(ids, ftechTransactionId);

    return res.send(response);
  } catch (err) {
    return next(errorHandler(err, `Error on ${getCustomersByIds.name}`));
  }
};

const createUserAsociation = async (req, res, next) => {
  const ftechTransactionId = getTransactionId(req);
  loggerDefault(logName, createUserAsociation.name, req, ftechTransactionId);
  try {
    await validateSchema(userAsociationSchema, req.body);
    const response = await UserService.createUserAsociation(req.body, ftechTransactionId);

    return res.status(201).send(response);
  } catch (err) {
    return next(errorHandler(err, `Error on ${createUserAsociation.name}`));
  }
};

const createUserFacturatech = async (req, res, next) => {
  const ftechTransactionId = getTransactionId(req);
  loggerDefault(logName, createUserFacturatech.name, req, ftechTransactionId);
  try {
    await validateSchema(createUserFacturatechSchema, req.body);
    const response = await UserService.createUser(req.body, ftechTransactionId);

    return res.status(201).send(response);
  } catch (err) {
    return next(errorHandler(err, `Error on ${createUserFacturatech.name}`));
  }
};

const getUsersBySourceAndFilters = async (req, res, next) => {
  const ftechTransactionId = getTransactionId(req);
  loggerDefault(logName, getUsersBySourceAndFilters.name, req, ftechTransactionId);
  try {
    const { source } = req.params;
    const response = await UserService.getUsersBySourceAndFilters(source, req.query, ftechTransactionId);

    return res.send(response);
  } catch (err) {
    return next(errorHandler(err, `Error on ${getUsersBySourceAndFilters.name}`));
  }
};

const createSuppliers = async (req, res, next) => {
  const ftechTransactionId = getTransactionId(req);
  loggerDefault(logName, createSuppliers.name, req, ftechTransactionId);

  try {
    const response = await UserService.createSuppliers(req.body, ftechTransactionId);

    return res.status(201).send(response);
  } catch (err) {
    return next(errorHandler(err, `Error on ${createSuppliers.name}`));
  }
};

module.exports = {
  createUser,
  getUserById,
  getUsersByBusinessId,
  updateUserById,
  updatePasswordByUserId,
  getUserByNitAndBusinessId,
  getCustomerById,
  updateCustomerByIdAndBusinessId,
  getCustomersByBusinessId,
  updateProviderByIdAndBusinessId,
  getProviderByIdAndBusinessId,
  getProvidersByBusinessId,
  getProvidersByBusinessIdAndFilters,
  getUserByFacturatechId,
  getCustomersByBusinessIdWithNitOrName,
  getUsersByIds,
  getCustomersByIds,
  getUserByIdAndBusinessId,
  createUserAsociation,
  createUserFacturatech,
  getUsersBySourceAndFilters,
  createSuppliers,
};
