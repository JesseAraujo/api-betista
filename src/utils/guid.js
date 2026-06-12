const crypto = require("crypto");

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function generateGuid() {
  return crypto.randomUUID();
}

function isValidGuid(value) {
  return typeof value === "string" && UUID_REGEX.test(value.trim());
}

module.exports = {
  generateGuid,
  isValidGuid,
};
