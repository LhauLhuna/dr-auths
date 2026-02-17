const {
  USUARIO, PERSONA, CLIENTE, PROVEEDOR, BUSINESS, SUBSIDIARY, SUBSIDIARY_USER, BULK_LOAD_RETRIES_FILES, BULK_LOAD_FILES,
} = require('./tables');

const PERSONA_COLUMNS = {
  id: `${PERSONA}.id`,
  firstName: `${PERSONA}.first_name`,
  lastName: `${PERSONA}.last_name`,
  surname: `${PERSONA}.surname`,
  secondSurname: `${PERSONA}.second_surname`,
  nit: `${PERSONA}.nit`,
  personType: `${PERSONA}.person_type`,
  country: `${PERSONA}.country`,
  department: `${PERSONA}.department`,
  municipality: `${PERSONA}.municipality`,
  address: `${PERSONA}.address`,
  zipCode: `${PERSONA}.zip_code`,
  email: `${PERSONA}.email`,
  phone: `${PERSONA}.phone`,
  cellPhone: `${PERSONA}.cell_phone`,
  source: `${PERSONA}.source`,
  businessId: `${PERSONA}.business_id`,
  status: `${PERSONA}.status`,
  createdAt: `${PERSONA}.created_at`,
  updatedAt: `${PERSONA}.updated_at`,
};

const USUARIO_COLUMNS = {
  id: `${USUARIO}.id`,
  nit: `${USUARIO}.nit`,

  cellPhone: `${USUARIO}.cell_phone`,
  email: `${USUARIO}.email`,
  password: `${USUARIO}.password`,
  picture: `${USUARIO}.picture`,
  activeRole: `${USUARIO}.active_role`,
  facturatechId: `${USUARIO}.facturatech_id`,
  businessId: `${USUARIO}.business_id`,

  status: `${USUARIO}.status`,
  createdAt: `${USUARIO}.created_at`,
  updatedAt: `${USUARIO}.updated_at`,
};

const CLIENTE_COLUMNS = {
  id: `${CLIENTE}.id`,
  nit: `${CLIENTE}.nit`,
  businessId: `${CLIENTE}.business_id`,

  identificationType: `${CLIENTE}.identification_type`,
  identificationNumber: `${CLIENTE}.identification_number`,
  verificationDigit: `${CLIENTE}.verification_digit`,
  taxDetails: `${CLIENTE}.tax_details`,
  accountsReceivable: `${CLIENTE}.accounts_receivable`,
  accountsPayable: `${CLIENTE}.accounts_payable`,

  comercialRegister: `${CLIENTE}.comercial_register`,
  fiscalResponsability: `${CLIENTE}.fiscal_responsability`,
  fiscalCustomsAndExchangeInformation: `${CLIENTE}.fiscal_customs_and_exchange_information`,
  businessName: `${CLIENTE}.business_name`,
  paymentTermsId: `${CLIENTE}.payment_terms_id`,

  status: `${CLIENTE}.status`,
  createdAt: `${CLIENTE}.created_at`,
  updatedAt: `${CLIENTE}.updated_at`,
};

const PROVEEDOR_COLUMNS = {
  id: `${PROVEEDOR}.id`,
  nit: `${PROVEEDOR}.nit`,
  businessName: `${PROVEEDOR}.business_name`,
  businessId: `${PROVEEDOR}.business_id`,

  identificationType: `${PROVEEDOR}.identification_type`,
  identificationNumber: `${PROVEEDOR}.identification_number`,
  verificationDigit: `${PROVEEDOR}.verification_digit`,
  taxDetails: `${PROVEEDOR}.tax_details`,
  accountsReceivable: `${PROVEEDOR}.accounts_receivable`,
  accountsPayable: `${PROVEEDOR}.accounts_payable`,
  paymentTermsId: `${PROVEEDOR}.payment_terms_id`,

  obligationsOrResponsibilities: `${PROVEEDOR}.obligations_or_responsibilities`,

  status: `${PROVEEDOR}.status`,
  createdAt: `${PROVEEDOR}.created_at`,
  updatedAt: `${PROVEEDOR}.updated_at`,
};

const ROLE_COLUMNS = {
  id: 'id',
  name: 'name',
  status: 'status',
  createdAt: 'created_at',
  updatedAt: 'updated_at',
};

const USER_ROLE_COLUMNS = {
  id: 'id',
  roleName: 'role_name',
  area: 'area',
  source: 'source',
  personaId: 'persona_id',
  status: 'status',
  createdAt: 'created_at',
  updatedAt: 'updated_at',
};

const USER_LOG_COLUMNS = {
  id: 'id',
  isOwner: 'is_owner',
  ownerId: 'owner_id',
  idWhoCreateId: 'id_who_create_id',
  userIdCreated: 'user_id_created',
  roleWhoCreate: 'role_who_create',
  roleCreated: 'role_created',
  userCreatedBusinessId: 'user_created_business_id',
  userCreatedSubsidiaryId: 'user_created_subsidiary_id',
  createdAt: 'created_at',
  updatedAt: 'updated_at',
};

