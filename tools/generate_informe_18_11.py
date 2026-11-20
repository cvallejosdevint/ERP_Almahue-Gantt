# -*- coding: utf-8 -*-
"""Informe 18/11: totalizado + lista de estados + detalle por item. HTML/DOCX/MD."""
from __future__ import annotations

import html
from pathlib import Path

from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

ROOT = Path(r"E:\source\repos\Almahue\docs\requerimientos")
MD_OUT = ROOT / "informe-acuerdos-2026-11-18.md"
HTML_OUT = ROOT / "_informe_18_11.html"
DOCX_OUT = ROOT / "informe-acuerdos-2026-11-18.docx"

STATUS_FILL = {
    "En QA": "D4E6F1",
    "testeado y listo": "D5F5E3",
    "Codeado sin revision": "FCF3CF",
    "Pendiente de codigo": "FADBD8",
    "Pendiente de dato": "E8DAEF",
}
STATUS_FG = {
    "En QA": "#1A5276",
    "testeado y listo": "#145A32",
    "Codeado sin revision": "#7D6608",
    "Pendiente de codigo": "#922B21",
    "Pendiente de dato": "#6C3483",
}
HEADER = "5D6D7E"
BANNER = "1B4F72"

ITEMS = [
    {
        "n": "1",
        "dia": "18/11",
        "minuto": "[06:08] [06:28]",
        "acuerdo": "Preguntar el periodo de trabajo a todos los usuarios al iniciar (hoy sale en Fran y no en Mari).",
        "solicitante": "MJ / Fran",
        "modulo": "Admin / Periodo",
        "estado": "Pendiente de codigo",
        "detalle": (
            "Mari contrasta su usuario con el de Fran: al entrar, a Fran le pregunta el mes de trabajo y a ella no. "
            "El selector no debe depender del rol. No es un DTE."
        ),
    },
    {
        "n": "2",
        "dia": "18/11",
        "minuto": "[06:28] [13:02]",
        "acuerdo": "El rol de Fran no debe ver Parametrizacion de contratistas.",
        "solicitante": "MJ",
        "modulo": "Permisos / Contratistas",
        "estado": "Pendiente de codigo",
        "detalle": (
            "En la cuenta AFRAN aparece Parametrizacion de contratista, que no le corresponde. "
            "Al apretar Contratista debe ir al panel operativo (ingreso, proformas, aprobaciones). "
            "As-is de Reu2: digitadora/analista sin parametros. No se abre un permiso nuevo; se quita el que sobra."
        ),
    },
    {
        "n": "3",
        "dia": "18/11",
        "minuto": "[13:36] [15:00]",
        "acuerdo": "Al ingresar labores no debe bloquear con 'no hay temporadas en parametrizacion' ni ofrecer 2026 suelto.",
        "solicitante": "MJ / Fran",
        "modulo": "Contratistas / Temporadas",
        "estado": "Pendiente de codigo",
        "detalle": (
            "El mensaje no describe el hueco real. El corte 26/27 vive en Parametrizacion (11/10), pero Fran no parametriza (#2). "
            "Cargar una temporada en sala para seguir la prueba no es el diseno."
        ),
    },
    {
        "n": "4",
        "dia": "18/11",
        "minuto": "[17:22]",
        "acuerdo": "El segundo ingreso diario debe abrir en blanco (no arrastrar el anterior).",
        "solicitante": "MJ",
        "modulo": "Contratistas / Ingreso",
        "estado": "Pendiente de codigo",
        "detalle": (
            "Al armar una proforma con dos ingresos, el segundo formulario no debe traer cantidad, horas ni contratista del primero. "
            "Recargar la pagina no es el camino. Reutilizar datos en la demo fue atajo de prueba, no el caso."
        ),
    },
    {
        "n": "5",
        "dia": "18/11",
        "minuto": "[19:11]",
        "acuerdo": "La lista de proformas muestra lo mas reciente arriba.",
        "solicitante": "Fran / MJ",
        "modulo": "Contratistas / Proformas",
        "estado": "Pendiente de codigo",
        "detalle": (
            "Se crea una proforma y llega a pendientes. Lo nuevo queda abajo. Mari: deberia aparecerte arriba. "
            "Fran no tiene que buscar al final ni ordenar a mano."
        ),
    },
    {
        "n": "6",
        "dia": "18/11",
        "minuto": "[20:30]",
        "acuerdo": "En auditoria, el rotulo reversa pasa a modificada.",
        "solicitante": "MJ",
        "modulo": "Contratistas / Auditoria",
        "estado": "Pendiente de codigo",
        "detalle": (
            "En el flujo nuevo la modificacion se manda junto con la aprobacion [26:10], no es una reversa aparte. "
            "No se borra el rastro; se corrige el nombre. El camino de reversa de linea del unificado #16 (27/10) sigue con su rotulo."
        ),
    },
    {
        "n": "7",
        "dia": "18/11",
        "minuto": "[21:59] [24:56]",
        "acuerdo": "El PDF / detalle de una modificacion muestra que se cambio (montos y campos).",
        "solicitante": "MJ",
        "modulo": "Contratistas / Reversa",
        "estado": "Pendiente de codigo",
        "detalle": (
            "Hoy aparece el total dos veces (en sala, 505) y no los campos antes/despues. "
            "El visor debe servir para aprobar sin ir detalle por detalle a ciegas."
        ),
    },
    {
        "n": "8",
        "dia": "18/11",
        "minuto": "[22:11] [22:54]",
        "acuerdo": "Ir al documento abre la proforma correcta; no exige marcar Todos por periodo.",
        "solicitante": "MJ",
        "modulo": "Contratistas / Reversa",
        "estado": "Pendiente de codigo",
        "detalle": (
            "Sesion en septiembre y folio de noviembre: el listado no muestra la proforma hasta el check Todos. "
            "El vinculo debe abrir esa ficha. Marcar Todos no acredita el caso."
        ),
    },
    {
        "n": "9",
        "dia": "18/11",
        "minuto": "[24:12] [26:21]",
        "acuerdo": "Indicio en la ficha de la proforma de que hubo modificacion; trazabilidad con antes/despues.",
        "solicitante": "MJ",
        "modulo": "Contratistas / Proformas",
        "estado": "Pendiente de codigo",
        "detalle": (
            "Mari: Si al indicio [24:41] [25:13]. No obliga a recorrer auditoria fila a fila. "
            "El flujo nuevo manda la modificacion junto con la aprobacion."
        ),
    },
    {
        "n": "10",
        "dia": "18/11",
        "minuto": "[02:17:40] [02:21:50]",
        "acuerdo": "Al enviar una OC a aprobacion, Mari recibe la notificacion.",
        "solicitante": "MJ",
        "modulo": "Compras / Aprobaciones",
        "estado": "Pendiente de codigo",
        "detalle": (
            "Fran envia la OC. Mari: aqui no me llego. Con Todos a veces si. "
            "Debe enterarse sin cazar el filtro ni adivinar el periodo. "
            "La forma de la cadena (Mario o Mari o Lupe) no se cierra en esta sala."
        ),
    },
    {
        "n": "11",
        "dia": "18/11",
        "minuto": "[02:20:37]",
        "acuerdo": "Aviso si la fecha de la OC no es del periodo de sesion.",
        "solicitante": "MJ (caso en sala; frase de Carlos)",
        "modulo": "Compras / Periodo",
        "estado": "Pendiente de codigo",
        "detalle": (
            "OC con fecha noviembre mientras la sesion esta en septiembre. "
            "Al enviar a aprobacion, un mensaje de que se envia fuera del mes de trabajo. "
            "No se dicta si bloquea o solo avisa. No sustituye el gate de mes contable cerrado (#18)."
        ),
    },
    {
        "n": "12",
        "dia": "18/11",
        "minuto": "[01:09:15] [01:12:17]",
        "acuerdo": "Nota de cobro gasto directo: beneficiario > proveedor; observacion > glosa; sin descripcion duplicada; sin cantidad (siempre 1); quedan cuenta, centro de costo y precio.",
        "solicitante": "MJ",
        "modulo": "Compras / Notas de cobro",
        "estado": "Pendiente de codigo",
        "detalle": (
            "El Excel dice 'nueva nota de credito'; en sala es nota de cobro / gasto directo [01:08:48], no NC SII 61. "
            "El asiento de gasto directo del 27/10 se mantiene; este item es la pantalla de alta. "
            "Cache Asoex vs gasto directo se limpio con F12; no es backlog."
        ),
    },
    {
        "n": "13",
        "dia": "18/11",
        "minuto": "[01:10:19] [01:12:56]",
        "acuerdo": "TC informativo al elegir moneda; contabilizar en dolar, peso y yuan; moneda por linea; IVA siempre en peso al TC del documento.",
        "solicitante": "MJ",
        "modulo": "Compras / Notas de cobro",
        "estado": "Pendiente de codigo",
        "detalle": (
            "En productores el neto puede ir en dolar. El IVA no usa el TC 'de hoy'. "
            "Mari: la nota de gasto no es el libro de compras [01:13:37]."
        ),
    },
    {
        "n": "14",
        "dia": "18/11",
        "minuto": "[01:15:03] [01:18:02] [01:37:07]",
        "acuerdo": "Notas de cobro (gasto y embarcador) pasan por aprobacion. Fran no contabiliza directo. Al aprobarse se contabiliza.",
        "solicitante": "MJ / Fran",
        "modulo": "Compras / Aprobaciones",
        "estado": "Pendiente de codigo",
        "detalle": (
            "Acota el 27/10 (contabilizar como segundo acto / sin cadena). Fran genera el borrador. "
            "Al aprobar se arma el asiento; no hay un segundo clic Contabilizar como regla. "
            "Un 200 del POST contabilizar desde BORRADOR no acredita este item."
        ),
    },
    {
        "n": "15",
        "dia": "18/11",
        "minuto": "[01:39:46] [01:41:50]",
        "acuerdo": "Embarcador: linea de imputacion fija. Debe los proveedores que se rebajan; haber el proveedor que pago.",
        "solicitante": "MJ",
        "modulo": "Compras / Embarcador",
        "estado": "Pendiente de codigo",
        "detalle": (
            "Confirma el asiento del 27/10. El totalizado es informativo y debe sumar lo seleccionado. "
            "El trio cuenta / CC / elemento en embarcador no esta en el audio; esta en gasto directo (#12) y en el detalle de OC (#22)."
        ),
    },
    {
        "n": "16",
        "dia": "18/11",
        "minuto": "[10:26] [11:37] [39:29]",
        "acuerdo": "Submodulo o boton de reapertura en el cierre de contratistas y de insumos. Hoy cerrado no deja ingresar movimientos nuevos.",
        "solicitante": "MJ",
        "modulo": "Contratistas / Insumos",
        "estado": "Pendiente de codigo",
        "detalle": (
            "Cerraron contratistas el 10/11. Prefiere un espacio de estado (fecha, motivo, abierto/cerrado) y camino para cargar faltantes. "
            "Choque con el unificado #16 (27/10): aquel acuerdo sigue para corregir una linea ya centralizada, sin reabrir por eso. "
            "Este #16 de sala pide reapertura de modulo para movimientos nuevos. Este informe no edita el Doc de 69."
        ),
    },
    {
        "n": "17",
        "dia": "18/11",
        "minuto": "[35:18] [38:15]",
        "acuerdo": "Usuario normal solicita reapertura. Jefatura da el primer VB. Contabilidad ejecuta abrir/cerrar.",
        "solicitante": "MJ",
        "modulo": "Contratistas / Contabilidad",
        "estado": "Pendiente de codigo",
        "detalle": (
            "No cualquier mortal ejecuta la apertura. El jefe no tiene el control del modulo [38:15]. "
            "El POST actual de 'reapertura' exige proforma: es el tramite del #16 viejo, no este flujo."
        ),
    },
    {
        "n": "18",
        "dia": "18/11",
        "minuto": "[40:08] [40:27]",
        "acuerdo": "Compra, venta y tesoreria no tienen cierre propio: si el mes contable esta cerrado se mira y no se ingresa.",
        "solicitante": "MJ",
        "modulo": "Tesoreria / Ventas / Compras",
        "estado": "Pendiente de codigo",
        "detalle": (
            "En Agrosoft el comprobante del mes cerrado sale gris [42:55]. Pide replicarlo: se revisa, no se modifica. "
            "No copiar Traspaso a compras/ventas/tesoreria."
        ),
    },
    {
        "n": "19",
        "dia": "18/11",
        "minuto": "[36:43] [45:30] [45:54]",
        "acuerdo": "Reabrir un modulo con el mes contable cerrado exige abrir los dos. Al volver a cerrar: recalculo de saldos y dos cierres. El asiento de centralizacion se actualiza con las proformas nuevas.",
        "solicitante": "MJ",
        "modulo": "Contabilidad / Contratistas",
        "estado": "Pendiente de codigo",
        "detalle": (
            "Orden: abrir contable, abrir modulo; al terminar, cerrar modulo, cerrar contable. "
            "El comprobante de cierre no se deja viejo ni se anula para inventar otro: se actualiza. "
            "Sigue prohibido el asiento de ajuste de una sola proforma ya incluida (piso 05/11, unificado #16)."
        ),
    },
    {
        "n": "20",
        "dia": "18/11",
        "minuto": "[46:05] [47:23]",
        "acuerdo": "Notificacion a contabilidad al reabrir y al cerrar de nuevo. Icono de modificaciones post-cierre que lleva a auditoria. No hace falta marcar el periodo.",
        "solicitante": "MJ",
        "modulo": "Contabilidad / Auditoria",
        "estado": "Pendiente de codigo",
        "detalle": (
            "El icono Modificada post-cierre del #16 (linea) no sustituye este ciclo de ingresos nuevos. "
            "Mari no quiere un sello permanente del periodo [46:50]."
        ),
    },
    {
        "n": "21",
        "dia": "18/11",
        "minuto": "[58:00] [58:39] [01:00:31]",
        "acuerdo": "Restaurar OV de exportacion con datos COMEX en el paso 1. El analista Comex arma la nota/OV; el jefe factura.",
        "solicitante": "MJ",
        "modulo": "Ventas / COMEX",
        "estado": "Pendiente de codigo",
        "detalle": (
            "En sala el paso 1 no tenia marcar exportacion ni COMEX. MJ confirma la nota de venta Comex como control [58:00]. "
            "La hipotesis de emitir 110 saltandose la OV no entra. Reciben invoice de afuera [01:01:03]: hecho operativo, no alta. "
            "No se emite 33/34/52/56/61 ni 110 en este paquete."
        ),
    },
    {
        "n": "22",
        "dia": "18/11",
        "minuto": "[02:22:27]",
        "acuerdo": "Detalle de aprobacion de OC: cuenta, centro de costo y elemento de costo (no area de negocio).",
        "solicitante": "MJ",
        "modulo": "Compras / Aprobaciones",
        "estado": "Pendiente de codigo",
        "detalle": (
            "Primero se aprueba, despues recepcion [02:22:00]; no se invierte el orden. "
            "Mari se corrige: no pedir area de negocio. Los IDs ya van en las lineas; tienen que verse en el resumen de aprobacion."
        ),
    },
    {
        "n": "23",
        "dia": "18/11",
        "minuto": "[02:25:57] [02:30:02]",
        "acuerdo": "Plan de cuentas: subcuentas por linea de detalle. Primero la cuenta, despues agregar una o mas subcuentas. Heredan CC y elemento de costo.",
        "solicitante": "MJ",
        "modulo": "Parametrizacion / Cuentas",
        "estado": "Pendiente de codigo",
        "detalle": (
            "Balance por cuenta; gestion por subcuenta. No inflar 20 cuentas Fletes ni usar el articulo como unico desglose. "
            "Una subcuenta pertenece a una sola cuenta. Carlos se reserva una propuesta de pantalla [02:26:18]; no es sprint de schema a ciegas."
        ),
    },
    {
        "n": "24",
        "dia": "18/11",
        "minuto": "[41:39]",
        "acuerdo": "Cierre de sesion por inactividad y al no quedar pestanas del ERP.",
        "solicitante": "MJ",
        "modulo": "Admin / Seguridad",
        "estado": "Pendiente de codigo",
        "detalle": (
            "Cliente ~20 min [41:39]. Carlos en prueba habla de una hora: hipotesis. El numero queda a definir con el cliente. "
            "No copiar el bloqueo por modulo inactivo de Agrosoft [42:34]."
        ),
    },
    {
        "n": "25",
        "dia": "18/11",
        "minuto": "[50:42] [51:09] [51:50]",
        "acuerdo": "Exportadora no trabaja inventario fisico. En Agrosoft tipeaban cantidad y precio. Definicion de control (stock ficticio / totalizado) queda con Agustin.",
        "solicitante": "MJ",
        "modulo": "Ventas / Inventario",
        "estado": "Pendiente de dato",
        "detalle": (
            "ALM Services si tiene stock [52:49]. El check 'la empresa maneja inventario' (Carlos [51:18]) es hipotesis: no entra. "
            "No hay caso de uso cerrado ni parametro de empresa hasta la vuelta con Agustin."
        ),
    },
]


