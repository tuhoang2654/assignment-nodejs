const { AppError } = require("../../utils/errors");
const { verify } = require("../../utils/jwt");

function getBearerToken(req) {
  const h = req.headers.authorization || req.headers.Authorization;
  if (!h) return null;
  const s = String(h);
  if (!s.toLowerCase().startsWith("bearer ")) return null;
  return s.slice(7).trim();
}

function requireAuth() {
  return async (req, res, ctx, next) => {
    const token = getBearerToken(req);
    if (!token) throw new AppError("Missing Authorization Bearer token", 401);
    const result = verify(token, ctx.config.jwt.secret);
    if (!result.ok) throw new AppError(result.error || "Invalid token", 401);

    const userId = result.payload && result.payload.sub;
    if (!userId) throw new AppError("Invalid token payload", 401);
    const user = await ctx.models.users.getRawById(Number(userId));
    if (!user) throw new AppError("User not found", 401);

    ctx.user = { id: user.id, email: user.email, name: user.name, role: user.role };
    await next();
  };
}

function requireAdmin() {
  return async (req, res, ctx, next) => {
    if (!ctx.user) throw new AppError("Unauthorized", 401);
    if (ctx.user.role !== "admin") throw new AppError("Forbidden", 403);
    await next();
  };
}

module.exports = { requireAuth, requireAdmin };

