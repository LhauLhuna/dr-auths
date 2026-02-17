/* eslint-disable no-case-declarations */
const { hashSync, genSaltSync, compareSync } = require('bcryptjs');

const { conflictError, notFoundError } = require('@facturatech/utils/src/errors/HttpErrorFactory');
const { resolveBusinessOnboarding } = require('@facturatech/utils/src/functions/onboarding');
const { error } = require('@facturatech/utils/src/logger').getLogger();
const { logger } = require('@facturatech/utils/src/functions/logger');
const { validateSchema } = require('@facturatech/utils/src/functions/schemas');

const db = require('../utils/db');
const { getName, encodeUser } = require('../utils/functions');

const UserRepository = require('../repositories/UserRepository');
const UserLogRepository = require('../repositories/UserLogRepository');
const RoleTypeRepository = require('../repositories/UserRoleRepository');
const PersonaRepository = require('../repositories/PersonaRepository');
const BusinessRepository = require('../repositories/BusinessRepository');
const SubsidiaryRepository = require('../repositories/SubsidiaryRepository');
const CustomerRepository = require('../repositories/ClienteRepository');
const ProviderRepository = require('../repositories/ProviderRepository');

const FacturatechInventoryResource = require('../resources/FacturatechInventoryResource');

const { getMatrixRoleValidation } = require('../utils/security');
const { CREATION_USERS_TYPES } = require('../configs/constants');
const { NIT_FACTURATECH } = require('../configs');

const {
  getPersonIfExist,
  validateUserExist,
  validateCustomerExistForUpdate,
  validateProviderExistForUpdate,
  createInitialData,
} = require('../helpers/UserHelper');

const { USUARIO_COLUMNS } = require('../repositories/columns');
const { USUARIO } = require('../repositories/tables');

const { userSchema } = require('../schemas/UserSchema');

const {
  getRolePersonPayloadMapped,
  getPersonCreationMapper,
  getUserCreationMapper,
  getUserCreationResponseMapper,
  getUserLogMapper,
  getPersonUpdateMapper,
  getCustomerUpdateMapper,
  getUpdateMapperResponse,
  getProviderUpdateMapper,
  getCustomersMapperResponse,
  getPersonInformationMapperResponse,
  getProvidersMapperResponse,
  getUserAsociationCreationResponseMapper,
  getUsersBySourceResponse,
  cretatePersonToSupplierBach,
  createUserToSupplierBach,
  createUserRoleToSupplierMapper,
  createUserLogsMapper,
} = require('../mappers/UsersMappers');
const { createBusinessBachMapper } = require('../mappers/BusinessMapper');

const { SOURCES_WHITE_LIST } = require('../configs/constants');
const { validateUserExistForUpdate } = require('../helpers/UserHelper');

const logName = 'UserService';

const updateOnboardingStep = async (business, transaction, ftechTransactionId) => {
  try {
    const { onboarding, id } = await BusinessRepository.getBusinessById(business.id, ftechTransactionId);
    if (!onboarding || !id) return false;

    if (!onboarding.is_onboarding_complete) {
      const stepName = 'users';
      const subStepName = 'users_list';
      const step = onboarding.steps[stepName];
      const subStep = step.sub_steps[subStepName];

      if (!subStep.is_active) {
        const isComplete = true;
        const newOnboarding = await resolveBusinessOnboarding(onboarding, stepName, subStepName, isComplete);
        await BusinessRepository.updateBusinessById({ onboarding: newOnboarding }, id, ftechTransactionId, transaction);
      }
    }

    return true;
  } catch (err) {
    error('Error al actualizar el step:', err);

    return false;
  }
};

const createDefaultBusinessToUser = async (nit, transaction, ftechTransactionId) => {
  logger(logName, createDefaultBusinessToUser.name, ftechTransactionId, `nit: ${nit}`);

  const business = await BusinessRepository.getBusinessByNit(nit, ftechTransactionId);
  if (business) throw conflictError(`Empresa con nit ${nit} ya existe`);

  const businessDefaultPayload = {
    person_type: null,
    document_type: '31',
    nit,
    verification_digit: null,
    first_name: null,
    second_name: null,
    surname: null,
    second_surname: null,
    business_name: null,
    trade_name: null,
    address: null,
    department: null,
    municipality: null,
    zip_code: null,
    rut_name: null,
    ciiu_code: null,
    commercial_registration: null,
  };

  return UserRepository.createBusiness(businessDefaultPayload, ftechTransactionId, transaction);
};

