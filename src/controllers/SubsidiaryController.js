const { getTransactionId } = require('@facturatech/middlewares/src/TransactionIdMiddleware');
const { errorHandler } = require('@facturatech/utils/src/handlers/ErrorHandler');
const { validateSchema } = require('@facturatech/utils/src/functions/schemas');
const { loggerDefault } = require('@facturatech/utils/src/functions/logger');

const { subsidiarySchema, subsidiarySchemaUpdate } = require('../schemas/SubsidiarySchema');

const SubsidiaryService = require('../services/SubsidiaryService');

const logName = 'SubsidiaryController';

const createSubsidiary = async (req, res, next) => {
  const ftechTransactionId = getTransactionId(req);
  loggerDefault(logName, createSubsidiary.name, req, ftechTransactionId);
  try {
    const subsidiary = await validateSchema(subsidiarySchema, req.body);
    const response = await SubsidiaryService.createSubsidiary(subsidiary, ftechTransactionId);

    return res.status(201).send(response);
  } catch (err) {
    return next(errorHandler(err, 'Error on createSubsidiary'));
  }
};

const getSubsidiariesByBusinessId = async (req, res, next) => {
  const ftechTransactionId = getTransactionId(req);
  loggerDefault(logName, getSubsidiariesByBusinessId.name, req, ftechTransactionId);
  try {
    const { business_id: businessId } = req.params;
    const subsidiaries = await SubsidiaryService.getSubsidiariesByBusinessId(businessId, ftechTransactionId);

    return res.send(subsidiaries);
  } catch (err) {
    return next(errorHandler(err, 'Error on getSubsidiariesByBusinessId'));
  }
};

const getSubsidiaryById = async (req, res, next) => {
  const ftechTransactionId = getTransactionId(req);
  loggerDefault(logName, getSubsidiaryById.name, req, ftechTransactionId);
  try {
    const { id: subsidiaryId } = req.params;
    const subsidiary = await SubsidiaryService.getSubsidiaryById(subsidiaryId, ftechTransactionId);

    return res.send(subsidiary);
  } catch (err) {
    return next(errorHandler(err, 'Error on getSubsidiaryById'));
  }
};

const setSubsidiaryToUser = async (req, res, next) => {
  const ftechTransactionId = getTransactionId(req);
  loggerDefault(logName, setSubsidiaryToUser.name, req, ftechTransactionId);
  try {
    const { id: subsidiaryId, business_id: businesId, user_id: userId } = req.params;
    const [response] = await SubsidiaryService.setSubsidiaryToUser(subsidiaryId, businesId, userId, ftechTransactionId);

    return res.status(201).send(response);
  } catch (err) {
    return next(errorHandler(err, 'Error on setSubsidiaryToUser'));
  }
};

const updateSubsidiaryById = async (req, res, next) => {
  const ftechTransactionId = getTransactionId(req);
  loggerDefault(logName, updateSubsidiaryById.name, req, ftechTransactionId);
  try {
    const { id: subsidiaryId, business_id: businessId } = req.params;
    const body = await validateSchema(subsidiarySchemaUpdate, req.body);
    const [response] = await SubsidiaryService.updateSubsidiaryById(body, subsidiaryId, businessId, ftechTransactionId);

    return res.send(response);
  } catch (err) {
    return next(errorHandler(err, 'Error on updateSubsidiaryById'));
  }
};

const getSubsidiariesByIds = async (req, res, next) => {
  const ftechTransactionId = getTransactionId(req);
  loggerDefault(logName, getSubsidiariesByIds.name, req);
  try {
    const { ids: subsidiariesIds } = req.params;
    const subsidiaries = await SubsidiaryService.getSubsidiariesByIds(subsidiariesIds, ftechTransactionId);

    return res.send(subsidiaries);
  } catch (err) {
    return next(errorHandler(err, 'Error on getSubsidiariesByIds'));
  }
};

module.exports = {
  createSubsidiary,
  getSubsidiariesByBusinessId,
  getSubsidiaryById,
  setSubsidiaryToUser,
  updateSubsidiaryById,
  getSubsidiariesByIds,
};
