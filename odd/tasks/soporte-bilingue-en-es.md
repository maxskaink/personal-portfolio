# Soporte Bilingüe (EN / ES) y Sincronización de Datos

## Visión y alcance

Habilitar el portafolio personal en **inglés (idioma por defecto en `/`)** y **español (en `/es/`)** mediante generación estática en Astro, sincronizando ambos conjuntos de datos desde `docs/` hacia `data/` y manteniendo estrictamente la arquitectura Atomic Design + Vertical Slicing.

## Requerimientos clave

- Sincronizar `perfil_tecnico.{en,es}.json` y `proyectos.{en,es}.json` desde `docs/` a `data/` con validación sintáctica y de consistencia de IDs.
- Eliminar las copias legacy sin sufijo de idioma (`data/perfil_tecnico.json`, `data/proyectos.json`).
- Configurar i18n nativo en Astro (`defaultLocale: "en"`, `prefixDefaultLocale: false`).
- Exponer selector estático `EN / ES` en `SiteHeader` sin dependencias JS adicionales.
- Localizar todos los repositorios y secciones de las 5 features (`profile`, `domains`, `projects`, `pca-explorer`, `credentials`), incluyendo el cruce de textos localizados por `id` sobre la geometría compartida de `data/proyectos_3d.json`.

## Checklist de tareas

- [x] Actualizar `scripts/sync_portfolio_data.mjs` y `scripts/generar_embeddings_pca.py` para archivos `.en.json` y `.es.json`.
- [x] Ejecutar sincronización desde `docs/` hacia `data/` y eliminar archivos legacy.
- [x] Actualizar `odd/architecture.md` con el flujo bilingüe y `shared/i18n/`.
- [x] Configurar `i18n` en `frontend/astro.config.mjs` y crear `frontend/src/shared/i18n/`.
- [x] Actualizar `BaseLayout.astro`, `SiteHeader.astro` (con selector `EN / ES`) y `SiteFooter.astro`.
- [x] Localizar repositorios y UI de `profile`, `domains`, `projects`, `pca-explorer` y `credentials`.
- [x] Actualizar `frontend/src/pages/index.astro` (inglés) y crear `frontend/src/pages/es/index.astro` (español).
- [x] Verificar con `npm run check`, `npm run build` y revisión del HTML generado en `dist/index.html` y `dist/es/index.html`.

## Criterios de verificación

1. `cd frontend && npm run sync:data` sincroniza y valida los 4 JSONs bilingües sin errores.
2. `cd frontend && npm run check` finaliza con 0 errores.
3. `cd frontend && ASTRO_TELEMETRY_DISABLED=1 npm run build` genera `dist/index.html` (`lang="en"`) y `dist/es/index.html` (`lang="es"`).
4. Todas las secciones, etiquetas de autoría y el visor PCA 3D muestran textos en el idioma correspondiente sin mezcla de idiomas.
