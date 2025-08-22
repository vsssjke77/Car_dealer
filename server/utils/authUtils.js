const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

const generateTokens = (payload) => {
  const accessToken = jwt.sign(payload, process.env.SECRET_KEY, { expiresIn: '15m' });
  const refreshToken = jwt.sign(payload, process.env.SECRET_KEY, { expiresIn: '30d' });
  return { accessToken, refreshToken };
};

const hashPassword = (password) => bcrypt.hash(password, 5);

const comparePassword = (password, hash) => bcrypt.compareSync(password, hash);

module.exports = {
  generateTokens,
  hashPassword,
  comparePassword
};