const chalk = require("chalk");
const { AppError } = require("../../utils/errors");
const { createModels } = require("../../models");

async function list(ctx) {
  const models = createModels({ config: ctx.config });
  const items = await models.categories.list();
  ctx.stdout.write(chalk.cyan(JSON.stringify(items, null, 2)) + "\n");
}

async function add(ctx) {
  const models = createModels({ config: ctx.config });
  const { name } = ctx.flags;
  if (!name) throw new AppError("Missing --name", 400);
  const item = await models.categories.add({ name });
  ctx.stdout.write(chalk.green(`Created category #${item.id}\n`));
}

module.exports = { list, add };

