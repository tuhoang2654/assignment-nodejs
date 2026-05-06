const chalk = require("chalk");
const { AppError } = require("../../utils/errors");
const { createModels } = require("../../models");

function parseProductsSpec(spec) {
  // "1:2,3:1" => [{productId:1, quantity:2}, ...]
  if (!spec) throw new AppError("Missing --products", 400);
  const parts = String(spec).split(",").map((s) => s.trim()).filter(Boolean);
  if (parts.length === 0) throw new AppError("Invalid --products", 400);
  const items = [];
  for (const p of parts) {
    const [idStr, qtyStr] = p.split(":");
    const productId = Number(idStr);
    const quantity = Number(qtyStr);
    if (!Number.isFinite(productId) || !Number.isFinite(quantity) || quantity <= 0) {
      throw new AppError("Invalid --products format. Use 1:2,3:1", 400);
    }
    items.push({ productId, quantity });
  }
  return items;
}

async function create(ctx) {
  const models = createModels({ config: ctx.config });
  const { userId, products } = ctx.flags;
  if (!userId) throw new AppError("Missing --userId", 400);
  const items = parseProductsSpec(products);

  const user = await models.users.getById(Number(userId));
  if (!user) throw new AppError("User not found", 404);

  let total = 0;
  // Validate stock + compute total
  for (const it of items) {
    const p = await models.products.getById(it.productId);
    if (!p) throw new AppError(`Product not found: ${it.productId}`, 404);
    if (Number(p.stock) < it.quantity) throw new AppError(`Not enough stock for product ${p.id}`, 400);
    total += Number(p.price) * Number(it.quantity);
  }

  // Decrease stock
  for (const it of items) {
    const p = await models.products.getById(it.productId);
    await models.products.update(p.id, { stock: Number(p.stock) - Number(it.quantity) });
  }

  const order = await models.orders.create({ userId: Number(userId), items, total });
  ctx.stdout.write(chalk.green(`Created order #${order.id}, total=${order.total}\n`));
}

async function list(ctx) {
  const models = createModels({ config: ctx.config });
  const { userId } = ctx.flags;
  if (!userId) throw new AppError("Missing --userId", 400);
  const orders = await models.orders.list({ userId: Number(userId) });
  ctx.stdout.write(chalk.cyan(JSON.stringify(orders, null, 2)) + "\n");
}

module.exports = { create, list };

