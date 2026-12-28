// Isto kao ostale stranice: Cloudflare Pages, build command `node build.mjs`, output `dist`.
// Stranica je već složena u static/; build je samo kopira u dist/. izvor/ se ne objavljuje.
import { rmSync, cpSync } from "node:fs";
rmSync("dist", { recursive: true, force: true });
cpSync("static", "dist", { recursive: true });
console.log("dist/ je spreman");