const BUSINESS_COLUMNS = {
  id: `${BUSINESS}.id`,
  logo: `${BUSINESS}.logo`,
  personType: `${BUSINESS}.person_type`,
  documentType: `${BUSINESS}.document_type`,
  nit: `${BUSINESS}.nit`,
  verificationDigit: `${BUSINESS}.verification_digit`,
  firstName: `${BUSINESS}.first_name`,
  secondName: `${BUSINESS}.second_name`,
  surname: `${BUSINESS}.surname`,
  secondSurname: `${BUSINESS}.second_surname`,
  businessName: `${BUSINESS}.business_name`,
  tradeName: `${BUSINESS}.trade_name`,
  address: `${BUSINESS}.address`,
  country: `${BUSINESS}.country`,
  department: `${BUSINESS}.department`,
  municipality: `${BUSINESS}.municipality`,
  zipCode: `${BUSINESS}.zip_code`,
  rutName: `${BUSINESS}.rut_name`,
  ciiuCode: `${BUSINESS}.ciiu_code`,
  commercialRegistration: `${BUSINESS}.commercial_registration`,
  sectorId: `${BUSINESS}.sector_id`,
  decimalPrecision: `${BUSINESS}.decimal_precision`,
  multiCurrency: `${BUSINESS}.multi_currency`,
  taxDetailsCode: `${BUSINESS}.tax_details_code`,
  representationTypes: `${BUSINESS}.representation_types`,
  status: `${BUSINESS}.status`,
  createdAt: `${BUSINESS}.created_at`,
  updatedAt: `${BUSINESS}.updated_at`,
};

const SUBSIDIARY_COLUMNS = {
  id: `${SUBSIDIARY}.id`,
  name: `${SUBSIDIARY}.name`,
  departmentCode: `${SUBSIDIARY}.department_code`,
  cityCode: `${SUBSIDIARY}.city_code`,
  departmentName: `${SUBSIDIARY}.department_name`,
  cityName: `${SUBSIDIARY}.city_name`,
  email: `${SUBSIDIARY}.email`,
  address: `${SUBSIDIARY}.address`,
  phone: `${SUBSIDIARY}.phone`,
  businessId: `${SUBSIDIARY}.business_id`,
  status: `${SUBSIDIARY}.status`,
  createdAt: `${SUBSIDIARY}.created_at`,
  updatedAt: `${SUBSIDIARY}.updated_at`,
};

const SUBSIDIARY_USER_COLUMNS = {
  subsidiaryId: `${SUBSIDIARY_USER}.subsidiary_id`,
  businessId: `${SUBSIDIARY_USER}.business_id`,
  userId: `${SUBSIDIARY_USER}.user_id`,
  status: `${SUBSIDIARY_USER}.status`,
  createdAt: `${SUBSIDIARY_USER}.created_at`,
  updatedAt: `${SUBSIDIARY_USER}.updated_at`,
};

const BULK_LOAD_RETRIES_FILES_COLUMNS = {
  id: `${BULK_LOAD_RETRIES_FILES}.id`,
  bulkId: `${BULK_LOAD_RETRIES_FILES}.bulk_id`,
  path: `${BULK_LOAD_RETRIES_FILES}.path`,
  businessId: `${BULK_LOAD_RETRIES_FILES}.business_id`,
  ownerId: `${BULK_LOAD_RETRIES_FILES}.owner_id`,
  userTrackId: `${BULK_LOAD_RETRIES_FILES}.user_track_id`,
  status: `${BULK_LOAD_RETRIES_FILES}.status`,
  type: `${BULK_LOAD_RETRIES_FILES}.type`,
  message: `${BULK_LOAD_RETRIES_FILES}.message`,
  createdAt: `${BULK_LOAD_RETRIES_FILES}.created_at`,
  updatedAt: `${BULK_LOAD_RETRIES_FILES}.updated_at`,
};

const BULK_LOAD_FILES_COLUMNS = {
  id: `${BULK_LOAD_FILES}.id`,
  path: `${BULK_LOAD_FILES}.path`,
  businessId: `${BULK_LOAD_FILES}.business_id`,
  ownerId: `${BULK_LOAD_FILES}.owner_id`,
  userTrackId: `${BULK_LOAD_FILES}.user_track_id`,
  status: `${BULK_LOAD_FILES}.status`,
  type: `${BULK_LOAD_FILES}.type`,
  message: `${BULK_LOAD_FILES}.message`,
  createdAt: `${BULK_LOAD_FILES}.created_at`,
  updatedAt: `${BULK_LOAD_FILES}.updated_at`,
};

module.exports = {
  PERSONA_COLUMNS,
  USUARIO_COLUMNS,
  ROLE_COLUMNS,
  USER_ROLE_COLUMNS,
  USER_LOG_COLUMNS,
  CLIENTE_COLUMNS,
  PROVEEDOR_COLUMNS,
  BUSINESS_COLUMNS,
  SUBSIDIARY_COLUMNS,
  SUBSIDIARY_USER_COLUMNS,
  BULK_LOAD_RETRIES_FILES_COLUMNS,
  BULK_LOAD_FILES_COLUMNS,
};
