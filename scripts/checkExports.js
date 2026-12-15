/**
 * Fails the build if package.json "exports" points at files that do not exist in dist/, and reports compiled
 * modules that no export reaches (those are private to the package). Run after the build: `npm run check:exports`.
 */
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const distJs = walk(path.join(root, "dist")).filter((f) => f.endsWith(".js"));
const problems = [];
const reached = new Set();

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

const rel = (f) => path.relative(root, f).split(path.sep).join("/");
const exists = (target) => fs.existsSync(path.join(root, target));

for (const [key, value] of Object.entries(pkg.exports ?? {})) {
  const targets = typeof value === "string" ? { default: value } : value;
  for (const [condition, target] of Object.entries(targets)) {
    if (!target.includes("*")) {
      if (!exists(target)) problems.push(`${key} [${condition}] -> ${target} does not exist`);
      else if (target.endsWith(".js")) reached.add(target.replace(/^\.\//, ""));
      continue;
    }
    // Pattern: every file the target glob matches must exist for the other conditions, and it must match something.
    const [prefix, suffix] = target.replace(/^\.\//, "").split("*");
    if (!suffix.endsWith(".js") && condition !== "types") continue;
    const matches = distJs.map(rel).filter((f) => f.startsWith(prefix));
    if (matches.length === 0) problems.push(`${key} [${condition}] -> ${target} matches no files`);
    for (const m of matches) {
      reached.add(m);
      const stem = m.slice(prefix.length, m.length - ".js".length);
      const dts = `${(targets.types ?? "").replace(/^\.\//, "").split("*")[0]}${stem}.d.ts`;
      if (condition === "default" && targets.types && !exists(dts)) problems.push(`${key}: ${m} has no ${dts}`);
    }
  }
}

const unreachable = distJs.map(rel).filter((f) => !reached.has(f));
if (unreachable.length) {
  console.log(`Private (not reachable through "exports"):\n  ${unreachable.join("\n  ")}`);
}
if (problems.length) {
  console.error(`\n"exports" problems:\n  ${problems.join("\n  ")}`);
  process.exit(1);
}
console.log(`exports OK: ${Object.keys(pkg.exports).length} entries, ${reached.size} compiled modules public.`);
