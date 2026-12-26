# Tarea ODD: Base Frontend del Portafolio en Astro

## Visión y alcance

Construir la base estructural del frontend del portafolio personal en `frontend/` usando **Astro + TypeScript**, aplicando **Atomic Design** en la capa compartida y **Vertical Slicing por feature** para los dominios funcionales.

En esta iteración vamos de lo general a lo específico:
- Mostrar una vista general clara del portafolio: perfil personal, dominios técnicos, proyectos destacados y catálogo resumido, formación/certificaciones y contacto.
- Dejar preparado el slice arquitectónico `pca-explorer` conectado al contrato de `data/proyectos_3d.json` (sin desarrollar aún la visualización 3D).
- Establecer un sistema de design tokens con una dirección base **Papel Mineral** (moderna con carácter rústico/editorial), fácil de refinar en siguientes iteraciones.
- Documentar las reglas arquitectónicas en `AGENTS.md` y `odd/architecture.md` para preservar consistencia en futuras tareas.

## Requerimientos clave

- Proyecto Astro aislado en `frontend/` (dejando la raíz libre para futuros módulos/backend).
- Datos sincronizados desde `docs/` hacia `data/` mediante `scripts/sync_portfolio_data.mjs` (`npm run sync:data`), sin dependencias directas hacia el symlink `docs/` en tiempo de build.
- Arquitectura estricta: `shared/ui/{atoms,molecules,organisms}`, `shared/layouts`, `shared/styles`, `features/<feature>/{data,types.ts,ui}`, `pages/`.
- Cero imports cruzados entre features.
- `AGENTS.md` actualizado localmente (sin rastrear en Git) y `odd/architecture.md` versionado en Git.

## Checklist de tareas

- [x] Actualizar `AGENTS.md` con reglas de Astro + Atomic Design + Vertical Slicing.
- [x] Crear `odd/architecture.md` y `odd/tasks/frontend-astro-base.md`.
- [x] Actualizar `.gitignore` para cubrir `.astro/`.
- [x] Crear `scripts/sync_portfolio_data.mjs` y sincronizar `docs/perfil_tecnico.json` y `docs/proyectos.json` a `data/`.
- [x] Inicializar `frontend/` (`package.json`, `astro.config.mjs`, `tsconfig.json`) e instalar dependencias.
- [x] Implementar capa compartida (`shared/styles` con base Papel Mineral, `shared/ui/{atoms,molecules,organisms}`, `shared/layouts/BaseLayout.astro`).
- [x] Implementar features por Vertical Slicing (`profile`, `domains`, `projects`, `credentials`, `pca-explorer`).
- [x] Componer `frontend/src/pages/index.astro`.
- [x] Verificar con `npm run sync:data`, `npm run check` y `npm run build` en `frontend/`.

## Criterios de verificación

1. `node scripts/sync_portfolio_data.mjs` genera `data/perfil_tecnico.json` y `data/proyectos.json` válidos.
2. `npm run check` en `frontend/` termina con 0 errores.
3. `npm run build` en `frontend/` genera `frontend/dist/index.html` sin errores y sin leer desde `docs/`.
4. No existen imports cruzados entre carpetas dentro de `frontend/src/features/`.
5. `git status` mantiene `AGENTS.md` fuera de seguimiento y `docs` ignorado.
