const { AppError } = require("../utils/errors");

function createCartModel({ db }) {
  const TABLE = "carts";

  async function getCartByUserId(userId) {
    const carts = await db.list(TABLE);
    let cart = carts.find((c) => Number(c.userId) === Number(userId)) || null;
    if (!cart) {
      // Tao gio hang rong lan dau user truy cap.
      cart = await db.insert(TABLE, { userId: Number(userId), items: [] });
    }
    return cart;
  }

  async function setCartItems(userId, items) {
    const carts = await db.list(TABLE);
    const cart = carts.find((c) => Number(c.userId) === Number(userId)) || null;
    if (!cart) {
      return await db.insert(TABLE, { userId: Number(userId), items });
    }
    return await db.updateById(TABLE, cart.id, { items });
  }

  async function addItem({ userId, productId, quantity }) {
    const q = Number(quantity);
    if (!Number.isFinite(q) || q <= 0) throw new AppError("Invalid quantity", 400);
    const cart = await getCartByUserId(userId);
    const items = Array.isArray(cart.items) ? [...cart.items] : [];
    const idx = items.findIndex((i) => Number(i.productId) === Number(productId));
    // Neu san pham da co trong gio thi cong don so luong.
    if (idx === -1) items.push({ productId: Number(productId), quantity: q });
    else items[idx] = { ...items[idx], quantity: Number(items[idx].quantity) + q };
    return await setCartItems(userId, items);
  }

  async function clear(userId) {
    return await setCartItems(userId, []);
  }

  return { getCartByUserId, addItem, clear, setCartItems };
}

module.exports = { createCartModel };

