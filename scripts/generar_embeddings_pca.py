# /// script
# requires-python = ">=3.11"
# dependencies = [
#     "numpy>=1.26",
#     "scikit-learn>=1.5",
#     "sentence-transformers>=3.0",
#     "torch>=2.2",
# ]
#
# [[tool.uv.index]]
# name = "pytorch-cpu"
# url = "https://download.pytorch.org/whl/cpu"
# explicit = true
#
# [tool.uv.sources]
# torch = { index = "pytorch-cpu" }
# ///

"""Genera embeddings semánticos multilingües y proyección PCA 3D para el portafolio.

Lee `data/proyectos.en.json` y `data/perfil_tecnico.en.json`, calcula embeddings con
`sentence-transformers`, ajusta un modelo PCA de 3 componentes sobre los proyectos
y proyecta tanto los proyectos como los dominios técnicos en el mismo espacio 3D.

Uso:
    uv run scripts/generar_embeddings_pca.py
"""

from __future__ import annotations

import argparse
import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import numpy as np
from sentence_transformers import SentenceTransformer
from sklearn.decomposition import PCA

DEFAULT_MODEL = "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2"
ROOT_DIR = Path(__file__).resolve().parent.parent


def build_project_text(proyecto: dict[str, Any]) -> str:
    """Construye el texto semántico enriquecido de un proyecto para el embedding."""
    partes: list[str] = [
        f"Proyecto: {proyecto.get('nombre', '')}",
        f"Categoría: {proyecto.get('categoria', '')}",
        f"Resumen: {proyecto.get('resumen_proyecto', '')}",
    ]

    tecnologias = proyecto.get("tecnologias_usadas") or []
    if tecnologias:
        partes.append(f"Tecnologías: {', '.join(tecnologias)}")

    decisiones = proyecto.get("decisiones_tomadas") or []
    if decisiones:
        partes.append(f"Decisiones técnicas: {' '.join(decisiones)}")

    contribucion = proyecto.get("contribucion_propia")
    if contribucion:
        partes.append(f"Contribución: {contribucion}")

    return "\n".join(partes)


def build_domain_text(dominio: dict[str, Any]) -> str:
    """Construye el texto semántico de un dominio técnico para el embedding."""
    partes: list[str] = [
        f"Dominio técnico: {dominio.get('nombre', '')}",
        f"Resumen: {dominio.get('resumen', '')}",
    ]

    capacidades = dominio.get("que_soy_capaz_de_hacer") or []
    if capacidades:
        partes.append(f"Capacidades: {' '.join(capacidades)}")

    tecnologias = dominio.get("tecnologias_clave") or []
    if tecnologias:
        partes.append(f"Tecnologías clave: {', '.join(tecnologias)}")

    return "\n".join(partes)


