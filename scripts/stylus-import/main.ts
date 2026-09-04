// Builds dist/import.json: a Stylus backup file that seeds every userstyle in
// this repo in one Manage -> Import step. Mirrors catppuccin/userstyles'
// scripts/stylus-import/main.ts, widened to also pick up the vanilla
// catppuccin-mocha.user.css styles. Userscripts (*.user.js) are not Stylus
// styles and are skipped; install those through Violentmonkey.
//
// Each entry carries the full source plus updateUrl, so after the one-time
// import every style keeps itself current through Stylus's normal update
// check. originalDigest is computed with Stylus's own routine so the imported
// copy is not mistaken for a locally edited one (which would block updates).

import usercssMeta from "usercss-meta";
import { ensureDir } from "@std/fs";
import { fromFileUrl, join } from "@std/path";
import { calcStyleDigest } from "https://github.com/openstyles/stylus/raw/8fe35a4b90d85fb911bd7aa1deab4e4733c31150/src/js/sections-util.js";

const REPO_ROOT = fromFileUrl(new URL("../../", import.meta.url));
const STYLES_DIR = join(REPO_ROOT, "styles");

// Recommended Stylus settings, same as upstream's export.
const settings = {
  settings: {
    updateInterval: 24,
    updateOnlyEnabled: true,
    patchCsp: true,
    "editor.linter": "",
  },
};

function getUserstyleFiles(): string[] {
  const files: string[] = [];
  for (const dir of Deno.readDirSync(STYLES_DIR)) {
    if (!dir.isDirectory) continue;
    for (const f of Deno.readDirSync(join(STYLES_DIR, dir.name))) {
      if (f.isFile && /\.user\.(less|css)$/.test(f.name)) {
        files.push(join(STYLES_DIR, dir.name, f.name));
      }
    }
  }
  return files.sort();
}

const data: Record<string, unknown>[] = [settings];

for (const file of getUserstyleFiles()) {
  const content = await Deno.readTextFile(file);
  // usercss-meta parses whatever text it is handed, front to back, and will
  // trip on any `@word` inside a later code comment (Stylus itself slices the
  // block out before calling it). Hand it only the metadata block.
  const block = content.match(/\/\*\s*==UserStyle==([\s\S]*?)==\/UserStyle==\s*\*\//);
  if (!block) throw new Error(`${file} has no ==UserStyle== block`);
  const { metadata } = usercssMeta.parse(block[1]);

  if (!metadata.updateURL) {
    throw new Error(`${file} has no @updateURL; Stylus could not keep it current`);
  }

  const userstyle = {
    enabled: true,
    name: metadata.name,
    description: metadata.description,
    author: metadata.author,
    url: metadata.homepageURL ?? metadata.url,
    updateUrl: metadata.updateURL,
    usercssData: metadata,
    sourceCode: content,
  } as Record<string, unknown>;

  userstyle.originalDigest = await calcStyleDigest(userstyle);
  data.push(userstyle);
  console.log(`+ ${metadata.name} (${metadata.version})`);
}

await ensureDir(join(REPO_ROOT, "dist"));
await Deno.writeTextFile(join(REPO_ROOT, "dist", "import.json"), JSON.stringify(data));
console.log(`\nwrote dist/import.json with ${data.length - 1} styles`);
