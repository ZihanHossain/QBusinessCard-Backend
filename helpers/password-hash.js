const brcrypt = require('bcrypt');

const { BCRYPT_ROUNDS } = process.env;

// Function to hash a password
async function hashPassword(password) {
    const salt = await brcrypt.genSalt(parseInt(BCRYPT_ROUNDS) || 12);
    return brcrypt.hash(password, salt);
}

// Function to compare a plain password with a hashed password
async function varifyPassword(password, hashedPassword) {
    return brcrypt.compare(password, hashedPassword);
}

module.exports = {
    hashPassword,
    varifyPassword
};