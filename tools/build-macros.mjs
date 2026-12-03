import { build, context } from "esbuild";
import { readdirSync } from "node:fs";

const entries = readdirSync("src/macros")
    .filter((f) => f.endsWith(".ts") && !f.endsWith(".d.ts"))
    .map((f) => `src/macros/${f}`);

const options = {
    entryPoints: entries,
    outdir: "macros",
    bundle: true,
    format: "iife",
    target: "es2022",
    logLevel: "info",
};

if (process.argv.includes("--watch")) {
    const ctx = await context(options);
    await ctx.watch();
} else {
    await build(options);
}