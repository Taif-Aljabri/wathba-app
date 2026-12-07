const jwt = require('jsonwebtoken');
const config = require('../config');

const signToken = (user) => jwt.sign({ id: user._id }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });

/** Returns the user id inside a token, or null if it is missing/invalid/expired. */
function readToken(header = '') {
  try {
    return jwt.verify(header.replace('Bearer ', ''), config.jwtSecret).id;
  } catch {
    return null;
  }
}

module.exports = { signToken, readToken };
