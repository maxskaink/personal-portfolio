import perfilEn from "@data/perfil_tecnico.en.json";
import perfilEs from "@data/perfil_tecnico.es.json";
import { DEFAULT_LOCALE, type Locale } from "@shared/i18n/types";
import type { ProfileOverview } from "../types";

const PERFIL_BY_LOCALE = {
  en: perfilEn,
  es: perfilEs,
} as const;

export function getProfileOverview(
  locale: Locale = DEFAULT_LOCALE
): ProfileOverview {
  const perfilData = PERFIL_BY_LOCALE[locale];
  return {
    perfil: perfilData.perfil_personal,
    capacidades: perfilData.que_soy_capaz_de_hacer,
    ultimaActualizacion: perfilData.ultima_actualizacion,
  };
}
