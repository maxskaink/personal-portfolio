# Metodología ODD (Organic Driven Development)

1. **Clasificación de tareas:**
   - **Tareas pequeñas** (cambios obvios, riesgo nulo, arreglos rápidos): Resuélvelas directamente sin crear archivos de documentación ni planes externos. Deja la justificación técnica en el mensaje del commit de Git.
   - **Tareas grandes** (nuevas funcionalidades, arquitectura, múltiples módulos): Crea un único documento de seguimiento en `odd/tasks/<nombre-feature>.md`.

2. **Estructura del documento en `odd/tasks/`:**
   - Visión y alcance
   - Requerimientos clave
   - Checklist de tareas (actualízalo a medida que avanzas)
   - Criterios de verificación

3. **Regla de oro:** Antes de escribir código en una tarea grande, lee o actualiza el archivo en `odd/tasks/` para mantener el estado persistente y evitar la pérdida de contexto.

---

# Arquitectura del Repositorio y Frontend (`frontend/`)

El repositorio está organizado por responsabilidades de primer nivel (`frontend/`, `data/`, `scripts/`, `notebooks/`, `odd/`) para permitir coexistencia con futuros servicios backend o infraestructura (por ejemplo AWS Amplify Gen2 / CDK).

## Frontend en Astro: Atomic Design + Vertical Slicing por Feature

Todo el código frontend vive en `frontend/` y **DEBE** respetar estrictamente la arquitectura documentada en `odd/architecture.md`:

```text
frontend/src/
├── shared/                   # Capa transversal (sin lógica de negocio de una feature)
│   ├── ui/                   # Atomic Design global (Design System puro)
│   │   ├── atoms/            # Primitivos indivisibles (Heading, Tag, ActionLink, Divider)
│   │   ├── molecules/        # Combinaciones reutilizables (SectionHeader, CardFrame, TagList)
│   │   └── organisms/        # Bloques estructurales globales (SiteHeader, SiteFooter)
│   ├── layouts/              # Templates (BaseLayout.astro)
│   └── styles/               # Tokens CSS y estilos base (tokens.css, reset.css, global.css)
│
├── features/                 # Vertical Slicing por dominio funcional
│   └── <feature>/
│       ├── data/             # Repositorios/adaptadores tipados desde data/*.json
│       ├── types.ts          # Contratos TypeScript de la feature
│       └── ui/               # Componentes propios del dominio (.astro / islas)
│
└── pages/                    # Atomic Design: Pages (composición fina de Templates + Features)
```

### Reglas estrictas para agentes

1. **Sin imports cruzados entre features:** Un archivo en `frontend/src/features/<A>/` **NUNCA** debe importar archivos internos de `frontend/src/features/<B>/`. Si un componente visual se reutiliza entre features, promuévelo a `frontend/src/shared/ui/`.
2. **Jerarquía Atomic Design en `shared/ui/`:**
   - `atoms/` no importan de `molecules/`, `organisms/` ni `features/`.
   - `molecules/` solo importan de `atoms/`.
   - `organisms/` solo importan de `atoms/` y `molecules/`.
3. **Componentes de dominio dentro de su slice:** Organismos o moléculas específicos de un dominio (ej. `ProjectCard`, `DomainCard`, `PcaTeaserSection`) viven en `frontend/src/features/<feature>/ui/`, nunca en `shared/ui/`.
4. **Páginas delgadas:** `frontend/src/pages/` solo compone layouts (`@shared/layouts/*`) y secciones de features (`@features/*/ui/*`), sin lógica de transformación de datos.
5. **Fuente de datos reproducible:** El frontend lee siempre desde `data/*.json` (versionado en Git), **nunca** directamente desde `docs/` (symlink local a Obsidian). Para actualizar datos desde `docs/`, usar `npm run sync:data` dentro de `frontend/` (o `node scripts/sync_portfolio_data.mjs`).
6. **Static-First:** Priorizar componentes `.astro` con 0 JS en cliente; introducir islas interactivas únicamente cuando una feature lo requiera (ej. futura visualización 3D en `features/pca-explorer/`).
