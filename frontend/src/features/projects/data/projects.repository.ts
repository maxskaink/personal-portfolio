import proyectosEn from "@data/proyectos.en.json";
import proyectosEs from "@data/proyectos.es.json";
import perfilEn from "@data/perfil_tecnico.en.json";
import perfilEs from "@data/perfil_tecnico.es.json";
import proyectos3d from "@data/proyectos_3d.json";
import { DEFAULT_LOCALE, type Locale } from "@shared/i18n/types";
import type {
  ProjectDomainFilter,
  ProjectsCatalogSummary,
  Proyecto,
} from "../types";

const RAW_PROJECTS_BY_LOCALE: Record<Locale, Omit<Proyecto, "dominio_principal">[]> = {
  en: proyectosEn.proyectos as Omit<Proyecto, "dominio_principal">[],
  es: proyectosEs.proyectos as Omit<Proyecto, "dominio_principal">[],
};

const SHORT_DOMAIN_LABELS: Record<string, Record<Locale, string>> = {
  "ia-sistemas-llm": { en: "AI / LLMs", es: "IA / LLMs" },
  "backend-microservicios-eda": { en: "Backend & EDA", es: "Backend & EDA" },
  "desarrollo-fullstack": { en: "Full-Stack", es: "Full-Stack" },
  "cloud-devops-infraestructura": { en: "Cloud & DevOps", es: "Cloud & DevOps" },
  "sistemas-iot-bajo-nivel": { en: "IoT & Low-Level", es: "IoT & Bajo Nivel" },
  "ingenieria-software-requisitos-qa": {
    en: "Software Eng. & QA",
    es: "Ing. Software & QA",
  },
};

const PRIMARY_DOMAIN_BY_PROJECT_ID = new Map<string, string>(
  proyectos3d.proyectos.map((p) => [p.id, p.dominio_principal])
);

export function getProjectsCatalogSummary(
  locale: Locale = DEFAULT_LOCALE
): ProjectsCatalogSummary {
  const rawProjects = RAW_PROJECTS_BY_LOCALE[locale];
  const domainDefs = (locale === "es" ? perfilEs : perfilEn).dominios_tecnicos;

  const projects: Proyecto[] = rawProjects
    .map((project) => ({
      ...project,
      dominio_principal:
        PRIMARY_DOMAIN_BY_PROJECT_ID.get(project.id) ?? "desarrollo-fullstack",
    }))
    .sort((a, b) => Number(b.destacado) - Number(a.destacado));

  const countByDomain = new Map<string, number>();
  for (const project of projects) {
    countByDomain.set(
      project.dominio_principal,
      (countByDomain.get(project.dominio_principal) ?? 0) + 1
    );
  }

  const domains: ProjectDomainFilter[] = domainDefs.map((dom) => ({
    id: dom.id,
    label: SHORT_DOMAIN_LABELS[dom.id]?.[locale] ?? dom.nombre,
    count: countByDomain.get(dom.id) ?? 0,
  }));

  return {
    total: projects.length,
    featuredCount: projects.filter((p) => p.destacado).length,
    projects,
    domains,
  };
}
