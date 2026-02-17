// Tables
const {
  rolesTableData,
  usersTableData,
  userLogTableData,
  personasTableData,
  userRoleTableData,
  businessTableData,
} = require('./TablesDataSource');

// Response
const {
  fakeUserLoginResponse,
  fakeUserCreateResponse,
  fakeUpdateUserResponse,
  fakeUpdatePasswordUserResponse,
  fakeUserByIdResponse,
  fakeCustomerByIdResponse,
  fakeCustomerByIdResponsePersonType2,
  fakeUpdateCustomerResponsePersonType1,
  fakeUpdateCustomerResponsePersonType2,
  fakeCustomersByBusinessIdResponse,
  fakeUpdateProviderResponsePersonType1,
  fakeUpdateProviderResponsePersonType2,
  fakeProviderByIdAndBusinessIdResponse,
  fakeProviderByIdAndBusinessIdResponsePersonType2,
  fakeProvidersByBusinessIdResponse,
  fakeGetUserByFacturatechId,
  fakeCustomersByBusinessIdWithNitOrNameResponse,
  fakeGetUserByIds,
  fakeProvidersByBusinessIdFilteredResponse,
  fakeProvidersByBusinessIdFilteredBusinessNameResponse,
  fakeUserAsociationResponse,
  fakeUsersBySourceResponse,
  fakeCreateSupplierResponse,
} = require('./response/UserControllerResponse');

const {
  fakeUploadCreateBulkLoadSuccessResponse,
  fakeCreateBulkLoadCustomerResponse,
  fakeCreateBulkLoadProviderResponse,
  validCsvCustomer,
} = require('./response/fakeUploadBulkLoadResponse');

// Request
const {
  fakeLoginPayload,
  fakeLoginRejectPayload,
} = require('./request/AuthControllerRequest');

const {
  fakeSupplierPayloadCampus,
  fakeUserPayload,
  fakeUpdateUserPayload,
  fakeUpdatePasswordPayload,
  fakeUpdateCustomerPayloadPersonType1,
  fakeUpdateCustomerPayloadPersonType2,
  fakeUpdateProviderPayloadPersonType1,
  fakeUpdateProviderPayloadPersonType2,
  fakeUserResponse,
  fakeUserPayloadBackoffice,
} = require('./request/UserControllerRequest');

module.exports = {
  // Table
  rolesTableData,
  usersTableData,
  userLogTableData,
  personasTableData,
  userRoleTableData,
  businessTableData,
  // Response
  fakeUserLoginResponse,
  fakeUploadCreateBulkLoadSuccessResponse,
  fakeCreateBulkLoadCustomerResponse,
  fakeCreateBulkLoadProviderResponse,
  fakeUserCreateResponse,
  fakeUpdateUserResponse,
  fakeUpdatePasswordUserResponse,
  fakeUserByIdResponse,
  fakeCustomerByIdResponse,
  fakeCustomerByIdResponsePersonType2,
  fakeUpdateCustomerResponsePersonType1,
  fakeUpdateCustomerResponsePersonType2,
  fakeCustomersByBusinessIdResponse,
  fakeUpdateProviderResponsePersonType1,
  fakeUpdateProviderResponsePersonType2,
  fakeProviderByIdAndBusinessIdResponse,
  fakeProviderByIdAndBusinessIdResponsePersonType2,
  fakeProvidersByBusinessIdResponse,
  fakeGetUserByFacturatechId,
  fakeCustomersByBusinessIdWithNitOrNameResponse,
  fakeGetUserByIds,
  fakeProvidersByBusinessIdFilteredResponse,
  fakeProvidersByBusinessIdFilteredBusinessNameResponse,
  fakeUserAsociationResponse,
  fakeUsersBySourceResponse,
  validCsvCustomer,
  fakeCreateSupplierResponse,
  // Request
  fakeLoginPayload,
  fakeLoginRejectPayload,
  fakeUserPayload,
  fakeUpdateUserPayload,
  fakeUpdatePasswordPayload,
  fakeUpdateCustomerPayloadPersonType1,
  fakeUpdateCustomerPayloadPersonType2,
  fakeUpdateProviderPayloadPersonType1,
  fakeUpdateProviderPayloadPersonType2,
  fakeUserResponse,
  fakeUserPayloadBackoffice,
  fakeSupplierPayloadCampus,
};