const createUserPos = async (body, person, metaData, business, transaction, ftechTransactionId) => {
  const createCredentials = metaData.create_credentials;
  const insertType = metaData.insert_type;

  let user = null;
  let userLog = null;

  if (createCredentials) {
    const localUser = await validateUserExist({
      email: body.email, nit: body.nit, cell_phone: body.cell_phone, business_id: person.businessId,
    }, ftechTransactionId, transaction);

    if (!localUser) {
      const userPayloadMapped = getUserCreationMapper(body, +business.id, ftechTransactionId);
      await validateSchema(userSchema, userPayloadMapped);

      [user] = await UserRepository.createUser({ id: person.id, ...userPayloadMapped }, ftechTransactionId, transaction);
      await RoleTypeRepository.createUserRole({ role_name: body.role, persona_id: +person.id }, ftechTransactionId, transaction);
    } else {
      user = localUser;
    }
  }

  if (insertType === CREATION_USERS_TYPES.CREATE_USER_POS && metaData && metaData.subsidiary_id) {
    await SubsidiaryRepository
      .upsertSubsidiaryUser(+metaData.subsidiary_id, +business.id, +person.id, ftechTransactionId, transaction);
    await updateOnboardingStep(business, transaction, ftechTransactionId);
  }

  const userLogPayload = getUserLogMapper(metaData, person, body.role, business.id, ftechTransactionId);
  [userLog] = await UserLogRepository.createUserLog(userLogPayload, ftechTransactionId, transaction);

  return { user, userLog };
};

const createUserBackoffice = async (body, person, metaData, business, transaction, ftechTransactionId) => {
  let user = null;
  let userLog = null;
  let userRole = null;

  const localUser = await validateUserExist({
    email: body.email, nit: body.nit, cell_phone: body.cell_phone, business_id: person.businessId,
  }, ftechTransactionId, transaction);

  if (!localUser) {
    const userPayloadMapped = getUserCreationMapper(body, +business.id, ftechTransactionId);
    await validateSchema(userSchema, userPayloadMapped);

    [user] = await UserRepository.createUser({ id: person.id, ...userPayloadMapped }, ftechTransactionId, transaction);

    const payloadUserRole = {
      role_name: body.role,
      persona_id: +person.id,
      area: metaData.area,
      source: metaData.source,
    };

    [userRole] = await RoleTypeRepository.createUserRole(
      payloadUserRole,
      ftechTransactionId,
      transaction,
    );
  } else {
    user = localUser;
  }

  const owner = await UserRepository.findUserByNitAndBusinessId(NIT_FACTURATECH, +business.id, ftechTransactionId, transaction);
  if (!owner) throw notFoundError('Owner no encontrado');

  const userLogPayload = getUserLogMapper(
    {
      ...metaData,
      insert_type: null,
      subsidiary_id: null,
      owner_id: owner.id,
      user_track_id: owner.id,
    },
    person,
    body.role,
    business.id,
    ftechTransactionId,
  );
  [userLog] = await UserLogRepository.createUserLog(userLogPayload, ftechTransactionId, transaction);

  return { user, userLog, userRole };
};

const createUserBySource = async (person, metaData, body, business, transaction, ftechTransactionId) => {
  let user = null;
  let userLog = null;
  let userRole = null;

  switch (metaData.source) {
  case SOURCES_WHITE_LIST.POS:
    const userPos = await createUserPos(body, person, metaData, business, transaction, ftechTransactionId);
    user = userPos.user;
    userLog = userPos.userLog;
    break;
  case SOURCES_WHITE_LIST.BACKOFFICE:
    const userBackoffice = await createUserBackoffice(body, person, metaData, business, transaction, ftechTransactionId);
    user = userBackoffice.user;
    userLog = userBackoffice.userLog;
    userRole = userBackoffice.userRole;
    break;
  default:
  }

  return {
    user,
    userLog,
    userRole,
  };
};

