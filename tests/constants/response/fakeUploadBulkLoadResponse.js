const fakeUploadCreateBulkLoadSuccessResponse = (
  businessId,
  fileName,
  cdnUrl,
  bucketName,
  folderName,
) => ({
  key: fileName,
  fullPath: `${cdnUrl}/bulk/${folderName}/${businessId}/${fileName}`,
  bucket: `${bucketName}`,
});

const fakeCreateBulkLoadCustomerResponse = (
  cdnUrl,
  businessId,
  fileName,
) => ({
  id: '1',
  path: `${cdnUrl}/bulk/customers/${businessId}/${fileName}`,
  businessId: 1,
  userId: 1,
  status: 'PENDING',
  type: 'CUSTOMERS',
  message: null,
  createdAt: null,
  updatedAt: null,
});

const fakeCreateBulkLoadProviderResponse = (
  cdnUrl,
  businessId,
  fileName,
) => ({
  id: '1',
  path: `${cdnUrl}/bulk/providers/${businessId}/${fileName}`,
  businessId: 1,
  userId: 1,
  status: 'PENDING',
  type: 'PROVIDERS',
  message: null,
  createdAt: null,
  updatedAt: null,
});

const validCsvCustomer = {
  business_id: 1,
  user_id: 1,
  type: 'CUSTOMER',
  path: 'fakeCustomerPath',
};

module.exports = {
  fakeUploadCreateBulkLoadSuccessResponse,
  fakeCreateBulkLoadCustomerResponse,
  fakeCreateBulkLoadProviderResponse,
  validCsvCustomer,
};
