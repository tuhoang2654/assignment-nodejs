const chalk = require("chalk");
const { parseArgs } = require("./utils/args");

async function runCli(argv, { config }) {
  const { positionals, flags } = parseArgs(argv);
  const [entity, command] = positionals;

  if (!entity || !command) {
    printHelp();
    return;
  }

  const ctx = { config, flags, stdout: process.stdout, stderr: process.stderr };

  const entityHandlers = {
    product: require("./commands/product"),
    category: require("./commands/category"),
    user: require("./commands/user"),
    order: require("./commands/order")
  };

  const mod = entityHandlers[entity];
  if (!mod || typeof mod[command] !== "function") {
    ctx.stderr.write(chalk.red(`Unknown command: ${entity} ${command}\n`));
    printHelp();
    process.exitCode = 1;
    return;
  }

  try {
    await mod[command](ctx); // chạy command
  } catch (err) {
    const msg = (err && err.message) ? err.message : String(err);
    ctx.stderr.write(chalk.red(`Error: ${msg}\n`));
    if (err && err.stack && process.env.DEBUG) ctx.stderr.write(err.stack + "\n");
    process.exitCode = err && err.statusCode ? err.statusCode : 1;
  }
}

function printHelp() {
  const msg = `
ShopCLI

Product:
  node src/app.js cli product list
  node src/app.js cli product add --name="iPhone 15" --price=25000000 --stock=100 --category="Điện thoại"
  node src/app.js cli product update --id=1 --price=23000000
  node src/app.js cli product delete --id=1

Category:
  node src/app.js cli category list
  node src/app.js cli category add --name="Laptop"

User:
  node src/app.js cli user register --name="Nguyễn Văn A" --email="a@gmail.com" --password="123456"
  node src/app.js cli user login --email="a@gmail.com" --password="123456"

Order:
  node src/app.js cli order create --userId=1 --products="1:2,3:1"
  node src/app.js cli order list --userId=1
`.trimStart();
  process.stdout.write(msg + "\n");
}

module.exports = { runCli };