def counts():
    from collections import Counter

    c = Counter(i["estado"] for i in ITEMS)
    total = len(ITEMS)
    order = [
        "En QA",
        "testeado y listo",
        "Codeado sin revision",
        "Pendiente de codigo",
        "Pendiente de dato",
    ]
    rows = []
    for est in order:
        n = c.get(est, 0)
        pct = f"{round(n * 100 / total)}%"
        rows.append((est, n, pct))
    return rows, total, c


def write_md() -> None:
    rows, total, c = counts()
    lines = [
        "# ERP ALMAHUE - CONTROL EJECUTIVO Y AUDITORIA DE REUNIONES",
        "",
        "## Informe de Acuerdos con el Cliente - Sala 18/11/2026",
        "",
        "*Documento nuevo. No reemplaza ni reenumera el unificado de 69 acuerdos. Numeracion local de esta sala: #1 a #25.*",
        "",
        "Drive: https://docs.google.com/document/d/1LBjDRTvkXwgnxruf6GWaDGsvX2aaNVGjMOC57fy6qOs/edit",
        "",
        "**Fecha de emision:** 18/11/2026",
        "**Sala:** Maria Jesus Vial (MJ / Mari), Francisca (Fran). Devint (Carlos) en la demo. Diego entra en compras. Sergio no esta.",
        "**Fuentes:** transcripcion-2026-11-18-reunion.md, minuta reunion-2026-11-18-cliente.md, contraste Excel.",
        "",
        "Nota metodologica: solo entra lo que dice o confirma el cliente. Carlos y Sergio son hipotesis. Si minuta, Excel y transcripcion chocan, gana la transcripcion.",
        "",
        "**Convencion de Estados:**",
        "",
        "- **En QA:** implementado y listo para ciclo de pruebas.",
        "- **testeado y listo:** verificado en QA e implementado.",
        "- **Codeado sin revision:** en codigo, sin contraste operativo.",
        "- **Pendiente de codigo:** acordado en sala y todavia no implementado.",
        "- **Pendiente de dato:** el cliente lo dejo abierto (vuelta con Agustin u otro).",
        "",
        "# 1. Matriz de Cumplimiento - Sala 18/11",
        "",
        f"Total: {total} acuerdos. Cierre 18/11: {c.get('Pendiente de codigo', 0)} Pendiente de codigo, "
        f"{c.get('Pendiente de dato', 0)} Pendiente de dato, 0 En QA, 0 testeado, 0 codeado.",
        "",
        "Resumen por estado",
        "",
        "| Estado | Cantidad | % |",
        "| :---: | :---: | :--- |",
    ]
    for est, n, pct in rows:
        lines.append(f"| {est} | {n} | {pct} |")
    lines.append(f"| Total | {total} | 100% |")
    lines.extend(
        [
            "",
            "| N | Dia | Acuerdo / Requerimiento Auditado | Solicitante | Modulo | Estado |",
            "| :---: | :---: | :--- | :--- | :--- | :---: |",
        ]
    )
    for i in ITEMS:
        lines.append(
            f"| {i['n']} | {i['dia']} | {i['acuerdo']} | {i['solicitante']} | {i['modulo']} | {i['estado']} |"
        )
    lines.extend(
        [
            "",
            "# 2. Detalle Pormenorizado por Dia de Reunion con el Cliente",
            "",
            "## SEMANA 18 DE NOVIEMBRE 2026 (Reunion sala cliente - contratistas, cierre, COMEX y compras)",
            "",
            "### Miercoles 18 de Noviembre de 2026 - Contratistas, cierre, COMEX y compras",
            "Cliente / Solicitante(s) en Reunion: Maria Jesus Vial (MJ / Mari) y Francisca (Fran). Diego entra en compras. Devint (Carlos) en la demo.",
            "Fuente: Transcripcion transcripcion-2026-11-18-reunion.md y minuta reunion-2026-11-18-cliente.md (Screen Recording 2026-11-18 121142.mp4, 02:37:11).",
            "Contexto y Decision de Negocio: recorrido con la cuenta de Fran (proforma de la semana anterior), cierre de contratistas ya hecho el 10/11, intento de factura 110, notas de cobro y OC. El audio dice AlmaWeb por Almahue Export.",
            "Acuerdos Formales de la Reunion:",
            "",
        ]
    )
    for i in ITEMS:
        lines.append(f"[#{i['n']} - {i['estado']}] {i['acuerdo']}")
        lines.append(f"Minuto: {i['minuto']}. Modulo: {i['modulo']}. Solicitante: {i['solicitante']}.")
        lines.append(i["detalle"])
        lines.append("")
    lines.extend(
        [
            "Notas de la sala que no suman un acuerdo nuevo:",
            "Cache del navegador (Asoex vs gasto directo): se limpio con F12. No es backlog.",
            "Cadena primer eslabon Mario o Mari o Lupe [01:43:47]: Mari pregunta, no cierra un cambio. Organigrama real queda pendiente de dato.",
            "Check 'la empresa maneja inventario' (Carlos [51:18]): hipotesis. Cubierto como pendiente de dato en #25.",
            "Reunion GoSocket 17/11: contrato, XML Acepta y CAF. Informe aparte.",
            "",
            "Olas de abordaje (vista ejecutiva, no codigo): Ola 1 bugs sala #1-#11 #22 #24; Ola 2 notas de cobro #12-#15; Ola 3 cierre y reapertura #16-#20; Ola 4 COMEX y OV #21 (#25 espera Agustin); Ola 5 subcuentas #23.",
            "",
            "Paquete de requerimientos: docs/requerimientos/ajustes-sala-2026-11-18/.",
            "",
        ]
    )
    MD_OUT.write_text("\n".join(lines), encoding="utf-8")


