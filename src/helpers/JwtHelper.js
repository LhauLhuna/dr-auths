const JwtHelper = module.exports;

const { sign, verify } = require('jsonwebtoken');
const { JWT_SECRET, EXPIRATION_TOKEN } = require('../configs');

JwtHelper.generateToken = (user, time = EXPIRATION_TOKEN, isHash = false) => new Promise((resolve, reject) => {
  sign(!isHash ? { user } : user, JWT_SECRET, { expiresIn: time }, (err, token) => {
    if (err) {
      console.log('Error', err);
      reject(new Error('JWT not generated '));
    } else {
      resolve(token);
    }
  });
});

JwtHelper.validateToken = async (token) => {
  const data = verify(token, JWT_SECRET);

  return data;
};
