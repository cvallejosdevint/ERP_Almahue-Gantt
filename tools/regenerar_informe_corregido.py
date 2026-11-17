# -*- coding: utf-8 -*-
"""
Regenera el informe unificado de acuerdos corregido segun la auditoría 08-AUDIT.
Correcciones CRITICAL:
  C1 - Eliminar fechas ficticias (19/10, 20/10, 23/10, 29/10, 30/10, 04/11)
  C2 - Auditar solicitante contra minuta real
  C3 - Eliminar items origen Carlos/Jose/Sergio/Diego sin ratificación cliente
  De-duplicar #15/#47, #11/#63, #31/#59, #27/#61, #26/#62
HIGH:
  Restaurar estilo Word: cabecera #15803D, zebra, badges En QA / Codeado sin revisión
  Quitar hyperlinks a sesiones internas
"""
import os
import copy
from docx import Document
from docx.shared import Inches, Pt, Cm, RGBColor, Emu
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn, nsdecls
from docx.oxml import parse_xml

# ---------------------------------------------------------------------------
# 1. DATA
# ---------------------------------------------------------------------------

GREEN = RGBColor(0x15, 0x80, 0x3D)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)
LIGHT_GREEN = "E8F5E9"
ZEBRA_LIGHT = "F5F5F5"
BADGE_QA = RGBColor(0xE6, 0x7E, 0x22)       # naranja
BADGE_CODEADO = RGBColor(0x29, 0x80, 0xB9)   # azul
BADGE_SIN_REU = RGBColor(0x95, 0xA5, 0xA6)   # gris

REAL_MEETINGS = {
    "21/10": {
        "day_label": "Miercoles 21 de Octubre de 2026",
        "title_short": "Guias Manuales, Hijas sin Saldo y Cierre de Contratistas",
        "participants": "Maria Jesus Vial (MJ), Francisca (Fran) y Lupe Montero",
        "context": "Control en recepcion de guias de campo y cierre formal de faenas de contratistas al final del ciclo agricola.",
        "source": "Transcripcion y minuta reunion-2026-10-21-cliente.md",
    },
    "22/10": {
        "day_label": "Jueves 22 de Octubre de 2026",
        "title_short": "Auditoria Contable: Anulacion de Asientos y Libro Mayor",
        "participants": "Maria Jesus Vial (MJ), Lupe, Fran, Mario",
        "context": "Integridad del libro mayor: la anulacion no genera contra-asiento distorsionador; el comprobante pasa a estado ANULADO con motivo y queda fuera del libro oficial.",
        "source": "Transcripcion y minuta reunion-2026-10-22-cliente.md",
    },
    "26/10": {
        "day_label": "Lunes 26 de Octubre de 2026",
        "title_short": "Reportes Financieros y Carga Masiva Tipo Agrosoft",
        "participants": "Maria Jesus Vial (MJ) - presencial",
        "context": "Diferenciacion contable estricta: Estado de Resultados mensual versus Estado de Situacion Financiera clasificado al 31 de diciembre.",
        "source": "Transcripcion y minuta reunion-2026-10-26-presencial.md",
    },
    "27/10": {
        "day_label": "Martes 27 de Octubre de 2026",
        "title_short": "Balance 8 Columnas, Notas de Cobro, Activo Fijo y Contratistas",
        "participants": "Maria Jesus Vial (MJ), Francisca (Fran), Lupe, Mario, Jose Tomas",
        "context": "Consolidacion de balance acumulativo desde inicio de ano tributario, tratamiento de notas de cobro, y requisito de Agustin sobre activo fijo desde OC.",
        "source": "Minutas reunion-2026-10-27-am-cliente.md y reunion-2026-10-27-pm-cliente.md",
    },
    "28/10": {
        "day_label": "Miercoles 28 de Octubre de 2026",
        "title_short": "Tesoreria: Cartola Bancaria, Moneda Base y Estado de Cuenta",
        "participants": "Lupe Montero y Maria Jesus Vial (MJ) (verificable por transcripcion)",
        "context": "Conciliacion bancaria exacta: el asiento de banco nace exclusivamente de la cartola (CARTOLA:{id}) para evitar duplicacion con el pago.",
        "source": "Transcripcion transcripcion-2026-10-28-reunion.md",
    },
    "03/11": {
        "day_label": "Martes 03 de Noviembre de 2026",
        "title_short": "Traspaso de Proformas, Reversa sin Apertura de Periodo y Calce de Guias",
        "participants": "Devint (Carlos, Sergio) en AM; voz cliente en PM (sin nombre identificado)",
        "context": "Definicion sobre integridad contable: un periodo cerrado no se reabre bajo ninguna circunstancia. Toda correccion de proforma requiere protocolo formal de 2 vistos buenos y genera ajuste directo.",
        "source": "Transcripcion y minuta reunion-2026-11-03-cliente.md",
    },
    "05/11": {
        "day_label": "Jueves 05 de Noviembre de 2026",
        "title_short": "Reunion Sala Cliente: Organigrama Jerarquico, Aprobaciones por Area, Topes Multimoneda y Reglas de Negocio",
        "participants": "Francisca (Fran) y Maria Jesus Vial (MJ)",
        "context": "Sesion principal con las clientes Fran y MJ. Se acordaron los 4 niveles jerarquicos del organigrama, el retiro de Administradores por modulo, la derivacion automatica de jefaturas y topes, topes multimoneda (CLP/USD/Yuan) y reglas colegiadas AND/OR.",
        "source": "Transcripcion y minuta reunion-2026-11-05-cliente.md (Screen Recording 2026-11-05 124610.mp4)",
    },
}