const validatePersonExist = async (body, MATRIX_ROLES, business, transaction, ftechTransactionId) => {
  const person = await getPersonIfExist({
    email: body.email, nit: body.nit, cell_phone: body.cell_phone, business_id: business.id,
  }, ftechTransactionId);

  const { role } = body;
  if (person && MATRIX_ROLES[role]) {
    const entityRole = await UserRepository.findEntityById(MATRIX_ROLES[role], '*', +person.id, ftechTransactionId, transaction);
    if (entityRole) throw conflictError(`${MATRIX_ROLES[role]} ya existe`);
  }

  return person;
};

const createPersonIfNotExists = async (body, metaData, MATRIX_ROLES, business, transaction, ftechTransactionId) => {
  const person = await validatePersonExist(body, MATRIX_ROLES, business, transaction, ftechTransactionId);

  if (person) return person;

  const personPayloadMapper = getPersonCreationMapper({
    ...body, source: metaData.source,
  }, +business.id);

  const [newPerson] = await PersonaRepository.createPerson(personPayloadMapper, ftechTransactionId, transaction);

  return newPerson;
};

const createOrGetBusiness = async (body, metaData, transaction, ftechTransactionId) => {
  let business = { id: metaData.business_id };

  if (metaData.create_business && !business.id) {
    [business] = await createDefaultBusinessToUser(body.nit, transaction, ftechTransactionId);

    try {
      await FacturatechInventoryResource.createWarehouse({
        name: 'Bodega matriz',
        address: 'Agregar dirección de bodega',
        business_id: business.id,
        type: 'MATRIZ',
      }, ftechTransactionId);
    } catch (err) {
      error('Error al crear la bodega', err);
    }
  }

  if (!metaData.create_business && business.id) {
    business = await BusinessRepository.getBusinessById(+business.id, ftechTransactionId);
    if (!business) throw notFoundError(`Empresa con id: ${metaData.business_id} no encontrada`);
  }

  if (metaData.source === SOURCES_WHITE_LIST.BACKOFFICE) {
    business = await BusinessRepository.getBusinessByNit(NIT_FACTURATECH, ftechTransactionId);
    if (!business) {
      [business] = await createDefaultBusinessToUser(NIT_FACTURATECH, transaction, ftechTransactionId);
    }
  }

  return business;
};

const createUser = async (body, ftechTransactionId) => {
  logger(logName, createUser.name, ftechTransactionId, `body: ${JSON.stringify(body)}`);

  const metaData = { ...body.meta_data };
  const MATRIX_ROLES = getMatrixRoleValidation(metaData.source);
  const { role } = body;

  if (!MATRIX_ROLES[role]) throw conflictError(`rol ${role} no permitido`);
  const transaction = await db.transaction();
  try {
    const business = await createOrGetBusiness(body, metaData, transaction, ftechTransactionId);

    const person = await createPersonIfNotExists(body, metaData, MATRIX_ROLES, business, transaction, ftechTransactionId);

    const entityPayload = await getRolePersonPayloadMapped({ id: person.id, ...body }, business, ftechTransactionId);
    await UserRepository.createEntityOfPerson(MATRIX_ROLES[role], entityPayload, ftechTransactionId, transaction);

    const {
      user, userLog, userRole,
    } = await createUserBySource(person, metaData, body, business, transaction, ftechTransactionId);

    if (metaData.create_business) await createInitialData(person, business.id, ftechTransactionId);

    await transaction.commit();

    return getUserCreationResponseMapper(metaData.insert_type, person, userLog, userRole, role, user, ftechTransactionId);
  } catch (err) {
    error(`${logName}.createUser(): Error:`, err);
    error('... rolling back');
    await transaction.rollback();
    throw err;
  }
};

const getUserById = async (id, ftechTransactionId) => {
  logger(logName, getUserById.name, ftechTransactionId, `id: ${id}`);

  const user = await UserRepository.findUserById(id, ftechTransactionId);
  if (!user) throw notFoundError(`Usuario con id: ${id} no existe`);

  const userLog = await UserLogRepository.getUserLogByUserIdCreated(+user.id, ftechTransactionId);
  const ownerId = userLog ? userLog.ownerId : +user.id;
  const subsidiaryId = user.subsidiaryId ? user.subsidiaryId : userLog.userCreatedSubsidiaryId;

  delete user.password;

  return {
    ...user,
    ownerId,
    subsidiaryId,
  };
};

