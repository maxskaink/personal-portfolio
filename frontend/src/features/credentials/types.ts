export interface Idioma {
  idioma: string;
  nivel: string;
}

export interface Certificacion {
  nombre: string;
  entidad: string;
  area: string;
  fecha: string | null;
}

export interface CredentialsSummary {
  programa: string;
  institucion: string;
  periodo: string;
  semestre: string;
  promedio: string;
  idiomas: Idioma[];
  certificaciones: Certificacion[];
}