# Items con reunión cliente real. Cada item: (num_nuevo, fecha, acuerdo, solicitante, modulo, estado, nota_merge)
CLIENT_ITEMS = [
    # --- 21/10 ---
    (1, "21/10", "Registro de guias manuales de insumos sin obligatoriedad de factura inmediata.",
     "MJ [17:56]", "Insumos", "Codeado sin revision", None),
    (2, "21/10", "Hijas sin saldo: control de recepcion parcial sobre ordenes madre.",
     "MJ [22:21]", "Compras / Insumos", "Codeado sin revision", None),
    (3, "21/10", "Cierre operativo de contratistas al termino de la temporada agricola.",
     "MJ [41:22]", "Contratistas", "Codeado sin revision", None),
    # --- 22/10 ---
    (4, "22/10", "Anulacion de comprobante contable sin emitir contra-asiento distorsionador; estado ANULADO con motivo registrado, visado por jefatura sin eliminacion fisica.",
     "MJ", "Contabilidad", "Codeado sin revision", "Consolida items originales #11 (22/10) y #63 (05/11)"),
    (5, "22/10", "Filtro del Libro Mayor excluyendo asientos anulados.",
     "MJ", "Contabilidad", "Codeado sin revision", None),
    (6, "22/10", "Campo de comentario independiente en detalle del asiento (preservando la glosa).",
     "MJ", "Contabilidad", "Codeado sin revision", None),
    (7, "22/10", "Exportacion a Excel y PDF con formato institucional en balances y presupuestos.",
     "MJ", "Contabilidad", "Codeado sin revision", None),
    # --- 26/10 ---
    (8, "26/10", "Estado de Resultados mensual versus Estado de Situacion Financiera clasificado al 31/12.",
     "MJ [00:19]", "Contabilidad", "Codeado sin revision", None),
    (9, "26/10", "Carga masiva de asientos contables restrictiva tipo Agrosoft (transaccion atomica todo-o-nada).",
     "MJ [08:47]", "Contabilidad", "Codeado sin revision", None),
    (10, "26/10", "Presupuestos por departamento con semaforos porcentuales de ejecucion.",
     "MJ", "Presupuestos", "Codeado sin revision", None),
    (11, "26/10", "Lineas de imputacion contable multiple en Orden de Compra.",
     "MJ [47:25]", "Compras", "Codeado sin revision", None),
    (12, "26/10", "Alerta de dimensiones contables faltantes con solicitud directa al administrador.",
     "MJ [44:13]", "Compras / Contabilidad", "Codeado sin revision", None),
    # --- 27/10 ---
    (13, "27/10", "Balance de 8 columnas acumulativo anual desde el 1 de enero hasta el mes de corte.",
     "MJ", "Contabilidad", "Codeado sin revision", None),
    (14, "27/10", "Notas de cobro: modalidad de gasto directo para Asoex y proveedores exentos.",
     "MJ", "Compras / Facturas", "Codeado sin revision", None),
    (15, "27/10", "Carga masiva de notas de cobro con archivo Excel estructurado.",
     "MJ / Mario", "Compras", "Codeado sin revision", None),
    (16, "27/10", "Reversa de proformas en periodo cerrado condicionada a aprobacion previa; correccion directa sobre la linea del comprobante existente, sin reapertura de periodo mensual.",
     "MJ [48:10]", "Contratistas / Contabilidad", "Codeado sin revision",
     "Consolida items originales #26 (27/10) y #62 (05/11)"),
    (17, "27/10", "Activo fijo originado estrictamente desde OC recepcionada, con aviso preventivo de factura pendiente (reemplazando criterio de alta libre).",
     "Agustin [24:00]", "Activo Fijo", "Codeado sin revision",
     "Consolida items originales #27 (27/10) y #61 (05/11). Requisito de Agustin ratificado por MJ el 05/11 [02:21:18]"),
    # --- 28/10 ---
    (18, "28/10", "Cartola bancaria: no duplicar movimientos al reimportar el archivo semanal del mismo periodo; se omiten las lineas ya cargadas y se avisa cuantas. [02:18:21]",
     "Lupe / MJ", "Tesoreria", "Codeado sin revision", None),
    (19, "28/10", "Flujo de caja: check Ver en pesos con tipo de cambio del Banco Central de hoy (informativo, no cambia saldos nativos). No es la cartola. [02:37:40] [02:39:10]",
     "Lupe / MJ", "Tesoreria", "Codeado sin revision", None),
    (20, "28/10", "Asiento de banco anclado a la cartola (CARTOLA:{id}): el pago no genera asiento PAGO:{id} redundante. [02:30:57]",
     "MJ", "Tesoreria / Contabilidad", "Codeado sin revision", None),
    (21, "28/10", "Devolucion a proveedor: precio comercial de la guia (o digitado); el stock baja al costo promedio; la guia de llegada no se desarma. [01:38:17]",
     "MJ", "Insumos / Bodega", "testeado y listo",
     "Consolida items originales #31 (28/10) y #59 (05/11)"),
    (22, "28/10", "Estado de cuenta por RUT (cliente, proveedor y productor). El folio abre el PDF de la factura o un modal del movimiento bancario; el historico pide rango de fechas. [02:57:46] [02:58:44] [02:59:03]",
     "Lupe / MJ", "Tesoreria / Contrapartes", "Codeado sin revision", None),
    # --- 03/11 ---
    (23, "03/11", "No reabrir periodo contable desde Traspaso: las correcciones deben nacer directamente desde la proforma.",
     "Voz cliente (PM)", "Contratistas / Traspaso", "Codeado sin revision",
     "AM=Carlos/Sergio; concepto ratificado en sesion PM con voz cliente"),
    (24, "03/11", "Wizard de reversa: en periodo cerrado no ofrecer ingreso directo de clave; exigir motivo y 2 vistos buenos.",
     "Voz cliente (PM)", "Contratistas / Proformas", "Codeado sin revision",
     "AM=Carlos/Sergio; concepto ratificado en sesion PM con voz cliente"),
    (25, "03/11", "Grilla de proformas filtrada por mes exacto (no arrastrar meses previos en rangos).",
     "Voz cliente (PM)", "Contratistas / Proformas", "Codeado sin revision", None),
    (26, "03/11", "Libro de Compras: no mostrar boton 'Contabilizar' si el documento no esta asociado a una OC o Proforma.",
     "Voz cliente (PM)", "Compras / Libro Compras", "Codeado sin revision", None),
    (27, "03/11", "Hijas de insumos: solo la ultima guia recepcionada ajusta el saldo de la orden madre.",
     "Voz cliente (PM)", "Insumos / Compras", "Codeado sin revision", None),
    (28, "03/11", "Calce de guias por codigo de articulo del maestro al recepcionar.",
     "Voz cliente (PM)", "Insumos / Guias", "Codeado sin revision", None),
    # --- 05/11 ---
    (29, "05/11", "Estructura jerarquica unificada de 4 niveles acordada con Fran y MJ (Gerencia General, Gerencia de Area, Jefatura, Analista/Asistente).",
     "Fran / MJ [01:13:24]", "Admin / Organigrama", "En QA", None),
    (30, "05/11", "Retiro definitivo del mantenedor 'Administradores por modulo'; control de acceso y operacion basado estrictamente en roles.",
     "Fran / MJ [34:28]", "Admin / Seguridad", "En QA", None),
    (31, "05/11", "Administracion de usuarios ligada a la jerarquia: seleccion por area/rama y nivel con derivacion automatica de jefatura y topes.",
     "Fran / MJ", "Admin / Usuarios", "En QA", None),
    (32, "05/11", "Mantenimiento de grupos y ramas de aprobacion por area operativa (Agricola, Packing, Finanzas, Contratistas) con topes diferenciados.",
     "MJ [52:59]", "Compras / Aprobaciones", "En QA", None),
    (33, "05/11", "Regla estricta de visacion: la orden de compra siempre pasa por la jefatura del area (sin saltarse a gerencia aunque el monto sea menor).",
     "MJ [48:46]", "Compras / Aprobaciones", "En QA", None),
    (34, "05/11", "Tope maximo de visacion obligatorio en el ultimo aprobador de la escala (Gerencia General) para contencion de errores de tipeo.",
     "Fran / MJ [01:03:04]", "Compras / Aprobaciones", "En QA", None),
    (35, "05/11", "Topes de visacion multimoneda (CLP, USD, Yuanes) con tipo de cambio oficial del Banco Central editable y persistido fijo.",
     "Fran / MJ [01:05:10]", "Parametrizacion / Monedas", "En QA", None),
    (36, "05/11", "Modalidades colegiadas multi-aprobador: Unanime (AND) para aprobaciones conjuntas y Paralelo (OR) para suplencia operativa en faena.",
     "Fran / MJ", "Admin / Aprobaciones", "En QA", None),
    (37, "05/11", "Recetas de insumos asociadas al embalaje (no a un solo packing) y consumo repartido por packing con centro de costo.",
     "MJ (Agustin via MJ)", "Insumos / Recetas", "Codeado sin revision", None),
    (38, "05/11", "Consumo de insumos valorizado al precio promedio ponderado del stock mensual de bodega (sin FIFO rigido por guia).",
     "MJ [01:46:17]", "Insumos / Bodega", "Codeado sin revision", None),
    (39, "05/11", "Stock de guias de insumos se incrementa exclusivamente al confirmar la recepcion fisica en faena con adjuntos y fotografias.",
     "MJ [02:10:19]", "Insumos / Guias", "Codeado sin revision", None),
]

