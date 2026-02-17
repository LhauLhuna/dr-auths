const { hashSync, genSaltSync } = require('bcryptjs');
const { logger } = require('@facturatech/utils/src/functions/logger');
const { validateSchema } = require('@facturatech/utils/src/functions/schemas');
const { CREATION_USERS_TYPES, SOURCES_WHITE_LIST } = require('../configs/constants');
const { proveedorSchema, clienteSchema } = require('../schemas/UserSchema');
const { encodeUser } = require('../utils/functions');
const { getName } = require('../utils/functions');

const getPersonCreationMapper = (data, businessId) => ({
  first_name: data.first_name,
  last_name: data.last_name,
  surname: data.surname,
  second_surname: data.second_surname,
  nit: String(data.nit),
  person_type: data.person_type,
  country: data.country,
  department: data.department,
  municipality: data.municipality,
  address: data.address,
  zip_code: data.zip_code ? String(data.zip_code) : '',
  email: data.email,
  cell_phone: data.cell_phone ? String(data.cell_phone) : '',
  phone: data.phone ? String(data.phone) : '',
  source: data.source,
  business_id: businessId,
});

const getUserCreationMapper = (data, businessId) => ({
  nit: data.nit,
  cell_phone: data.cell_phone,
  email: data.email,
  password: hashSync(data.password, genSaltSync(10)),
  picture: data.picture,
  active_role: data.role,
  facturatech_id: data.facturatech_id,
  business_id: businessId,
});

const getCustomerCreationMapper = (data) => ({
  nit: `${String(data.nit)}`,
  identification_type: data.identification_type,
  identification_number: data.identification_number,
  verification_digit: data.verification_digit,
  tax_details: data.tax_details,
  comercial_register: String(data.comercial_register),
  fiscal_responsability: data.fiscal_responsability,
  fiscal_customs_and_exchange_information: data.fiscal_customs_and_exchange_information,
  business_name: data.business_name,
  payment_terms_id: data.payment_terms_id,
});

const getProviderCreationMapper = (data) => ({
  nit: data.nit,
  business_name: data.business_name,
  identification_type: data.identification_type,
  identification_number: data.identification_number,
  verification_digit: data.verification_digit,
  tax_details: data.tax_details,
  accounts_receivable: data.accounts_receivable,
  accounts_payable: data.accounts_payable,
  obligations_or_responsibilities: data.obligations_or_responsibilities,
});

const getUserLogMapper = (metaData, person, role, businessId) => {
  const {
    owner_id: ownerId,
    insert_type: insertType,
    user_track_id: userTrackId,
    subsidiary_id: subsidiaryId,
  } = metaData;

  return {
    owner_id: insertType === CREATION_USERS_TYPES.SIGNUP ? +person.id : ownerId,
    is_owner: !!(!ownerId && insertType === CREATION_USERS_TYPES.SIGNUP),
    id_who_create_id: insertType === CREATION_USERS_TYPES.SIGNUP ? +person.id : userTrackId,
    user_id_created: +person.id,
    role_who_create: null,
    role_created: role,
    user_created_business_id: businessId,
    user_created_subsidiary_id: subsidiaryId || null,
  };
};

const getRolePersonPayloadMapped = async (body, business) => {
  let payload = { business_id: +business.id };
  const { role } = body;

  if (role === 'proveedor') {
    const providerPayload = getProviderCreationMapper(body);
    payload = { ...payload, ...providerPayload };

    await validateSchema(proveedorSchema, payload);
  }

  if (role === 'cliente') {
    const clientePayload = getCustomerCreationMapper(body);
    payload = { ...payload, ...clientePayload };
    await validateSchema(clienteSchema, payload);
  }

  return { id: +body.id, ...payload };
};

const getUserCreationResponseMapper = (insertType, person, userLog, userRole, role, user) => {
  logger('UsersMappers', getUserCreationResponseMapper.name);

  const response = user ? { ...person, ...user, ...{ area: userRole ? userRole.area : null } } : { ...person };
  if (response.password) delete response.password;

  return insertType === CREATION_USERS_TYPES.SIGNUP ? encodeUser({
    ...response,
    activeRole: role,
    ownerId: userLog.ownerId,
    businessId: userLog.userCreatedBusinessId,
    subsidiaryId: userLog.userCreatedSubsidiaryId || null,
  }) : {
    ...response,
    activeRole: role,
    ownerId: userLog.ownerId,
    businessId: userLog.userCreatedBusinessId,
    subsidiaryId: userLog.userCreatedSubsidiaryId || null,
  };
};

