const { AppError } = require("./errors");

function requireFields(obj, fields) {
  for (const f of fields) {
    if (obj[f] === undefined || obj[f] === null || obj[f] === "") {
      throw new AppError(`Missing ${f}`, 400);
    }
  }
}

function toInt(val, field, { min, max } = {}) {
  const n = Number(val);
  if (!Number.isFinite(n) || !Number.isInteger(n)) throw new AppError(`Invalid ${field}`, 400);
  if (min !== undefined && n < min) throw new AppError(`Invalid ${field}`, 400);
  if (max !== undefined && n > max) throw new AppError(`Invalid ${field}`, 400);
  return n;
}

module.exports = { requireFields, toInt };

