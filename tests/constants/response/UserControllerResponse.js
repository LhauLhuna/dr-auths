const { token } = require('../BaseConstants');

const fakeUserCreateResponse = {
  user: {
    id: '1',
    firstName: 'Jhon',
    lastName: null,
    surname: 'Doe',
    secondSurname: null,
    nit: 'nit0001',
    personType: 1,

    country: 'MX',
    department: 'PUEBLA',
    municipality: 'boyaca',
    address: '123 Main St',
    zipCode: '10001',
    email: 'johndoe@example.com',
    phone: '2222222201',
    source: 'POS',
    status: 'ACTIVE',
    cellPhone: '2222222201',
    picture: 'http://picture.jpg',
    activeRole: 'super_admin',

    facturatechId: '15',
    ownerId: 1,
    businessId: 1,
    subsidiaryId: null,

    createdAt: null,
    updatedAt: null,
  },
};

const fakeUserByIdResponse = {
  id: '1',
  firstName: 'Jhon',
  lastName: null,
  surname: 'Doe',
  secondSurname: 'Laurel',
  nit: 'nit0001',
  personType: 1,

  country: 'MX',
  department: 'PUEBLA',
  municipality: 'boyaca',
  address: '123 Main St',
  zipCode: '10001',
  email: 'johndoe@example.com',
  phone: '2222222201',
  source: 'POS',
  status: 'ACTIVE',
  cellPhone: '2222222201',
  picture: 'http://picture.jpg',
  activeRole: 'super_admin',
  subsidiaryName: null,
  subsidiaryId: null,

  facturatechId: '15',
  ownerId: 1,
  businessId: 1,

  createdAt: null,
  updatedAt: null,
};

const fakeUserLoginResponse = {
  token,
  user: { ...fakeUserCreateResponse.user, area: 'CLIENTE' },
};

const fakeUsersGetByBusinessIdResponse = {
  users: [
    fakeUserCreateResponse.user,
  ],
  pagination: {
    size: 10, page: 1, total: 1, totalPages: 1,
  },
};

const fakeUpdateUserResponse = {
  id: '1',
  picture: 'http://picture.jpg',
  firstName: 'Jhon update',
  lastName: null,
  surname: 'Doe update',
  secondSurname: null,
  nit: 'nit0001',
  cellPhone: '123123123',
  email: 'nuevoemail@gmail.com',
  activeRole: 'super_admin',
  createdAt: null,
  updatedAt: null,
};

const fakeUpdatePasswordUserResponse = {
  message: 'password has been successfully updated',
};

const fakeCustomerByIdResponse = {
  id: '1',
  personType: 1,
  nit: 'nit0001',
  businessId: 1,
  identificationType: '31',
  identificationNumber: '12345',
  verificationDigit: '1',
  taxDetails: '1',
  accountsReceivable: 'no se que va aqui',
  accountsPayable: 'acounts payable',
  comercialRegister: '12345678',
  fiscalResponsability: 'yes',
  fiscalCustomsAndExchangeInformation: ['01', 'GF', '45'],
  businessName: 'facturatech',
  paymentTermsId: 1,
  status: 'ACTIVE',
  createdAt: null,
  updatedAt: null,
  firstName: 'Jhon',
  lastName: null,
  surname: 'Doe',
  secondSurname: 'Laurel',
  country: 'MX',
  department: 'PUEBLA',
  municipality: 'boyaca',
  address: '123 Main St',
  zipCode: '10001',
  email: 'johndoe@example.com',
  phone: '2222222201',
  cellPhone: null,
  source: 'POS',
};

const fakeUpdateCustomerResponsePersonType1 = {
  id: '1',
  personType: 1,
  businessName: 'facturatech',
  comercialRegister: '12345678',
  identificationType: '31',
  identificationNumber: '34412344337',
  verificationDigit: '3',
  fiscalResponsability: 'fiscal 1',
  fiscalCustomsAndExchangeInformation: ['01', 'GF', '45'],
  taxDetails: 'ZZ',
  country: 'CO',
  department: 'BOYACA',
  municipality: 'Boyaca',
  address: 'Adress',
  cellPhone: '5346612655',
  phone: '7272727222',
  email: 'gamaClient1ee@correos.com',
  paymentTermsId: 1,
  status: 'ACTIVE',
  createdAt: null,
  updatedAt: null,
};