const getUserByIdAndBusinessId = async (id, businessId, ftechTransactionId) => {
  logger(logName, getUserByIdAndBusinessId.name, ftechTransactionId, `id: ${id}`);

  const user = await UserRepository.findUserByIdAndBusinessId(id, businessId, ftechTransactionId);
  if (!user) throw notFoundError(`Usuario con id: ${id} no existe`);

  const userLog = await UserLogRepository.getUserLogByUserIdCreated(+user.id, ftechTransactionId);
  const ownerId = userLog ? userLog.ownerId : +user.id;
  const subsidiaryId = user.subsidiaryId ? user.subsidiaryId : userLog.userCreatedSubsidiaryId;

  delete user.password;

  return {
    ...user,
    ownerId,
    subsidiaryId,
  };
};

const getUsersByBusinessId = async (businessId, pagination, sort, ftechTransactionId, role = null) => {
  logger(logName, getUsersByBusinessId.name, ftechTransactionId, `id: ${JSON.stringify({ businessId, pagination, sort })}`);

  const { size: limit, page } = pagination;
  const offset = (page - 1) * limit;
  const orderBy = +sort === -1 ? 'desc' : 'asc';
  const params = {
    businessId: +businessId,
    pagination: {
      ...pagination,
      sort: orderBy,
    },
    offset,
    role,
  };

  const { users = [], total = 0 } = await UserRepository.getUsersByBusinessId(params, ftechTransactionId);

  return {
    users: users.map((user) => ({
      id: user.id,
      name: getName(user.firstName, user.lastName, user.surname, user.secondSurname),
      nit: user.nit,
      email: user.email,
      cellPhone: user.cellPhone,
      activeRole: user.activeRole,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    })),
    pagination: {
      ...pagination,
      total: parseInt(total, 10),
      totalPages: users.length ? Math.ceil(+total / +limit) : 0,
    },
  };
};

const updateUserById = async (body, id, ftechTransactionId) => {
  logger(logName, updateUserById.name, ftechTransactionId, `body: ${JSON.stringify(body)} id: ${id}`);

  const payload = await validateUserExistForUpdate(body, +id, ftechTransactionId);
  const { picture } = payload;
  delete payload.picture;

  const transaction = await db.transaction();
  try {
    const [personUpdated] = await UserRepository.updatePersonById(payload, +id, ftechTransactionId, transaction);

    const [userUpdated] = await UserRepository.updateUserById({
      cell_phone: payload.cell_phone, email: payload.email, picture,
    }, +id, ftechTransactionId, transaction);

    await transaction.commit();

    return {
      id: personUpdated.id,
      picture: userUpdated.picture,
      firstName: personUpdated.firstName,
      lastName: personUpdated.lastName,
      surname: personUpdated.surname,
      secondSurname: personUpdated.secondSurname,
      nit: personUpdated.nit,
      email: personUpdated.email,
      cellPhone: personUpdated.cellPhone,
      activeRole: userUpdated.activeRole,
      createdAt: personUpdated.createdAt,
      updatedAt: personUpdated.updatedAt,
    };
  } catch (err) {
    error(`${logName}.updateUserById(): Error:`, err);
    error('... rolling back');
    await transaction.rollback();
    throw err;
  }
};

const updatePasswordByUserId = async (payload, id, ftechTransactionId) => {
  logger(logName, updateUserById.name, ftechTransactionId, `body: ${JSON.stringify(payload)} id: ${id}`);

  const { new_password: newPassword } = payload;
  const user = await UserRepository.findUserById(id, ftechTransactionId);

  if (!user) throw notFoundError(`Usuario con id: ${id} no existe`);
  if (!compareSync(payload.current_password, user.password)) throw conflictError('Contraseña actual inválida');
  if (newPassword !== payload.verify_password) throw conflictError('Las nuevas contraseñas no coinciden');

  await UserRepository.updatePasswordByUserId({ password: hashSync(newPassword, genSaltSync(10)) }, +id, ftechTransactionId);

  return {
    message: 'password has been successfully updated',
  };
};

