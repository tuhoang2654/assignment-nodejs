const { AppError } = require("../../utils/errors");
const { readJson, sendJson } = require("../../utils/http");

async function createFromCart(req, res, ctx) {
  if (!ctx.user) throw new AppError("Unauthorized", 401);
  const cart = await ctx.models.carts.getCartByUserId(ctx.user.id);
  const items = Array.isArray(cart.items) ? cart.items : [];
  if (items.length === 0) throw new AppError("Cart is empty", 400);

  let total = 0;
  // Kiem tra ton kho va tinh tong tien truoc khi tao don hang.
  for (const it of items) {
    const p = await ctx.models.products.getById(Number(it.productId));
    if (!p) throw new AppError(`Product not found: ${it.productId}`, 404);
    if (Number(p.stock) < Number(it.quantity)) throw new AppError(`Not enough stock for product ${p.id}`, 400);
    total += Number(p.price) * Number(it.quantity);
  }

  // Sau khi validate thanh cong moi tru ton kho cho tung san pham.
  for (const it of items) {
    const p = await ctx.models.products.getById(Number(it.productId));
    await ctx.models.products.update(p.id, { stock: Number(p.stock) - Number(it.quantity) });
  }

  const order = await ctx.models.orders.create({ userId: ctx.user.id, items, total });
  await ctx.models.carts.clear(ctx.user.id);
  sendJson(res, 201, { order });
}

async function list(req, res, ctx) {
  if (!ctx.user) throw new AppError("Unauthorized", 401);
  const items = await ctx.models.orders.list({ userId: ctx.user.id });
  sendJson(res, 200, { items });
}

module.exports = { createFromCart, list };

