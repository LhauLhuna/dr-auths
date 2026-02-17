const getBulkRetryMapper = (bulk, message, urlCsvError) => ({
  bulk_id: bulk.id,
  path: urlCsvError,
  business_id: bulk.businessId,
  owner_id: bulk.ownerId,
  status: 'ERROR',
  type: bulk.type,
  message,
});

const getBulkEmailMapper = (toEmail, subject, message, user, owner, business, totalSucces, totalError, urlCsvError) => ({
  email: toEmail,
  subject,
  message: `Estimado ${user.firstName}, ${message}`,
  date: new Date(),
  url: urlCsvError,
  responsable_nit: user.nit || '',
  responsable: user.firstName,
  responsable_role: user.activeRole,
  owner_nit: business.nit,
  owner_name: owner.firstName,
  total_success: totalSucces,
  total_error: totalError,
});

module.exports = {
  getBulkRetryMapper,
  getBulkEmailMapper,
};
