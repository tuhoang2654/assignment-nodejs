function parseArgs(argv) {
  const positionals = [];
  const flags = {};

  for (const arg of argv) {
    if (!arg.startsWith("--")) {
      positionals.push(arg);
      continue;
    }

    const raw = arg.slice(2);
    const eq = raw.indexOf("=");
    if (eq === -1) {
      flags[raw] = true;
      continue;
    }

    const key = raw.slice(0, eq);
    let val = raw.slice(eq + 1);
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    flags[key] = val;
  }

  return { positionals, flags };
}

module.exports = { parseArgs };

