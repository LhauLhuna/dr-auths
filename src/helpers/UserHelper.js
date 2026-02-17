const { conflictError } = require('@facturatech/utils/src/errors/HttpErrorFactory');
const { logger } = require('@facturatech/utils/src/functions/logger');

const UserRepository = require('../repositories/UserRepository');
const PersonaRepository = require('../repositories/PersonaRepository');
const CustomerRepository = require('../repositories/ClienteRepository');
const ProviderRepository = require('../repositories/ProviderRepository');
const FacturatechPosResource = require('../resources/PosFacturatechPosResource');
const FacturatechProfilesResource = require('../resources/FacturatechProfilesResource');

const logName = 'UserHelper';

const getPersonIfExist = async (data, ftechTransactionId, transaction = null) => {
  const {
    email, nit = null, cell_phone: cellPhone, business_id: businessId,
  } = data;

  const personMathWithEmail = await PersonaRepository
    .findPersonaByEmailAndBusinessId(email, businessId, ftechTransactionId, transaction);
  if (personMathWithEmail) return personMathWithEmail;

  if (nit && nit !== '-----') {
    const personMathWithNit = await PersonaRepository
      .findPersonaByNitAndBusinessId(nit, businessId, ftechTransactionId, transaction);
    if (personMathWithNit) return personMathWithNit;
  }

  const personMathWithPhone = await PersonaRepository
    .findPersonaByPhoneAndBusinessId(cellPhone, businessId, ftechTransactionId, transaction);
  if (personMathWithPhone) return personMathWithPhone;

  return null;
};

const validateUserExist = async (data, ftechTransactionId, transaction) => {
  const {
    email, nit, cell_phone: cellPhone, business_id: businessId = null,
  } = data;

  const userExistWithEmail = await UserRepository
    .findUserByEmailAndBusinessId(email, ftechTransactionId, null, transaction);

  if (userExistWithEmail) throw conflictError(`Usuario con correo electrónico: ${email} ya existe`);

  if (nit && nit !== '-----') {
    const userExistWithNit = await UserRepository
      .findUserByNitAndBusinessId(nit, businessId, ftechTransactionId, transaction);
    if (userExistWithNit) throw conflictError(`user with NIT: ${nit} already exist`);
  }

  const userExistWithPhone = await UserRepository
    .findUserByPhoneAndBusinessId(cellPhone, businessId, ftechTransactionId, transaction);
  if (userExistWithPhone) throw conflictError(`user with phone: ${cellPhone} already exist`);

  return null;
};

const validateUserExistForUpdate = async (body, id, ftechTransactionId) => {
  const { email, cell_phone: cellPhone, business_id: businessId } = body;
  const payloadUserUpdate = { ...body };

  if (email) {
    const userExistWithEmail = await UserRepository.findUserByEmailAndBusinessId(email, ftechTransactionId, businessId, null);
    if (userExistWithEmail && +userExistWithEmail.id !== id) throw conflictError(`Usuario con email: ${email} ya existe`);
  }

  if (cellPhone) {
    const userExistWithPhone = await UserRepository.findUserByPhoneAndBusinessId(cellPhone, businessId, ftechTransactionId);
    if (userExistWithPhone && +userExistWithPhone.id !== id) throw conflictError(`Usuario con telefono: ${cellPhone} ya existe`);
  }

  return payloadUserUpdate;
};

const validateCustomerExistForUpdate = async (body, id, businessId, ftechTransactionId) => {
  const {
    nit, email, cell_phone: cellPhone,
  } = body;

  const payloadCustomerUpdate = { ...body };

  if (email) {
    const customerExistWithEmail = await CustomerRepository
      .findCustomerByEmailAndBusinessId(email, businessId, ftechTransactionId);

    if (customerExistWithEmail && +customerExistWithEmail.id !== id) {
      throw conflictError(`Cliente con email: ${email} ya existe`);
    }
  }

  if (cellPhone) {
    const customerExistWithCellPhone = await CustomerRepository
      .findCustomerByCellPhoneAndBusinessId(cellPhone, businessId, ftechTransactionId);

    if (customerExistWithCellPhone && +customerExistWithCellPhone.id !== id) {
      throw conflictError(`Cliente con telefono celular: ${cellPhone} ya existe`);
    }
  }

  if (nit && nit !== '-----') {
    const customerExistWithNit = await CustomerRepository
      .findCustomerByNitAndBusinessId(nit, businessId, ftechTransactionId);

    if (customerExistWithNit && +customerExistWithNit.id !== id) {
      throw conflictError(`Cliente con NIT: ${nit} ya existe`);
    }
  }

  return payloadCustomerUpdate;
};

const validateProviderExistForUpdate = async (body, id, businessId, ftechTransactionId) => {
  const {
    nit, email, cell_phone: cellPhone,
  } = body;

  const payloadProviderUpdate = { ...body };

  if (email) {
    const providerExistWithEmail = await ProviderRepository
      .findProviderByEmailAndBusinessId(email, businessId, ftechTransactionId);

    if (providerExistWithEmail && +providerExistWithEmail.id !== id) {
      throw conflictError(`Proveedor con email: ${email} ya existe`);
    }
  }

  if (cellPhone) {
    const providerExistWithCellPhone = await ProviderRepository
      .findProviderByCellPhoneAndBusinessId(cellPhone, businessId, ftechTransactionId);

    if (providerExistWithCellPhone && +providerExistWithCellPhone.id !== id) {
      throw conflictError(`Proveedor con telefono celular: ${cellPhone} ya existe`);
    }
  }

  if (nit && nit !== '-----') {
    const providerExistWithNit = await ProviderRepository
      .findProviderByNitAndBusinessId(nit, businessId, ftechTransactionId);

    if (providerExistWithNit && +providerExistWithNit.id !== id) {
      throw conflictError(`Proveedor con NIT: ${nit} ya existe`);
    }
  }

  return payloadProviderUpdate;
};

const createInitialData = async (user, businessId, ftechTransactionId) => {
  logger(logName, createInitialData.name, ftechTransactionId, 'Create initial data process');

  try {
    return Promise.all([
      FacturatechPosResource.createMasiveBanks(+user.id, ftechTransactionId),
      FacturatechProfilesResource.createMasivePaymentTerms(+businessId, ftechTransactionId),
    ]);
  } catch (error) {
    return Error('Error al crear datos iniciales:', error);
  }
};

module.exports = {
  getPersonIfExist,
  validateUserExist,
  validateUserExistForUpdate,
  validateCustomerExistForUpdate,
  validateProviderExistForUpdate,
  createInitialData,
};
