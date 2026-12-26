# Arquitectura del Proyecto — Portafolio Personal

Este documento define las decisiones arquitectónicas del repositorio y las reglas que deben respetarse al agregar o modificar funcionalidades.

---

## 1. Estructura general del repositorio

El repositorio separa claramente responsabilidades en la raíz para permitir convivir el frontend, pipelines de datos, notebooks y futuros módulos backend/cloud (ej. AWS Amplify Gen2 / CDK):

```text
portafolio-personal/
├── amplify.yml          # Build spec de AWS Amplify Hosting para frontend/ (con acceso a data/)
├── data/                # Fuente de datos versionada y reproducible (JSONs consumidos por frontend/scripts)
├── docs -> <Obsidian>   # Symlink local de edición personal (ignorado en Git; NUNCA importar en build)
├── frontend/            # Aplicación web en Astro + TypeScript
├── infra/               # Infraestructura y despliegue AWS Amplify con @aws-sdk/client-amplify (TypeScript)
├── notebooks/           # Notebooks exploratorios y de visualización (Jupyter)
├── odd/                 # Documentación ODD (arquitectura y seguimiento de tareas)
└── scripts/             # Scripts de procesamiento y sincronización de datos
```

### Flujo de datos

```text
docs/*.{en,es}.json (Obsidian local)
   │  node scripts/sync_portfolio_data.mjs   (o npm run sync:data en frontend/)
   ▼
data/*.json (versionado en Git: perfil_tecnico.{en,es}.json, proyectos.{en,es}.json, proyectos_3d.json)
   │
   ▼
frontend/src/features/<feature>/data/*.repository.ts
```

> **Regla:** El build de `frontend/` nunca debe depender de `docs/`. Todo consumo de datos se hace desde `data/` a través del alias `@data/*`.

---

## 2. Arquitectura Frontend: Astro + Atomic Design + Vertical Slicing

El proyecto en `frontend/` combina:
- **Atomic Design** para la capa compartida de interfaz (`src/shared/`), Templates (`src/shared/layouts/`) y Pages (`src/pages/`).
- **Vertical Slicing por feature** (`src/features/<feature>/`) para encapsular datos, tipos y componentes de negocio por dominio funcional.

```text
frontend/src/
├── shared/
│   ├── i18n/                 # Contrato Locale ("en" | "es"), rutas y textos compartidos
│   ├── styles/
│   │   ├── tokens.css        # Design tokens (paleta, tipografía, espaciado, bordes)
│   │   ├── reset.css         # Reset moderno ligero
│   │   └── global.css        # Contenedor, ritmo vertical y utilidades mínimas
│   ├── ui/
│   │   ├── atoms/            # Primitivos indivisibles (Heading, Tag, ActionLink, Divider)
│   │   ├── molecules/        # Composición simple (SectionHeader, CardFrame, TagList)
│   │   └── organisms/        # Bloques globales (SiteHeader, SiteFooter)
│   └── layouts/              # Templates (BaseLayout.astro)
│
├── features/
│   ├── profile/              # Presentación personal, resumen y contacto
│   ├── domains/              # 6 dominios técnicos y capacidades
│   ├── projects/             # Catálogo y proyectos destacados
│   ├── credentials/          # Formación académica, idiomas y certificaciones
│   └── pca-explorer/         # Slot reservado para visualización 3D de data/proyectos_3d.json
│
└── pages/
    ├── index.astro           # Página principal en inglés (default)
    └── es/
        └── index.astro       # Página en español (/es/)
```

### Reglas de dependencia (obligatorias)

1. **Aislamiento entre features:** `features/<A>` no puede importar desde `features/<B>`. Si un elemento visual es reutilizado por dos features, se mueve a `shared/ui/`.
2. **Dirección estricta en Atomic Design:**
   - `shared/ui/atoms` → solo CSS/tokens/tipos.
   - `shared/ui/molecules` → puede importar `atoms`.
   - `shared/ui/organisms` → puede importar `atoms` y `molecules`.
   - `shared/layouts` → puede importar `shared/ui/*` y `shared/styles/*`.
3. **Componentes específicos de dominio:** Viven en `features/<feature>/ui/` junto a su `data/` y `types.ts`.
4. **Páginas delgadas:** `src/pages/*` solo selecciona un layout (Template) y ensambla organismos de `features/*/ui`.
5. **Aliases TypeScript:**
   - `@shared/*` → `frontend/src/shared/*`
   - `@features/*` → `frontend/src/features/*`
   - `@data/*` → `data/*` (en la raíz del repositorio)
6. **Static-First:** Usar `.astro` sin JS en cliente por defecto; añadir islas interactivas únicamente donde haya interactividad real (ej. futuro visor 3D en `pca-explorer`).

---

## 3. Dirección visual base: Papel Mineral

Los estilos se gobiernan mediante tokens en `frontend/src/shared/styles/tokens.css`, lo que permite evolucionar color, tipografía y textura sin tocar la estructura de componentes. La base inicial explora una estética **moderna con carácter rústico/editorial ("Papel Mineral")**: superficies cálidas tipo papel/lino crudo, tinta carbón, trazos técnicos finos y acentos orgánicos sobrios.
