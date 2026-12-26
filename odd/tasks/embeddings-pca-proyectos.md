# Pipeline de Embeddings y PCA 3D para Proyectos y Dominios Técnicos

## Visión y alcance
Construir un pipeline reproducible en Python (`uv`) que lea la información estructurada de `docs/proyectos.json` (24 proyectos) y `docs/perfil_tecnico.json` (6 dominios técnicos), genere embeddings semánticos multilingües locales mediante `sentence-transformers` (`paraphrase-multilingual-MiniLM-L12-v2`) y reduzca la dimensionalidad a 3 dimensiones mediante PCA.

El resultado final se persistirá en `data/proyectos_3d.json`, listo para ser consumido directamente por el frontend del portafolio sin necesidad de ejecutar modelos de ML en el navegador ni en tiempo de compilación web.

## Requerimientos clave
1. **Entradas:** `docs/proyectos.json` y `docs/perfil_tecnico.json` (complementando el detalle de cada proyecto con los dominios técnicos definidos en el perfil).
2. **Modelo de embeddings:** `sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2` (384 dimensiones, multilingüe español/inglés, ejecución local vía `uv` sin API keys).
3. **Proyección 3D (PCA):**
   - Ajustar PCA (`n_components=3`) sobre los embeddings L2-normalizados de los 24 proyectos.
   - Proyectar tanto los 24 proyectos como los 6 dominios técnicos en el mismo espacio 3D.
   - Entregar coordenadas normalizadas a `[-1, 1]` (preservando relación de aspecto) y coordenadas PCA originales.
4. **Enriquecimiento para el portafolio:**
   - Metadatos clave de cada proyecto (id, nombre, fecha, estado, categoría, destacado, resumen, tecnologías, decisiones, contribución, métricas, links).
   - Dominios explícitos (`perfil_tecnico.json`), `dominio_principal`, similitud coseno contra los 6 dominios y top-3 proyectos vecinos más cercanos (en el espacio de embeddings original).
   - Metadatos globales del modelo y varianza explicada por componente (PC1, PC2, PC3 y total).
5. **Reproducibilidad:** Script autocontenido en `scripts/generar_embeddings_pca.py` con dependencias declaradas en cabecera PEP 723 (`uv run`).

## Checklist de tareas
- [x] Definir arquitectura, modelo de embeddings y estructura de salida con el usuario.
- [x] Crear script `scripts/generar_embeddings_pca.py`.
- [x] Ejecutar pipeline con `uv run` y generar `data/proyectos_3d.json`.
- [x] Verificar integridad de datos (24 proyectos, 6 dominios, coordenadas sin NaN, varianza explicada y coherencia semántica de agrupaciones).
- [x] Crear notebook interactivo de visualización 3D en `notebooks/visualizar_proyectos_3d.ipynb`.

## Resultados verificados
- **Modelo:** `sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2` (384 dimensiones -> PCA 3D).
- **Varianza explicada:** PC1 = `14.22%`, PC2 = `9.78%`, PC3 = `8.36%` (Total = `32.36%`).
- **Cobertura:** 24 proyectos (10 destacados) y 6 dominios técnicos proyectados al mismo espacio 3D normalizado en `[-1, 1]`.
- **Nota de dominio inferido:** `semillero-ciencia-datos-gico` no aparece en `proyectos_relacionados` dentro de `docs/perfil_tecnico.json`, por lo que quedó etiquetado con `asignacion_dominio: "inferido_por_similitud"`.

## Criterios de verificación
- `data/proyectos_3d.json` existe, es JSON válido y contiene exactamente 24 proyectos y 6 dominios técnicos.
- Todas las coordenadas 3D (`x`, `y`, `z`) son finitas y las normalizadas están dentro de `[-1, 1]`.
- Los proyectos vecinos y similitudes con dominios reflejan coherencia técnica (ej. proyectos de C/bajo nivel agrupados entre sí, proyectos LLM/IA cerca de `ia-sistemas-llm`, etc.).
- El script puede re-ejecutarse de forma determinista (`uv run scripts/generar_embeddings_pca.py`).
