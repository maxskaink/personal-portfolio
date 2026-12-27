export interface Punto3D {
  x: number;
  y: number;
  z: number;
}

export interface VecinoSemantico {
  id: string;
  nombre: string;
  similitud: number;
}

export interface LinkProyecto {
  label: string;
  url: string;
  tipo: string;
}

export interface DominioPca {
  id: string;
  nombre: string;
  short: string;
  color: string;
  total_proyectos: number;
  coordenadas: Punto3D;
}

export interface ProyectoExplorable {
  id: string;
  nombre: string;
  fecha: string;
  estado: string;
  categoria: string;
  tipo_autoria: string;
  autoria_label: string;
  destacado: boolean;
  dominio_principal: string;
  dominio_nombre: string;
  dominio_color: string;
  resumen_proyecto: string;
  tecnologias_usadas: string[];
  decisiones_tomadas: string[];
  contribucion_propia: string;
  metricas_o_logros: string[];
  links_de_interes: LinkProyecto[];
  coordenadas: Punto3D;
  vecinos_mas_cercanos: VecinoSemantico[];
}

export interface ProjectsExplorerDataset {
  schemaVersion: string;
  totalProyectos: number;
  totalDestacados: number;
  totalDominios: number;
  varianzaTotalPct: string;
  dominios: DominioPca[];
  proyectos: ProyectoExplorable[];
}
