// Turbo Tumble — make.fun kart racer bounty entry (Node 22.18+)
// Grader: MAKEFUN_OUTPUT_DIR=out node main.ts  -> copies game/ + screenshots/, writes dossier.json
// Play:   node main.ts                         -> serves game/ at http://localhost:8080
import { createServer } from "node:http";
import { readFile, cp, mkdir, writeFile } from "node:fs/promises";
import { join, normalize } from "node:path";
import { buildDossier } from "./vendor/makefun-game.ts";

const here = import.meta.dirname;
const outDir = process.env.MAKEFUN_OUTPUT_DIR;
if (outDir) {
  await mkdir(outDir, { recursive: true });
  await cp(join(here, "game"), join(outDir, "game"), { recursive: true });
  await cp(join(here, "screenshots"), join(outDir, "screenshots"), { recursive: true });
  const dossier = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  await writeFile(join(outDir, "dossier.json"), dossier);
  console.log("dossier.json written to " + outDir);
} else {
  const root = join(here, "game");
  const types: Record<string, string> = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png" };
  createServer(async (req, res) => {
    const urlPath = (req.url ?? "/").split("?")[0];
    const path = normalize(join(root, urlPath === "/" ? "index.html" : urlPath));
    if (!path.startsWith(root)) { res.writeHead(403).end(); return; }
    try { const data = await readFile(path); res.writeHead(200, { "content-type": types[path.slice(path.lastIndexOf("."))] ?? "application/octet-stream" }).end(data); }
    catch { res.writeHead(404).end("not found"); }
  }).listen(8080, () => console.log("Turbo Tumble at http://localhost:8080"));
}
