// DealCheck — Black Friday 2026: entrypoint.
// Copies app/ and screenshots/ into the output directory and writes
// /output/dossier.json with buildDossier from vendor/makefun-frontend.ts.
// Standard library only. The output directory itself is never removed:
// it may be the grader's mount point, so we only create it and write
// files inside it.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

function copyEntry(name: string): void {
  const src = join(repoRoot, name);
  const dest = join(outDir, name);
  if (!existsSync(src)) return;
  cpSync(src, dest, { recursive: true });
}

mkdirSync(outDir, { recursive: true });
copyEntry("app");
copyEntry("screenshots");

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outDir, "dossier.json"), dossier);
