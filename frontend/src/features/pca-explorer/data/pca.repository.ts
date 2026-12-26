import proyectos3d from "@data/proyectos_3d.json";
import type { PcaExplorerDataset } from "../types";

export function getPcaExplorerDataset(): PcaExplorerDataset {
  return {
    schemaVersion: proyectos3d.schema_version,
    totalProyectos: proyectos3d.resumen.total_proyectos,
    totalDestacados: proyectos3d.resumen.total_destacados,
    totalDominios: proyectos3d.resumen.total_dominios,
    modelo: proyectos3d.modelo,
    dominios: proyectos3d.dominios_tecnicos.map((d) => ({
      id: d.id,
      nombre: d.nombre,
      total_proyectos: d.total_proyectos,
      coordenadas: d.coordenadas,
    })),
    proyectos: proyectos3d.proyectos.map((p) => ({
      id: p.id,
      nombre: p.nombre,
      fecha: p.fecha,
      categoria: p.categoria,
      destacado: p.destacado,
      dominio_principal: p.dominio_principal,
      resumen_proyecto: p.resumen_proyecto,
      tecnologias_usadas: p.tecnologias_usadas,
      coordenadas: p.coordenadas,
      vecinos_mas_cercanos: p.vecinos_cercanos,
      links_de_interes: p.links_de_interes,
    })),
  };
}
