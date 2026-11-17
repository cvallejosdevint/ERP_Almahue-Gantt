# -*- coding: utf-8 -*-
"""
Sincronizador del Informe de Acuerdos a Google Doc (ID: 14guwdS-lEtpr9ttd4Mmyh4wVF-AaNklY)
Utiliza 'gdocs mutate import-md --update' para convertir el Markdown a un documento nativo
con tablas, estilos, numeración y enlaces interactivos.
"""

import os
import subprocess
import re
import sys

# Importar datos limpios de acuerdos
sys.path.append(os.path.abspath("tools"))
from generate_word_acuerdos import checklist_data, semanas_detalle

def build_markdown():
    lines = []

    # Encabezado Ejecutivo
    lines.append("# ERP ALMAHUE · CONTROL EJECUTIVO Y AUDITORÍA DE REUNIONES\n")
    lines.append("## Informe Unificado de Acuerdos con el Cliente por Semana\n")
    lines.append("*Matriz de Cumplimiento tipo Checklist (Semana, Día, Acuerdos de Reunión, Solicitante, Módulo y Estado) y Detalle Técnico Pormenorizado con Evidencia en Código y Visores Interactivos*\n")

    # Metadatos en tabla
    lines.append("| FECHA DE EMISIÓN | 10 de Noviembre de 2026 | ALCANCE AUDITADO | 3 Semanas de Reuniones (19/10 al 05/11/2026) |")
    lines.append("| :--- | :--- | :--- | :--- |")
    lines.append("| TOTAL ACUERDOS CLIENTE | 63 Requerimientos Formales | ESTADO GENERAL | 8 En QA · 55 Codeados sin revisión |\n")

    # Sección 1: Matriz de Control
    lines.append("## 1. Matriz de Cumplimiento y Checklist por Semana y Día\n")
    lines.append(
        "A continuación se presenta la matriz general de control donde se auditan exclusivamente los acuerdos "
        "levantados en las sesiones con los clientes y contrapartes operativas de Agrícola Almahue "
        "(María Jesús Vial, Francisca [Fran], Lupe Montero, Agustín Vial y Mario Rodríguez). "
        "No se incluyen propuestas técnicas internas ni tareas que no hayan sido acordadas formalmente en reunión.\n\n"
        "**Convención de Estados:**\n"
        "- **⏳ En QA:** Acuerdos acordados en la reunión del jueves 05/11 (Organigrama & Reglas unificadas, "
        "Administración de Usuarios con derivación, Topes multimoneda, Tope obligatorio en GG y Modalidades colegiadas AND/OR) "
        "implementados a nivel integral y listos para validación funcional en el ciclo de pruebas.\n"
        "- **💻 Codeado sin revisión:** Acuerdos con el cliente implementados en código fuente (backend NestJS y frontend React), "
        "pendientes de contraste y validación operativa conjunta con el usuario.\n\n"
        "*Nota de ordenamiento:* Los acuerdos están organizados cronológicamente del más antiguo al más nuevo (19/10 al 05/11). "
        "Los 8 acuerdos de la reunión del 05/11 marcados como '⏳ En QA' se ubican en el bloque de dicha jornada (filas 49 a 56).\n"
    )

    # Tabla Matriz con numeración correlativa
    lines.append("| N° | SEMANA | DÍA | ACUERDO / REQUERIMIENTO AUDITADO | SOLICITANTE | MÓDULO | ESTADO |")
    lines.append("| :---: | :--- | :---: | :--- | :--- | :--- | :---: |")

    for idx, (semana, dia, acuerdo, solicitante, modulo, estado) in enumerate(checklist_data, 1):
        num_str = f"**{idx}**" if "QA" in estado else str(idx)
        sem_str = f"**{semana}**"
        dia_str = f"**{dia}**"
        sol_str = f"**{solicitante}**"
        est_str = f"**{estado}**"
        lines.append(f"| {num_str} | {sem_str} | {dia_str} | {acuerdo} | {sol_str} | {modulo} | {est_str} |")

    lines.append("\n\n## 2. Detalle Pormenorizado de Requerimientos con el Cliente por Semana y Día\n")
    lines.append("**🌐 Portal General en Línea (GitHub Pages):** [https://cvallejosdevint.github.io/ERP_Almahue-Gantt/](https://cvallejosdevint.github.io/ERP_Almahue-Gantt/)\n")

    req_counter = 0
    for sem in semanas_detalle:
        lines.append(f"\n### {sem['nombre']}\n")
        lines.append(f"*{sem['resumen']}*\n")

        for dia in sem["dias"]:
            lines.append(f"\n#### 📅 {dia['fecha']} — {dia['titulo']}\n")
            lines.append(f"**Cliente / Solicitante(s) en Reunión:** {dia['solicitantes']}\n")
            lines.append(f"**Contexto y Decisión de Negocio:** {dia['contexto']}\n")
            lines.append("**Acuerdos Formales de la Reunión:**\n")

            for req in dia["requerimientos"]:
                req_counter += 1
                item_chk = checklist_data[req_counter - 1]
                estado_item = item_chk[5]
                lines.append(f"- **[#{req_counter} · {estado_item}]** {req}")

            lines.append("\n**Impacto e Implementación en Código:**\n")
            for cod in dia["codigo"]:
                lines.append(f"- `{cod}`")

            # Visores interactivos
            raw_visores = dia["visores"]
            base_gh = "https://cvallejosdevint.github.io/ERP_Almahue-Gantt/"
            full_matches = re.findall(r'(docs/sesiones/[a-zA-Z0-9_\-]+/[a-zA-Z0-9_\-]+\.html)', raw_visores)
            if len(full_matches) == 1 and 'comparacion.html' in raw_visores and 'comparacion.html' not in full_matches[0]:
                folder = '/'.join(full_matches[0].split('/')[:-1])
                full_matches.append(f'{folder}/comparacion.html')

            links_rendered = []
            for m in full_matches:
                label = "🧭 Ver Recorrido Interactivo" if "recorrido" in m else "🔍 Ver Comparación Antes/Después"
                links_rendered.append(f"[{label}]({base_gh + m})")

            if links_rendered:
                lines.append(f"\n**Visores en Línea (GitHub Pages 1536×960):** {'   |   '.join(links_rendered)}\n")

    return "\n".join(lines), req_counter

def main():
    md_content, total_reqs = build_markdown()
    os.makedirs("ERP/.qa-tmp", exist_ok=True)
    md_file = "ERP/.qa-tmp/informe_acuerdos_cliente.md"
    with open(md_file, "w", encoding="utf-8") as f:
        f.write(md_content)
    print(f"Markdown generado: {md_file} con {total_reqs} acuerdos con el cliente.")

    # Sincronizar con Google Doc
    doc_id = "14guwdS-lEtpr9ttd4Mmyh4wVF-AaNklY"
    print(f"Sincronizando con Google Doc ID {doc_id} vía 'gdocs mutate import-md --update'...")
    cmd = ["gdocs.cmd", "mutate", "import-md", md_file, "--update", doc_id]
    result = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", shell=True)
    print("STDOUT:", result.stdout)
    if result.stderr:
        print("STDERR:", result.stderr)
    if result.returncode == 0:
        print("✅ Documento de Google Docs actualizado con éxito.")
    else:
        print(f"❌ Error al actualizar Google Docs (código {result.returncode})")

if __name__ == "__main__":
    main()