const fakeUpdateCustomerResponsePersonType2 = {
  id: '1',
  personType: 2,
  firstName: 'alguie2',
  lastName: 'aaaaa',
  surname: 'alguien',
  secondSurname: 'alguien1',
  identificationType: '31',
  identificationNumber: '34412344337',
  verificationDigit: '3',
  fiscalResponsability: 'fiscal 1',
  fiscalCustomsAndExchangeInformation: ['01', 'GF', '45'],
  taxDetails: 'ZZ',
  country: 'COLOMBIA',
  department: 'BOYACA',
  municipality: 'Boyaca',
  address: 'Adress',
  cellPhone: '5346612655',
  phone: '7272727222',
  email: 'gamaClient1ee@correos.com',
  paymentTermsId: 1,
  status: 'ACTIVE',
  createdAt: null,
  updatedAt: null,
};

const fakeCustomerByIdResponsePersonType2 = {
  id: '1',
  personType: 2,
  nit: 'nit0001',
  businessId: 1,
  identificationType: '31',
  identificationNumber: '12345',
  verificationDigit: '1',
  taxDetails: '1',
  accountsReceivable: 'no se que va aqui',
  accountsPayable: 'acounts payable',
  comercialRegister: '12345678',
  fiscalResponsability: 'yes',
  fiscalCustomsAndExchangeInformation: ['01', 'GF', '45'],
  businessName: 'facturatech',
  paymentTermsId: 1,
  status: 'ACTIVE',
  createdAt: null,
  updatedAt: null,
  firstName: 'Jhon',
  lastName: null,
  surname: 'Doe',
  secondSurname: 'Laurel',
  country: 'MX',
  department: 'PUEBLA',
  municipality: 'boyaca',
  address: '123 Main St',
  zipCode: '10001',
  email: 'johndoe@example.com',
  phone: '2222222201',
  cellPhone: null,
  source: 'POS',
};

const fakeCustomersByBusinessIdResponse = {
  customers: [
    {
      id: '1',
      name: 'facturatech',
      identificationNumber: '12345',
      cellPhone: null,
      createdAt: null,
      updatedAt: null,
    },
    {
      id: '2',
      name: 'facturatech',
      identificationNumber: '12345',
      cellPhone: null,
      createdAt: null,
      updatedAt: null,
    },
    {
      id: '3',
      name: 'sup benavides',
      identificationNumber: '12345',
      cellPhone: null,
      createdAt: null,
      updatedAt: null,
    },
    {
      id: '4',
      name: 'sup eva',
      identificationNumber: '654987',
      cellPhone: null,
      createdAt: null,
      updatedAt: null,
    },
  ],

  pagination: {
    size: 10, page: 1, total: 1, totalPages: 1,
  },
};

const fakeUpdateProviderResponsePersonType1 = {
  id: '1',
  personType: 1,
  businessName: 'facturatech',
  identificationType: '31',
  identificationNumber: '34412344337',
  verificationDigit: '3',
  obligationsOrResponsibilities: ['01', 'GF', '45'],
  taxDetails: 'ZZ',
  country: 'CO',
  department: 'BOYACA',
  municipality: 'Boyaca',
  address: 'Adress',
  cellPhone: '5346612655',
  phone: '7272727222',
  email: 'gamaClient1ee@correos.com',
  paymentTermsId: 1,
  status: 'ACTIVE',
  createdAt: null,
  updatedAt: null,
};

const fakeUpdateProviderResponsePersonType2 = {
  id: '1',
  personType: 2,
  firstName: 'alguie2',
  lastName: 'aaaaa',
  surname: 'alguien',
  secondSurname: 'alguien1',
  identificationType: '31',
  identificationNumber: '34412344337',
  verificationDigit: '3',
  obligationsOrResponsibilities: ['01', 'GF', '45'],
  taxDetails: 'ZZ',
  country: 'COLOMBIA',
  department: 'BOYACA',
  municipality: 'Boyaca',
  address: 'Adress',
  cellPhone: '5346612655',
  phone: '7272727222',
  email: 'gamaClient1ee@correos.com',
  paymentTermsId: 1,
  status: 'ACTIVE',
  createdAt: null,
  updatedAt: null,
};

const fakeProviderByIdAndBusinessIdResponse = {
  id: '1',
  personType: 1,
  identificationType: '31',
  identificationNumber: '123456',
  verificationDigit: '1',
  taxDetails: 'details tax',
  businessName: 'Empresa test',
  obligationsOrResponsibilities: ['01', 'GF', '45'],
  status: 'ACTIVE',
  createdAt: null,
  updatedAt: null,
  country: 'MX',
  department: 'PUEBLA',
  municipality: 'boyaca',
  address: '123 Main St',
  zipCode: '10001',
  email: 'johndoe@example.com',
  phone: '2222222201',
  cellPhone: null,
  paymentTermsId: 1,
};

