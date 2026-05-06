const { createRouter } = require("./router");
const authHandlers = require("../handlers/auth");
const productHandlers = require("../handlers/products");
const cartHandlers = require("../handlers/cart");
const orderHandlers = require("../handlers/orders");
const { requireAuth, requireAdmin } = require("../middleware/auth");

function buildApiRouter() {
  const r = createRouter();

  // Auth
  r.post("/api/auth/register", authHandlers.register);
  r.post("/api/auth/login", authHandlers.login);
  r.get("/api/auth/profile", requireAuth(), authHandlers.profile);

  // Products (public read)
  r.get("/api/products", productHandlers.list);
  r.get("/api/products/:id", productHandlers.getById);

  // Products (admin)
  r.post("/api/products", requireAuth(), requireAdmin(), productHandlers.create);
  r.put("/api/products/:id", requireAuth(), requireAdmin(), productHandlers.update);
  r.del("/api/products/:id", requireAuth(), requireAdmin(), productHandlers.remove);

  // Cart
  r.get("/api/cart", requireAuth(), cartHandlers.getCart);
  r.post("/api/cart/add", requireAuth(), cartHandlers.add);

  // Orders
  r.post("/api/orders", requireAuth(), orderHandlers.createFromCart);
  r.get("/api/orders", requireAuth(), orderHandlers.list);

  return r;
}

module.exports = { buildApiRouter };