def e(s: str) -> str:
    return html.escape(s)


def badge_html(status: str) -> str:
    bg = "#" + STATUS_FILL.get(status, "FFFFFF")
    fg = STATUS_FG.get(status, "#000000")
    return (
        f'<table border="0" cellpadding="3" cellspacing="0">'
        f'<tr><td bgcolor="{bg}"><font color="{fg}"><b>{e(status)}</b></font></td></tr>'
        f"</table>"
    )


def cell(text: str, bg: str | None = None, bold: bool = False, align: str = "left") -> str:
    b = f' bgcolor="{bg}"' if bg else ""
    fnt = "<b>" + e(text) + "</b>" if bold else e(text)
    return f'<td{b} valign="top" align="{align}">{fnt}</td>'


def write_html() -> None:
    rows, total, c = counts()
    sum_tr = [
        "<tr>"
        + cell("Estado", bg="#" + HEADER, bold=True, align="center")
        + cell("Cantidad", bg="#" + HEADER, bold=True, align="center")
        + cell("%", bg="#" + HEADER, bold=True, align="center")
        + "</tr>"
    ]
    for est, n, pct in rows:
        sum_tr.append(
            "<tr>"
            + cell(est, bg="#" + STATUS_FILL[est], bold=True)
            + cell(str(n), align="center")
            + cell(pct, align="center")
            + "</tr>"
        )
    sum_tr.append(
        "<tr>"
        + cell("Total", bg="#D5F5E3", bold=True)
        + cell(str(total), bg="#D5F5E3", bold=True, align="center")
        + cell("100%", bg="#D5F5E3", bold=True, align="center")
        + "</tr>"
    )
    summary = (
        '<table border="1" cellpadding="4" cellspacing="0" width="480" '
        'style="border-collapse:collapse;font-family:Arial;font-size:10pt">'
        + "".join(sum_tr)
        + "</table>"
    )
    header = ["N", "Dia", "Acuerdo / Requerimiento Auditado", "Solicitante", "Modulo", "Estado"]
    tr = [
        "<tr>"
        + "".join(cell(h, bg="#" + HEADER, bold=True, align="center") for h in header)
        + "</tr>"
    ]
    for i in ITEMS:
        tr.append(
            "<tr>"
            + cell(i["n"], bg="#F4F6F7", align="center")
            + cell(i["dia"], align="center")
            + cell(i["acuerdo"])
            + cell(i["solicitante"])
            + cell(i["modulo"])
            + cell(i["estado"], bg="#" + STATUS_FILL[i["estado"]], bold=True, align="center")
            + "</tr>"
        )
    matrix = (
        '<table border="1" cellpadding="4" cellspacing="0" width="100%" '
        'style="border-collapse:collapse;font-family:Arial;font-size:9pt">'
        + "".join(tr)
        + "</table>"
    )
    dparts = [
        "<h2>2. Detalle Pormenorizado por Dia de Reunion con el Cliente</h2>",
        "<h2>SEMANA 18 DE NOVIEMBRE 2026 (Reunion sala cliente - contratistas, cierre, COMEX y compras)</h2>",
        "<h3>Miercoles 18 de Noviembre de 2026 - Contratistas, cierre, COMEX y compras</h3>",
        "<p>Cliente / Solicitante(s) en Reunion: Maria Jesus Vial (MJ / Mari) y Francisca (Fran). Diego entra en compras. Devint (Carlos) en la demo.</p>",
        "<p>Fuente: Transcripcion transcripcion-2026-11-18-reunion.md y minuta reunion-2026-11-18-cliente.md.</p>",
        "<p>Contexto y Decision de Negocio: recorrido con la cuenta de Fran, cierre de contratistas el 10/11, intento de factura 110, notas de cobro y OC.</p>",
        "<p><b>Acuerdos Formales de la Reunion:</b></p>",
    ]
    for i in ITEMS:
        dparts.append(
            f"<p><b>[#{e(i['n'])} - </b>{badge_html(i['estado'])}<b>]</b> {e(i['acuerdo'])}</p>"
        )
        dparts.append(
            f"<p>Minuto: {e(i['minuto'])}. Modulo: {e(i['modulo'])}. Solicitante: {e(i['solicitante'])}.</p>"
        )
        dparts.append(f"<p>{e(i['detalle'])}</p>")
    dparts.append(
        "<p>Notas de la sala que no suman un acuerdo nuevo: cache F12 Asoex vs gasto directo; organigrama primer eslabon sin cierre; GoSocket 17/11 informe aparte.</p>"
    )
    tot_line = (
        f"<b>Total: {total}</b> - {c.get('Pendiente de codigo', 0)} Pendiente de codigo "
        f"({round(c.get('Pendiente de codigo', 0) * 100 / total)}%), "
        f"{c.get('Pendiente de dato', 0)} Pendiente de dato "
        f"({round(c.get('Pendiente de dato', 0) * 100 / total)}%), 0 En QA, 0 testeado, 0 codeado."
    )
    html_doc = f"""<!DOCTYPE html>
<html><head><meta charset="utf-8"></head>
<body style="font-family:Arial,sans-serif;font-size:10pt">
<table width="100%" cellpadding="12"><tr>
<td bgcolor="#1B4F72" align="center">
<font color="#FFFFFF"><b>ERP ALMAHUE - CONTROL EJECUTIVO Y AUDITORIA DE REUNIONES</b><br>
Informe de Acuerdos con el Cliente - Sala 18/11/2026<br>
<i>Documento nuevo. No reenumera el unificado de 69 acuerdos. Numeracion local #1 a #25.</i></font>
</td></tr></table>
<p>Nota metodologica: acuerdos con cliente verificados (Mari / Fran). Carlos y Sergio son hipotesis. Gana la transcripcion.</p>
<p><b>Convencion:</b></p>
<table border="0" cellpadding="4" cellspacing="4"><tr>
<td bgcolor="#D4E6F1"><font color="#1A5276"><b>En QA</b></font></td>
<td bgcolor="#D5F5E3"><font color="#145A32"><b>testeado y listo</b></font></td>
<td bgcolor="#FCF3CF"><font color="#7D6608"><b>Codeado sin revision</b></font></td>
<td bgcolor="#FADBD8"><font color="#922B21"><b>Pendiente de codigo</b></font></td>
<td bgcolor="#E8DAEF"><font color="#6C3483"><b>Pendiente de dato</b></font></td>
</tr></table>
<h1>1. Matriz de Cumplimiento</h1>
<p>{tot_line}</p>
<p><b>Resumen por estado</b></p>
{summary}
<p></p>
{matrix}
{''.join(dparts)}
</body></html>
"""
    HTML_OUT.write_text(html_doc, encoding="utf-8")