const fakeProviderByIdAndBusinessIdResponsePersonType2 = {
  id: '1',
  personType: 2,
  firstName: 'Jhon',
  lastName: null,
  surname: 'Doe',
  secondSurname: 'Laurel',
  identificationType: '31',
  identificationNumber: '123456',
  verificationDigit: '1',
  taxDetails: 'details tax',
  obligationsOrResponsibilities: ['01', 'GF', '45'],
  status: 'ACTIVE',
  createdAt: null,
  updatedAt: null,
  country: 'MX',
  department: 'PUEBLA',
  municipality: 'boyaca',
  address: '123 Main St',
  zipCode: '10001',
  email: 'johndoe@example.com',
  phone: '2222222201',
  cellPhone: null,
  paymentTermsId: 1,
};

const fakeProvidersByBusinessIdResponse = {
  providers: [
    {
      id: '1',
      name: 'Empresa test',
      identificationNumber: '123456',
      cellPhone: null,
      createdAt: null,
      updatedAt: null,
    },
    {
      id: '2',
      name: 'Empresa test',
      identificationNumber: '123456',
      cellPhone: null,
      createdAt: null,
      updatedAt: null,
    },
    {
      id: '3',
      name: 'Empresa tres',
      identificationNumber: '123498',
      cellPhone: null,
      createdAt: null,
      updatedAt: null,
    },
    {
      id: '4',
      name: 'Empresa cuatro',
      identificationNumber: '012349',
      cellPhone: null,
      createdAt: null,
      updatedAt: null,
    },
  ],
  pagination:
  {
    size: 4,
    page: 1,
    total: '4',
    totalPages: 1,
  },
};

const fakeProvidersByBusinessIdFilteredResponse = {
  providers: [
    {
      id: '2',
      name: 'Empresa test',
      identificationNumber: '123456',
      cellPhone: null,
      createdAt: null,
      updatedAt: null,
    },
  ],

  pagination: {
    size: 10, page: 1, total: 1, totalPages: 1,
  },
};

const fakeProvidersByBusinessIdFilteredBusinessNameResponse = {
  providers: [
    {
      id: '3',
      name: 'Empresa tres',
      identificationNumber: '123498',
      cellPhone: null,
      createdAt: null,
      updatedAt: null,
    },
  ],

  pagination: {
    size: 10, page: 1, total: 1, totalPages: 1,
  },
};

const fakeGetUserByFacturatechId = {
  id: '1',
  nit: 'nit0001',
  cellPhone: '2222222201',
  email: 'johndoe@example.com',
  picture: 'http://picture.jpg',
  activeRole: 'super_admin',
  facturatechId: '15',
  businessId: 1,
  status: 'ACTIVE',
  createdAt: null,
  updatedAt: null,
};

const fakeCustomersByBusinessIdWithNitOrNameResponse = {
  customers: [
    {
      id: '1',
      names: 'facturatech - nit0001',
      nit: 'nit0001',
      createdAt: null,
      updatedAt: null,
    },
  ],

  pagination: {
    size: 10, page: 1, total: 1, totalPages: 1,
  },
};

const fakeGetUserByIds = [{
  id: '1',
  nit: 'nit0001',
  cellPhone: '2222222201',
  email: 'johndoe@example.com',
  personName: 'N/A - nit0001',
  businessId: 1,
  businessName: null,
  personType: 1,
  createdAt: null,
  updatedAt: null,
}];

const fakeUserAsociationResponse = {
  id: '2',
  firstName: 'Bruno',
  lastName: null,
  surname: 'Doe',
  secondSurname: 'Laurel',
  nit: 'nit0002',
  personType: 1,
  country: 'MX',
  department: 'PUEBLA',
  municipality: 'boyaca',
  address: '123 Main St',
  zipCode: '10001',
  email: 'bruno@example.com',
  phone: '2222222202',
  cellPhone: '2222222202',
  source: 'POS',
  businessId: 1,
  status: 'ACTIVE',
  createdAt: null,
  updatedAt: null,
  picture: 'http://picture.jpg',
  activeRole: 'supervisor',
  facturatechId: null,
  associatedRole: 'vendedor',
  ownerId: 2,
  subsidiaryId: 1,
};

const fakeUsersBySourceResponse = [
  {
    id: '2',
    fullName: 'Bruno  Doe Laurel',
    roleName: 'supervisor',
    nit: 'nit0002',
    email: 'bruno@example.com',
  },
];

const fakeCreateSupplierResponse = {
  token: '...',
  user: {
    id: '1',
    nit: '1234585',
    cellPhone: '',
    email: 'test@test10.co',
    picture: null,
    activeRole: 'master',
    facturatechId: '10',
    status: 'ACTIVE',
    createdAt: null,
    updatedAt: null,
    ownerId: '1',
    subsidiaryId: null,
    area: 'DISTRIBUIDOR',
  },
};

module.exports = {
  fakeUserCreateResponse,
  fakeUserLoginResponse,
  fakeUsersGetByBusinessIdResponse,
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
};