const getUserByNitAndBusinessId = async (nit, businessId, ftechTransactionId) => {
  logger(logName, getUserByNitAndBusinessId.name, ftechTransactionId, `nit: ${nit} businessId: ${businessId}`);

  const user = await UserRepository.findUserByNitAndBusinessId(nit, businessId, ftechTransactionId);
  if (!user) throw notFoundError(`Usuario con nit: ${nit} y empresa id ${businessId} no existe`);

  const userLog = await UserLogRepository.getUserLogByUserIdCreated(+user.id, ftechTransactionId);
  const ownerId = userLog ? userLog.ownerId : +user.id;
  const subsidiaryId = userLog ? userLog.userCreatedSubsidiaryId : null;

  delete user.password;

  return {
    ...user, ownerId, businessId, subsidiaryId,
  };
};

const getCustomerById = async (id, ftechTransactionId) => {
  logger(logName, getCustomerById.name, ftechTransactionId, `id: ${id}`);

  const customer = await CustomerRepository.findCustomerById(id, ftechTransactionId);
  if (!customer) throw notFoundError(`Cliente con id: ${id} no existe`);

  return {
    id,
    personType: customer.personType,
    ...customer,
  };
};

const updateCustomerByIdAndBusinessId = async (body, id, businessId, ftechTransactionId) => {
  logger(logName, updateCustomerByIdAndBusinessId.name, ftechTransactionId, `id: ${id}`);

  const customer = await CustomerRepository.findCustomerByIdAndBusinessId(id, businessId, ftechTransactionId);
  if (!customer) throw notFoundError(`Cliente con id: ${id} no existe`);

  const payload = await validateCustomerExistForUpdate(body, +id, +businessId, ftechTransactionId);
  const person = await PersonaRepository.getPersonById(id, ftechTransactionId);

  const personUpdatePayloadMapper = getPersonUpdateMapper(person, payload);
  const customerUpdatePayloadMapper = getCustomerUpdateMapper(customer, payload);

  const transaction = await db.transaction();

  try {
    const [personUpdated] = await UserRepository.updatePersonById(personUpdatePayloadMapper, id, ftechTransactionId, transaction);
    const [customerUpdated] = await CustomerRepository
      .updateCustomerById(customerUpdatePayloadMapper, id, ftechTransactionId, transaction);
    delete customerUpdated.accountsReceivable; delete customerUpdated.accountsPayable;

    const response = getUpdateMapperResponse(personUpdated, customerUpdated, 'customer');

    await transaction.commit();

    return response;
  } catch (err) {
    error(`${logName}.updateCustomerByIdAndBusinessId(): Error:`, err);
    error('... rolling back');
    await transaction.rollback();
    throw err;
  }
};

const getCustomersByBusinessId = async (businessId, pagination, sort, ftechTransactionId) => {
  logger(logName, getCustomersByBusinessId.name, ftechTransactionId, `${businessId}, ${JSON.stringify(pagination)}, ${sort}`);

  const { size: limit, page } = pagination;
  const offset = (page - 1) * limit;
  const orderBy = +sort === -1 ? 'desc' : 'asc';

  let customers = await CustomerRepository
    .getCustomersByBusinessId(+businessId, { ...pagination, sort: orderBy }, offset, ftechTransactionId);

  const total = customers.length ? +customers[0].totalRows : 0;

  if (customers.length > 0) {
    customers = customers.map((customer) => ({
      id: customer.id,
      name: customer.personType === 1 ? customer.businessName :
        getName(customer.firstName, customer.lastName, customer.surname, customer.secondSurname),
      identificationNumber: customer.identificationNumber,
      cellPhone: customer.cellPhone,
      createdAt: customer.createdAt,
      updatedAt: customer.updatedAt,
    }));
  }

  return {
    customers,
    pagination: {
      ...pagination,
      total,
      totalPages: customers.length ? Math.ceil(+total / +limit) : 0,
    },
  };
};

