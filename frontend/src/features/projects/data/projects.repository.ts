import proyectosData from "@data/proyectos.json";
import type { ProjectsCatalogSummary, Proyecto } from "../types";

const allProjects = proyectosData.proyectos as Proyecto[];

export function getProjectsCatalogSummary(): ProjectsCatalogSummary {
  const featured = allProjects.filter((project) => project.destacado);
  const others = allProjects.filter((project) => !project.destacado);

  return {
    total: allProjects.length,
    featured,
    others,
  };
}
