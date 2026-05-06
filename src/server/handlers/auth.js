const { AppError } = require("../../utils/errors");
const { readJson, sendJson } = require("../../utils/http");
const { sign } = require("../../utils/jwt");

async function register(req, res, ctx) {
  const body = await readJson(req);
  const user = await ctx.models.users.register({
    name: body.name,
    email: body.email,
    password: body.password,
    role: body.role
  });
  sendJson(res, 201, { user });
}

async function login(req, res, ctx) {
  const body = await readJson(req);
  const user = await ctx.models.users.login({ email: body.email, password: body.password });
  const token = sign({ sub: user.id, role: user.role }, ctx.config.jwt.secret, {
    expiresInSeconds: ctx.config.jwt.expiresInSeconds
  });
  sendJson(res, 200, { token, user });
}

async function profile(req, res, ctx) {
  if (!ctx.user) throw new AppError("Unauthorized", 401);
  sendJson(res, 200, { user: ctx.user });
}

module.exports = { register, login, profile };

