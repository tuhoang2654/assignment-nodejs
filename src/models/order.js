const { AppError } = require("../utils/errors");

function createOrderModel({ db }) {
  const TABLE = "orders";

  async function list({ userId } = {}) {
    let items = await db.list(TABLE);
    if (userId !== undefined) items = items.filter((o) => Number(o.userId) === Number(userId));
    return items;
  }

  async function create({ userId, items, total }) {
    if (!userId) throw new AppError("Missing userId", 400);
    if (!Array.isArray(items) || items.length === 0) throw new AppError("Order items required", 400);
    if (!Number.isFinite(Number(total))) throw new AppError("Invalid total", 400);
    return await db.insert(TABLE, {
      userId: Number(userId),
      items,
      total: Number(total),
      status: "created"
    });
  }

  return { list, create };
}

module.exports = { createOrderModel };

