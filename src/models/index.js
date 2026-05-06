const { createDb } = require("../server/database/jsonDb");
const { createUserModel } = require("./user");
const { createCategoryModel } = require("./category");
const { createProductModel } = require("./product");
const { createOrderModel } = require("./order");
const { createCartModel } = require("./cart");

function createModels({ config }) {
  const db = createDb({ dataDir: config.dataDir });
  return {
    db,
    users: createUserModel({ db }),
    categories: createCategoryModel({ db }),
    products: createProductModel({ db }),
    carts: createCartModel({ db }),
    orders: createOrderModel({ db })
  };
}

module.exports = { createModels };

