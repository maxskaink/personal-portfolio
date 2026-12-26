import perfilData from "@data/perfil_tecnico.json";
import type { ProfileOverview } from "../types";

export function getProfileOverview(): ProfileOverview {
  return {
    perfil: perfilData.perfil_personal,
    capacidades: perfilData.que_soy_capaz_de_hacer,
    ultimaActualizacion: perfilData.ultima_actualizacion,
  };
}