const updateProviderByIdAndBusinessId = async (body, id, businessId, ftechTransactionId) => {
  logger(logName, updateProviderByIdAndBusinessId.name, ftechTransactionId, `id: ${id}`);

  const provider = await ProviderRepository.findProviderByIdAndBusinessId(id, businessId, ftechTransactionId);
  if (!provider) throw notFoundError(`Proveedor con id: ${id} no existe`);

  const payload = await validateProviderExistForUpdate(body, +id, +businessId, ftechTransactionId);
  const person = await PersonaRepository.getPersonById(id, ftechTransactionId);

  const personUpdatePayloadMapper = getPersonUpdateMapper(person, payload);
  const providerUpdatePayloadMapper = getProviderUpdateMapper(provider, payload);

  const transaction = await db.transaction();

  try {
    const [personUpdated] = await UserRepository.updatePersonById(personUpdatePayloadMapper, id, ftechTransactionId, transaction);
    const [providerUpdated] = await ProviderRepository
      .updateProviderById(providerUpdatePayloadMapper, id, ftechTransactionId, transaction);
    delete providerUpdated.accountsReceivable; delete providerUpdated.accountsPayable;

    const response = getUpdateMapperResponse(personUpdated, providerUpdated, 'provider');

    await transaction.commit();

    return response;
  } catch (err) {
    error(`${logName}.updateProviderByIdAndBusinessId(): Error:`, err);
    error('... rolling back');
    await transaction.rollback();
    throw err;
  }
};

const getProviderByIdAndBusinessId = async (id, businessId, ftechTransactionId) => {
  logger(logName, `${getProviderByIdAndBusinessId.name}`, `id: ${id}`);

  const provider = await ProviderRepository.getProviderByIdAndBusinessId(id, businessId, ftechTransactionId);
  if (!provider) throw notFoundError(`Proveedor con id: ${id} no existe`);

  delete provider.nit;
  delete provider.businessId;
  delete provider.source;
  delete provider.accountsReceivable;
  delete provider.accountsPayable;

  if (provider.personType === 1) {
    delete provider.firstName; delete provider.lastName; delete provider.surname; delete provider.secondSurname;

    return {
      id,
      personType: provider.personType,
      ...provider,
    };
  }

  delete provider.comercialRegister; delete provider.businessName;

  return {
    id,
    personType: provider.personType,
    ...provider,
  };
};

const getProvidersByBusinessId = async (businessId, pagination, sort, ftechTransactionId) => {
  logger(logName, getProvidersByBusinessId.name, ftechTransactionId, { businessId, sort, pagination });

  const { size: limit, page } = pagination;
  const offset = (page - 1) * limit;
  const orderBy = +sort === -1 ? 'desc' : 'asc';

  const { providers, total } = await ProviderRepository.getProvidersByBusinessId(
    { businessId },
    { ...pagination, offset, sort: orderBy },
    ftechTransactionId,
  );

  return {
    providers: getProvidersMapperResponse(providers),
    pagination: {
      ...pagination,
      total,
      totalPages: providers.length ? Math.ceil(+total / +limit) : 0,
    },
  };
};

const getProvidersByBusinessIdAndFilters = async (businessId, ftechTransactionId, nit, names, pagination, sort) => {
  logger(logName, getProvidersByBusinessIdAndFilters.name, ftechTransactionId, `args: ${JSON.stringify(
    businessId,
    nit,
    names,
    pagination,
    sort,
  )}`);

  const { size: limit, page } = pagination;

  const offset = (page - 1) * limit;
  const orderBy = +sort === -1 ? 'desc' : 'asc';

  const { providers, total = 0 } = await ProviderRepository.getProvidersByBusinessIdAndFilters(
    {
      businessId,
      nit,
      names,
    },
    { ...pagination, offset, sort: orderBy },
    ftechTransactionId,
  );

  return {
    providers: getProvidersMapperResponse(providers),
    pagination: {
      ...pagination,
      total,
      totalPages: total ? Math.ceil(+total / +limit) : 0,
    },
  };
};

const getUserByFacturatechId = async (facturatechId, ftechTransactionId) => {
  logger(logName, getUserByFacturatechId.name, ftechTransactionId, `facturatechId: ${facturatechId}`);

  const userByFacturatechId = await UserRepository.getUserByFacturatechId(facturatechId, ftechTransactionId);
  if (!userByFacturatechId) throw notFoundError(`Usuario con id: ${facturatechId} no existe`);

  delete userByFacturatechId.password;

  return userByFacturatechId;
};

