# Portafolio Personal

Portafolio personal de **Miguel Ángel Calambas Vivas**, construido con **Astro** y **TypeScript** bajo un enfoque *static-first*, alimentado desde archivos JSON versionados y preparado para despliegue en **AWS Amplify Hosting**.

## Estructura del repositorio

```text
portafolio-personal/
├── frontend/     # Aplicación web (Astro + TypeScript)
├── data/         # Datos estructurados del portafolio (perfil, proyectos y coordenadas 3D)
├── scripts/      # Scripts de sincronización de datos y generación de embeddings/PCA
├── infra/        # Scripts de infraestructura y despliegue en AWS Amplify
├── notebooks/    # Notebooks exploratorios y de visualización
├── odd/          # Documentación de arquitectura y seguimiento de tareas
└── amplify.yml   # Configuración de build para AWS Amplify Hosting
```

## Desarrollo local

Requisitos: **Node.js 18+** y **npm**.

```bash
cd frontend
npm install
npm run dev
```

Otros comandos útiles dentro de `frontend/`:

- `npm run build`: genera la compilación estática de producción en `frontend/dist/`.
- `npm run preview`: previsualiza el build de producción en local.
- `npm run check`: ejecuta la verificación de tipos de Astro y TypeScript.
- `npm run sync:data`: sincroniza los datos JSON locales hacia `data/`.

## Arquitectura

Para conocer la organización del frontend (*Atomic Design* + *Vertical Slicing*) y las reglas del proyecto, consulta [`odd/architecture.md`](odd/architecture.md).