# Items sin reunion cliente - implementacion sin respaldo de reunion
NO_MEETING_ITEMS = [
    # 19/10 - sesion interna carlos-vs-jose
    ("19/10", "carlos-vs-jose-2026-10-19 (interna)",
     "Ficha unica de contraparte compartida por RUT para clientes y proveedores.",
     "Sin reunion cliente", "Contrapartes", "Codeado sin revision"),
    ("19/10", "carlos-vs-jose-2026-10-19 (interna)",
     "Flag esProductor en contraparte (manteniendo el maestro Productor fuera como entidad independiente).",
     "Sin reunion cliente", "Contrapartes", "Codeado sin revision"),
    ("19/10", "carlos-vs-jose-2026-10-19 (interna)",
     "Separacion de click de fila (detalle) versus boton explicito de edicion.",
     "Sin reunion cliente", "Front / UI", "Codeado sin revision"),
    ("19/10", "carlos-vs-jose-2026-10-19 (interna)",
     "Asociacion de DTE a gastos generales y servicios sin obligar entrada a bodega.",
     "Sin reunion cliente", "Compras / DTE", "Codeado sin revision"),
    # 20/10 - sesiones dev (bodega-procesos, gosocket-emision)
    ("20/10", "gosocket-emision-2026-10-20 (dev)",
     "Emision DTE con GoSocket en modalidad fail-closed (bloqueo ante caida del proveedor).",
     "Sin reunion cliente", "Facturacion / DTE", "Codeado sin revision"),
    ("20/10", "bodega-procesos-2026-10-20 (dev)",
     "Devolucion de mercaderia sin rebajar el documento fisico original.",
     "Sin reunion cliente", "Insumos / Bodega", "Codeado sin revision"),
    ("20/10", "cierres-modulos-2026-10-20 (dev)",
     "Cierre mensual de bodegas bloqueando movimientos extemporaneos.",
     "Sin reunion cliente", "Insumos / Bodega", "Codeado sin revision"),
    # 23/10 - parametrizacion-formularios (dev)
    ("23/10", "parametrizacion-formularios-2026-10-23 (dev)",
     "Ciclo de vida seguro de registros: desactivar primero; borrar definitivo restringido. Esquema de eliminacion seguro en Parametrizacion.",
     "Sin reunion cliente", "Parametrizacion", "Codeado sin revision"),
    ("23/10", "parametrizacion-formularios-2026-10-23 (dev)",
     "Formulario de parametros de empresa con validacion de RUT y giro tributario.",
     "Sin reunion cliente", "Parametrizacion", "Codeado sin revision"),
    ("23/10", "parametrizacion-formularios-2026-10-23 (dev)",
     "Auditoria distribuida con historial de cambios accesible en cada tabla.",
     "Sin reunion cliente", "Auditoria", "Codeado sin revision"),
    # 29/10 - cierre-contratistas (dev)
    ("29/10", "cierre-contratistas-2026-10-29 (dev)",
     "Protocolo de Doble Visto Bueno para modificacion de proformas confirmadas.",
     "Sin reunion cliente", "Contratistas", "Codeado sin revision"),
    ("29/10", "cierre-contratistas-2026-10-29 (dev)",
     "Matriz 2x2 para control de cuadrillas, jornales y tratos por faena.",
     "Sin reunion cliente", "Contratistas", "Codeado sin revision"),
    ("29/10", "cierre-contratistas-2026-10-29 (dev)",
     "Control de acceso con PIN de seguridad para supervisores de temporada.",
     "Sin reunion cliente", "Seguridad / PIN", "Codeado sin revision"),
    # 30/10 - compras-mejoras (dev)
    ("30/10", "compras-mejoras-2026-10-30 (dev)",
     "Cobertura parcial de proformas por contratista y fecha de pago.",
     "Sin reunion cliente", "Contratistas", "Codeado sin revision"),
    ("30/10", "compras-mejoras-2026-10-30 (dev)",
     "Compras Modulo 2: validacion estricta de asociacion factura-OC antes de pago.",
     "Sin reunion cliente", "Compras", "Codeado sin revision"),
    ("30/10", "compras-mejoras-2026-10-30 (dev)",
     "Comex: soporte para liquidaciones y notas de cobro de embarcadores y Asoex.",
     "Sin reunion cliente", "Compras / Comex", "Codeado sin revision"),
    # 04/11 - review-cambios-cliente (dev)
    ("04/11", "review-cambios-cliente-2026-11-04 (dev)",
     "Normalizacion visual de totales en tarjetas plegables segun diseno acordado.",
     "Sin reunion cliente", "Front / UI", "Codeado sin revision"),
    ("04/11", "review-cambios-cliente-2026-11-04 (dev)",
     "Unificacion de vistas de detalle y edicion en tablas para evitar clicks sin respuesta.",
     "Sin reunion cliente", "Front / UI", "Codeado sin revision"),
    ("04/11", "review-cambios-cliente-2026-11-04 (dev)",
     "Revision y ajuste contable de reversa en Tesoreria.",
     "Sin reunion cliente", "Tesoreria / Contabilidad", "Codeado sin revision"),
]

