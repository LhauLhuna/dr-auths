const JwtHelper = require('../helpers/JwtHelper');

const encodeUser = async (userInfo) => {
  const user = { ...userInfo };
  const userToEncode = {
    id: user.id,
    activeRole: user.activeRole,
    area: user.area,
    ownerId: user.ownerId,
    businessId: user.businessId,
    subsidiaryId: user.subsidiaryId,
  };

  const token = await JwtHelper.generateToken(userToEncode);

  if (user.password) delete user.password;

  return {
    token,
    user,
  };
};

const getName = (firstName, lastName, surname, secondSurname) => {
  const name = `${firstName || ''} ${lastName || ''} ${surname || ''} ${secondSurname || ''}`;

  return name.trimEnd();
};

module.exports = {
  encodeUser,
  getName,
};
