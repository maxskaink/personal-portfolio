import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, "..");
const docsDir = resolve(repoRoot, "docs");
const dataDir = resolve(repoRoot, "data");

const FILES_TO_SYNC = ["perfil_tecnico.json", "proyectos.json"];

if (!existsSync(docsDir)) {
  console.warn(
    "[sync:data] No se encontró el directorio local docs/. Se conservan los archivos actuales en data/."
  );
  process.exit(0);
}

mkdirSync(dataDir, { recursive: true });

for (const filename of FILES_TO_SYNC) {
  const sourcePath = resolve(docsDir, filename);
  const targetPath = resolve(dataDir, filename);

  if (!existsSync(sourcePath)) {
    console.error(`[sync:data] Archivo faltante en fuente: ${sourcePath}`);
    process.exit(1);
  }

  // Validar que el JSON sea sintácticamente válido antes de copiarlo
  const raw = readFileSync(sourcePath, "utf-8");
  JSON.parse(raw);

  copyFileSync(sourcePath, targetPath);
  console.log(`[sync:data] Sincronizado docs/${filename} -> data/${filename}`);
}
