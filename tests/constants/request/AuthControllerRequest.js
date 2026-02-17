const { usersTableData } = require('../TablesDataSource');

const fakeLoginPayload = {
  email: usersTableData[0].email,
  password: 'mypassword',
  source: 'POS',
};

const fakeLoginRejectPayload = {
  email: 'user_not_found@test.com',
  password: 'rambo777',
  source: 'POS',
};

module.exports = {
  fakeLoginPayload,
  fakeLoginRejectPayload,
};
