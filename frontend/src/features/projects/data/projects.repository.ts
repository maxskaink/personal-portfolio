import proyectosEn from "@data/proyectos.en.json";
import proyectosEs from "@data/proyectos.es.json";
import { DEFAULT_LOCALE, type Locale } from "@shared/i18n/types";
import type { ProjectsCatalogSummary, Proyecto } from "../types";

const PROYECTOS_BY_LOCALE: Record<Locale, Proyecto[]> = {
  en: proyectosEn.proyectos as Proyecto[],
  es: proyectosEs.proyectos as Proyecto[],
};

export function getProjectsCatalogSummary(
  locale: Locale = DEFAULT_LOCALE
): ProjectsCatalogSummary {
  const allProjects = PROYECTOS_BY_LOCALE[locale];
  const featured = allProjects.filter((project) => project.destacado);
  const others = allProjects.filter((project) => !project.destacado);

  return {
    total: allProjects.length,
    featured,
    others,
  };
}
