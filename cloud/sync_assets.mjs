import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const cloudDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(cloudDir, "..");
const srcHtml = path.join(repoRoot, "tools", "topics_dashboard.html");
const pubDir = path.join(cloudDir, "public");
const destHtml = path.join(pubDir, "index.html");

fs.mkdirSync(pubDir, { recursive: true });
let html = fs.readFileSync(srcHtml, "utf8");
// When served via http(s):// from Cloudflare Worker, ./topics_catalog.js is not used
// (Cloud mode boots from /api/bootstrap); strip the tag so SPA fallback never evaluates HTML as JS.
html = html.replace(/\s*<script src="\.\/topics_catalog\.js"[^>]*><\/script>\r?\n?/, "\n");
fs.writeFileSync(destHtml, html, "utf8");
console.log(`[sync:assets] Synced ${path.relative(repoRoot, srcHtml)} -> ${path.relative(repoRoot, destHtml)}`);