# ---------------------------------------------------------------------------
# 2. HELPERS
# ---------------------------------------------------------------------------

def set_cell_shading(cell, color_hex):
    """Aplica fondo a una celda."""
    tc = cell._tc
    tcPr = tc.get_or_add_tcPr()
    shading = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{color_hex}" w:val="clear"/>')
    tcPr.append(shading)

def set_cell_text(cell, text, bold=False, size=9, color=None, alignment=None):
    """Escribe texto formateado en una celda."""
    cell.text = ""
    p = cell.paragraphs[0]
    if alignment is not None:
        p.alignment = alignment
    run = p.add_run(text)
    run.font.size = Pt(size)
    run.font.name = "Segoe UI"
    run.bold = bold
    if color:
        run.font.color.rgb = color
    p.paragraph_format.space_before = Pt(1)
    p.paragraph_format.space_after = Pt(1)

def add_badge_text(cell, estado, size=9):
    """Agrega texto con badge de estado."""
    cell.text = ""
    p = cell.paragraphs[0]
    p.paragraph_format.space_before = Pt(1)
    p.paragraph_format.space_after = Pt(1)
    if estado == "En QA":
        icon = "En QA"
        color = BADGE_QA
    elif estado == "Codeado sin revision":
        icon = "Codeado sin revision"
        color = BADGE_CODEADO
    else:
        icon = estado
        color = BADGE_SIN_REU
    run = p.add_run(icon)
    run.font.size = Pt(size)
    run.font.name = "Segoe UI"
    run.font.color.rgb = color
    run.bold = True