def shade(cell, hex_color: str) -> None:
    tc = cell._tc
    tcPr = tc.get_or_add_tcPr()
    for old in tcPr.findall(qn("w:shd")):
        tcPr.remove(old)
    shd = OxmlElement("w:shd")
    shd.set(qn("w:fill"), hex_color)
    shd.set(qn("w:val"), "clear")
    tcPr.append(shd)


def set_cell_text(cell, text, *, bold=False, size=9, color=None, align="left"):
    cell.text = ""
    p = cell.paragraphs[0]
    if align == "center":
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run(text)
    run.bold = bold
    run.font.size = Pt(size)
    run.font.name = "Arial"
    r = run._element
    rPr = r.get_or_add_rPr()
    rFonts = rPr.find(qn("w:rFonts"))
    if rFonts is None:
        rFonts = OxmlElement("w:rFonts")
        rPr.append(rFonts)
    rFonts.set(qn("w:ascii"), "Arial")
    rFonts.set(qn("w:hAnsi"), "Arial")
    if color:
        run.font.color.rgb = RGBColor.from_string(color)


def write_docx() -> None:
    rows, total, c = counts()
    doc = Document()
    for sec in doc.sections:
        sec.top_margin = Cm(1.2)
        sec.bottom_margin = Cm(1.2)
        sec.left_margin = Cm(1.2)
        sec.right_margin = Cm(1.2)

    banner = doc.add_table(rows=1, cols=1)
    banner.alignment = WD_TABLE_ALIGNMENT.CENTER
    cell0 = banner.cell(0, 0)
    shade(cell0, BANNER)
    cell0.text = ""
    p = cell0.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run("ERP ALMAHUE - CONTROL EJECUTIVO Y AUDITORIA DE REUNIONES\n")
    r.bold = True
    r.font.color.rgb = RGBColor(255, 255, 255)
    r.font.size = Pt(14)
    r.font.name = "Arial"
    r2 = p.add_run("Informe de Acuerdos con el Cliente - Sala 18/11/2026\n")
    r2.font.color.rgb = RGBColor(255, 255, 255)
    r2.font.size = Pt(11)
    r3 = p.add_run("Documento nuevo. No reenumera el unificado de 69. Numeracion local #1 a #25.")
    r3.italic = True
    r3.font.color.rgb = RGBColor(255, 255, 255)
    r3.font.size = Pt(9)

    doc.add_paragraph(
        "Nota metodologica: acuerdos con cliente verificados (Mari / Fran). Carlos y Sergio son hipotesis. Gana la transcripcion."
    )
    conv = doc.add_paragraph()
    conv.add_run("Convencion: ").bold = True
    conv.add_run(
        "En QA (azul) | testeado y listo (verde) | Codeado sin revision (amarillo) | "
        "Pendiente de codigo (rojo) | Pendiente de dato (violeta)"
    )

    h = doc.add_heading("1. Matriz de Cumplimiento", level=1)
    h.runs[0].font.color.rgb = RGBColor(0x1B, 0x4F, 0x72)

    tot = doc.add_paragraph()
    tot.add_run(f"Total: {total}").bold = True
    tot.add_run(
        f" - {c.get('Pendiente de codigo', 0)} Pendiente de codigo "
        f"({round(c.get('Pendiente de codigo', 0) * 100 / total)}%), "
        f"{c.get('Pendiente de dato', 0)} Pendiente de dato "
        f"({round(c.get('Pendiente de dato', 0) * 100 / total)}%), 0 En QA, 0 testeado, 0 codeado."
    )

    doc.add_paragraph("Resumen por estado").runs[0].bold = True
    st = doc.add_table(rows=2 + len(rows), cols=3)
    st.style = "Table Grid"
    set_cell_text(st.cell(0, 0), "Estado", bold=True, size=10, color="FFFFFF", align="center")
    set_cell_text(st.cell(0, 1), "Cantidad", bold=True, size=10, color="FFFFFF", align="center")
    set_cell_text(st.cell(0, 2), "%", bold=True, size=10, color="FFFFFF", align="center")
    shade(st.cell(0, 0), HEADER)
    shade(st.cell(0, 1), HEADER)
    shade(st.cell(0, 2), HEADER)
    for i, (est, n, pct) in enumerate(rows, start=1):
        fill = STATUS_FILL[est]
        set_cell_text(st.cell(i, 0), est, bold=True, size=10)
        set_cell_text(st.cell(i, 1), str(n), bold=False, size=10, align="center")
        set_cell_text(st.cell(i, 2), pct, size=10, align="center")
        shade(st.cell(i, 0), fill)
    last = 1 + len(rows)
    set_cell_text(st.cell(last, 0), "Total", bold=True, size=10)
    set_cell_text(st.cell(last, 1), str(total), bold=True, size=10, align="center")
    set_cell_text(st.cell(last, 2), "100%", bold=True, size=10, align="center")
    shade(st.cell(last, 0), "D5F5E3")
    shade(st.cell(last, 1), "D5F5E3")
    shade(st.cell(last, 2), "D5F5E3")

    doc.add_paragraph()
    table = doc.add_table(rows=1 + len(ITEMS), cols=6)
    table.style = "Table Grid"
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    headers = ["N", "Dia", "Acuerdo / Requerimiento Auditado", "Solicitante", "Modulo", "Estado"]
    for j, htxt in enumerate(headers):
        set_cell_text(table.cell(0, j), htxt, bold=True, size=9, color="FFFFFF", align="center")
        shade(table.cell(0, j), HEADER)
    for i, item in enumerate(ITEMS, start=1):
        estado = item["estado"]
        set_cell_text(table.cell(i, 0), item["n"], size=8, align="center")
        shade(table.cell(i, 0), "F4F6F7")
        set_cell_text(table.cell(i, 1), item["dia"], size=8, align="center")
        set_cell_text(table.cell(i, 2), item["acuerdo"], size=8)
        set_cell_text(table.cell(i, 3), item["solicitante"], size=8)
        set_cell_text(table.cell(i, 4), item["modulo"], size=8)
        set_cell_text(table.cell(i, 5), estado, bold=True, size=8, align="center")
        shade(table.cell(i, 5), STATUS_FILL.get(estado, "FFFFFF"))

    h2 = doc.add_heading("2. Detalle Pormenorizado por Dia de Reunion con el Cliente", level=1)
    h2.runs[0].font.color.rgb = RGBColor(0x1B, 0x4F, 0x72)
    h3 = doc.add_heading(
        "SEMANA 18 DE NOVIEMBRE 2026 (Reunion sala cliente - contratistas, cierre, COMEX y compras)",
        level=2,
    )
    h3.runs[0].font.color.rgb = RGBColor(0x1B, 0x4F, 0x72)
    doc.add_heading("Miercoles 18 de Noviembre de 2026 - Contratistas, cierre, COMEX y compras", level=3)
    doc.add_paragraph(
        "Cliente / Solicitante(s) en Reunion: Maria Jesus Vial (MJ / Mari) y Francisca (Fran). Diego entra en compras. Devint (Carlos) en la demo."
    )
    doc.add_paragraph(
        "Fuente: Transcripcion transcripcion-2026-11-18-reunion.md y minuta reunion-2026-11-18-cliente.md."
    )
    doc.add_paragraph(
        "Contexto y Decision de Negocio: recorrido con la cuenta de Fran, cierre de contratistas el 10/11, intento de factura 110, notas de cobro y OC."
    )
    pacc = doc.add_paragraph()
    pacc.add_run("Acuerdos Formales de la Reunion:").bold = True
    for item in ITEMS:
        p = doc.add_paragraph()
        p.add_run(f"[#{item['n']} - {item['estado']}] ").bold = True
        p.add_run(item["acuerdo"])
        doc.add_paragraph(
            f"Minuto: {item['minuto']}. Modulo: {item['modulo']}. Solicitante: {item['solicitante']}."
        )
        doc.add_paragraph(item["detalle"])
    doc.add_paragraph(
        "Notas de la sala que no suman un acuerdo nuevo: cache F12 Asoex vs gasto directo; organigrama primer eslabon sin cierre; GoSocket 17/11 informe aparte."
    )
    doc.save(DOCX_OUT)


def main() -> None:
    write_md()
    write_html()
    write_docx()
    print(MD_OUT)
    print(HTML_OUT, HTML_OUT.stat().st_size)
    print(DOCX_OUT, DOCX_OUT.stat().st_size)


if __name__ == "__main__":
    main()
