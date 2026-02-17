const Joi = require('joi').extend(require('@hapi/joi-date'));

const hashAuthorizationSchema = Joi.object({
  user: Joi.string().required(),
  password: Joi.string().required(),
  authorized_for: Joi.number().required(),
}).options({ stripUnknown: false });

module.exports = {
  hashAuthorizationSchema,
};
