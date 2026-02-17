const { POS_FACTURATECH_FILES } = require('@facturatech/utils/src/constants/general/index');

const CREATION_USERS_TYPES = {
  SIGNUP: 'SIGNUP',
  CREATE_USER_POS: 'CREATE_USER_POS',
  OTHER: 'OTHER',
};

const SOURCES_WHITE_LIST = {
  POS: 'POS',
  FACTURATECH: 'FACTURATECH',
  WOMPI: 'WOMPI',
  BACKOFFICE: 'BACKOFFICE',
  CAMPUS: 'CAMPUS',
};

const CSV_PERSONA_HEADERS = [
  'NIT',
  'FIRST_NAME',
  'LAST_NAME',
  'SURNAME',
  'SECOND_SURNAME',
  'PERSON_TYPE',
  'COUNTRY',
  'DEPARTMENT',
  'MUNICIPALITY',
  'CITY',
  'ADDRESS',
  'ZIP_CODE',
  'EMAIL',
  'PHONE',
  'CELL_PHONE',
  'STATUS',
];

const CSV_CUSTOMER_HEADERS = [
  // Persona
  ...CSV_PERSONA_HEADERS,
  // Cliente
  'BUSINESS_NAME',
  'IDENTIFICATION_TYPE',
  'IDENTIFICATION_NUMBER',
  'VERIFICATION_DIGIT',
  'TAX_DETAILS',
  'COMERCIAL_REGISTER',
  'FISCAL_RESPONSABILITY',
  'FISCAL_CUSTOMS_AND_EXCHANGE_INFORMATION',
];

const CSV_PROVIDEERS_HEADERS = [
  // Persona
  ...CSV_PERSONA_HEADERS,
  // Proveedor
  'BUSINESS_NAME',
  'IDENTIFICATION_TYPE',
  'IDENTIFICATION_NUMBER',
  'VERIFICATION_DIGIT',
  'TAX_DETAILS',
  'OBLIGATIONS_OR_RESPONSIBILITIES',
];

// TODO: mover a inventory

/* const CSV_SERVICES_HEADERS = [
  'BUSINESS_ID',
  'NAME',
  'REFERENCIA',
  'DESCRIPTION',
  'PRODUCT_DIAN_CODE',
  'PRICE',
  'STATUS',
  'SCHEMA',
  'CODE',
  'SUBSIDIARY_ID',
  'TYPE',
]; */

const cutomersArrayColumns = [
  'fiscal_customs_and_exchange_information',
];

const providersArrayColumns = [
  'obligations_or_responsibilities',
];

const DEFAULT_STEPS = {
  is_onboarding_complete: false,
  steps: {
    datos_facturacion: {
      name: 'datos_facturacion',
      title: 'Datos de Facturación',
      is_active: false,
      order: 1,
      sub_steps: {
        billing: {
          description: 'Datos de facturación',
          route_name: 'billing',
          order: 1,
          is_active: false,
          required: true,
        },
        subsidiary: {
          description: 'Sucursal',
          route_name: 'subsidiary',
          order: 2,
          is_active: false,
          required: true,
        },
        contact: {
          description: 'Datos de contacto',
          route_name: 'contact',
          order: 3,
          is_active: false,
          required: true,
        },
      },
    },
    configuration_pos: {
      name: 'config_pos',
      title: 'Configuraciones POS',
      is_active: false,
      order: 2,
      sub_steps: {
        invoice_settings: {
          description: 'Configuración de tirilla',
          route_name: 'invoice_settings',
          order: 1,
          is_active: false,
          required: true,
        },
        equipments: {
          description: 'Dispositivos asociados',
          route_name: 'equipments_devices',
          order: 2,
          is_active: false,
          required: true,
        },
        taxes: {
          description: 'Impuestos',
          route_name: 'taxes',
          order: 3,
          is_active: false,
          required: true,
        },
        withholdings: {
          description: 'Retenciones',
          route_name: 'settings_retentions',
          order: 4,
          is_active: false,
          required: true,
        },
        numerations: {
          description: 'Sincronización de numeración',
          route_name: 'numerations',
          order: 5,
          is_active: false,
          required: true,
        },
        terminals_list: {
          description: 'Terminales',
          route_name: 'terminals_list',
          order: 6,
          is_active: false,
          required: false,
        },
      },
    },
    inventory: {
      name: 'inventory',
      title: 'Inventarios',
      is_active: false,
      order: 3,
      sub_steps: {
        items: {
          description: 'Items (Servicios, productos, combos)',
          route_name: 'items',
          order: 1,
          is_active: false,
          required: true,
        },
      },
    },
    users: {
      name: 'users',
      title: 'Terceros y Usuarios',
      is_active: false,
      order: 4,
      sub_steps: {
        expenses_frequent_payment: {
          description: 'Proveedores',
          route_name: 'providers',
          order: 2,
          is_active: false,
          required: false,
        },
        users_list: {
          description: 'Usuarios',
          route_name: 'create_user',
          order: 3,
          is_active: false,
          required: false,
        },
      },
    },
  },
};

module.exports = {
  CREATION_USERS_TYPES,
  SOURCES_WHITE_LIST,
  POS_FACTURATECH_FILES,
  CSV_PERSONA_HEADERS,
  CSV_CUSTOMER_HEADERS,
  CSV_PROVIDEERS_HEADERS,
  providersArrayColumns,
  cutomersArrayColumns,
  DEFAULT_STEPS,
};
