const crypto = require("crypto");

function hashPassword(password, { saltBytes = 16, iterations = 120000, keylen = 32, digest = "sha256" } = {}) {
  const salt = crypto.randomBytes(saltBytes).toString("hex");
  const hash = crypto.pbkdf2Sync(password, salt, iterations, keylen, digest).toString("hex");
  return `pbkdf2$${digest}$${iterations}$${salt}$${hash}`;
}

function verifyPassword(password, stored) {
  try {
    const [scheme, digest, iterStr, salt, hash] = stored.split("$");
    if (scheme !== "pbkdf2") return false;
    const iterations = Number(iterStr);
    if (!iterations || !salt || !hash) return false;
    const derived = crypto.pbkdf2Sync(password, salt, iterations, Buffer.from(hash, "hex").length, digest).toString("hex");
    return timingSafeEqualHex(derived, hash);
  } catch {
    return false;
  }
}

function timingSafeEqualHex(a, b) {
  const aa = Buffer.from(a, "hex");
  const bb = Buffer.from(b, "hex");
  if (aa.length !== bb.length) return false;
  return crypto.timingSafeEqual(aa, bb);
}

module.exports = { hashPassword, verifyPassword };

