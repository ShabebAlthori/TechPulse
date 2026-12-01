// Builds the static web edition into ./out (used by the GitHub Pages workflow).
//   BASE_PATH=/news-dashboard SITE_URL=https://<user>.github.io/news-dashboard npm run build:static
// Server-only entry points (API routes, auth proxy, scheduler) are set aside during the
// build because a static site has no server, then restored.
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const stash = path.join(root, ".static-build-stash");
const serverOnly = ["src/app/api", "src/proxy.ts", "src/instrumentation.ts"];
const basePath = (process.env.BASE_PATH ?? "").replace(/\/$/, "");
if (!process.env.SITE_URL) {
  console.warn("SITE_URL is not set: canonical URLs and link previews will point to http://localhost:3000" + basePath);
}

fs.rmSync(stash, { recursive: true, force: true });
fs.mkdirSync(stash, { recursive: true });
const moved = [];
try {
  for (const rel of serverOnly) {
    const from = path.join(root, rel);
    if (!fs.existsSync(from)) continue;
    const to = path.join(stash, rel.replaceAll("/", "__"));
    fs.renameSync(from, to);
    moved.push([from, to]);
  }
  execSync("npx next build", {
    stdio: "inherit",
    env: { ...process.env, NEXT_PUBLIC_STATIC: "1", NEXT_PUBLIC_BASE_PATH: basePath, NEXT_TELEMETRY_DISABLED: "1" },
  });
  // GitHub Pages: serve "_next" as-is (no Jekyll processing).
  fs.writeFileSync(path.join(root, "out", ".nojekyll"), "");
  preloadFonts(path.join(root, "out"));
} finally {
  for (const [from, to] of moved.reverse()) fs.renameSync(to, from);
  fs.rmSync(stash, { recursive: true, force: true });
}
console.log(`Static site written to ./out (base path: "${basePath || "/"}")`);

/**
 * Start the web fonts with the page rather than once the stylesheet has been applied, so a first
 * visit swaps fonts sooner (the swap itself is softened by the metric-matched fallbacks in
 * globals.css): Geist (Latin) for every page, IBM Plex Sans Arabic (regular and semibold) when the
 * boot script has set the page to Arabic. Font files keep their package names plus a hash.
 */
function preloadFonts(outDir) {
  const mediaDir = path.join(outDir, "_next", "static", "media");
  if (!fs.existsSync(mediaDir)) return;
  const files = fs.readdirSync(mediaDir);
  const find = (re) => files.find((f) => re.test(f));
  const url = (f) => `${basePath}/_next/static/media/${f}`;
  const latin = find(/^geist-latin-wght-normal\.[\w-]+\.woff2$/);
  const arabic = [400, 600].map((w) => find(new RegExp(`^ibm-plex-sans-arabic-arabic-${w}-normal\\.[\\w-]+\\.woff2$`))).filter(Boolean);
  const tags =
    (latin ? `<link rel="preload" href="${url(latin)}" as="font" type="font/woff2" crossorigin=""/>` : "") +
    (arabic.length
      ? `<script>if(document.documentElement.lang==="ar")${JSON.stringify(arabic.map(url))}.forEach(function(h){var l=document.createElement("link");l.rel="preload";l.as="font";l.type="font/woff2";l.crossOrigin="anonymous";l.href=h;document.head.appendChild(l)})</script>`
      : "");
  if (!tags) return;
  // Right after the boot script, which sets <html lang> from the reader's choice.
  const marker = "<script>(function(){try{var d=document.documentElement;";
  let pages = 0;
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(file);
      else if (entry.name.endsWith(".html")) {
        const html = fs.readFileSync(file, "utf8");
        const start = html.indexOf(marker);
        if (start === -1) continue;
        const end = html.indexOf("</script>", start) + "</script>".length;
        fs.writeFileSync(file, html.slice(0, end) + tags + html.slice(end));
        pages++;
      }
    }
  };
  walk(outDir);
  console.log(`Font preloads added to ${pages} pages (${[latin, ...arabic].filter(Boolean).length} files)`);
}
