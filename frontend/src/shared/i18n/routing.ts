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
    footerNote: "Engineering Notebook · Astro · Mineral Paper",
    navItems: [
      { label: "Home", href: "#inicio" },
      { label: "Domains", href: "#dominios" },
      { label: "Projects", href: "#proyectos" },
      { label: "3D Map", href: "#mapa-3d" },
      { label: "Credentials", href: "#trayectoria" },
      { label: "Contact", href: "#contacto" },
    ],
  },
  es: {
    titleSuffix: "Portafolio",
    navAriaLabel: "Navegación principal",
    langSwitcherAriaLabel: "Selector de idioma",
    footerNote: "Cuaderno de Ingeniería · Astro · Papel Mineral",
    navItems: [
      { label: "Inicio", href: "#inicio" },
      { label: "Dominios", href: "#dominios" },
      { label: "Proyectos", href: "#proyectos" },
      { label: "Mapa 3D", href: "#mapa-3d" },
      { label: "Trayectoria", href: "#trayectoria" },
      { label: "Contacto", href: "#contacto" },
    ],
  },
};
