const Joi = require('joi').extend(require('@hapi/joi-date'));
const {
  DEPARTMENTS_HASH_MAP,
  MUNICIPALITIES_HASH_MAP,
} = require('@facturatech/utils/src/constants/general');

const businessUpdateSchema = Joi.object({
  logo: Joi.string().allow(null),
  person_type: Joi.number().required().valid(1, 2),
  verification_digit: Joi.string().regex(/^\d$/).required(),
  first_name: Joi.when('person_type', {
    is: 2,
    then: Joi.string().required(),
    otherwise: Joi.valid(null, 'null'),
  }),
  second_name: Joi.when('person_type', {
    is: 2,
    then: Joi.string().optional().allow(null),
    otherwise: Joi.valid(null, 'null'),
  }),
  surname: Joi.when('person_type', {
    is: 2,
    then: Joi.string().required(),
    otherwise: Joi.valid(null, 'null'),
  }),
  second_surname: Joi.when('person_type', {
    is: 2,
    then: Joi.string().optional().allow(null),
    otherwise: Joi.valid(null, 'null'),
  }),
  business_name: Joi.when('person_type', {
    is: 1,
    then: Joi.string().required(),
    otherwise: Joi.valid(null, 'null'),
  }),
  trade_name: Joi.string().required(),
  country: Joi.string().optional(),
  address: Joi.string().required(),
  department: Joi.string().valid(...Object.keys(DEPARTMENTS_HASH_MAP)).required(),
  municipality: Joi.string().valid(...Object.keys(MUNICIPALITIES_HASH_MAP)).required(),
  zip_code: Joi.string().regex(/^\d{5,6}$/).allow(null),
  rut_name: Joi.string().required(),
  ciiu_code: Joi.string().required(),
  commercial_registration: Joi.string().required(),
  sector_id: Joi.number().required(),
  decimal_precision: Joi.number().min(1).max(6).required(),
  multi_currency: Joi.boolean().allow(null),
  tax_details_code: Joi.string().required(),
  representation_types: Joi.alternatives().try(
    Joi.string().custom((value) => value.split(','), 'customRepresentationTypes'),
    Joi.array().items(Joi.string().min(1).pattern(/^\S+$/).message('Tipos representacion invalidos')).unique(),
  ).required(),
}).options({ stripUnknown: false });

module.exports = {
  businessUpdateSchema,
};
