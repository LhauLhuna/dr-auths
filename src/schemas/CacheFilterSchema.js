const Joi = require('joi').extend(require('@hapi/joi-date'));

const cacheKeyFilterSchema = Joi.object({
  url: Joi.string().required(),
  unique_id: Joi.number().required(),
  pagination: Joi.object({
    page: Joi.number().required(),
    size: Joi.number().required(),
    sort: Joi.string().allow(''),
  }).required(),
});

module.exports = {
  cacheKeyFilterSchema,
};
