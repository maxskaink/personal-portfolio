import perfilEn from "@data/perfil_tecnico.en.json";
import perfilEs from "@data/perfil_tecnico.es.json";
import { DEFAULT_LOCALE, type Locale } from "@shared/i18n/types";
import type { CredentialsSummary } from "../types";

const PERFIL_BY_LOCALE = {
  en: perfilEn,
  es: perfilEs,
} as const;

export function getCredentialsSummary(
  locale: Locale = DEFAULT_LOCALE
): CredentialsSummary {
  const perfilData = PERFIL_BY_LOCALE[locale];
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
