const Joi = require('joi').extend(require('@hapi/joi-date'));
const { ROLES } = require('@facturatech/utils/src/constants/security/roles');
const { AREAS } = require('@facturatech/utils/src/constants/security/areas');
const { BACKOFFICE_AREAS, BACKOFFICE_ROLES } = require('@facturatech/utils/src/constants/security/configRoles');
const { SOURCES_WHITE_LIST, CREATION_USERS_TYPES } = require('../configs/constants');

const personSchema = Joi.object({
  nit: Joi.string().required(),
  first_name: Joi.string().allow(null),
  last_name: Joi.string().allow(null),
  surname: Joi.string().allow(null),
  second_surname: Joi.string().allow(null),
  person_type: Joi.number().allow(null),
  country: Joi.string().allow(null),
  city: Joi.string().allow(null),
  department: Joi.string().allow(null),
  municipality: Joi.string().allow(null),
  address: Joi.string().allow(null),
  zip_code: Joi.string().allow(null),
  email: Joi.string().email().required(),
  phone: Joi.string().allow(null),
  cell_phone: Joi.string().required(),
  password: Joi.string().allow(null),
  picture: Joi.string().allow(null),
  facturatech_id: Joi.number().allow(null),
  role: Joi.string().required(),
  verification_digit: Joi.string().allow(null),
  tax_details: Joi.string().allow(null),
  business_name: Joi.string().allow(null),
  identification_type: Joi.string().allow(null),
  identification_number: Joi.string().allow(null),
  comercial_register: Joi.string().allow(null),
  accounts_payable: Joi.string().allow(null),
  accounts_receivable: Joi.string().allow(null),
  fiscal_responsability: Joi.string().allow(null),
  fiscal_customs_and_exchange_information: Joi.array().allow(null),
  origin_of_the_seller: Joi.string().allow(null),
  obligations_or_responsibilities: Joi.array().allow(null),
  tribute_id: Joi.string().allow(null),
  payment_terms_id: Joi.number().allow(null).optional().default(null),
  meta_data: Joi.object({
    source: Joi.string().required().valid('POS', 'FACTURATECH', 'OTRO', 'CAMPUS'),
    insert_type: Joi.string().required().valid('SIGNUP', 'CREATE_USER_POS', 'OTHER'),
    owner_id: Joi.when('insert_type', {
      is: 'CREATE_USER_POS',
      then: Joi.number().min(1).required(),
      otherwise: Joi.number().allow(null),
    }),
    subsidiary_id: Joi.number().allow(null),
    business_id: Joi.when('create_business', {
      is: false,
      then: Joi.number().min(1).required(),
      otherwise: Joi.number().allow(null),
    }),
    user_track_id: Joi.when('insert_type', {
      is: 'CREATE_USER_POS',
      then: Joi.number().min(1).required(),
      otherwise: Joi.number().allow(null),
    }),
    create_credentials: Joi.boolean().required().default(false),
    create_business: Joi.boolean().required().default(false),
  }).required(),
});

const userSchema = Joi.object({
  active_role: Joi.string().required(),
  nit: Joi.string().required(),
  email: Joi.string().email().required(),
  cell_phone: Joi.string().required().max(10),
  password: Joi.string().required(),
  picture: Joi.string().allow(null).max(600).optional()
    .default(null),
  facturatech_id: Joi.number().allow(null).optional().default(null),
  business_id: Joi.number().min(1).required(),
});

const clienteSchema = Joi.object({
  nit: Joi.string().required(),
  identification_type: Joi.string().required(),
  identification_number: Joi.string().required(),
  tax_details: Joi.string().required(),
  verification_digit: Joi.string().allow(null).optional().default(null),
  accounts_payable: Joi.string().allow(null).optional().default(null),
  accounts_receivable: Joi.string().allow(null).optional().default(null),
  comercial_register: Joi.string().allow(null).optional().default(null),
  fiscal_responsability: Joi.string().allow(null).optional().default(null),
  fiscal_customs_and_exchange_information: Joi.array().required(),
  payment_terms_id: Joi.number().allow(null).optional().default(null),
  business_id: Joi.number().min(1).required(),
  business_name: Joi.string().allow(null).optional().default(null),
}).options({ stripUnknown: false });

const proveedorSchema = Joi.object({
  nit: Joi.string().required(),
  business_name: Joi.string().allow(null).optional().default(null),
  identification_type: Joi.string().required(),
  identification_number: Joi.string().required(),
  verification_digit: Joi.string().allow(null).optional().default(null),
  tax_details: Joi.string().required(),
  accounts_payable: Joi.string().allow(null).optional().default(null),
  accounts_receivable: Joi.string().allow(null).optional().default(null),
  obligations_or_responsibilities: Joi.array().required(),
  business_id: Joi.number().min(1).required(),
}).options({ stripUnknown: false });

