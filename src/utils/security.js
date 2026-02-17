const { POS_ROLES, BACKOFFICE_ROLES, CAMPUS_ROLES } = require('@facturatech/utils/src/constants/security/configRoles');
const { SOURCES_WHITE_LIST } = require('../configs/constants');

const getMatrixRoleValidation = (option) => {
  let matrix = [];

  if (option === SOURCES_WHITE_LIST.POS) {
    matrix = POS_ROLES;
  }

  if (option === SOURCES_WHITE_LIST.BACKOFFICE) {
    matrix = BACKOFFICE_ROLES;
  }

  if (option === SOURCES_WHITE_LIST.CAMPUS) matrix = CAMPUS_ROLES;

  /* case SOURCES_WHITE_LIST.FACTURATECH:
    matrix = allow ? HASH_ROLES_MATRIX : HASH_ROLES_MATRIX;
    break; */

  return matrix;
};

module.exports = {
  getMatrixRoleValidation,
};
