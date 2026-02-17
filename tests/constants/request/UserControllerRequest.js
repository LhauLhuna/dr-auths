const { ROLES } = require('@facturatech/utils/src/constants/security/roles');
const { usersTableData } = require('../TablesDataSource');

const fakeUser = { ...usersTableData[0] };
delete fakeUser.id;
delete fakeUser.password;
delete fakeUser.status;
delete fakeUser.active_role;
delete fakeUser.names;
delete fakeUser.surnames;

const fakeUserPayload = {
  nit: 'nit0001',
  first_name: 'Jhon',
  last_name: null,
  surname: 'Doe',
  second_surname: null,

  person_type: 1,

  country: 'MX',
  city: 'Puebla',
  department: 'PUEBLA',
  municipality: 'boyaca',
  address: '123 Main St',
  zip_code: '10001',
  cell_phone: '2222222201',
  phone: '2222222201',

  email: 'johndoe@example.com',
  password: 'mypassword',

  picture: 'http://picture.jpg',
  role: ROLES.super_admin,

  facturatech_id: 15,

  meta_data: {
    source: 'POS',
    insert_type: 'SIGNUP',
    owner_id: null,
    subsidiary_id: null,
    business_id: null,
    user_track_id: null,
    create_credentials: true,
    create_business: true,
  },
};

const userUpdate = { ...usersTableData[0] };
delete userUpdate.id;
delete userUpdate.password;
delete userUpdate.status;
delete userUpdate.active_role;
delete userUpdate.names;
delete userUpdate.surnames;
delete userUpdate.facturatech_id;
delete userUpdate.business_id;

const fakeUpdateUserPayload = {
  ...userUpdate,
  first_name: 'Jhon update',
  last_name: null,
  surname: 'Doe update',
  second_surname: null,
  email: 'nuevoemail@gmail.com',
  cell_phone: '123123123',
  business_id: 1,
};

const fakeUpdatePasswordPayload = {
  current_password: 'mypassword',
  new_password: 'newpassword',
  verify_password: 'newpassword',
};

const fakeUpdateCustomerPayloadPersonType1 = {
  person_type: 1,
  identification_type: '31',
  identification_number: '34412344337',
  verification_digit: '3',
  business_name: 'facturatech',
  address: 'Adress',
  department: 'BOYACA',
  municipality: 'Boyaca',
  country: 'CO',
  zip_code: '10010',
  email: 'gamaClient1ee@correos.com',
  cell_phone: '5346612655',
  phone: '7272727222',
  password: '12345678',
  tax_details: 'ZZ',
  fiscal_responsability: 'fiscal 1',
  fiscal_customs_and_exchange_information: ['01', 'GF', '45'],
  payment_terms_id: 1,
  owner_id: 1,
  business_id: 1,
  user_track_id: 1,
};

const fakeUpdateCustomerPayloadPersonType2 = {
  person_type: 2,
  first_name: 'alguie2',
  last_name: 'aaaaa',
  surname: 'alguien',
  second_surname: 'alguien1',
  identification_type: '31',
  identification_number: '34412344337',
  verification_digit: '3',
  address: 'Adress',
  department: 'BOYACA',
  municipality: 'Boyaca',
  country: 'COLOMBIA',
  zip_code: '10010',
  email: 'gamaClient1ee@correos.com',
  cell_phone: '5346612655',
  phone: '7272727222',
  password: '12345678',
  tax_details: 'ZZ',
  fiscal_responsability: 'fiscal 1',
  fiscal_customs_and_exchange_information: ['01', 'GF', '45'],
  owner_id: 1,
  business_id: 1,
  user_track_id: 1,
};

const fakeUpdateProviderPayloadPersonType1 = {
  person_type: 1,
  identification_type: '31',
  identification_number: '34412344337',
  verification_digit: '3',
  business_name: 'facturatech',
  address: 'Adress',
  department: 'BOYACA',
  municipality: 'Boyaca',
  country: 'CO',
  zip_code: '10010',
  email: 'gamaClient1ee@correos.com',
  cell_phone: '5346612655',
  phone: '7272727222',
  tax_details: 'ZZ',
  obligations_or_responsibilities: ['01', 'GF', '45'],
  payment_terms_id: 1,
  owner_id: 1,
  business_id: 1,
  user_track_id: 1,
};

const fakeUpdateProviderPayloadPersonType2 = {
  person_type: 2,
  first_name: 'alguie2',
  last_name: 'aaaaa',
  surname: 'alguien',
  second_surname: 'alguien1',
  identification_type: '31',
  identification_number: '34412344337',
  verification_digit: '3',
  address: 'Adress',
  department: 'BOYACA',
  municipality: 'Boyaca',
  country: 'COLOMBIA',
  zip_code: '10010',
  email: 'gamaClient1ee@correos.com',
  cell_phone: '5346612655',
  phone: '7272727222',
  tax_details: 'ZZ',
  obligations_or_responsibilities: ['01', 'GF', '45'],
  owner_id: 1,
  business_id: 1,
  user_track_id: 1,
};

const fakeUserResponse = {
  users: [
    {
      activeRole: 'super_admin',
      cellPhone: '2222222201',
      email: 'johndoe@example.com',
      id: '1',
      name: 'Jhon  Doe Laurel',
      nit: 'nit0001',
      updatedAt: null,
      createdAt: null,
    },
  ],
  pagination: {
    size: 1,
    page: 1,
    total: 1,
    totalPages: 1,
  },
};

const fakeUserPayloadBackoffice = {
  nit: 'nit0001',
  first_name: 'Jhon',
  last_name: null,
  surname: 'Doe',
  second_surname: null,
  cell_phone: '2222222201',
  email: 'johndoe@example.com',
  password: 'mypassword',
  role: ROLES.super_admin,
  facturatech_id: 15,
  meta_data: {
    source: 'BACKOFFICE',
    area: 'SOPORTE',
  },
};

const fakeSupplierPayloadCampus = {
  facturatechId: 10,
  suppliers: {
    '10': {
      userId: 10,
      userType: 'Cliente',
      fullName: 'TEST SA de CV',
      dealerId: 0,
      email: 'test@test10.co',
      userName: '1234585',
      sectionsUp: '',
      phone: '1116090004',
      nit: '1234585',
      personTypeCode: '1',
      businessName: 'test SA de CV',
      issuerName: '',
      secondIssuerName: '',
      issuerLastName: '',
      issuerSecondLastName: '',
      verificationDigit: '1',
      tradeName: 'test',
      address: '16 de septiembre',
      personType: '1',
      role: 'master',
    },
  },
};

module.exports = {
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
