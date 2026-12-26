import perfilEn from "@data/perfil_tecnico.en.json";
import perfilEs from "@data/perfil_tecnico.es.json";
import proyectosEn from "@data/proyectos.en.json";
import proyectosEs from "@data/proyectos.es.json";
import proyectos3d from "@data/proyectos_3d.json";
import { DEFAULT_LOCALE, type Locale } from "@shared/i18n/types";
import type { PcaExplorerDataset } from "../types";

const PERFIL_BY_LOCALE = {
  en: perfilEn,
  es: perfilEs,
} as const;

const PROYECTOS_BY_LOCALE = {
  en: proyectosEn,
  es: proyectosEs,
} as const;

export function getPcaExplorerDataset(
  locale: Locale = DEFAULT_LOCALE
): PcaExplorerDataset {
  const localizedDomains = new Map(
    PERFIL_BY_LOCALE[locale].dominios_tecnicos.map((d) => [d.id, d])
  );
  const localizedProjects = new Map(
    PROYECTOS_BY_LOCALE[locale].proyectos.map((p) => [p.id, p])
  );

  return {
    schemaVersion: proyectos3d.schema_version,
    totalProyectos: proyectos3d.resumen.total_proyectos,
    totalDestacados: proyectos3d.resumen.total_destacados,
    totalDominios: proyectos3d.resumen.total_dominios,
    modelo: proyectos3d.modelo,
    dominios: proyectos3d.dominios_tecnicos.map((d) => ({
      id: d.id,
      nombre: localizedDomains.get(d.id)?.nombre ?? d.nombre,
      total_proyectos: d.total_proyectos,
      coordenadas: d.coordenadas,
    })),
    proyectos: proyectos3d.proyectos.map((p) => {
      const localized = localizedProjects.get(p.id);
      return {
        id: p.id,
        nombre: localized?.nombre ?? p.nombre,
        fecha: localized?.fecha ?? p.fecha,
        categoria: localized?.categoria ?? p.categoria,
        destacado: localized?.destacado ?? p.destacado,
        dominio_principal: p.dominio_principal,
        resumen_proyecto: localized?.resumen_proyecto ?? p.resumen_proyecto,
        tecnologias_usadas:
          localized?.tecnologias_usadas ?? p.tecnologias_usadas,
        coordenadas: p.coordenadas,
        vecinos_mas_cercanos: p.vecinos_cercanos.map((n) => ({
          id: n.id,
          nombre: localizedProjects.get(n.id)?.nombre ?? n.nombre,
          similitud: n.similitud,
        })),
        links_de_interes: localized?.links_de_interes ?? p.links_de_interes,
      };
    }),
  };
}
