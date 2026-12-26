import perfilData from "@data/perfil_tecnico.json";
import type { CredentialsSummary } from "../types";

export function getCredentialsSummary(): CredentialsSummary {
  const { formacion_actual, idiomas } = perfilData.perfil_personal;

  return {
    programa: formacion_actual.programa,
    institucion: formacion_actual.institucion,
    periodo: formacion_actual.periodo,
    semestre: formacion_actual.semestre,
    promedio: formacion_actual.promedio,
    idiomas,
    certificaciones: perfilData.certificaciones,
  };
}
