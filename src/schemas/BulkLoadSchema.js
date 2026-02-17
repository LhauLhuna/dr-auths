const Joi = require('joi').extend(require('@hapi/joi-date'));

const createBulkLoadSchema = Joi.object({
  path: Joi.string().allow(null, ''),
  business_id: Joi.number().required(),
  user_track_id: Joi.number().required(),
  owner_id: Joi.number().required(),
  status: Joi.string(),
  type: Joi.string().required(),
  message: Joi.string().allow(null, ''),
}).options({ stripUnknown: false });

const createCustomerSchema = Joi.object({
  nit: Joi.string().required(),
  person_type: Joi.number().required().valid(1, 2),
  first_name: Joi.when('person_type', {
    is: 2,
    then: Joi.string().trim().required(),
    otherwise: Joi.string().allow(null, '').optional().default(null),
  }),
  last_name: Joi.string().trim().allow(null, '').optional(),
  surname: Joi.when('person_type', {
    is: 2,
    then: Joi.string().trim().required(),
    otherwise: Joi.string().allow(null, '').optional().default(null),
  }),
  second_surname: Joi.string().trim().allow(null, '').optional(),
  business_name: Joi.when('person_type', {
    is: 1,
    then: Joi.string().required(),
    otherwise: Joi.string().allow(null, '').optional().default(null),
  }),
  identification_type: Joi.number().required().valid(21, 22, 31, 41, 42, 47, 50),
  identification_number: Joi.when('identification_type', {
    is: '31',
    then: Joi.string().pattern(/^\d{3,15}$/).message('Numero de identificación no valido').required(),
    otherwise: Joi.string().required(),
  }),
  verification_digit: Joi.when('identification_type', {
    is: '31',
    then: Joi.string().regex(/^\d$/).message('Digito verificador invalido').required(),
    otherwise: Joi.string().allow(null, '').optional().default(null),
  }),
  address: Joi.string().trim().allow(null, '').optional(),
  country: Joi.when('identification_type', {
    is: Joi.string().valid('31', '47'),
    then: Joi.string().trim().required().valid('CO'),
    otherwise: Joi.string().trim().required(),
  }),
  department: Joi.string().allow(null, '').optional().default(null),
  municipality: Joi.string().allow(null, '').optional().default(null),
  city: Joi.string().allow(null, '').optional().default(null),
  zip_code: Joi.string().trim().optional().allow(null, ''),
  cell_phone: Joi.string().pattern(/^[0-9]{10}$/).message('Telefono celular no valido').required(),
  phone: Joi.string().pattern(/^[0-9]{10}$/).message('telefono no valido').optional()
    .allow(null, ''),
  email: Joi.string().email().trim().required(),
  comercial_register: Joi.when('person_type', {
    is: 1,
    then: Joi.string().pattern(/^\d{8,10}$/).message('Registro comercial no valido').required(),
    otherwise: Joi.string().allow(null, '').optional().default(null),
  }),
  fiscal_responsability: Joi.when('identification_type', {
    is: Joi.string().valid('31', '47'),
    then: Joi.string().trim().required(),
    otherwise: Joi.string().allow(null, '').optional().default(null),
  }),
  tax_details: Joi.string().trim().required(),
  accounts_receivable: Joi.string().allow(null, '').optional().default(null),
  accounts_payable: Joi.string().allow(null, '').optional().default(null),
  payment_terms_id: Joi.number().allow(null, '').optional().default(null),
  fiscal_customs_and_exchange_information: Joi.array()
    .items(Joi.string().min(1).pattern(/^\S+$/).message('Datos de informacion tribuaria y aduanera no validos'))
    .unique()
    .required(),
  owner_id: Joi.number().required(),
  business_id: Joi.number().required(),
  user_track_id: Joi.number().required(),
}).options({ stripUnknown: true });

const createProviderSchema = Joi.object({
  nit: Joi.string().required(),
  person_type: Joi.number().required().valid(1, 2),
  first_name: Joi.when('person_type', {
    is: 2,
    then: Joi.string().trim().required(),
    otherwise: Joi.string().allow(null, '').optional().default(null),
  }),
  last_name: Joi.string().trim().allow(null, '').optional(),
  surname: Joi.when('person_type', {
    is: 2,
    then: Joi.string().trim().required(),
    otherwise: Joi.string().allow(null, '').optional().default(null),
  }),
  second_surname: Joi.string().trim().allow(null, '').optional(),
  business_name: Joi.when('person_type', {
    is: 1,
    then: Joi.string().trim().required(),
    otherwise: Joi.string().allow(null, '').optional().default(null),
  }),
  identification_type: Joi.number().required().valid(21, 22, 31, 41, 42, 47, 50),
  identification_number: Joi.when('identification_type', {
    is: '31',
    then: Joi.string().pattern(/^\d{3,15}$/).message('Numero de identificación no valido').required(),
    otherwise: Joi.string().trim().required(),
  }),
  verification_digit: Joi.when('identification_type', {
    is: '31',
    then: Joi.string().regex(/^\d$/).message('Digito verificador no válido').required(),
    otherwise: Joi.string().allow(null, '').optional().default(null),
  }),
  address: Joi.string().trim().required(),
  country: Joi.string().trim().required(),
  department: Joi.string().trim().required(),
  municipality: Joi.when('identification_type', {
    is: Joi.string().valid(31, 47),
    then: Joi.string().trim().required(),
    otherwise: Joi.string().allow(null, '').optional().default(null),
  }),
  city: Joi.when('identification_type', {
    is: Joi.string().valid(31, 47),
    then: Joi.string().allow(null, '').optional().default(null),
    otherwise: Joi.string().trim().required(),
  }),
  zip_code: Joi.string().trim().optional().allow(null, ''),
  cell_phone: Joi.string().pattern(/^[0-9]{10}$/).message('Telefono celular no válido').required(),
  phone: Joi.string().pattern(/^[0-9]{10}$/).message('invalid phone').allow(null, ''),
  email: Joi.string().email().trim().required(),
  tax_details: Joi.string().trim().required(),
  accounts_receivable: Joi.string().allow(null, '').optional().default(null),
  accounts_payable: Joi.string().allow(null, '').optional().default(null),
  payment_terms_id: Joi.number().allow(null, '').optional().default(null),
  obligations_or_responsibilities: Joi.array()
    .items(Joi.string().min(1).pattern(/^\S+$/).message('Datos de obligaciones o responsabilidades no validos'))
    .unique()
    .required(),
  owner_id: Joi.number().required(),
  business_id: Joi.number().required(),
  user_track_id: Joi.number().required(),
}).options({ stripUnknown: true });

module.exports = {
  createBulkLoadSchema,
  createCustomerSchema,
  createProviderSchema,
};
