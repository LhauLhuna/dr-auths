const { usersTableData } = require('../TablesDataSource');

const fakePayloadHashAuthorization = {
  user: usersTableData[4].email,
  password: 'mypassword',
  authorized_for: 4,
};

module.exports = {
  fakePayloadHashAuthorization,
};
