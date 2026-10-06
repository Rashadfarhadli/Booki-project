const crypto = require('crypto');

function generateVerificationToken() {
  return {
    value: crypto.randomBytes(32).toString('hex'),
    expires: new Date(Date.now() + 24 * 60 * 60 * 1000)
  };
}

module.exports = generateVerificationToken;
