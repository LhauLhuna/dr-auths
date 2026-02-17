const fakeSubsidiaryResponse = {
  id: '1',
  name: 'Sucursal 1',
  departmentCode: '91',
  departmentName: 'Amazonas',
  cityCode: '91001',
  cityName: 'LETICIA',
  email: 'lafactura@gmail.co',
  address: 'Direccion de sucursal 1',
  phone: '2233441212',
  businessId: 1,
  status: true,
  createdAt: null,
  updatedAt: null,
};

const fakeGetAllSubsidiaryResponse = [
  {
    id: '1',
    name: 'Sucursal A1',
    department: 1,
    city: 1,
    email: 'lafactura@gmail.co',
    address: 'Direccion de sucursal 1',
    phone: '2233441212',
    businessId: '1',
    status: true,
    createdAt: null,
    updatedAt: null,
  },
  {
    id: '2',
    name: 'Sucursal I1',
    department: 1,
    city: 1,
    email: 'lafactura@gmail.co',
    address: 'Direccion de sucursal 1',
    phone: '2233441212',
    businessId: '1',
    status: false,
    createdAt: null,
    updatedAt: null,
  },
];

const fakeGetActiveSubsidiaryResponse = [
  {
    id: '1',
    name: 'Sucursal A1',
    department: 1,
    city: 1,
    email: 'lafactura@gmail.co',
    address: 'Direccion de sucursal 1',
    phone: '2233441212',
    businessId: '1',
    status: true,
    createdAt: null,
    updatedAt: null,
  },
];

const fakeGetInactiveSubsidiaryResponse = [
  {
    id: '2',
    name: 'Sucursal I1',
    department: 1,
    city: 1,
    email: 'lafactura@gmail.co',
    address: 'Direccion de sucursal 1',
    phone: '2233441212',
    businessId: '1',
    status: false,
    createdAt: null,
    updatedAt: null,
  },
];

const fakeGetSubsidiaryResponse = {
  id: '1',
  name: 'Sucursal A1',
  departmentCode: '91',
  departmentName: 'Amazonas',
  cityCode: '91001',
  cityName: 'LETICIA',
  email: 'lafactura@gmail.co',
  address: 'Direccion de sucursal 1',
  phone: '2233441212',
  businessId: 1,
  status: true,
  createdAt: null,
  updatedAt: null,
};

const fakeUpdateSubsidiaryResponse = {
  id: '1',
  name: 'Sucursal 1',
  departmentCode: '91',
  departmentName: 'Amazonas',
  cityCode: '91001',
  cityName: 'LETICIA',
  email: 'lafactura@gmail.co',
  address: 'Calle falsa',
  phone: '2331282456',
  businessId: 1,
  status: true,
  createdAt: null,
  updatedAt: null,
};

const fakeSubsidiaryUser = {
  subsidiaryId: '1',
  businessId: '1',
  userId: '1',
  status: true,
  createdAt: null,
  updatedAt: null,
};

const fakeGetSubsidiaryByBusinessIdResponse = [
  {
    id: '1',
    name: 'Sucursal A1',
    departmentCode: '91',
    departmentName: 'Amazonas',
    cityCode: '91001',
    cityName: 'LETICIA',
    email: 'lafactura@gmail.co',
    address: 'Direccion de sucursal 1',
    phone: '2233441212',
    businessId: 1,
    status: true,
    createdAt: null,
    updatedAt: null,
  },
];

module.exports = {
  fakeSubsidiaryResponse,
  fakeGetAllSubsidiaryResponse,
  fakeGetInactiveSubsidiaryResponse,
  fakeGetActiveSubsidiaryResponse,
  fakeGetSubsidiaryResponse,
  fakeSubsidiaryUser,
  fakeUpdateSubsidiaryResponse,
  fakeGetSubsidiaryByBusinessIdResponse,
};
