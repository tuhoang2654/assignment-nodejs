const { AppError } = require("../../utils/errors");
const { readJson, sendJson } = require("../../utils/http");

async function list(req, res, ctx) {
  const items = await ctx.models.products.list({
    search: ctx.query.search,
    category: ctx.query.category,
    limit: ctx.query.limit
  });
  sendJson(res, 200, { items });
}

async function getById(req, res, ctx) {
  const item = await ctx.models.products.getById(Number(ctx.params.id));
  if (!item) throw new AppError("Product not found", 404);
  sendJson(res, 200, { item });
}

async function create(req, res, ctx) {
  const body = await readJson(req);
  const item = await ctx.models.products.add({
    name: body.name,
    price: body.price,
    stock: body.stock,
    category: body.category
  });
  sendJson(res, 201, { item });
}

async function update(req, res, ctx) {
  const body = await readJson(req);
  const item = await ctx.models.products.update(Number(ctx.params.id), body);
  sendJson(res, 200, { item });
}

async function remove(req, res, ctx) {
  await ctx.models.products.remove(Number(ctx.params.id));
  sendJson(res, 200, { ok: true });
}

module.exports = { list, getById, create, update, remove };

