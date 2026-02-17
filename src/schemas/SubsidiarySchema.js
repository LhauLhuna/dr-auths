const Joi = require('joi').extend(require('@hapi/joi-date'));
const {
  DEPARTMENTS_HASH_MAP,
  MUNICIPALITIES_HASH_MAP,
} = require('@facturatech/utils/src/constants/general');

const subsidiarySchema = Joi.object({
  name: Joi.string().trim().required(),
  department_code: Joi.string().valid(...Object.keys(DEPARTMENTS_HASH_MAP)).required(),
  city_code: Joi.string().valid(...Object.keys(MUNICIPALITIES_HASH_MAP)).required(),
  address: Joi.string().required(),
  email: Joi.string().email().trim().required(),
  phone: Joi.string().pattern(/^[0-9]{10}$/).message('Telefono no válido').required(),
  business_id: Joi.number().required(),
}).options({ stripUnknown: false });

const subsidiarySchemaUpdate = Joi.object({
  name: Joi.string().trim().required(),
  department_code: Joi.string().valid(...Object.keys(DEPARTMENTS_HASH_MAP)).required(),
  city_code: Joi.string().valid(...Object.keys(MUNICIPALITIES_HASH_MAP)).required(),
  address: Joi.string().required(),
  email: Joi.string().email().trim().required(),
  phone: Joi.string().pattern(/^[0-9]{10}$/).message('Telefono no válido').required(),
}).options({ stripUnknown: false });

module.exports = {
  subsidiarySchema,
  subsidiarySchemaUpdate,
};
