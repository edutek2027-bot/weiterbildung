/**
 * Baut die Claude-Seiten-Fassung: eine einzige HTML-Datei (artifact/dist/index.html)
 * mit eingebettetem CSS und JavaScript.  Aufruf: npm run build:artifact
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";

const hier = path.dirname(fileURLToPath(import.meta.url));
const wurzel = path.resolve(hier, "..");
const dist = path.join(hier, "dist");
mkdirSync(dist, { recursive: true });

// Diese Module werden für die Claude-Seite durch eigene Fassungen ersetzt
const ERSATZ = {
  "next/link": path.join(hier, "shims/next-link.tsx"),
  "next/navigation": path.join(hier, "shims/next-navigation.ts"),
  "@/lib/ki": path.join(hier, "ki.ts"),
  "@/lib/persistenz": path.join(hier, "persistenz.ts"),
  "@/lib/plattform": path.join(hier, "plattform.ts"),
  "@/components/NurImBrowser": path.join(hier, "NurImBrowser.tsx"),
};

const ersetzen = {
  name: "ersetzen",
  setup(build) {
    build.onResolve({ filter: /^(next\/link|next\/navigation|@\/lib\/(ki|persistenz|plattform)|@\/components\/NurImBrowser)$/ }, (a) => ({
      path: ERSATZ[a.path],
    }));
    // Relative Importe innerhalb von src (z. B. "./persistenz") ebenfalls umleiten
    build.onResolve({ filter: /^\.\/(persistenz|ki|plattform|NurImBrowser)$/ }, (a) => {
      const ziel = path.relative(path.join(wurzel, "src"), path.resolve(a.resolveDir, a.path));
      const schluessel = "@/" + ziel.split(path.sep).join("/");
      return ERSATZ[schluessel] ? { path: ERSATZ[schluessel] } : undefined;
    });
  },
};

const js = await esbuild.build({
  entryPoints: [path.join(hier, "main.tsx")],
  bundle: true,
  minify: true,
  format: "iife",
  target: "es2020",
  jsx: "automatic",
  write: false,
  logLevel: "warning",
  define: { "process.env.NODE_ENV": '"production"' },
  tsconfig: path.join(wurzel, "tsconfig.json"),
  plugins: [ersetzen],
  logOverride: { "unsupported-directive": "silent" },
});

execFileSync(
  path.join(wurzel, "node_modules/.bin/tailwindcss"),
  ["-i", path.join(hier, "app.css"), "-o", path.join(dist, "app.css"), "--minify"],
  { cwd: wurzel, stdio: "inherit" },
);

const css = readFileSync(path.join(dist, "app.css"), "utf8").replaceAll("</style", "<\\/style");
const code = js.outputFiles[0].text.replaceAll("</script", "<\\/script");
const html = readFileSync(path.join(hier, "vorlage.html"), "utf8")
  .replace("/*CSS*/", () => css)
  .replace("/*JS*/", () => code);
writeFileSync(path.join(dist, "index.html"), html);
console.log(`artifact/dist/index.html: ${(html.length / 1024).toFixed(0)} KB`);
