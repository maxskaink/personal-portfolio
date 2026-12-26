export interface Coordenadas3D {
  x: number;
  y: number;
  z: number;
}

export interface PcaNeighbor {
  id: string;
  nombre: string;
  similitud: number;
}

export interface PcaProjectLink {
  label: string;
  url: string;
  tipo: string;
}

export interface PcaProjectNode {
  id: string;
  nombre: string;
  fecha: string;
  categoria: string;
  destacado: boolean;
  dominio_principal: string;
  resumen_proyecto: string;
  tecnologias_usadas: string[];
  coordenadas: Coordenadas3D;
  vecinos_mas_cercanos: PcaNeighbor[];
  links_de_interes: PcaProjectLink[];
}

export interface PcaDomainAnchor {
  id: string;
  nombre: string;
  total_proyectos: number;
  coordenadas: Coordenadas3D;
}

export interface PcaModelMetadata {
  embedding_model: string;
  dimension_embedding: number;
  metodo_reduccion: string;
  dimension_reducida: number;
  varianza_explicada: {
    pc1: number;
    pc2: number;
    pc3: number;
    total: number;
  };
}

export interface PcaExplorerDataset {
  schemaVersion: string;
  totalProyectos: number;
  totalDestacados: number;
  totalDominios: number;
  modelo: PcaModelMetadata;
  dominios: PcaDomainAnchor[];
  proyectos: PcaProjectNode[];
}
