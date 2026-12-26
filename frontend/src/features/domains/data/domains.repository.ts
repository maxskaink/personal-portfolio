import perfilData from "@data/perfil_tecnico.json";
import type { DominioTecnico } from "../types";

export function getTechnicalDomains(): DominioTecnico[] {
  return perfilData.dominios_tecnicos;
}
