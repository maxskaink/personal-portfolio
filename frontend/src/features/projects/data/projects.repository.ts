import perfilEn from "@data/perfil_tecnico.en.json";
import perfilEs from "@data/perfil_tecnico.es.json";
import proyectosEn from "@data/proyectos.en.json";
import proyectosEs from "@data/proyectos.es.json";
import proyectos3d from "@data/proyectos_3d.json";
import { DEFAULT_LOCALE, type Locale } from "@shared/i18n/types";
import type {
  DominioPca,
  ProjectsExplorerDataset,
  ProyectoExplorable,
} from "../types";

const PERFIL_BY_LOCALE = {
  en: perfilEn,
  es: perfilEs,
} as const;

const PROYECTOS_BY_LOCALE = {
  en: proyectosEn,
  es: proyectosEs,
} as const;

const DOMAIN_PALETTE: Record<
  string,
  { color: string; short: Record<Locale, string> }
> = {
  "ia-sistemas-llm": {
    color: "#8ce0b5",
    short: { en: "AI / LLMs", es: "IA / LLMs" },
  },
  "backend-microservicios-eda": {
    color: "#2fa877",
    short: { en: "Backend & EDA", es: "Backend & EDA" },
  },
  "desarrollo-fullstack": {
    color: "#6bb8d6",
    short: { en: "Full-Stack", es: "Full-Stack" },
  },
  "cloud-devops-infraestructura": {
    color: "#e0b865",
    short: { en: "Cloud & DevOps", es: "Cloud & DevOps" },
  },
  "sistemas-iot-bajo-nivel": {
    color: "#d98276",
    short: { en: "IoT & Low-Level", es: "IoT & Bajo Nivel" },
  },
  "ingenieria-software-requisitos-qa": {
    color: "#a9c97b",
    short: { en: "Software Eng. & QA", es: "Ing. Software & QA" },
  },
};

const AUTHORSHIP_LABELS: Record<Locale, Record<string, string>> = {
  en: {
    personal: "Personal",
    team: "Team",
    external_collaboration: "Collaboration",
    research: "Research",
    propio: "Personal",
    grupal: "Team",
    colaboracion_externa: "Collaboration",
    investigacion: "Research",
  },
  es: {
    propio: "Propio",
    grupal: "Grupal",
    colaboracion_externa: "Colaboración",
    investigacion: "Investigación",
    personal: "Propio",
    team: "Grupal",
    external_collaboration: "Colaboración",
    research: "Investigación",
  },
};

export function getProjectsExplorerDataset(
  locale: Locale = DEFAULT_LOCALE
): ProjectsExplorerDataset {
  const localizedDomains = new Map(
    PERFIL_BY_LOCALE[locale].dominios_tecnicos.map((d) => [d.id, d])
  );
  const localizedProjects = new Map(
    PROYECTOS_BY_LOCALE[locale].proyectos.map((p) => [p.id, p])
  );

  const countByPrimaryDomain = new Map<string, number>();
  for (const p of proyectos3d.proyectos) {
    countByPrimaryDomain.set(
      p.dominio_principal,
      (countByPrimaryDomain.get(p.dominio_principal) ?? 0) + 1
    );
  }

  const dominios: DominioPca[] = proyectos3d.dominios_tecnicos.map((d) => {
    const palette = DOMAIN_PALETTE[d.id];
    const localizedName = localizedDomains.get(d.id)?.nombre ?? d.nombre;
    return {
      id: d.id,
      nombre: localizedName,
      short: palette?.short[locale] ?? localizedName,
      color: palette?.color ?? "#8ce0b5",
      total_proyectos: countByPrimaryDomain.get(d.id) ?? d.total_proyectos,
      coordenadas: d.coordenadas,
    };
  });

  const domainMap = new Map(dominios.map((d) => [d.id, d]));

  const proyectos: ProyectoExplorable[] = proyectos3d.proyectos
    .map((p) => {
      const localized = localizedProjects.get(p.id);
      const dom = domainMap.get(p.dominio_principal);
      const tipoAutoria = localized?.tipo_autoria ?? "personal";

      return {
        id: p.id,
        nombre: localized?.nombre ?? p.nombre,
        fecha: localized?.fecha ?? p.fecha,
        estado: localized?.estado ?? "completed",
        categoria: localized?.categoria ?? p.categoria,
        tipo_autoria: tipoAutoria,
        autoria_label: AUTHORSHIP_LABELS[locale][tipoAutoria] ?? tipoAutoria,
        destacado: localized?.destacado ?? p.destacado,
        dominio_principal: p.dominio_principal,
        dominio_nombre: dom?.nombre ?? p.dominio_principal,
        dominio_color: dom?.color ?? "#8ce0b5",
        resumen_proyecto: localized?.resumen_proyecto ?? p.resumen_proyecto,
        tecnologias_usadas:
          localized?.tecnologias_usadas ?? p.tecnologias_usadas,
        decisiones_tomadas: localized?.decisiones_tomadas ?? [],
        contribucion_propia: localized?.contribucion_propia ?? "",
        metricas_o_logros: localized?.metricas_o_logros ?? [],
        links_de_interes: localized?.links_de_interes ?? p.links_de_interes,
        coordenadas: p.coordenadas,
        vecinos_mas_cercanos: p.vecinos_cercanos.map((n) => ({
          id: n.id,
          nombre: localizedProjects.get(n.id)?.nombre ?? n.nombre,
          similitud: n.similitud,
        })),
      };
    })
    .sort((a, b) => Number(b.destacado) - Number(a.destacado));

  return {
    schemaVersion: proyectos3d.schema_version,
    totalProyectos: proyectos.length,
    totalDestacados: proyectos.filter((p) => p.destacado).length,
    totalDominios: dominios.length,
    varianzaTotalPct: (
      proyectos3d.modelo.varianza_explicada.total * 100
    ).toFixed(1),
    dominios,
    proyectos,
  };
}
