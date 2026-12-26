export type TipoAutoria =
  | "personal"
  | "team"
  | "external_collaboration"
  | "research"
  | "propio"
  | "grupal"
  | "colaboracion_externa"
  | "investigacion";

export interface LinkProyecto {
  label: string;
  url: string;
  tipo: string;
}

export interface Proyecto {
  id: string;
  nombre: string;
  fecha: string;
  estado: string;
  categoria: string;
  tipo_autoria: string;
  destacado: boolean;
  resumen_proyecto: string;
  tecnologias_usadas: string[];
  decisiones_tomadas: string[];
  contribucion_propia: string;
  metricas_o_logros?: string[];
  links_de_interes: LinkProyecto[];
}

export interface ProjectsCatalogSummary {
  total: number;
  featured: Proyecto[];
  others: Proyecto[];
}