def set_row_height(row, cm_val):
    tr = row._tr
    trPr = tr.get_or_add_trPr()
    trHeight = parse_xml(f'<w:trHeight {nsdecls("w")} w:val="{int(cm_val * 567)}" w:hRule="atLeast"/>')
    trPr.append(trHeight)

# ---------------------------------------------------------------------------
# 3. BUILD DOCUMENT
# ---------------------------------------------------------------------------

def build_document():
    doc = Document()

    # -- Margenes --
    for section in doc.sections:
        section.top_margin = Cm(1.5)
        section.bottom_margin = Cm(1.5)
        section.left_margin = Cm(1.8)
        section.right_margin = Cm(1.8)

    style = doc.styles['Normal']
    style.font.name = "Segoe UI"
    style.font.size = Pt(10)

    # -- CABECERA INSTITUCIONAL --
    header_table = doc.add_table(rows=1, cols=1)
    header_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    hc = header_table.cell(0, 0)
    set_cell_shading(hc, "15803D")
    hc.text = ""
    p = hc.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run("ERP ALMAHUE - CONTROL EJECUTIVO Y AUDITORIA DE REUNIONES")
    run.font.size = Pt(14)
    run.font.color.rgb = WHITE
    run.font.name = "Segoe UI"
    run.bold = True
    p2 = hc.add_paragraph()
    p2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run2 = p2.add_run("Informe Unificado de Acuerdos con el Cliente por Semana")
    run2.font.size = Pt(11)
    run2.font.color.rgb = WHITE
    run2.font.name = "Segoe UI"
    p3 = hc.add_paragraph()
    p3.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run3 = p3.add_run("Corregido segun auditoria documental 09/11/2026 - Solo acuerdos con cliente verificados")
    run3.font.size = Pt(9)
    run3.font.color.rgb = RGBColor(0xC8, 0xE6, 0xC9)
    run3.font.name = "Segoe UI"

    # Espacio
    doc.add_paragraph()

    # -- NOTA METODOLOGICA --
    nota = doc.add_paragraph()
    nota.alignment = WD_ALIGN_PARAGRAPH.LEFT
    r = nota.add_run("Nota metodologica: ")
    r.bold = True
    r.font.size = Pt(9)
    r.font.name = "Segoe UI"
    r2 = nota.add_run(
        "Este documento audita exclusivamente los acuerdos levantados en sesiones con los clientes "
        "y contrapartes operativas de Agricola Almahue (Maria Jesus Vial, Francisca [Fran], Lupe Montero, "
        "Agustin Vial y Mario Rodriguez). Las propuestas tecnicas internas de Carlos, Sergio, Jose o Diego "
        "que no fueron ratificadas por el cliente en reunion se listan aparte en la seccion 'Implementacion "
        "sin reunion de respaldo'. Las fechas ficticias detectadas en la version anterior (19/10, 20/10, 23/10, "
        "29/10, 30/10, 04/11) fueron eliminadas de la matriz principal."
    )
    r2.font.size = Pt(9)
    r2.font.name = "Segoe UI"

    nota2 = doc.add_paragraph()
    r3 = nota2.add_run("Convencion de Estados:")
    r3.bold = True
    r3.font.size = Pt(9)
    r3.font.name = "Segoe UI"

    for badge_label, badge_desc, badge_color in [
        ("En QA", "Implementados a nivel integral y listos para validacion funcional en ciclo de pruebas.", BADGE_QA),
        ("Codeado sin revision", "Implementados en codigo fuente (backend NestJS y frontend React), pendientes de contraste y validacion operativa con el usuario.", BADGE_CODEADO),
    ]:
        bp = doc.add_paragraph()
        bp.paragraph_format.space_before = Pt(2)
        bp.paragraph_format.space_after = Pt(2)
        br1 = bp.add_run(f"  {badge_label}: ")
        br1.bold = True
        br1.font.size = Pt(9)
        br1.font.color.rgb = badge_color
        br1.font.name = "Segoe UI"
        br2 = bp.add_run(badge_desc)
        br2.font.size = Pt(9)
        br2.font.name = "Segoe UI"

    doc.add_paragraph()

    # -- SECCION 1: MATRIZ DE CUMPLIMIENTO --
    h1 = doc.add_heading("1. Matriz de Cumplimiento - Acuerdos con Cliente Verificados", level=1)
    for run in h1.runs:
        run.font.color.rgb = GREEN

    n_qa = sum(1 for i in CLIENT_ITEMS if i[5] == "En QA")
    n_code = sum(1 for i in CLIENT_ITEMS if i[5] == "Codeado sin revision")
    n_total = len(CLIENT_ITEMS)

    summary_p = doc.add_paragraph()
    sr = summary_p.add_run(f"Total: {n_total} acuerdos con respaldo de reunion cliente ({n_qa} En QA, {n_code} Codeados sin revision)")
    sr.font.size = Pt(10)
    sr.bold = True
    sr.font.name = "Segoe UI"

    # Tabla matriz
    cols = 6
    table = doc.add_table(rows=1, cols=cols)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = True

    headers = ["N", "Dia", "Acuerdo / Requerimiento Auditado", "Solicitante", "Modulo", "Estado"]
    hdr_row = table.rows[0]
    for i, h in enumerate(headers):
        set_cell_shading(hdr_row.cells[i], "15803D")
        set_cell_text(hdr_row.cells[i], h, bold=True, size=8, color=WHITE,
                      alignment=WD_ALIGN_PARAGRAPH.CENTER)

    for idx, item in enumerate(CLIENT_ITEMS):
        num, fecha, acuerdo, solicitante, modulo, estado, nota_m = item
        row = table.add_row()
        zebra = ZEBRA_LIGHT if idx % 2 == 1 else "FFFFFF"
        for c in row.cells:
            set_cell_shading(c, zebra)

        set_cell_text(row.cells[0], str(num), size=8, alignment=WD_ALIGN_PARAGRAPH.CENTER)
        set_cell_text(row.cells[1], fecha, size=8, alignment=WD_ALIGN_PARAGRAPH.CENTER)
        set_cell_text(row.cells[2], acuerdo, size=8)
        set_cell_text(row.cells[3], solicitante, size=8)
        set_cell_text(row.cells[4], modulo, size=8)
        add_badge_text(row.cells[5], estado, size=8)

    # Set column widths approximately
    for row in table.rows:
        row.cells[0].width = Cm(1.0)
        row.cells[1].width = Cm(1.5)
        row.cells[2].width = Cm(8.0)
        row.cells[3].width = Cm(3.0)
        row.cells[4].width = Cm(3.0)
        row.cells[5].width = Cm(2.5)

    doc.add_paragraph()

    # -- SECCION 2: DETALLE POR DIA --
    h2 = doc.add_heading("2. Detalle Pormenorizado por Dia de Reunion con el Cliente", level=1)
    for run in h2.runs:
        run.font.color.rgb = GREEN

    current_week = None
    for date_key in ["21/10", "22/10", "26/10", "27/10", "28/10", "03/11", "05/11"]:
        info = REAL_MEETINGS[date_key]
        items_day = [i for i in CLIENT_ITEMS if i[1] == date_key]

        # Week header
        if date_key in ("21/10", "22/10"):
            wk = "SEMANA 1: 21-22 OCTUBRE (Reuniones con cliente verificadas)"
        elif date_key in ("26/10", "27/10", "28/10"):
            wk = "SEMANA 2: 26-28 OCTUBRE (Reuniones con cliente verificadas)"
        elif date_key in ("03/11", "05/11"):
            wk = "SEMANA 3: 03-05 NOVIEMBRE (Reuniones con cliente verificadas)"
        else:
            wk = "OTRA"

        if wk != current_week:
            current_week = wk
            wh = doc.add_heading(wk, level=2)
            for run in wh.runs:
                run.font.color.rgb = GREEN
                run.font.size = Pt(11)

        # Day header
        day_h = doc.add_heading(f"{info['day_label']} - {info['title_short']}", level=3)
        for run in day_h.runs:
            run.font.color.rgb = GREEN

        # Participants
        pp = doc.add_paragraph()
        pp.paragraph_format.space_after = Pt(3)
        pr1 = pp.add_run("Cliente / Solicitante(s) en Reunion: ")
        pr1.bold = True
        pr1.font.size = Pt(9)
        pr1.font.name = "Segoe UI"
        pr2 = pp.add_run(info["participants"])
        pr2.font.size = Pt(9)
        pr2.font.name = "Segoe UI"

        # Source
        sp = doc.add_paragraph()
        sp.paragraph_format.space_after = Pt(3)
        sr1 = sp.add_run("Fuente: ")
        sr1.bold = True
        sr1.font.size = Pt(9)
        sr1.font.name = "Segoe UI"
        sr2 = sp.add_run(info["source"])
        sr2.font.size = Pt(9)
        sr2.font.name = "Segoe UI"

        # Context
        cp = doc.add_paragraph()
        cp.paragraph_format.space_after = Pt(6)
        cr1 = cp.add_run("Contexto y Decision de Negocio: ")
        cr1.bold = True
        cr1.font.size = Pt(9)
        cr1.font.name = "Segoe UI"
        cr2 = cp.add_run(info["context"])
        cr2.font.size = Pt(9)
        cr2.font.name = "Segoe UI"

        # Items
        ap = doc.add_paragraph()
        ap.paragraph_format.space_after = Pt(3)
        ar = ap.add_run("Acuerdos Formales de la Reunion:")
        ar.bold = True
        ar.font.size = Pt(9)
        ar.font.name = "Segoe UI"

        for item in items_day:
            num, fecha, acuerdo, solicitante, modulo, estado, nota_m = item
            ip = doc.add_paragraph()
            ip.paragraph_format.left_indent = Cm(0.5)
            ip.paragraph_format.space_before = Pt(2)
            ip.paragraph_format.space_after = Pt(2)

            badge_color = BADGE_QA if estado == "En QA" else BADGE_CODEADO
            badge_text = "En QA" if estado == "En QA" else "Codeado sin revision"

            ir1 = ip.add_run(f"[#{num} - ")
            ir1.font.size = Pt(9)
            ir1.font.name = "Segoe UI"
            ir2 = ip.add_run(badge_text)
            ir2.font.size = Pt(9)
            ir2.font.name = "Segoe UI"
            ir2.font.color.rgb = badge_color
            ir2.bold = True
            ir3 = ip.add_run(f"] {acuerdo}")
            ir3.font.size = Pt(9)
            ir3.font.name = "Segoe UI"

            if nota_m:
                np = doc.add_paragraph()
                np.paragraph_format.left_indent = Cm(1.0)
                np.paragraph_format.space_before = Pt(1)
                np.paragraph_format.space_after = Pt(1)
                nr = np.add_run(f"Nota de consolidacion: {nota_m}")
                nr.font.size = Pt(8)
                nr.font.name = "Segoe UI"
                nr.font.color.rgb = RGBColor(0x7F, 0x8C, 0x8D)
                nr.italic = True

    doc.add_paragraph()

    # -- SECCION 3: IMPLEMENTACION SIN REUNION DE RESPALDO --
    h3 = doc.add_heading("3. Implementacion sin Reunion de Respaldo / Fuera de Matriz Cliente", level=1)
    for run in h3.runs:
        run.font.color.rgb = GREEN

    nota_sec = doc.add_paragraph()
    ns_r = nota_sec.add_run(
        "Los siguientes items fueron implementados en codigo pero no tienen transcripcion ni minuta "
        "de reunion con cliente que los respalde. Provienen de sesiones internas (Carlos, Jose, Sergio, Diego) "
        "o de sesiones de desarrollo sin presencia del cliente. No forman parte del conteo oficial de acuerdos "
        "con el cliente."
    )
    ns_r.font.size = Pt(9)
    ns_r.font.name = "Segoe UI"
    ns_r.italic = True

    # Tabla sin reunion
    nr_table = doc.add_table(rows=1, cols=5)
    nr_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    nr_headers = ["Fecha", "Origen (sesion interna)", "Item implementado", "Modulo", "Estado"]
    nr_hdr = nr_table.rows[0]
    for i, h in enumerate(nr_headers):
        set_cell_shading(nr_hdr.cells[i], "7F8C8D")
        set_cell_text(nr_hdr.cells[i], h, bold=True, size=8, color=WHITE,
                      alignment=WD_ALIGN_PARAGRAPH.CENTER)

    for idx, item in enumerate(NO_MEETING_ITEMS):
        fecha, origen, acuerdo, solicitante, modulo, estado = item
        row = nr_table.add_row()
        zebra = ZEBRA_LIGHT if idx % 2 == 1 else "FFFFFF"
        for c in row.cells:
            set_cell_shading(c, zebra)

        set_cell_text(row.cells[0], fecha, size=8, alignment=WD_ALIGN_PARAGRAPH.CENTER)
        set_cell_text(row.cells[1], origen, size=7)
        set_cell_text(row.cells[2], acuerdo, size=8)
        set_cell_text(row.cells[3], modulo, size=8)
        add_badge_text(row.cells[4], estado, size=8)

    for row in nr_table.rows:
        row.cells[0].width = Cm(1.5)
        row.cells[1].width = Cm(4.0)
        row.cells[2].width = Cm(7.5)
        row.cells[3].width = Cm(3.0)
        row.cells[4].width = Cm(2.5)

    doc.add_paragraph()

    # -- SECCION 4: RESUMEN DE CORRECCIONES --
    h4 = doc.add_heading("4. Registro de Correcciones Aplicadas (Auditoria 09/11/2026)", level=1)
    for run in h4.runs:
        run.font.color.rgb = GREEN

    corrections = [
        ("CRITICAL C1", "Eliminadas 6 fechas ficticias sin reunion cliente: 19/10, 20/10, 23/10, 29/10, 30/10, 04/11. "
         "Los items asociados se movieron a la seccion 3 (sin reunion de respaldo)."),
        ("CRITICAL C2", "Auditado solicitante contra minuta real para cada fecha. Corregido: 21/10 no era Agustin sino MJ "
         "(Agustin no estuvo); 03/11 no era 'MJ y Agustin' sino voz cliente PM (Agustin no mencionado)."),
        ("CRITICAL C3", "Items origen Carlos/Jose/Sergio/Diego sin ratificacion cliente reclasificados a seccion 3."),
        ("HIGH H3", "De-duplicados 5 items repetidos: #15/#47 (ciclo vida seguro), #11/#63 (anulacion), "
         "#31/#59 (devolucion), #27/#61 (activo fijo OC), #26/#62 (reversa proformas)."),
        ("HIGH H1", "Restaurado estilo visual Word: cabecera verde #15803D, zebra striping, badges de estado."),
        ("HIGH H8", "Eliminados hyperlinks a sesiones internas tipo carlos-vs-jose."),
    ]

    for code, desc in corrections:
        cp = doc.add_paragraph()
        cp.paragraph_format.space_before = Pt(3)
        cp.paragraph_format.space_after = Pt(3)
        cr1 = cp.add_run(f"{code}: ")
        cr1.bold = True
        cr1.font.size = Pt(9)
        cr1.font.name = "Segoe UI"
        cr1.font.color.rgb = GREEN
        cr2 = cp.add_run(desc)
        cr2.font.size = Pt(9)
        cr2.font.name = "Segoe UI"

    doc.add_paragraph()

    # -- PIE --
    footer_table = doc.add_table(rows=1, cols=4)
    footer_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    footer_data = [
        ("FECHA DE EMISION", "10 de Noviembre de 2026"),
        ("ACUERDOS CLIENTE", f"{n_total} Verificados"),
        ("SIN REUNION", f"{len(NO_MEETING_ITEMS)} Items"),
        ("ESTADO", f"{n_qa} En QA - {n_code} Codeados"),
    ]
    for i, (k, v) in enumerate(footer_data):
        set_cell_shading(footer_table.cell(0, i), "15803D")
        c = footer_table.cell(0, i)
        c.text = ""
        p = c.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r1 = p.add_run(f"{k}\n")
        r1.font.size = Pt(7)
        r1.font.color.rgb = RGBColor(0xC8, 0xE6, 0xC9)
        r1.font.name = "Segoe UI"
        r2 = p.add_run(v)
        r2.font.size = Pt(9)
        r2.font.color.rgb = WHITE
        r2.font.name = "Segoe UI"
        r2.bold = True

    return doc

