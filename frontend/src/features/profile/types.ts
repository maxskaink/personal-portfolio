export interface FormacionActual {
  programa: string;
  institucion: string;
  periodo: string;
  semestre: string;
  promedio: string;
}

export interface ContactoPersonal {
  email_personal: string;
  email_institucional: string;
  telefono: string;
  github: string;
  linkedin: string;
}

export interface PerfilPersonal {
  nombre: string;
  titular: string;
  resumen_general: string;
  ubicacion: string;
  formacion_actual: FormacionActual;
  contacto: ContactoPersonal;
}

export interface ProfileOverview {
  perfil: PerfilPersonal;
  capacidades: string[];
  ultimaActualizacion: string;
}
