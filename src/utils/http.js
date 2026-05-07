const { StringDecoder } = require("string_decoder");
const { AppError } = require("./errors");

async function readBody(req, { limitBytes = 1024 * 1024 } = {}) {
  const decoder = new StringDecoder("utf8");
  let raw = "";
  let bytes = 0;

  // Doc body theo stream de co the chan payload qua lon som.
  for await (const chunk of req) {
    bytes += chunk.length;
    if (bytes > limitBytes) throw new AppError("Payload too large", 413);
    raw += decoder.write(chunk);
  }
  raw += decoder.end();
  return raw;
}

async function readJson(req) {
  const raw = await readBody(req);
  // Request khong co body duoc xem nhu object rong.
  if (!raw.trim()) return {};
  try {
    return JSON.parse(raw);
  } catch {
    throw new AppError("Invalid JSON body", 400);
  }
}

function sendJson(res, statusCode, data) {
  const body = JSON.stringify(data);
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Content-Length", Buffer.byteLength(body));
  res.end(body);
}

module.exports = { readBody, readJson, sendJson };

