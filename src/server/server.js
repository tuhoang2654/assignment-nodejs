const http = require("http");
const { createModels } = require("../models");
const { buildApiRouter } = require("./routes/api");
const { sendJson } = require("../utils/http");
const { AppError } = require("../utils/errors");

function errorToResponse(err) {
  if (err instanceof AppError) {
    return { statusCode: err.statusCode || 400, body: { error: err.code, message: err.message } };
  }
  return { statusCode: 500, body: { error: "INTERNAL_ERROR", message: "Internal Server Error" } };
}

async function startServer({ config }) {
  const models = createModels({ config });
  const router = buildApiRouter();

  const server = http.createServer(async (req, res) => {
    try {
      // Basic CORS (optional convenience)
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
      res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
      if ((req.method || "").toUpperCase() === "OPTIONS") {
        res.statusCode = 204;
        res.end();
        return;
      }

      const ctx = { config, models, user: null, query: {}, params: {} };
      const handled = await router.handle(req, res, ctx);
      if (!handled) {
        sendJson(res, 404, { error: "NOT_FOUND", message: "Route not found" });
      }
    } catch (err) {
      const out = errorToResponse(err);
      sendJson(res, out.statusCode, out.body);
    }
  });

  await new Promise((resolve) => server.listen(config.port, resolve));
  process.stdout.write(`Server running at http://localhost:${config.port}\n`);
  return server;
}

module.exports = { startServer };

