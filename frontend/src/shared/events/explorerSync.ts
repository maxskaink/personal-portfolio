export const EXPLORER_EVENTS = {
  FILTER_DOMAIN: "portfolio:filter-domain",
} as const;

export interface FilterDomainDetail {
  domainId: string;
  source?: "domains" | "projects";
}

export function emitFilterDomain(detail: FilterDomainDetail): void {
  window.dispatchEvent(
    new CustomEvent<FilterDomainDetail>(EXPLORER_EVENTS.FILTER_DOMAIN, {
      detail,
    })
  );
}