def coords_dict(vec: np.ndarray, decimals: int = 6) -> dict[str, float]:
    """Convierte un vector 3D en un diccionario {x, y, z} redondeado."""
    return {
        "x": round(float(vec[0]), decimals),
        "y": round(float(vec[1]), decimals),
        "z": round(float(vec[2]), decimals),
    }


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Genera embeddings + PCA 3D de proyectos y dominios técnicos."
    )
    parser.add_argument(
        "--proyectos",
        type=Path,
        default=ROOT_DIR / "data" / "proyectos.en.json",
        help="Ruta al archivo proyectos.<locale>.json",
    )
    parser.add_argument(
        "--perfil",
        type=Path,
        default=ROOT_DIR / "data" / "perfil_tecnico.en.json",
        help="Ruta al archivo perfil_tecnico.<locale>.json",
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=ROOT_DIR / "data" / "proyectos_3d.json",
        help="Ruta de salida para el JSON procesado",
    )
    parser.add_argument(
        "--model",
        type=str,
        default=DEFAULT_MODEL,
        help="Modelo de Sentence-Transformers a utilizar",
    )
    parser.add_argument(
        "--top-k-vecinos",
        type=int,
        default=3,
        help="Número de proyectos vecinos más cercanos a incluir por proyecto",
    )
    args = parser.parse_args()

    proyectos_data = json.loads(args.proyectos.read_text(encoding="utf-8"))
    perfil_data = json.loads(args.perfil.read_text(encoding="utf-8"))

    proyectos: list[dict[str, Any]] = proyectos_data["proyectos"]
    dominios: list[dict[str, Any]] = perfil_data["dominios_tecnicos"]

    # Mapeo inverso: project_id -> lista de domain_ids explícitos desde perfil_tecnico.json
    proyecto_a_dominios: dict[str, list[str]] = {p["id"]: [] for p in proyectos}
    for dominio in dominios:
        for pid in dominio.get("proyectos_relacionados", []):
            if pid in proyecto_a_dominios:
                proyecto_a_dominios[pid].append(dominio["id"])

    textos_proyectos = [build_project_text(p) for p in proyectos]
    textos_dominios = [build_domain_text(d) for d in dominios]

    print(f"Cargando modelo de embeddings: {args.model}")
    model = SentenceTransformer(args.model, device="cpu")

    print(
        f"Generando embeddings para {len(proyectos)} proyectos y {len(dominios)} dominios..."
    )
    emb_proyectos = np.asarray(
        model.encode(textos_proyectos, normalize_embeddings=True, show_progress_bar=False),
        dtype=np.float64,
    )
    emb_dominios = np.asarray(
        model.encode(textos_dominios, normalize_embeddings=True, show_progress_bar=False),
        dtype=np.float64,
    )

    # Ajustar PCA 3D sobre los proyectos y transformar proyectos + dominios al mismo espacio
    pca = PCA(n_components=3, random_state=42)
    pca_proyectos = pca.fit_transform(emb_proyectos)
    pca_dominios = pca.transform(emb_dominios)

    # Normalización uniforme a [-1, 1] preservando relación de aspecto entre ejes
    todos_pca = np.vstack([pca_proyectos, pca_dominios])
    max_abs = float(np.max(np.abs(todos_pca)))
    escala = max_abs if max_abs > 0 else 1.0

    norm_proyectos = pca_proyectos / escala
    norm_dominios = pca_dominios / escala

    # Similitudes coseno en el espacio original de embeddings (ya normalizados L2)
    sim_proyecto_dominio = emb_proyectos @ emb_dominios.T  # (N_proj, N_dom)
    sim_proyecto_proyecto = emb_proyectos @ emb_proyectos.T  # (N_proj, N_proj)

    # Mapa rápido de posición normalizada por proyecto para calcular centroides de dominio
    norm_por_id = {p["id"]: norm_proyectos[i] for i, p in enumerate(proyectos)}
    raw_por_id = {p["id"]: pca_proyectos[i] for i, p in enumerate(proyectos)}

    proyectos_out: list[dict[str, Any]] = []
    for i, proyecto in enumerate(proyectos):
        pid = proyecto["id"]
        dominios_explicitos = proyecto_a_dominios.get(pid, [])

        similitudes_dom = {
            dominios[j]["id"]: round(float(sim_proyecto_dominio[i, j]), 4)
            for j in range(len(dominios))
        }

        # Dominio principal: si tiene dominios explícitos, el de mayor similitud entre ellos;
        # si no está listado explícitamente, el dominio con mayor similitud semántica.
        if dominios_explicitos:
            dominio_principal = max(
                dominios_explicitos, key=lambda did: similitudes_dom[did]
            )
            asignacion_dominio = "explicito"
        else:
            dominio_principal = max(similitudes_dom, key=lambda did: similitudes_dom[did])
            asignacion_dominio = "inferido_por_similitud"

        # Vecinos más cercanos en el espacio de embeddings original
        sims_vecinos = sim_proyecto_proyecto[i].copy()
        sims_vecinos[i] = -np.inf
        top_indices = np.argsort(sims_vecinos)[::-1][: args.top_k_vecinos]
        vecinos = [
            {
                "id": proyectos[idx]["id"],
                "nombre": proyectos[idx]["nombre"],
                "similitud": round(float(sims_vecinos[idx]), 4),
            }
            for idx in top_indices
        ]

        proyectos_out.append(
            {
                "id": pid,
                "nombre": proyecto["nombre"],
                "fecha": proyecto.get("fecha"),
                "estado": proyecto.get("estado"),
                "categoria": proyecto.get("categoria"),
                "tipo_autoria": proyecto.get("tipo_autoria"),
                "destacado": bool(proyecto.get("destacado", False)),
                "dominio_principal": dominio_principal,
                "asignacion_dominio": asignacion_dominio,
                "dominios": dominios_explicitos if dominios_explicitos else [dominio_principal],
                "similitud_dominios": similitudes_dom,
                "coordenadas": coords_dict(norm_proyectos[i]),
                "coordenadas_pca": coords_dict(pca_proyectos[i]),
                "vecinos_cercanos": vecinos,
                "resumen_proyecto": proyecto.get("resumen_proyecto"),
                "tecnologias_usadas": proyecto.get("tecnologias_usadas", []),
                "decisiones_tomadas": proyecto.get("decisiones_tomadas", []),
                "contribucion_propia": proyecto.get("contribucion_propia"),
                "metricas_o_logros": proyecto.get("metricas_o_logros", []),
                "links_de_interes": proyecto.get("links_de_interes", []),
            }
        )

    dominios_out: list[dict[str, Any]] = []
    for j, dominio in enumerate(dominios):
        did = dominio["id"]
        relacionados = [
            pid for pid in dominio.get("proyectos_relacionados", []) if pid in norm_por_id
        ]
        # También incluimos proyectos cuyo dominio_principal haya sido inferido a este dominio
        asignados = [p["id"] for p in proyectos_out if did in p["dominios"]]

        if relacionados:
            centroide_norm = np.mean([norm_por_id[pid] for pid in relacionados], axis=0)
            centroide_raw = np.mean([raw_por_id[pid] for pid in relacionados], axis=0)
        else:
            centroide_norm = norm_dominios[j]
            centroide_raw = pca_dominios[j]

        dominios_out.append(
            {
                "id": did,
                "nombre": dominio["nombre"],
                "resumen": dominio.get("resumen"),
                "tecnologias_clave": dominio.get("tecnologias_clave", []),
                "que_soy_capaz_de_hacer": dominio.get("que_soy_capaz_de_hacer", []),
                "proyectos_relacionados": relacionados,
                "proyectos_asignados": asignados,
                "total_proyectos": len(asignados),
                "coordenadas": coords_dict(norm_dominios[j]),
                "coordenadas_pca": coords_dict(pca_dominios[j]),
                "centroide_proyectos": coords_dict(centroide_norm),
                "centroide_proyectos_pca": coords_dict(centroide_raw),
            }
        )

    varianza = [round(float(v), 6) for v in pca.explained_variance_ratio_]

    resultado = {
        "schema_version": "1.0.0",
        "generado_en": datetime.now(timezone.utc).isoformat(),
        "autor": proyectos_data.get("autor"),
        "fuentes": {
            "proyectos": str(args.proyectos.relative_to(ROOT_DIR))
            if args.proyectos.is_relative_to(ROOT_DIR)
            else str(args.proyectos),
            "perfil_tecnico": str(args.perfil.relative_to(ROOT_DIR))
            if args.perfil.is_relative_to(ROOT_DIR)
            else str(args.perfil),
            "ultima_actualizacion_proyectos": proyectos_data.get("ultima_actualizacion"),
            "ultima_actualizacion_perfil": perfil_data.get("ultima_actualizacion"),
        },
        "modelo": {
            "embedding_model": args.model,
            "dimension_embedding": int(emb_proyectos.shape[1]),
            "metodo_reduccion": "PCA",
            "dimension_reducida": 3,
            "pca_ajustado_sobre": "proyectos",
            "varianza_explicada": {
                "pc1": varianza[0],
                "pc2": varianza[1],
                "pc3": varianza[2],
                "total": round(float(sum(varianza)), 6),
            },
            "escala_normalizacion": round(escala, 6),
            "rango_coordenadas_normalizadas": [-1.0, 1.0],
        },
        "resumen": {
            "total_proyectos": len(proyectos_out),
            "total_destacados": sum(1 for p in proyectos_out if p["destacado"]),
            "total_dominios": len(dominios_out),
        },
        "dominios_tecnicos": dominios_out,
        "proyectos": proyectos_out,
    }

    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(
        json.dumps(resultado, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    print(f"Archivo generado correctamente en: {args.output}")
    print(
        "Varianza explicada PCA 3D: "
        f"PC1={varianza[0]:.2%}, PC2={varianza[1]:.2%}, PC3={varianza[2]:.2%} "
        f"(Total={sum(varianza):.2%})"
    )


if __name__ == "__main__":
    main()
