const { AppError } = require("../../utils/errors");
const { readJson, sendJson } = require("../../utils/http");

async function getCart(req, res, ctx) {
  if (!ctx.user) throw new AppError("Unauthorized", 401);
  const cart = await ctx.models.carts.getCartByUserId(ctx.user.id);
  sendJson(res, 200, { cart });
}

async function add(req, res, ctx) {
  if (!ctx.user) throw new AppError("Unauthorized", 401);
  const body = await readJson(req);
  if (!body.productId) throw new AppError("Missing productId", 400);
  if (!body.quantity) throw new AppError("Missing quantity", 400);

  const p = await ctx.models.products.getById(Number(body.productId));
  if (!p) throw new AppError("Product not found", 404);
  if (Number(p.stock) < Number(body.quantity)) throw new AppError("Not enough stock", 400);

  const cart = await ctx.models.carts.addItem({
    userId: ctx.user.id,
    productId: Number(body.productId),
    quantity: Number(body.quantity)
  });
  sendJson(res, 200, { cart });
}

module.exports = { getCart, add };

