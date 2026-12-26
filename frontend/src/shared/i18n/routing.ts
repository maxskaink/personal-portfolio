import type { NavItem } from "../ui/organisms/SiteHeader.astro";
import { DEFAULT_LOCALE, type Locale } from "./types";

export function getLocalePath(locale: Locale): string {
  return locale === DEFAULT_LOCALE ? "/" : `/${locale}/`;
}

export function getAlternateLocale(locale: Locale): Locale {
  return locale === "en" ? "es" : "en";
}

export interface SiteChromeCopy {
  titleSuffix: string;
  navAriaLabel: string;
  langSwitcherAriaLabel: string;
  footerNote: string;
  navItems: NavItem[];
}

export const SITE_CHROME_COPY: Record<Locale, SiteChromeCopy> = {
  en: {
    titleSuffix: "Portfolio",
    navAriaLabel: "Primary navigation",
    langSwitcherAriaLabel: "Language selector",
    footerNote: "Systems Engineering · Astro · Static-First",
    navItems: [
      { label: "Home", href: "#inicio" },
      { label: "Domains", href: "#dominios" },
      { label: "3D Map", href: "#mapa-3d" },
      { label: "Projects", href: "#proyectos" },
      { label: "Credentials", href: "#trayectoria" },
      { label: "Contact", href: "#contacto" },
    ],
  },
  es: {
    titleSuffix: "Portafolio",
    navAriaLabel: "Navegación principal",
    langSwitcherAriaLabel: "Selector de idioma",
    footerNote: "Ingeniería de Sistemas · Astro · Static-First",
    navItems: [
      { label: "Inicio", href: "#inicio" },
      { label: "Dominios", href: "#dominios" },
      { label: "Mapa 3D", href: "#mapa-3d" },
      { label: "Proyectos", href: "#proyectos" },
      { label: "Trayectoria", href: "#trayectoria" },
      { label: "Contacto", href: "#contacto" },
    ],
  },
};
