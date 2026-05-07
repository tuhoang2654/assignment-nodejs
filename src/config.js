const path = require("path");

function parseEnvFile(content) {
  const out = {};
  for (const rawLine of content.split("\n")) {
    const line = rawLine.trim();
    // Bo qua dong trong va comment trong file .env.
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    out[key] = val;
  }
  return out;
}

async function loadEnvIfPresent() {
  const fs = require("fs/promises");
  const envPath = path.resolve(process.cwd(), ".env");
  try {
    const content = await fs.readFile(envPath, "utf8");
    const parsed = parseEnvFile(content);
    for (const [k, v] of Object.entries(parsed)) {
      // Khong ghi de bien moi truong da co san tu he dieu hanh.
      if (process.env[k] === undefined) process.env[k] = v;
    }
  } catch {
    // ignore missing .env
  }
}

function getConfig() {
  const port = Number(process.env.PORT || 3000);
  // DATA_DIR cho phep doi noi luu tru JSON khi chay test hoac deploy.
  const dataDir = process.env.DATA_DIR
    ? path.resolve(process.cwd(), process.env.DATA_DIR)
    : path.resolve(process.cwd(), "src/data");

  const jwtSecret = process.env.JWT_SECRET || "dev_secret_change_me";
  const jwtExpiresInSeconds = Number(process.env.JWT_EXPIRES_IN_SECONDS || 86400);

  return {
    port,
    dataDir,
    jwt: { secret: jwtSecret, expiresInSeconds: jwtExpiresInSeconds }
  };
}

module.exports = { loadEnvIfPresent, getConfig };

