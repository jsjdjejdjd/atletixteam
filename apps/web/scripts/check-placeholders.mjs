#!/usr/bin/env node
/**
 * Guard de contenido: falla si encuentra placeholders evidentes en el código
 * o en los textos de la app.
 *
 * No reemplaza la revisión humana: detecta los casos más comunes (lorem ipsum,
 * dominios de ejemplo, TODO/FIXME, [pendiente], secuencias de relleno).
 *
 * Uso: node scripts/check-placeholders.mjs
 */

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const TARGETS = ["app", "components", "lib", "config"];
const EXTENSIONS = new Set([".ts", ".tsx", ".js", ".jsx", ".mdx", ".md", ".json"]);

const PATTERNS = [
  { re: /lorem ipsum/i, label: "texto de relleno (lorem ipsum)" },
  { re: /\bexample\.(com|org|net)\b/i, label: "dominio de ejemplo" },
  { re: /\bTODO\s*:/, label: "TODO pendiente" },
  { re: /\bFIXME\b/, label: "FIXME pendiente" },
  { re: /\[pendiente\]/i, label: "marcador [pendiente]" },
  { re: /\bXXXXXXXX\b/, label: "secuencia de relleno" },
  { re: /\bTBD\b/, label: "TBD (a definir)" },
];

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    if (entry === "node_modules" || entry === ".next") continue;
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) walk(full, out);
    else if (EXTENSIONS.has(full.slice(full.lastIndexOf(".")))) out.push(full);
  }
  return out;
}

const findings = [];

for (const target of TARGETS) {
  let files;
  try {
    files = walk(join(ROOT, target));
  } catch {
    continue; // la carpeta puede no existir en algún entorno
  }

  for (const file of files) {
    const text = readFileSync(file, "utf8");
    const lines = text.split(/\r?\n/);
    for (const [index, line] of lines.entries()) {
      for (const pattern of PATTERNS) {
        if (pattern.re.test(line)) {
          findings.push({
            file: relative(ROOT, file).replace(/\\/g, "/"),
            line: index + 1,
            label: pattern.label,
            text: line.trim().slice(0, 120),
          });
        }
      }
    }
  }
}

if (findings.length === 0) {
  console.log("✓ Sin placeholders evidentes.");
  process.exit(0);
}

console.error(`✗ Se encontraron ${findings.length} placeholders:\n`);
for (const f of findings) {
  console.error(`  ${f.file}:${f.line} — ${f.label}`);
  console.error(`    ${f.text}`);
}
console.error("\nCorregí o quitá el texto antes de publicar.");
process.exit(1);