const getCustomersByBusinessIdWithNitOrName = async (businessId, pagination, sort, name, nit, ftechTransactionId) => {
  logger(
    logName,
    getCustomersByBusinessIdWithNitOrName.name,
    ftechTransactionId,
    `businessId: ${businessId}, pag: ${JSON.stringify(pagination)}, sort: ${sort}, name ${name}, nit: ${nit}`,
  );

  const { size: limit, page } = pagination;
  const offset = (page - 1) * limit;
  const orderBy = +sort === -1 ? 'desc' : 'asc';

  const { customers, total = 0 } = await CustomerRepository.getCustomersByBusinessIdWithNitOrName(
    +businessId,
    { ...pagination, sort: orderBy },
    offset,
    name,
    nit,
    ftechTransactionId,
  );

  return {
    customers: getCustomersMapperResponse(customers),
    pagination: {
      ...pagination,
      total,
      totalPages: customers.length ? Math.ceil(+total / +limit) : 0,
    },
  };
};

const getUsersByIds = async (userIds, queryParams, ftechTransactionId) => {
  logger(logName, getUsersByIds.name, ftechTransactionId, `args: ${JSON.stringify(userIds, queryParams)}`);

  const ids = userIds.split(',').map(Number);
  const users = await UserRepository.getUsersByIds(ids, queryParams, ftechTransactionId);

  return getPersonInformationMapperResponse(users);
};

const getCustomersByIds = async (ids, ftechTransactionId) => {
  logger(logName, getCustomersByIds.name, ftechTransactionId, `args: ${JSON.stringify(ids)}`);

  const customerIds = ids.split(',').map(Number);

  return CustomerRepository.getCustomersByIds(customerIds, ftechTransactionId);
};

const createUserAsociation = async (body, ftechTransactionId) => {
  logger(logName, createUserAsociation.name, ftechTransactionId, `body: ${JSON.stringify(body)}`);

  const {
    source, role, user_id: userId, owner_id: ownerId, business_id: businessId, subsidiary_id: subsidiaryId,
  } = body;

  const MATRIX_ROLES = getMatrixRoleValidation(source);
  if (!MATRIX_ROLES[role]) throw conflictError(`Rol: ${role} no permitido`);

  const transaction = await db.transaction();
  try {
    const person = await PersonaRepository.getPersonById(userId, ftechTransactionId, businessId);
    if (!person) throw notFoundError('Persona no encontrada');

    const user = await UserRepository.findEntityById(
      USUARIO,
      USUARIO_COLUMNS,
      +userId,
      ftechTransactionId,
      transaction,
      businessId,
    );
    if (!user) throw notFoundError('Usuario no encontrado');

    const entityExist = await UserRepository.findEntityById(role, '*', +userId, ftechTransactionId, transaction);
    if (entityExist) throw conflictError(`Tu usuario ya esta asociado a un rol ${role}`);

    await UserRepository.createEntityOfPerson(role, { business_id: businessId, id: userId }, ftechTransactionId, transaction);
    await RoleTypeRepository.createUserRole({ role_name: role, persona_id: +person.id }, ftechTransactionId, transaction);

    const metaData = {
      owner_id: ownerId,
      insert_type: CREATION_USERS_TYPES.CREATE_USER_POS,
      user_track_id: userId,
      subsidiary_id: subsidiaryId,
    };
    const userLogPayload = getUserLogMapper(metaData, user, role, businessId, ftechTransactionId);
    const [userLog] = await UserLogRepository.createUserLog(userLogPayload, ftechTransactionId, transaction);

    await transaction.commit();

    return getUserAsociationCreationResponseMapper(person, userLog, role, user, ftechTransactionId);
  } catch (err) {
    error(`${logName}.createUserAsociation(): Error:`, err);
    error('... rolling back');
    await transaction.rollback();
    throw err;
  }
};

const getUsersBySourceAndFilters = async (source, queryParams, ftechTransactionId) => {
  logger(logName, getUsersBySourceAndFilters.name, ftechTransactionId, `source: ${source}, args: ${JSON.stringify(queryParams)}`);

  const users = await RoleTypeRepository.findUserRolesBySourceAndFilters(source, queryParams, ftechTransactionId);

  return getUsersBySourceResponse(users);
};

const createEntityRecursion = async (
  facturatechId,
  usersHashMap,
  suppliers,
  usersExists,
  transaction,
  ftechTransactionId,
) => {
  const entityHashMap = {};

  return createEntityMemoization(
    facturatechId,
    usersHashMap,
    suppliers,
    usersExists,
    entityHashMap,
    transaction,
    ftechTransactionId,
  );
};

