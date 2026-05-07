const { AppError } = require("../utils/errors");

function toNumber(val, field) {
  const n = Number(val);
  if (!Number.isFinite(n)) throw new AppError(`Invalid ${field}`, 400);
  return n;
}

function createProductModel({ db }) {
  const TABLE = "products";

  async function list({ search, category, limit } = {}) {
    let items = await db.list(TABLE);

    if (search) {
      // Tim kiem don gian theo ten san pham, khong phan biet hoa thuong.
      const q = String(search).trim().toLowerCase();
      items = items.filter((p) => String(p.name || "").toLowerCase().includes(q));
    }

    if (category) {
      const c = String(category).trim().toLowerCase();
      items = items.filter((p) => String(p.category || "").trim().toLowerCase() === c);
    }

    if (limit !== undefined) {
      // Gioi han toi da 200 item de tranh tra response qua lon.
      const l = Math.max(0, Math.min(200, Number(limit)));
      if (Number.isFinite(l)) items = items.slice(0, l);
    }

    return items;
  }

  async function getById(id) {
    return await db.getById(TABLE, id);
  }

  async function add({ name, price, stock, category }) {
    if (!name) throw new AppError("Missing product name", 400);
    if (price === undefined) throw new AppError("Missing price", 400);
    if (stock === undefined) throw new AppError("Missing stock", 400);
    if (!category) throw new AppError("Missing category", 400);

    const item = await db.insert(TABLE, {
      name: String(name),
      price: toNumber(price, "price"),
      stock: toNumber(stock, "stock"),
      category: String(category)
    });
    return item;
  }

  async function update(id, patch) {
    const p = {};
    if (patch.name !== undefined) p.name = String(patch.name);
    if (patch.price !== undefined) p.price = toNumber(patch.price, "price");
    if (patch.stock !== undefined) p.stock = toNumber(patch.stock, "stock");
    if (patch.category !== undefined) p.category = String(patch.category);
    const updated = await db.updateById(TABLE, id, p);
    if (!updated) throw new AppError("Product not found", 404);
    return updated;
  }

  async function remove(id) {
    const ok = await db.deleteById(TABLE, id);
    if (!ok) throw new AppError("Product not found", 404);
    return true;
  }

  return { list, getById, add, update, remove };
}

module.exports = { createProductModel };

