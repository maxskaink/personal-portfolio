# Identidad Visual "Grilla Suiza en Verde Bosque" + Explorador Sincronizado

## Visión y alcance

Rediseñar la identidad visual y la interactividad del portafolio bilingüe (`EN` / `ES`) para abandonar el estilo anterior (*Papel Mineral*) y adoptar una estética **Grilla Suiza Moderna en Verde Bosque**: dark-first con ritmo alternado oscuro/hueso, bloques de color verde sólido, tipografía `IBM Plex Sans` + `IBM Plex Mono`, esquinas rectas y bordes nítidos de `1px`, sin ruido ni sombras difusas.

Además, elevar la utilidad y el dinamismo del portafolio unificando los 13 proyectos en una sola grilla filtrable por dominio y conectando de forma bidireccional las secciones de **Dominios**, **Constelación PCA 3D** y **Proyectos** mediante un bus de eventos desacoplado en `shared/`.

## Requerimientos clave

1. **Sistema de diseño (tokens y superficies):**
   - Superficies alternadas mediante atributo/clase semántica `data-surface="dark"` (verde bosque `#061A15` / `#0B241E` / `#102E26`) y `data-surface="light"` (hueso `#F4F5F0` / `#FFFFFF`).
   - Acentos esmeralda mineral y salvia clara (`#2FA877` / `#8CE0B5` en oscuro; `#0F6B4B` / `#0A4D36` en claro) + bloque verde sólido (`#0F5C41` / `#0B4631`) en elementos protagonistas.
   - Tipografía `IBM Plex Sans` + `IBM Plex Mono`.
   - Geometría suiza pura (`--radius-sm: 2px`, `--radius-md: 2px`, bordes de `1px`, sin `paper-grain` SVG ni puntitos de fondo ni sombras difusas).
2. **Ritmo alternado de secciones:**
   - `Hero` (oscuro, layout asimétrico suizo con ficha técnica)
   - `01 · Dominios` (hueso, grilla suiza de 6 dominios con botón para explorar/filtrar)
   - `02 · Constelación PCA 3D` (oscuro, paleta de clústeres recalibrada para fondo oscuro + botón "Ver tarjeta del proyecto")
   - `03 · Proyectos` (hueso, 13 proyectos unificados en una sola grilla filtrable por dominio con badge `Featured`/`Destacado` y botón "Ver en mapa 3D")
   - `04 · Formación y certificaciones` (oscuro)
   - `05 · Contacto` (hueso con bloque verde sólido protagonista)
3. **Arquitectura (`AGENTS.md`):**
   - Cero imports cruzados entre features; sincronización `domains` ↔ `pca-explorer` ↔ `projects` mediante un bus de eventos DOM (`CustomEvent`) en `frontend/src/shared/events/explorerSync.ts`.
   - 100% bilingüe (`/` en inglés, `/es/` en español) y Static-First.
   - Respetar `prefers-reduced-motion`.

## Checklist de tareas

- [x] Definir árbol de decisiones de diseño con el usuario y crear este documento ODD.
- [x] Rediseñar `tokens.css`, `global.css`, `BaseLayout.astro`, `routing.ts` y átomos/moléculas/organismos en `shared/ui/` (IBM Plex Sans/Mono, superficies `dark`/`light`, geometría suiza).
- [x] Crear bus de eventos desacoplado `frontend/src/shared/events/explorerSync.ts`.
- [x] Actualizar `HeroProfile.astro`, `DomainsSection.astro`, `DomainCard.astro`, `DomainEmblem.astro`, `CredentialsSection.astro` y `ContactSection.astro` al nuevo sistema de superficies y grilla suiza.
- [x] Actualizar `PcaExplorerSection.astro` (lienzo oscuro, paleta de clústeres de alto contraste, sincronización con filtros y salto a tarjeta de proyecto).
- [x] Unificar los 13 proyectos en `ProjectsSection.astro` + `ProjectCard.astro` + `projects.repository.ts` con filtros por dominio sincronizados, badge `Featured`/`Destacado` y salto al nodo 3D.
- [x] Reordenar secciones en `pages/index.astro` y `pages/es/index.astro`, actualizar `odd/architecture.md` si aplica y verificar `npm run check` + `npm run build` + validación HTML EN/ES.

## Criterios de verificación

- `npm run check` en `frontend/` pasa con 0 errores y 0 advertencias.
- `npm run build` genera `/index.html` y `/es/index.html` correctamente.
- Ambas versiones incluyen las 6 secciones en el orden acordado, los 13 proyectos en la grilla unificada, tipografía `IBM Plex Sans`/`IBM Plex Mono`, atributos de superficie `dark`/`light`, y cero referencias residuales a `paper-grain` o `Fraunces`.
- Sin imports cruzados entre `frontend/src/features/*`.