const createEntityMemoization = async (
  facturatechId,
  usersHashMap,
  suppliers,
  usersExistsHashMap,
  entityHashMap,
  transaction,
  ftechTransactionId,
) => {
  if (facturatechId === 0) return entityHashMap;
  if (usersHashMap.size === Object.keys(entityHashMap).length) return entityHashMap;

  const supplierId = +suppliers[facturatechId].dealerId !== 0 ? +suppliers[facturatechId].dealerId: facturatechId;

  const owner = usersHashMap.get(String(supplierId)) ?
    usersHashMap.get(String(supplierId)) :
    usersExistsHashMap.get(String(supplierId));

  const payloadUserEntity = {
    id: usersHashMap.get(String(facturatechId)).id,
    business_id: usersHashMap.get(String(facturatechId)).businessId,
    owner_id: +owner.id || +owner.personId,
  };

  if (entityHashMap[facturatechId]) return entityHashMap;
  const role = usersHashMap.get(String(facturatechId)).activeRole;

  const [entity] = await UserRepository.createEntityOfPerson(role, payloadUserEntity, ftechTransactionId, transaction);
  entityHashMap[facturatechId] = { ...entity, table: role };

  return createEntityMemoization(
    supplierId,
    usersHashMap,
    suppliers,
    usersExistsHashMap,
    entityHashMap,
    transaction,
    ftechTransactionId,
  );
};

const createSuppliers = async (body, ftechTransactionId) => {
  logger(logName, createSuppliers.name, ftechTransactionId, `body: ${JSON.stringify(body)}`);
  const transaction = await db.transaction();

  try {
    const { facturatechId, suppliers } = body;
    const ids = Object.keys(suppliers);
    const facturatechIds = ids.join(',');
    const source = 'CAMPUS';
    const usersExists = await RoleTypeRepository.findUserRolesBySourceAndFilters(source, { facturatechIds }, ftechTransactionId);

    const suppliersArray = Object.entries(suppliers).map(([key, value]) => ({ facturatechId: +key, ...value }));
    const idsToRemove = new Set(usersExists.map((obj) => obj.facturatechId));
    const usersToCreate = suppliersArray.filter((supplier) => !idsToRemove.has(String(supplier.facturatechId)));

    const businessMapper = createBusinessBachMapper(usersToCreate);
    const business = await BusinessRepository.createBatchBusiness(businessMapper, transaction, ftechTransactionId);

    const personMapper = cretatePersonToSupplierBach(business, usersToCreate);
    const person = await PersonaRepository.createBatchPersons(personMapper, transaction, ftechTransactionId);

    const userMapper = createUserToSupplierBach(person, usersToCreate);
    const users = await UserRepository.createBatchUsers(userMapper, transaction, ftechTransactionId);

    const userRoleMapper = createUserRoleToSupplierMapper(users);
    await RoleTypeRepository.createBatchUsersRole(userRoleMapper, transaction, ftechTransactionId);

    const userLogsMapper = createUserLogsMapper(users);
    await UserLogRepository.createBatchUsersLogs(userLogsMapper, transaction, ftechTransactionId);

    const finalUsersHashMap = new Map(users.map((finalUser) => [finalUser.facturatechId, finalUser]));
    const usersExistsHashMap = new Map(usersExists.map((finalUser) => [finalUser.facturatechId, finalUser]));

    const entities = await createEntityRecursion(
      facturatechId,
      finalUsersHashMap,
      suppliers,
      usersExistsHashMap,
      transaction,
      ftechTransactionId,
    );

    const ownerId = entities[facturatechId].id;
    const businessId = entities[facturatechId].businessId;
    const subsidiaryId = null;
    const user = finalUsersHashMap.get(String(facturatechId));

    await transaction.commit();

    return encodeUser({
      ...user, ownerId, businessId, subsidiaryId, area: 'DISTRIBUIDOR',
    });
  } catch (err) {
    error(`${logName}.createUser(): Error:`, err);
    error('... rolling back');
    await transaction.rollback();
    throw err;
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
  getUsersBySourceAndFilters,
  createSuppliers,
};