const getPersonUpdateMapper = (person, payload) => ({
  first_name: payload.first_name || person.firstName,
  last_name: payload.last_name || person.lastName,
  surname: payload.surname || person.surname,
  second_surname: payload.second_surname || person.secondSurname,
  nit: payload.nit || person.nit,
  person_type: payload.person_type || person.personType,
  country: payload.country || person.country,
  department: payload.department || person.department,
  municipality: payload.municipality || person.municipality,
  address: payload.address || person.address,
  zip_code: payload.zip_code || person.zipCode,
  email: payload.email || person.email,
  cell_phone: payload.cell_phone || person.cellPhone,
  phone: payload.phone || person.phone,
  source: payload.source || person.source,
  business_id: payload.businessId || person.businessId,
});

const getCustomerUpdateMapper = (customer, payload) => ({
  nit: payload.nit || customer.nit,
  identification_type: payload.identification_type || customer.identificationType,
  identification_number: payload.identification_number || customer.identificationNumber,
  verification_digit: payload.verification_digit || customer.verificationDigit,
  tax_details: payload.tax_details || customer.taxDetails,
  comercial_register: payload.comercial_register || customer.comercialRegister,
  fiscal_responsability: payload.fiscal_responsability || customer.fiscalResponsability,
  fiscal_customs_and_exchange_information: payload.fiscal_customs_and_exchange_information ||
    customer.fiscalCustomsAndExchangeInformation,
  payment_terms_id: payload.payment_terms_id || customer.paymentTermsId,
  business_name: payload.business_name || customer.businessName,
});

const getUpdateMapperResponse = async (person, property, role) => {
  let dataByPersonType = {};

  if (person.personType === 2) {
    dataByPersonType = {
      id: property.id,
      personType: person.personType,
      firstName: person.firstName,
      lastName: person.lastName,
      surname: person.surname,
      secondSurname: person.secondSurname,
    };
  }

  if (person.personType === 1) {
    dataByPersonType = {
      id: property.id,
      personType: person.personType,
      businessName: property.businessName,
    };
  }

  if (role === 'provider') {
    dataByPersonType.obligationsOrResponsibilities = property.obligationsOrResponsibilities;
  }

  if (role === 'customer') {
    dataByPersonType.fiscalResponsability = property.fiscalResponsability;
    dataByPersonType.fiscalCustomsAndExchangeInformation = property.fiscalCustomsAndExchangeInformation;

    if (person.personType === 1) {
      dataByPersonType.comercialRegister = property.comercialRegister;
    }
  }

  return {
    ...dataByPersonType,
    identificationType: property.identificationType,
    identificationNumber: property.identificationNumber,
    verificationDigit: property.verificationDigit,
    taxDetails: property.taxDetails,
    country: person.country,
    department: person.department,
    municipality: person.municipality,
    address: person.address,
    cellPhone: person.cellPhone,
    phone: person.phone,
    email: person.email,
    paymentTermsId: property.paymentTermsId,
    status: property.status,
    createdAt: property.createdAt,
    updatedAt: property.updatedAt,
  };
};

const getProviderUpdateMapper = (provider, payload) => ({
  nit: payload.nit || provider.nit,
  business_name: payload.business_name || provider.businessName,
  identification_type: payload.identification_type || provider.identificationType,
  identification_number: payload.identification_number || provider.identificationNumber,
  verification_digit: payload.verification_digit || provider.verificationDigit,
  tax_details: payload.tax_details || provider.taxDetails,
  obligations_or_responsibilities: payload.obligations_or_responsibilities || provider.obligationsOrResponsibilities,
  payment_terms_id: payload.payment_terms_id || provider.paymentTermsId,
});

