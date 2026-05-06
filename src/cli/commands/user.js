const chalk = require("chalk");
const { AppError } = require("../../utils/errors");
const { createModels } = require("../../models");

async function register(ctx) {
  const models = createModels({ config: ctx.config });
  const { name, email, password, role } = ctx.flags;
  const user = await models.users.register({ name, email, password, role });
  ctx.stdout.write(chalk.green(`Registered user #${user.id}\n`));
}

async function login(ctx) {
  const models = createModels({ config: ctx.config });
  const { email, password } = ctx.flags;
  if (!email || !password) throw new AppError("Missing --email/--password", 400);
  const user = await models.users.login({ email, password });
  ctx.stdout.write(chalk.green(`Logged in as ${user.email} (id=${user.id})\n`));
}

module.exports = { register, login };

