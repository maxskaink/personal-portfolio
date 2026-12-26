import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, "..");
const docsDir = resolve(repoRoot, "docs");
const dataDir = resolve(repoRoot, "data");

const LOCALES = ["en", "es"];
const BASE_DATASETS = ["perfil_tecnico", "proyectos"];
const FILES_TO_SYNC = BASE_DATASETS.flatMap((base) =>
  LOCALES.map((locale) => ({
    base,
    locale,
    filename: `${base}.${locale}.json`,
  }))
);

if (!existsSync(docsDir)) {
  console.warn(
    "[sync:data] No se encontró el directorio local docs/. Se conservan los archivos actuales en data/."
  );
  process.exit(0);
}

mkdirSync(dataDir, { recursive: true });

const parsedByDataset = {
  perfil_tecnico: {},
  proyectos: {},
};

for (const { base, locale, filename } of FILES_TO_SYNC) {
  const sourcePath = resolve(docsDir, filename);
  const targetPath = resolve(dataDir, filename);

  if (!existsSync(sourcePath)) {
    console.error(`[sync:data] Archivo faltante en fuente: ${sourcePath}`);
    process.exit(1);
  }

  // Validar que el JSON sea sintácticamente válido y corresponda al idioma esperado
  const raw = readFileSync(sourcePath, "utf-8");
  const parsed = JSON.parse(raw);

  if (parsed.idioma !== locale) {
    console.error(
      `[sync:data] Inconsistencia de idioma en ${filename}: esperado "${locale}", encontrado "${parsed.idioma}".`
    );
    process.exit(1);
  }

  parsedByDataset[base][locale] = parsed;
  copyFileSync(sourcePath, targetPath);
  console.log(`[sync:data] Sincronizado docs/${filename} -> data/${filename}`);
}

// Validar consistencia de IDs entre versiones EN y ES
const enProjectIds = new Set(
  parsedByDataset.proyectos.en.proyectos.map((p) => p.id)
);
const esProjectIds = new Set(
  parsedByDataset.proyectos.es.proyectos.map((p) => p.id)
);
const enDomainIds = new Set(
  parsedByDataset.perfil_tecnico.en.dominios_tecnicos.map((d) => d.id)
);
const esDomainIds = new Set(
  parsedByDataset.perfil_tecnico.es.dominios_tecnicos.map((d) => d.id)
);

const setsEqual = (a, b) =>
  a.size === b.size && [...a].every((item) => b.has(item));

if (!setsEqual(enProjectIds, esProjectIds)) {
  console.error(
    "[sync:data] Los IDs de proyectos en inglés y español no coinciden."
  );
  process.exit(1);
}

if (!setsEqual(enDomainIds, esDomainIds)) {
  console.error(
    "[sync:data] Los IDs de dominios técnicos en inglés y español no coinciden."
  );
  process.exit(1);
}

console.log(
  `[sync:data] Consistencia verificada (${enProjectIds.size} proyectos, ${enDomainIds.size} dominios en EN y ES).`
);
