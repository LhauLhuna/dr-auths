const { notFoundError } = require('@facturatech/utils/src/errors/HttpErrorFactory');
const { logger } = require('@facturatech/utils/src/functions/logger');

const {
  DEPARTMENTS_HASH_MAP,
  MUNICIPALITIES_HASH_MAP,
} = require('@facturatech/utils/src/constants/general');

const SubsidiaryRepository = require('../repositories/SubsidiaryRepository');

const FacturatechInventoryResource = require('../resources/FacturatechInventoryResource');

const logName = 'SubsidiaryService';

const createSubsidiary = async (body, ftechTransactionId) => {
  logger(logName, createSubsidiary.name, ftechTransactionId, `body: ${JSON.stringify(body)}`);

  const payload = { ...body };

  const department = await DEPARTMENTS_HASH_MAP[body.department_code];
  const city = await MUNICIPALITIES_HASH_MAP[body.city_code];

  payload.department_name = department.name;
  payload.city_name = city.name;

  const [subsidiary] = await SubsidiaryRepository.createSubsidiary(payload, ftechTransactionId);

  await FacturatechInventoryResource.createWarehouse({
    name: `Bodega sucursal ${subsidiary.name}`,
    address: subsidiary.address,
    business_id: subsidiary.businessId,
    subsidiary_id: subsidiary.id,
    type: 'SIMPLE',
  }, ftechTransactionId);

  return subsidiary;
};

const getSubsidiariesByBusinessId = async (businessId, ftechTransactionId) => {
  logger(logName, getSubsidiariesByBusinessId.name, ftechTransactionId, `businessId: ${businessId}`);

  return SubsidiaryRepository.getSubsidiariesByBusinessId(businessId, ftechTransactionId);
};

const getSubsidiaryById = async (subsidiaryId, ftechTransactionId) => {
  logger(logName, getSubsidiaryById.name, ftechTransactionId, `subsidiaryId: ${subsidiaryId}`);

  const subsidiary = await SubsidiaryRepository.getSubsidiaryById(subsidiaryId, ftechTransactionId);
  if (!subsidiary) throw notFoundError(`Sucursal con id: ${subsidiaryId} no encontrada`);

  return subsidiary;
};

const setSubsidiaryToUser = async (subsidiaryId, businesId, userId, ftechTransactionId) => {
  logger(logName, setSubsidiaryToUser.name, ftechTransactionId, `body: ${JSON.stringify({ subsidiaryId, businesId, userId })}`);

  return SubsidiaryRepository.upsertSubsidiaryUser(subsidiaryId, businesId, userId, ftechTransactionId);
};

const updateSubsidiaryById = async (body, subsidiaryId, businessId, ftechTransactionId) => {
  logger(logName, updateSubsidiaryById.name, ftechTransactionId, `body: ${JSON.stringify({
    body, subsidiaryId, businessId,
  })}`);

  const subsidiaryExist = await SubsidiaryRepository.getSubsidiaryByIdAndBusinessId(subsidiaryId, businessId, ftechTransactionId);
  if (!subsidiaryExist) throw notFoundError('Sucursal no encontrada');

  const payload = { ...body };

  const department = await DEPARTMENTS_HASH_MAP[body.department_code];
  const city = await MUNICIPALITIES_HASH_MAP[body.city_code];

  payload.department_name = department.name;
  payload.city_name = city.name;

  return SubsidiaryRepository.updateSubsidiaryById(payload, subsidiaryId, businessId);
};

const getSubsidiariesByIds = async (subsidiariesIds, ftechTransactionId) => {
  logger(logName, getSubsidiariesByIds.name, ftechTransactionId, `subsidiariesIds: ${subsidiariesIds}`);

  const ids = subsidiariesIds.split(',').map(Number);

  return SubsidiaryRepository.getSubsidiariesByIds(ids, ftechTransactionId);
};

module.exports = {
  createSubsidiary,
  getSubsidiariesByBusinessId,
  getSubsidiaryById,
  setSubsidiaryToUser,
  updateSubsidiaryById,
  getSubsidiariesByIds,
};
