# Explorador Unificado de Proyectos y Constelación PCA 3D

## Visión y alcance

Fusionar las secciones previamente separadas de **Constelación PCA 3D** (`features/pca-explorer/`) y **Proyectos** (`features/projects/`) en una única sección interactiva (`02 · Proyectos y constelación PCA 3D`, `#proyectos`) dentro de `frontend/src/features/projects/`, eliminando la duplicación de filtros y resúmenes y elevando la profundidad de la ficha técnica del proyecto seleccionado.

## Requerimientos clave

1. **Layout unificado estilo explorador (banda `dark`, `#proyectos`):**
   - Barra superior única: filtros por dominio con contadores + controles del mapa (`Conexiones`, `Centrar`).
   - Desktop: split 2 columnas — lista scrolleable de los 13 proyectos (~32%) a la izquierda; columna derecha (~68%) con Canvas PCA 3D ancho arriba (~360px) y ficha técnica rica en 2 sub-columnas debajo.
   - Interacción viva: click en lista o nodo selecciona el proyecto y orienta la vista; hover en una fila de la lista resalta su nodo en el mapa 3D; vecinos semánticos clicables saltan al proyecto vecino.
   - Ficha técnica rica: resumen completo (sin truncar), logros (`metricas_o_logros`), contribución propia (`contribucion_propia`), desplegable `<details>` para `Decisiones técnicas` (`decisiones_tomadas`), stack completo, vecinos semánticos y todos los enlaces.
   - Móvil: apilado limpio (`filtros` → `canvas 3D 280px` → `ficha del proyecto` → `lista compacta seleccionable`).
2. **Ritmo alternado perfecto en 5 secciones:**
   - `Hero` (`dark`) → `01 · Dominios` (`light`) → `02 · Proyectos & PCA 3D` (`dark`) → `03 · Formación` (`light`) → `04 · Contacto` (`dark` con bloque verde sólido).
3. **Arquitectura (`AGENTS.md`):**
   - Consolidar en `frontend/src/features/projects/` y eliminar `frontend/src/features/pca-explorer/`.
   - Sincronización `domains` → `projects` vía `shared/events/explorerSync.ts` sin imports cruzados.
   - 100% bilingüe (`/` y `/es/`) y Static-First.

## Checklist de tareas

- [x] Definir árbol de decisiones con el usuario y crear este documento ODD.
- [x] Simplificar `shared/events/explorerSync.ts` y actualizar navegación a 5 ítems en `shared/i18n/routing.ts`.
- [x] Consolidar datos y tipos PCA 3D + proyectos completos en `features/projects/types.ts` y `features/projects/data/projects.repository.ts`.
- [x] Implementar la vista unificada en `features/projects/ui/ProjectsSection.astro` (split desktop, hover/click sincronizado, ficha rica con `<details>` de decisiones técnicas, apilado móvil).
- [x] Ajustar bandas `dark`/`light`, numeración (`01`..`04`) y enlaces en `HeroProfile.astro`, `DomainsSection.astro`, `CredentialsSection.astro` y `ContactSection.astro`.
- [x] Eliminar `features/pca-explorer/` y `ProjectCard.astro`, actualizar `pages/index.astro`, `pages/es/index.astro` y `odd/architecture.md`.
- [x] Verificar con `npm run check`, `npm run build` y validación HTML EN/ES.

## Criterios de verificación

- `npm run check` en `frontend/` pasa con 0 errores, 0 advertencias y 0 hints.
- `npm run build` genera `/index.html` y `/es/index.html`.
- Existen exactamente 5 secciones con alternancia `dark` → `light` → `dark` → `light` → `dark`, los 13 proyectos cargados en el explorador unificado, y cero referencias a `pca-explorer` o `#mapa-3d`.