const getCustomersMapperResponse = (customers) => customers.map((customer) => ({
  id: customer.id,
  names: customer.personType === 1 ? `${customer.businessName || ''} - ${customer.nit}` :
    `${getName(customer.firstName, customer.lastName, customer.surname)} - ${customer.nit}`,
  nit: customer.nit,
  createdAt: customer.createdAt,
  updatedAt: customer.updatedAt,
}));

const getPersonInformationMapperResponse = (persons) => persons.map((person) => ({
  id: person.personId,
  nit: person.nit,
  cellPhone: person.cellPhone,
  email: person.email,
  personType: person.personType,
  businessName: person.businessName || null,
  personName: person.personType === 1 ? `${(person.businessName) ? person.businessName : 'N/A'} - ${person.nit}` :
    `${getName(person.firstName, person.lastName, person.surname)} - ${person.nit}`,
  businessId: person.businessId,
}));

const getProvidersMapperResponse = (providers) => providers.map((provider) => ({
  id: provider.providerId,
  name: provider.personType === 1 ? provider.businessName :
    getName(provider.firstName, provider.lastName, provider.surname, provider.secondSurname),
  identificationNumber: provider.identificationNumber,
  cellPhone: provider.cellPhone,
  createdAt: provider.createdAt,
  updatedAt: provider.updatedAt,
}));

const getUserAsociationCreationResponseMapper = (person, userLog, role, user) => {
  logger('UsersMappers', getUserCreationResponseMapper.name);

  const response = user ? { ...person, ...user } : { ...person };
  if (response.password) delete response.password;

  return {
    ...response,
    associatedRole: role,
    ownerId: userLog.ownerId,
    businessId: userLog.userCreatedBusinessId,
    subsidiaryId: userLog.userCreatedSubsidiaryId || null,
  };
};

const getUsersBySourceResponse = (users) =>
  Array.isArray(users) && users.length > 0 ?
    users.map((user) => ({
      id: user.personId,
      fullName: getName(user.firstName, user.lastName, user.surname, user.secondSurname),
      roleName: user.roleName,
      nit: user.nit,
      email: user.email,
    })) :
    [];

const cretatePersonToSupplierBach = (users, suppliers) => users.map((user) => {
  const [supplier] = suppliers.filter((supplier) => supplier.nit === user.nit);

  return {
    first_name: user.firstName,
    last_name: user.secondName,
    surname: user.surname,
    second_surname: user.secondSurname,
    nit: String(user.nit),
    person_type: user.personType,
    country: user.country,
    department: user.department,
    municipality: user.municipality,
    address: user.address,
    zip_code: user.zipCode ? String(user.zipCode) : '',
    email: supplier.email ? supplier.email : `${user.nit}@gmail.com`,
    cell_phone: supplier.cellPhone ? String(supplier.cellPhone) : '',
    phone: supplier.phone ? String(supplier.phone) : '',
    source: SOURCES_WHITE_LIST.CAMPUS,
    business_id: user.id,
  };
});

const createUserToSupplierBach = (persons, suppliers) => persons.map((person) => {
  const [supplier] = suppliers.filter((supplier) => supplier.nit === person.nit);

  return {
    id: person.id,
    nit: person.nit,
    cell_phone: person.cellPhone,
    email: person.email,
    password: hashSync(person.nit, genSaltSync(10)),
    picture: null,
    active_role: supplier.role,
    facturatech_id: supplier.facturatechId,
    status: 'ACTIVE',
    business_id: person.businessId,
  };
});

const createUserRoleToSupplierMapper = (users) => users.map((user) => ({
  role_name: user.activeRole,
  persona_id: user.id,
  source: SOURCES_WHITE_LIST.CAMPUS,
  area: 'DISTRIBUIDOR',
}));

const createUserLogsMapper = (users) => users.map((user) => ({
  owner_id: user.id,
  is_owner: true,
  id_who_create_id: user.id,
  user_id_created: user.id,
  role_who_create: null,
  role_created: user.activeRole,
  user_created_business_id: user.businessId,
  user_created_subsidiary_id: null,
}));

module.exports = {
  getPersonCreationMapper,
  getUserCreationMapper,
  getCustomerCreationMapper,
  getProviderCreationMapper,
  getUserLogMapper,
  getRolePersonPayloadMapped,
  getUserCreationResponseMapper,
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
};
