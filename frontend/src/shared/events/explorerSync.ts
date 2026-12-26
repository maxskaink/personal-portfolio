export const EXPLORER_EVENTS = {
  FILTER_DOMAIN: "portfolio:filter-domain",
  FOCUS_PROJECT_CARD: "portfolio:focus-project-card",
  FOCUS_PCA_NODE: "portfolio:focus-pca-node",
} as const;

export interface FilterDomainDetail {
  domainId: string;
  source?: "domains" | "pca" | "projects";
  scrollTo?: "mapa-3d" | "proyectos";
}

export interface FocusProjectDetail {
  projectId: string;
}

export function emitFilterDomain(detail: FilterDomainDetail): void {
  window.dispatchEvent(
    new CustomEvent<FilterDomainDetail>(EXPLORER_EVENTS.FILTER_DOMAIN, {
      detail,
    })
  );
}

export function emitFocusProjectCard(detail: FocusProjectDetail): void {
  window.dispatchEvent(
    new CustomEvent<FocusProjectDetail>(EXPLORER_EVENTS.FOCUS_PROJECT_CARD, {
      detail,
    })
  );
}

export function emitFocusPcaNode(detail: FocusProjectDetail): void {
  window.dispatchEvent(
    new CustomEvent<FocusProjectDetail>(EXPLORER_EVENTS.FOCUS_PCA_NODE, {
      detail,
    })
  );
}
