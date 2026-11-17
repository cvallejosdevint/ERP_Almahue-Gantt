# -*- coding: utf-8 -*-
from verify_matching import chk as checklist_data, sem as semanas_detalle

md_lines = []

# Encabezado
md_lines.append("**ERP ALMAHUE · CONTROL EJECUTIVO Y AUDITORÍA TÉCNICA**\n")
md_lines.append("**Informe Unificado de Acuerdos y Requerimientos por Semana**\n")
md_lines.append("*Matriz de Cumplimiento tipo Checklist (Semana, Día, Acuerdos, Módulos y Estado) y Detalle Técnico Pormenorizado con Evidencia en Código y Visores Interactivos*\n")

# Tabla de metadatos
md_lines.append("| **FECHA DE EMISIÓN** | **09 de Noviembre de 2026** | **ALCANCE AUDITADO** | **3 Semanas (19/10 al 09/11/2026)** |")
md_lines.append("| --- | --- | --- | --- |")
md_lines.append("| **TOTAL ACUERDOS** | **71 Requerimientos Consolidados** | **ESTADO GENERAL** | **11 En QA · 60 Codeados pero sin revisión** |\n")

# Sección 1
md_lines.append("**1. Matriz de Cumplimiento y Checklist por Semana y Día**\n")
md_lines.append("A continuación se presenta la matriz general de control donde se auditan los acuerdos levantados en las sesiones con los clientes y usuarios clave de Agrícola Almahue (María Jesús Vial, Fran, Lupe Montero, Agustín Vial, Mario Rodríguez y Sergio Donoso), verificando su correspondencia en backend (NestJS / PostgreSQL) y frontend (React / Vite).  Convención de Estados: • ⏳ En QA: Acuerdos y requerimientos que han sido revisados, corregidos e implementados técnicamente (como el ajuste integral a Administración de Usuarios, derivación automática de jefatura, saneamiento de errores 404, topes de visación y normalización de jerarquías), los cuales quedan pendientes de validación formal en ciclo de QA. • 💻 Codeados pero sin revisión: Acuerdos y requerimientos levantados en las sesiones de las últimas 3 semanas que ya se encuentran implementados a nivel de código fuente (backend NestJS y frontend React), pendientes de contraste y revisión operativa con el cliente.  Nota de ordenamiento: Los acuerdos están organizados cronológicamente del más antiguo al más nuevo (19/10 al 09/11). Por lo tanto, los 11 acuerdos de esta semana marcados como '⏳ En QA' se encuentran ubicados en el bloque final de la tabla (filas 61 a 71, fechas 06/11 - 09/11).\n")

# Tabla de checklist con N°
md_lines.append("| **N°** | **SEMANA** | **DÍA** | **ACUERDO / REQUERIMIENTO AUDITADO** | **MÓDULO** | **ESTADO** |")
md_lines.append("| :---: | --- | :---: | --- | --- | :---: |")

for idx, (semana, dia, acuerdo, modulo, estado) in enumerate(checklist_data, 1):
    num_str = f"**{idx}**" if idx >= 61 else str(idx)
    sem_str = f"**{semana}**"
    dia_str = f"**{dia}**"
    est_str = f"**{estado}**"
    md_lines.append(f"| {num_str} | {sem_str} | {dia_str} | {acuerdo} | {modulo} | {est_str} |")

md_lines.append("\n\n**2. Detalle Pormenorizado de Requerimientos por Semana y Día**\n")
md_lines.append("**🌐 Portal General en Línea (GitHub Pages):** [https://cvallejosdevint.github.io/ERP_Almahue-Gantt/](https://cvallejosdevint.github.io/ERP_Almahue-Gantt/)\n")

req_counter = 0
for sem in semanas_detalle:
    md_lines.append(f"**{sem['nombre']}**\n")
    md_lines.append(f"*{sem['resumen']}*\n")
    
    for dia in sem["dias"]:
        md_lines.append(f"**📅 {dia['fecha']} — {dia['titulo']}**\n")
        md_lines.append(f"**Contexto y Decisión de Negocio:** {dia['contexto']}\n")
        md_lines.append("**Requerimientos Acordados e Implementados:**\n")
        
        for req in dia["requerimientos"]:
            req_counter += 1
            estado_item = "⏳ En QA" if req_counter >= 61 else "💻 Codeados pero sin revisión"
            md_lines.append(f"- **[#{req_counter} · {estado_item}]** {req}")
        
        md_lines.append("\n**Impacto e Implementación en Código:**\n")
        for cod in dia["codigo"]:
            md_lines.append(f"`• {cod}`\n")
        
        # Enlaces a visores
        vis_raw = dia["visores"]
        parts = vis_raw.split(" y ")
        links_rendered = []
        for p in parts:
            p = p.strip()
            url = f"https://cvallejosdevint.github.io/ERP_Almahue-Gantt/{p}"
            label = "🧭 Ver Recorrido Interactivo" if "recorrido.html" in p else "🔍 Ver Comparación Antes/Después"
            links_rendered.append(f"[{label}]({url})")
        
        md_lines.append(f"**Visores en Línea (GitHub Pages 1536×960):** {'   |   '.join(links_rendered)}\n")

md_content = "\n".join(md_lines)

output_path = "ERP/.qa-tmp/doc_numerado_actualizado.md"
with open(output_path, "w", encoding="utf-8") as f:
    f.write(md_content)

print(f"Archivo markdown generado exitosamente: {output_path} ({len(md_lines)} líneas, {req_counter} requerimientos numerados).")
