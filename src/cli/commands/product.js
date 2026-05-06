const chalk = require("chalk");
const { AppError } = require("../../utils/errors");
const { createModels } = require("../../models");

function asNum(v, field) {
  const n = Number(v);
  if (!Number.isFinite(n)) throw new AppError(`Invalid ${field}`, 400);
  return n;
}

async function list(ctx) {
  const models = createModels({ config: ctx.config });
  const items = await models.products.list();
  ctx.stdout.write(chalk.cyan(JSON.stringify(items, null, 2)) + "\n");
}

async function add(ctx) {
  const models = createModels({ config: ctx.config });
  const { name, price, stock, category } = ctx.flags;
  const item = await models.products.add({
    name,
    price: asNum(price, "price"),
    stock: asNum(stock, "stock"),
    category
  });
  ctx.stdout.write(chalk.green(`Created product #${item.id}\n`));
}

async function update(ctx) {
  const models = createModels({ config: ctx.config });
  const { id, name, price, stock, category } = ctx.flags;
  if (!id) throw new AppError("Missing --id", 400);
  const updated = await models.products.update(Number(id), { name, price, stock, category });
  ctx.stdout.write(chalk.green(`Updated product #${updated.id}\n`));
}

async function delete_(ctx) {
  const models = createModels({ config: ctx.config });
  const { id } = ctx.flags;
  if (!id) throw new AppError("Missing --id", 400);
  await models.products.remove(Number(id));
  ctx.stdout.write(chalk.yellow(`Deleted product #${id}\n`));
}

module.exports = { list, add, update, delete: delete_ };