const updateUserSchema = Joi.object({
  nit: Joi.string().allow(null),
  first_name: Joi.string().allow(null),
  last_name: Joi.string().allow(null),
  surname: Joi.string().allow(null),
  second_surname: Joi.string().allow(null),
  business_name: Joi.string().allow(null),
  identification_type: Joi.string().allow(null),
  identification_number: Joi.string().allow(null),
  verification_digit: Joi.string().allow(null),
  person_type: Joi.number().allow(null),
  tax_details: Joi.string().allow(null),
  country: Joi.string().allow(null),
  department: Joi.string().allow(null),
  municipality: Joi.string().allow(null),
  city: Joi.string().allow(null),
  state: Joi.string().allow(null),
  address: Joi.string().allow(null),
  zip_code: Joi.string().allow(null),
  cell_phone: Joi.string().allow(null),
  phone: Joi.string().allow(null),
  email: Joi.string().email().allow(null),
  accounts_receivable: Joi.string().allow(null),
  accounts_payable: Joi.string().allow(null),
  password: Joi.string().allow(null).max(200).optional(),
  picture: Joi.string().allow(null).max(600).optional(),
  external_id: Joi.string().allow(null).optional(),
  business_id: Joi.number().min(1).required(),
  facturatech_id: Joi.number().allow(null).optional(),
  fiscal_responsability: Joi.string().allow(null),
  fiscal_customs_and_exchange_information: Joi.array().allow(null),
  obligations_or_responsibilities: Joi.array().allow(null),
  owner_id: Joi.number().allow(null),
  user_track_id: Joi.number().allow(null),
  comercial_register: Joi.string().allow(null),
  payment_terms_id: Joi.number().allow(null),
}).options({ stripUnknown: false });

const loginSchema = Joi.object({
  email: Joi.string().required(),
  password: Joi.string().required(),
  source: Joi.string().required().valid(...Object.keys(SOURCES_WHITE_LIST)),
}).options({ stripUnknown: false });

const getUsersSchema = Joi.object({
  ids: Joi.array().items(Joi.number().integer()),
}).options({ stripUnknown: false });

const updatePassword = Joi.object({
  current_password: Joi.string().required(),
  new_password: Joi.string().regex(/^\S+$/).message('Nueva contraseña incorrecta').required(),
  verify_password: Joi.string().required(),
}).options({ stripUnknown: false });

const userAsociationSchema = Joi.object({
  source: Joi.string().required().valid(...Object.keys(SOURCES_WHITE_LIST)),
  role: Joi.string().required(),
  user_id: Joi.number().min(1).required(),
  owner_id: Joi.number().min(1).required(),
  subsidiary_id: Joi.number().min(1).required(),
  business_id: Joi.number().min(1).required(),
}).options({ stripUnknown: false });

const createUserFacturatechSchema = Joi.object({
  first_name: Joi.string().trim().required(),
  last_name: Joi.string().trim().allow(null).empty('')
    .optional(),
  surname: Joi.string().trim().required(),
  second_surname: Joi.string().trim().allow(null).optional(),
  cell_phone: Joi.string().pattern(/^[0-9]{10}$/).message('teléfono celular no válido').required(),
  email: Joi.string().email().trim().required(),
  password: Joi.string().regex(/^\S+$/).message('Contraseña invalida').required(),
  nit: Joi.string().trim().required(),
  facturatech_id: Joi.number().min(1).required(),
  meta_data: Joi.object({
    source: Joi.string().required().valid(SOURCES_WHITE_LIST.BACKOFFICE, SOURCES_WHITE_LIST.FACTURATECH),
    insert_type: Joi.string().valid(...Object.keys(CREATION_USERS_TYPES)).default(CREATION_USERS_TYPES.OTHER),
    area: Joi.when('source', {
      is: SOURCES_WHITE_LIST.BACKOFFICE,
      then: Joi.string().required().valid(...Object.keys(BACKOFFICE_AREAS)),
      otherwise: Joi.string().required().valid(...Object.keys(AREAS)),
    }),
  }).required(),
  role: Joi.when('meta_data.source', {
    is: SOURCES_WHITE_LIST.BACKOFFICE,
    then: Joi.string().trim().required().valid(...Object.keys(BACKOFFICE_ROLES)),
    otherwise: Joi.string().trim().required().valid(...Object.keys(ROLES)),
  }),
}).options({ stripUnknown: false });

module.exports = {
  loginSchema,
  getUsersSchema,
  updateUserSchema,
  updatePassword,
  personSchema,
  userSchema,
  clienteSchema,
  proveedorSchema,
  userAsociationSchema,
  createUserFacturatechSchema,
};
