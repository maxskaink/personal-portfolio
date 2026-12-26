# Tarea ODD: Esencia Visual "Papel Mineral" y Constelación PCA 3D Viva

## Visión y alcance

Dotar al portafolio en `frontend/` de identidad propia bajo el concepto **Papel Mineral / Cuaderno de Ingeniería** (moderno, táctil y rústico sin excesos):
- Textura real de papel mineral (grano SVG sutil), sombras cálidas y marcas de registro en tarjetas.
- Sello/monograma SVG propio (`MC`) en cabecera y pie de página.
- 6 emblemas SVG de trazo fino hechos a medida para los 6 dominios técnicos.
- Animaciones sobrias ("tinta y papel"): trazado de líneas divisorias y revelado suave al hacer scroll con soporte `prefers-reduced-motion`.
- **Constelación PCA 3D interactiva viva** en `features/pca-explorer/` usando las coordenadas reales de los 13 proyectos y 6 dominios de `data/proyectos_3d.json` (rotación 3D por arrastre, filtro por dominio, vecinos semánticos e inspector en vivo, sin dependencias pesadas).
- Jerarquía editorial mejorada en Hero y Proyectos (ficha técnica de coordenadas y protagonismo para logros clave).

## Requerimientos clave

- Respetar estrictamente Atomic Design (`shared/ui/{atoms,molecules,organisms}`) y Vertical Slicing (`features/<feature>/*`, 0 imports cruzados).
- Mantener la carga ligera (0 librerías 3D pesadas; Canvas 2D con proyección 3D real en `features/pca-explorer/`).
- Respetar `prefers-reduced-motion` en todas las animaciones.

## Checklist de tareas

- [x] Inspeccionar dataset actualizado (`data/proyectos_3d.json`: 13 proyectos, 6 dominios, 43.62% varianza).
- [x] Actualizar `tokens.css`, `global.css`, `BaseLayout.astro` (textura de grano mineral + `IntersectionObserver` para animaciones sobrias).
- [x] Crear átomo `BrandMark.astro` (sello `MC`) e integrarlo en `SiteHeader` y `SiteFooter`.
- [x] Mejorar `CardFrame.astro` y `SectionHeader.astro` con esquinas de registro y micro-interacción táctil.
- [x] Crear `DomainEmblem.astro` con los 6 emblemas SVG a medida e integrarlo en `DomainCard.astro`.
- [x] Dar vida a `features/pca-explorer/` con `PcaConstellation.astro` (rotación 3D, filtros por dominio, vecinos semánticos e inspector).
- [x] Enriquecer `HeroProfile.astro`, `ProjectCard.astro` y `ProjectsSection.astro` con jerarquía editorial y logros destacados.
- [x] Validar con `astro check`, `astro build` y verificación de aislamiento entre features.

## Criterios de verificación

1. `npm --prefix frontend run check` termina con 0 errores y 0 warnings.
2. `npm --prefix frontend run build` genera `frontend/dist/index.html` sin errores.
3. 0 imports cruzados entre carpetas dentro de `frontend/src/features/`.
4. Todas las animaciones se desactivan limpiamente con `prefers-reduced-motion: reduce`.
