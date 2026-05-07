const crypto = require("crypto");

function base64url(input) {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function base64urlJson(obj) {
  return base64url(JSON.stringify(obj));
}

function sign(payload, secret, { expiresInSeconds = 86400 } = {}) {
  const header = { alg: "HS256", typ: "JWT" };
  const now = Math.floor(Date.now() / 1000);
  // Them iat/exp de token co thoi diem phat hanh va het han ro rang.
  const fullPayload = { ...payload, iat: now, exp: now + expiresInSeconds };

  const part1 = base64urlJson(header);
  const part2 = base64urlJson(fullPayload);
  const data = `${part1}.${part2}`;
  const sig = crypto.createHmac("sha256", secret).update(data).digest("base64");
  const part3 = sig.replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
  return `${data}.${part3}`;
}

function verify(token, secret) {
  const parts = String(token || "").split(".");
  if (parts.length !== 3) return { ok: false, error: "Invalid token format" };
  const [p1, p2, p3] = parts;
  const data = `${p1}.${p2}`;

  const expected = crypto.createHmac("sha256", secret).update(data).digest("base64")
    .replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");

  // So sanh chu ky bang timingSafeEqual de giam rui ro timing attack.
  if (!timingSafeEqualStr(p3, expected)) return { ok: false, error: "Invalid signature" };

  let payload;
  try {
    payload = JSON.parse(Buffer.from(p2.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8"));
  } catch {
    return { ok: false, error: "Invalid payload" };
  }

  const now = Math.floor(Date.now() / 1000);
  if (typeof payload.exp === "number" && now > payload.exp) return { ok: false, error: "Token expired" };
  return { ok: true, payload };
}

function timingSafeEqualStr(a, b) {
  const aa = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  if (aa.length !== bb.length) return false;
  return crypto.timingSafeEqual(aa, bb);
}

module.exports = { sign, verify };

