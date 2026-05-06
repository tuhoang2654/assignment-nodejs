const { loadEnvIfPresent, getConfig } = require("./config");

async function main() {
  await loadEnvIfPresent();
  const config = getConfig();

  const [, , mode, ...rest] = process.argv;

  if (mode === "cli") {
    const { runCli } = require("./cli");
    await runCli(rest, { config });
    return;
  }

  if (mode === "server") {
    const { startServer } = require("./server/server");
    await startServer({ config });
    return;
  }

  const msg = [
    "Usage:",
    "  node src/app.js cli <entity> <command> [--flags]",
    "  node src/app.js server",
    "",
    "Examples:",
    '  node src/app.js cli product list',
    '  node src/app.js cli product add --name="Test" --price=1000000 --stock=10 --category="Điện thoại"',
    "  node src/app.js server"
  ].join("\n");
  process.stderr.write(msg + "\n");
  process.exitCode = 1;
}

main().catch((err) => {
  process.stderr.write((err && err.stack) ? err.stack + "\n" : String(err) + "\n");
  process.exitCode = 1;
});

