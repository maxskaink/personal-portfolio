import perfilEn from "@data/perfil_tecnico.en.json";
import perfilEs from "@data/perfil_tecnico.es.json";
import { DEFAULT_LOCALE, type Locale } from "@shared/i18n/types";
import type { DominioTecnico } from "../types";

const PERFIL_BY_LOCALE = {
  en: perfilEn,
  es: perfilEs,
} as const;

export function getTechnicalDomains(
  locale: Locale = DEFAULT_LOCALE
): DominioTecnico[] {
  return PERFIL_BY_LOCALE[locale].dominios_tecnicos;
}