# ---------------------------------------------------------------------------
# 4. MAIN
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    doc = build_document()

    base = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

    out1 = os.path.join(base, "docs", "sesiones", "revision-semana-2026-10-27-a-2026-11-05",
                        "informe-unificado-acuerdos-por-semana-erp-almahue.docx")
    out2 = os.path.join(base, "docs", "requerimientos",
                        "informe-unificado-acuerdos-por-semana-erp-almahue.docx")

    os.makedirs(os.path.dirname(out1), exist_ok=True)
    os.makedirs(os.path.dirname(out2), exist_ok=True)

    doc.save(out1)
    print(f"Guardado: {out1} ({os.path.getsize(out1)} bytes)")

    doc.save(out2)
    print(f"Guardado: {out2} ({os.path.getsize(out2)} bytes)")

    print(f"\nResumen:")
    n_client = len(CLIENT_ITEMS)
    n_no_meeting = len(NO_MEETING_ITEMS)
    n_qa = sum(1 for i in CLIENT_ITEMS if i[5] == "En QA")
    n_code = sum(1 for i in CLIENT_ITEMS if i[5] == "Codeado sin revision")
    print(f"  Acuerdos con cliente verificados: {n_client} ({n_qa} En QA, {n_code} Codeados)")
    print(f"  Items sin reunion de respaldo:    {n_no_meeting}")
    print(f"  Total items en documento:         {n_client + n_no_meeting}")
    print(f"  Items eliminados por duplicidad:  5 (#47>#15, #63>#11, #59>#31, #61>#27, #62>#26)")
    print(f"  Fechas ficticias eliminadas:      6 (19/10, 20/10, 23/10, 29/10, 30/10, 04/11)")
