const { AppError } = require("../utils/errors");

function createCategoryModel({ db }) {
  const TABLE = "categories";

  async function list() {
    return await db.list(TABLE);
  }

  async function add({ name }) {
    if (!name) throw new AppError("Missing category name", 400);
    const categories = await db.list(TABLE);
    const exists = categories.find((c) => String(c.name).trim().toLowerCase() === String(name).trim().toLowerCase());
    if (exists) throw new AppError("Category already exists", 409);
    return await db.insert(TABLE, { name: String(name).trim() });
  }

  async function getById(id) {
    return await db.getById(TABLE, id);
  }

  async function ensureByName(name) {
    const categories = await db.list(TABLE);
    const found = categories.find((c) => String(c.name).trim().toLowerCase() === String(name).trim().toLowerCase());
    if (found) return found;
    return await add({ name });
  }

  return { list, add, getById, ensureByName };
}

module.exports = { createCategoryModel };

