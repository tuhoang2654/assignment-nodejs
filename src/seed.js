const { loadEnvIfPresent, getConfig } = require("./config");
const { createModels } = require("./models");

async function seed() {
  await loadEnvIfPresent();
  const config = getConfig();
  const models = createModels({ config });

  // Reset tables
  await models.db.replaceAll("users", []);
  await models.db.replaceAll("categories", []);
  await models.db.replaceAll("products", []);
  await models.db.replaceAll("carts", []);
  await models.db.replaceAll("orders", []);

  // Users
  const admin = await models.users.register({
    name: "Admin",
    email: "admin@gmail.com",
    password: "admin123",
    role: "admin"
  });
  const user = await models.users.register({
    name: "Hoàng Anh Tú",
    email: "tuhoang@gmail.com",
    password: "123456",
    role: "user"
  });

  // Categories
  const c1 = await models.categories.add({ name: "Điện thoại" });
  const c2 = await models.categories.add({ name: "Laptop" });

  // Products
  await models.products.add({ name: "iPhone 16", price: 25000000, stock: 100, category: c1.name });
  await models.products.add({ name: "Samsung S24", price: 20000000, stock: 80, category: c1.name });
  await models.products.add({ name: "MacBook Air M3", price: 32000000, stock: 30, category: c2.name });

  process.stdout.write("Seed done.\n");
  process.stdout.write(`Admin: email=${admin.email} password=admin123\n`);
  process.stdout.write(`User:  email=${user.email} password=123456\n`);
}

seed().catch((err) => {
  process.stderr.write((err && err.stack) ? err.stack + "\n" : String(err) + "\n");
  process.exitCode = 1;
});

