# -*- coding: utf-8 -*-
"""Excel de seguimiento: modulo, submodulo (pantalla del menu) y funcion desglosada."""
from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import FormulaRule, CellIsRule
from openpyxl.worksheet.page import PageMargins
from pathlib import Path
import re

CRUD = ("Listar", "Consultar", "Editar", "Crear")
SIN_CREAR = ("Listar", "Consultar", "Editar")
VER = ("Listar", "Consultar")
VER_EXPORTAR = ("Listar", "Consultar", "Exportar")
FICHA = ("Consultar", "Editar")


def F(modulo, submodulo, area, funciones):
    return [(modulo, submodulo, fn, area) for fn in funciones]


def armar():
    rows = []
    a = rows.extend

    # Administracion. Empresas: el cliente lista, consulta y edita. No crea sociedades.
    a(F("Administracion", "Empresas", "Administracion", SIN_CREAR))
    a(F("Administracion", "Plantilla documentos", "Administracion", FICHA))
    a(F("Administracion", "Plantilla documentos > Vista previa", "Administracion", ("Imprimir",)))
    a(F("Administracion", "Usuarios", "Administracion", CRUD))
    a(F("Administracion", "Roles y permisos", "Administracion", CRUD))
    a(F("Administracion", "Roles y permisos > Matriz de pantallas", "Administracion", ("Marcar lectura", "Marcar escritura")))
    a(F("Administracion", "Configuracion de correos", "Administracion", FICHA))
    a(F("Administracion", "Organigrama y reglas", "Administracion", SIN_CREAR))
    a(F("Administracion", "Organigrama y reglas > Area", "Administracion", ("Crear", "Editar")))
    a(F("Administracion", "Organigrama y reglas > Escala", "Administracion", ("Editar",)))
    a(F("Administracion", "Organigrama y reglas > Suplencia", "Administracion", ("Editar",)))
    a(F("Administracion", "Organigrama y reglas > Administrador por modulo", "Administracion", ("Asignar",)))
    a(F("Administracion", "Visto bueno y reapertura", "Administracion", FICHA))

    # Parametrizacion: mantenedores con alta. Indicadores BC solo se consultan.
    for sub in (
        "Monedas",
        "Unidades de medida",
        "Temporadas",
        "Bancos",
        "Centros de costo",
        "Elementos de costo",
        "Areas de negocio",
        "Conceptos",
        "Codigos financieros",
        "Tipos de documento",
    ):
        a(F("Parametrizacion", sub, "Parametrizacion", CRUD))
    a(F("Parametrizacion", "Familias y subfamilias", "Parametrizacion", CRUD))
    a(F("Parametrizacion", "Familias y subfamilias > Subfamilias", "Parametrizacion", CRUD))
    a(F("Parametrizacion", "Plan de cuentas", "Parametrizacion", CRUD))
    a(F("Parametrizacion", "Plan de cuentas > Importar Excel", "Parametrizacion", ("Importar",)))
    a(F("Parametrizacion", "Plan de cuentas > Cuenta", "Parametrizacion", ("Deshabilitar",)))
    a(F("Parametrizacion", "Factor de honorarios", "Parametrizacion", FICHA))
    a(F("Parametrizacion", "Indicadores BC", "Parametrizacion", VER))
    a(F("Parametrizacion", "Proveedores", "Parametrizacion", CRUD))
    a(F("Parametrizacion", "Proveedores > Solicitud de ficha", "Parametrizacion", ("Imprimir",)))
    a(F("Parametrizacion", "Productores", "Parametrizacion", CRUD))
    for sub in ("Labores", "Sectores", "Faenas", "Actividades", "Unidades de control"):
        a(F("Parametrizacion", f"Contratista > {sub}", "Parametrizacion", CRUD))
    a(F("Parametrizacion", "Contratista > Labor y actividad", "Parametrizacion", ("Vincular",)))
    for sub in ("Familias", "Subfamilias", "Ubicaciones"):
        a(F("Parametrizacion", f"Activo fijo > {sub}", "Parametrizacion", CRUD))
    a(F("Parametrizacion", "Activo fijo > IPC", "Parametrizacion", ("Editar",)))

    # Contratistas
    a(F("Contratistas", "Listado", "Contratistas", CRUD))
    a(F("Contratistas", "Ingreso diario", "Contratistas", VER + ("Editar",)))
    a(F("Contratistas", "Ingreso diario > Jornada", "Contratistas", ("Crear",)))
    a(F("Contratistas", "Ingreso diario > Trato", "Contratistas", ("Crear",)))
    a(F("Contratistas", "Proformas y facturas", "Contratistas", VER))
    a(F("Contratistas", "Proformas y facturas > Borrador", "Contratistas", ("Crear",)))
    a(F("Contratistas", "Proformas y facturas > Definitiva", "Contratistas", ("Pasar a definitiva",)))
    a(F("Contratistas", "Proformas y facturas > Enviar a contratista", "Contratistas", ("Enviar",)))
    a(F("Contratistas", "Proformas y facturas > Factura", "Contratistas", ("Vincular", "Desvincular")))
    a(F("Contratistas", "Proformas y facturas > Reclamo", "Contratistas", ("Registrar",)))
    a(F("Contratistas", "Proformas y facturas > Modificacion", "Contratistas", ("Solicitar",)))
    a(F("Contratistas", "Aprobaciones", "Contratistas", VER))
    a(F("Contratistas", "Aprobaciones > PIN", "Contratistas", ("Aprobar", "Rechazar")))
    a(F("Contratistas", "Cierre de mes", "Contratistas", ("Consultar",)))
    a(F("Contratistas", "Cierre de mes > Centralizar", "Contratistas", ("Ejecutar",)))
    a(F("Contratistas", "Cierre de mes > Reapertura", "Contratistas", ("Solicitar",)))
    a(F("Contratistas", "Auditoria", "Contratistas", VER))
    for sub in ("Reporte ingresos", "Labores por centro de costo", "Control de produccion"):
        a(F("Contratistas", sub, "Contratistas", VER_EXPORTAR))

    # Ventas
    a(F("Ventas", "Ordenes de venta", "Ventas", CRUD))
    a(F("Ventas", "Ordenes de venta > Guardar", "Ventas", ("Validar stock",)))
    a(F("Ventas", "Importar COMEX", "Ventas", ("Importar", "Consultar")))
    a(F("Ventas", "Emitir DTE > Factura", "Ventas", ("Emitir",)))
    a(F("Ventas", "Emitir DTE > Nota de credito", "Ventas", ("Emitir",)))
    a(F("Ventas", "Emitir DTE > Nota de debito", "Ventas", ("Emitir",)))
    a(F("Ventas", "Emitir DTE > Guia", "Ventas", ("Emitir",)))
    a(F("Ventas", "Emitir DTE > Borrador", "Ventas", ("Guardar", "Consultar")))
    a(F("Ventas", "Libro de ventas", "Ventas", VER))
    a(F("Ventas", "Libro de ventas > Por facturar", "Ventas", ("Abrir en Emitir",)))
    a(F("Ventas", "Libro de ventas > Por contabilizar", "Ventas", ("Contabilizar",)))
    a(F("Ventas", "Libro de ventas > Reversa", "Ventas", ("Emitir",)))
    a(F("Ventas", "Libro de ventas > Carga masiva", "Ventas", ("Importar",)))
    a(F("Ventas", "Libro de ventas > PDF", "Ventas", ("Descargar",)))
    a(F("Ventas", "Libro de guias", "Ventas", VER))
    a(F("Ventas", "Libro de guias > Recibidas", "Ventas", ("Sincronizar",)))
    a(F("Ventas", "Libro de guias > Facturar", "Ventas", ("Emitir",)))
    a(F("Ventas", "Libro de guias > PDF", "Ventas", ("Descargar",)))
    a(F("Ventas", "Libro de guias > XML", "Ventas", ("Descargar",)))
    a(F("Ventas", "Libro de guias > Imprimir", "Ventas", ("Imprimir",)))
    a(F("Ventas", "Clientes", "Ventas", CRUD))
    a(F("Ventas", "Libro de ventas SII", "Ventas", VER_EXPORTAR))
    a(F("Ventas", "Ventas por cliente y producto", "Ventas", VER_EXPORTAR))

    # Compras
    a(F("Compras", "Ordenes de compra", "Compras", CRUD))
    a(F("Compras", "Ordenes de compra > Borrador", "Compras", ("Guardar",)))
    a(F("Compras", "Ordenes de compra > Enviar a aprobacion", "Compras", ("Enviar",)))
    a(F("Compras", "Ordenes de compra > Anular", "Compras", ("Anular",)))
    a(F("Compras", "Ordenes de compra > Imprimir", "Compras", ("Imprimir",)))
    a(F("Compras", "Aprobaciones", "Compras", VER))
    a(F("Compras", "Aprobaciones > PIN", "Compras", ("Aprobar", "Rechazar")))
    a(F("Compras", "Recepciones", "Compras", VER + ("Crear",)))
    a(F("Compras", "Libro de compras", "Compras", VER))
    a(F("Compras", "Libro de compras > Sincronizar", "Compras", ("Ejecutar",)))
    a(F("Compras", "Libro de compras > Programar sincronizacion", "Compras", ("Editar",)))
    a(F("Compras", "Libro de compras > Tipo de documento", "Compras", ("Editar",)))
    a(F("Compras", "Libro de compras > OC", "Compras", ("Asociar",)))
    a(F("Compras", "Libro de compras > Contabilizar", "Compras", ("Contabilizar",)))
    a(F("Compras", "Libro de compras > XML", "Compras", ("Descargar",)))
    a(F("Compras", "Libro de compras > Notificar", "Compras", ("Enviar",)))
    a(F("Compras", "Notas de cobro", "Compras", VER))
    a(F("Compras", "Notas de cobro > Embarcador", "Compras", ("Crear",)))
    a(F("Compras", "Notas de cobro > Gasto directo", "Compras", ("Crear",)))
    a(F("Compras", "Notas de cobro > Borrador", "Compras", ("Guardar",)))
    a(F("Compras", "Notas de cobro > Enviar a aprobacion", "Compras", ("Enviar",)))
    a(F("Compras", "Notas de cobro > PIN", "Compras", ("Aprobar",)))
    a(F("Compras", "Notas de cobro > Anular", "Compras", ("Anular",)))
    a(F("Compras", "Estado de OC", "Compras", VER_EXPORTAR))
    a(F("Compras", "OC por departamento y usuario", "Compras", VER_EXPORTAR))

    # Insumos
    a(F("Insumos / Bodega", "Maestro articulos", "Bodega", CRUD))
    a(F("Insumos / Bodega", "Maestro articulos > Stock por bodega", "Bodega", ("Consultar",)))
    a(F("Insumos / Bodega", "Bodegas", "Bodega", CRUD))
    a(F("Insumos / Bodega", "Packings", "Bodega", CRUD))
    a(F("Insumos / Bodega", "Stock por bodega / producto", "Bodega", VER))
    a(F("Insumos / Bodega", "Movimientos / NC", "Bodega", VER + ("Crear",)))
    a(F("Insumos / Bodega", "Movimientos / NC > Confirmado", "Bodega", ("Anular",)))
    a(F("Insumos / Bodega", "Devoluciones a proveedor", "Bodega", VER + ("Crear",)))
    a(F("Insumos / Bodega", "Ordenes de aplicacion", "Bodega", VER + ("Crear",)))
    a(F("Insumos / Bodega", "Ordenes de aplicacion > Aprobacion", "Bodega", ("Enviar", "Aprobar", "Rechazar")))
    a(F("Insumos / Bodega", "Consumo por packing", "Bodega", VER + ("Crear",)))
    a(F("Insumos / Bodega", "Consumo manual", "Bodega", VER + ("Crear",)))
    a(F("Insumos / Bodega", "Recetas de embalaje", "Bodega", CRUD))
    a(F("Insumos / Bodega", "Recetas de embalaje > Receta", "Bodega", ("Desactivar",)))
    a(F("Insumos / Bodega", "Cierre de mes", "Bodega", ("Consultar",)))
    a(F("Insumos / Bodega", "Cierre de mes > Cerrar bodega", "Bodega", ("Ejecutar",)))
    a(F("Insumos / Bodega", "Ordenes de insumos", "Bodega", CRUD))
    a(F("Insumos / Bodega", "Ordenes de insumos > Borrador", "Bodega", ("Guardar",)))
    a(F("Insumos / Bodega", "Ordenes de insumos > Enviar a aprobacion", "Bodega", ("Enviar",)))
    a(F("Insumos / Bodega", "Aprobaciones", "Bodega", VER))
    a(F("Insumos / Bodega", "Aprobaciones > PIN", "Bodega", ("Aprobar", "Rechazar")))
    a(F("Insumos / Bodega", "Recepciones", "Bodega", VER + ("Crear",)))
    a(F("Insumos / Bodega", "Libro de guias", "Bodega", VER))
    a(F("Insumos / Bodega", "Libro de guias > Ingreso manual", "Bodega", ("Crear",)))
    a(F("Insumos / Bodega", "Libro de guias > Traspaso", "Bodega", ("Emitir",)))
    a(F("Insumos / Bodega", "Libro de guias > Articulo nuevo", "Bodega", ("Solicitar",)))
    a(F("Insumos / Bodega", "Auditoria", "Bodega", VER))

    # Activo fijo
    a(F("Activo fijo", "Maestro", "Activo fijo", CRUD))
    a(F("Activo fijo", "Maestro > Movimiento", "Activo fijo", ("Registrar",)))
    a(F("Activo fijo", "Cierre de mes", "Activo fijo", ("Consultar",)))
    a(F("Activo fijo", "Cierre de mes > Depreciar", "Activo fijo", ("Ejecutar",)))
    a(F("Activo fijo", "Aprobaciones", "Activo fijo", VER))
    a(F("Activo fijo", "Aprobaciones > PIN", "Activo fijo", ("Aprobar", "Rechazar")))
    a(F("Activo fijo", "Reportes", "Activo fijo", VER_EXPORTAR + ("Imprimir",)))
    a(F("Activo fijo", "Auditoria", "Activo fijo", VER))

    # Contabilidad
    a(F("Contabilidad", "Periodos contables", "Contabilidad", VER + ("Crear",)))
    a(F("Contabilidad", "Periodos contables > Periodo de trabajo", "Contabilidad", ("Editar",)))
    a(F("Contabilidad", "Periodos contables > Cerrar", "Contabilidad", ("Cerrar",)))
    a(F("Contabilidad", "Periodos contables > Reabrir", "Contabilidad", ("Solicitar",)))
    a(F("Contabilidad", "Periodos contables > Revaluar tipo de cambio", "Contabilidad", ("Ejecutar",)))
    a(F("Contabilidad", "Comprobantes / asientos", "Contabilidad", VER + ("Crear",)))
    a(F("Contabilidad", "Comprobantes / asientos > Carga masiva", "Contabilidad", ("Importar",)))
    a(F("Contabilidad", "Comprobantes / asientos > Glosa", "Contabilidad", ("Editar",)))
    a(F("Contabilidad", "Comprobantes / asientos > Anular", "Contabilidad", ("Anular",)))
    a(F("Contabilidad", "Solicitudes de reversa", "Contabilidad", VER))
    a(F("Contabilidad", "Solicitudes de reversa > Visto bueno", "Contabilidad", ("Aprobar",)))
    a(F("Contabilidad", "Solicitudes de reversa > DTE", "Contabilidad", ("Desvincular",)))
    a(F("Contabilidad", "Presupuestos", "Contabilidad", CRUD))
    for sub in (
        "Libro diario",
        "Libro mayor",
        "Balance de 8 columnas",
        "Estado de resultados",
        "Situacion financiera",
    ):
        a(F("Contabilidad", sub, "Contabilidad", VER_EXPORTAR))
    a(F("Contabilidad", "Auditoria contable", "Contabilidad", VER))

    # Tesoreria
    a(F("Tesoreria", "Cartolas", "Tesoreria", VER))
    a(F("Tesoreria", "Cartolas > Importar", "Tesoreria", ("Importar",)))
    a(F("Tesoreria", "Cartolas > Movimiento", "Tesoreria", ("Contabilizar", "Calzar")))
    a(F("Tesoreria", "Conciliacion", "Tesoreria", ("Consultar",)))
    a(F("Tesoreria", "Flujo de caja", "Tesoreria", VER_EXPORTAR))
    a(F("Tesoreria", "Flujo de caja > Apertura", "Tesoreria", ("Registrar", "Corregir")))
    a(F("Tesoreria", "Pagos", "Tesoreria", VER))
    a(F("Tesoreria", "Pagos > Pago o cobro", "Tesoreria", ("Crear",)))
    a(F("Tesoreria", "Pagos > Anticipo", "Tesoreria", ("Crear",)))
    a(F("Tesoreria", "Pagos > Anticipo productor", "Tesoreria", ("Crear",)))
    a(F("Tesoreria", "Compromisos de anticipo", "Tesoreria", VER + ("Crear",)))
    a(F("Tesoreria", "Compromisos de anticipo > Ejecucion", "Tesoreria", ("Registrar",)))
    a(F("Tesoreria", "Nomina semanal", "Tesoreria", VER_EXPORTAR))
    a(F("Tesoreria", "Nomina semanal > Semana", "Tesoreria", ("Mover",)))
    a(F("Tesoreria", "Estado de cuenta", "Tesoreria", VER))
    a(F("Tesoreria", "Estado de cuenta > Ajuste", "Tesoreria", ("Registrar",)))
    return rows


ROWS = armar()

_ACENTOS = [
    (r"\bAdministracion\b", "Administración"),
    (r"\bParametrizacion\b", "Parametrización"),
    (r"\bTesoreria\b", "Tesorería"),
    (r"\bAuditoria\b", "Auditoría"),
    (r"\bauditoria\b", "auditoría"),
    (r"\bConciliacion\b", "Conciliación"),
    (r"\bconciliacion\b", "conciliación"),
    (r"\bConfiguracion\b", "Configuración"),
    (r"\bconfiguracion\b", "configuración"),
    (r"\bOrdenes\b", "Órdenes"),
    (r"\bordenes\b", "órdenes"),
    (r"\bCodigos\b", "Códigos"),
    (r"\bcodigos\b", "códigos"),
    (r"\bAreas\b", "Áreas"),
    (r"\bareas\b", "áreas"),
    (r"\bArea\b", "Área"),
    (r"\barea\b", "área"),
    (r"\bNomina\b", "Nómina"),
    (r"\bnomina\b", "nómina"),
    (r"\bPeriodos\b", "Períodos"),
    (r"\bperiodos\b", "períodos"),
    (r"\bPeriodo\b", "Período"),
    (r"\bperiodo\b", "período"),
    (r"\bGuias\b", "Guías"),
    (r"\bguias\b", "guías"),
    (r"\bGuia\b", "Guía"),
    (r"\bguia\b", "guía"),
    (r"\bcredito\b", "crédito"),
    (r"\bdebito\b", "débito"),
    (r"\barticulos\b", "artículos"),
    (r"\bArticulos\b", "Artículos"),
    (r"\barticulo\b", "artículo"),
    (r"\bArticulo\b", "Artículo"),
    (r"\baplicacion\b", "aplicación"),
    (r"\bAplicacion\b", "Aplicación"),
    (r"\bproduccion\b", "producción"),
    (r"\bSituacion\b", "Situación"),
    (r"\bsituacion\b", "situación"),
    (r"\baprobacion\b", "aprobación"),
    (r"\bAprobacion\b", "Aprobación"),
    (r"\bModificacion\b", "Modificación"),
    (r"\bmodificacion\b", "modificación"),
    (r"\bsincronizacion\b", "sincronización"),
    (r"\bSincronizacion\b", "Sincronización"),
    (r"\bEjecucion\b", "Ejecución"),
    (r"\bejecucion\b", "ejecución"),
    (r"\bmodulo\b", "módulo"),
    (r"\bModulo\b", "Módulo"),
    (r"\bsubmodulo\b", "submódulo"),
    (r"\bSubmodulo\b", "Submódulo"),
    (r"\bfuncion\b", "función"),
    (r"\bFuncion\b", "Función"),
    (r"\bmasiva\b", "masiva"),
    (r"\bmas\b", "más"),
    (r"\bnumero\b", "número"),
    (r"\bNumero\b", "Número"),
    (r"\breunion\b", "reunión"),
    (r"\bquedo\b", "quedó"),
    (r"\bmenu\b", "menú"),
    (r"\bMenu\b", "Menú"),
    (r"\bCatalogo\b", "Catálogo"),
    (r"\bcatalogo\b", "catálogo"),
    (r"\bComo\b", "Cómo"),
    (r"\bcual\b", "cuál"),
    (r"\bDias\b", "Días"),
    (r"\bdias\b", "días"),
    (r"\bQuien\b", "Quién"),
    (r"\bquien\b", "quién"),
    (r"\bQue\b", "Qué"),
    (r"\bPagina\b", "Página"),
    (r"\bpagina\b", "página"),
    (r"\bboton\b", "botón"),
    (r"\bBoton\b", "Botón"),
    (r"\baun\b", "aún"),
    (r"\bestan\b", "están"),
    (r"\baccion\b", "acción"),
    (r"\bAccion\b", "Acción"),
    (r"\bdia\b", "día"),
    (r"\bDia\b", "Día"),
]


def acentuar(value):
    if not isinstance(value, str):
        return value
    text = value
    for pattern, repl in _ACENTOS:
        text = re.sub(pattern, repl, text)
    return text


HEADERS = [
    "N°",
    "Modulo",
    "Submodulo",
    "Funcion",
    "Area que prueba",
    "Fecha entrega (dev)",
    "Historial de entregas",
    "Estado",
    "Feedback del cliente",
    "Fecha del feedback",
    "Quien dio el feedback",
    "Dias en manos del cliente",
    "Observaciones del equipo",
]

ESTADOS = ["Pendiente de prueba", "En prueba", "OK", "Rebote", "No aplica"]
VERDE = "1F4D3A"
HEADER_FONT = Font(name="Calibri", bold=True, color="FFFFFF", size=11)
BODY = Font(name="Calibri", size=11)
BOLD = Font(name="Calibri", size=11, bold=True)
THIN = Border(
    left=Side(style="thin", color="D0D5D2"),
    right=Side(style="thin", color="D0D5D2"),
    top=Side(style="thin", color="D0D5D2"),
    bottom=Side(style="thin", color="D0D5D2"),
)


def main() -> None:
    wb = Workbook()
    inst = wb.active
    inst.title = "Cómo usarlo"
    inst.sheet_properties.tabColor = VERDE
    inst.page_setup.orientation = "landscape"
    inst.page_setup.fitToPage = True
    inst.page_setup.fitToWidth = 1
    inst.page_setup.fitToHeight = 1
    inst.page_setup.paperSize = inst.PAPERSIZE_TABLOID
    inst.sheet_view.showGridLines = False
    inst.freeze_panes = "A8"
    inst.page_margins = PageMargins(left=0.6, right=0.6, top=0.7, bottom=0.6, header=0.3, footer=0.3)
    inst.sheet_view.zoomScale = 120
    inst.print_title_rows = "1:3"
    inst.page_setup.horizontalCentered = True
    inst.sheet_properties.pageSetUpPr.fitToPage = True
    inst.oddHeader.left.text = "ERP Almahue - seguimiento de pruebas"

    inst["A1"] = "Seguimiento de pruebas del ERP Almahue"
    inst["A1"].font = Font(name="Calibri", size=20, bold=True, color=VERDE)
    inst.merge_cells("A1:B1")
    inst["A2"] = "Cada fila es una funcion del menu: listar, consultar, editar, crear, o un boton o pantalla interna."
    inst["A2"].font = Font(name="Calibri", size=12, color="333333")
    inst.merge_cells("A2:B2")
    inst["A3"] = "Actualizado el 27-11-2026. Sin panel, avisos ni perfil. Sin ruta y sin texto de como probar."
    inst["A3"].font = Font(name="Calibri", size=11, italic=True, color="555555")
    inst.merge_cells("A3:B3")

    bloques = [
        ("Para qué sirve",
         "La hoja Seguimiento se comparte para cobrar feedback por punto o por modulo. Resumen cuenta pendientes, en prueba, OK y rebotes. La fecha de entrega es el dia en que desarrollo deja la funcion en manos de Almahue. Si rebota, se anota la fecha anterior en Historial y se escribe la nueva."),
        ("Como esta armado",
         "Modulo es el del menu. Submodulo es la pantalla de ese menu (lo que antes se llamaba pantalla). Funcion desglosa la accion: Listar, Consultar, Editar y, cuando el cliente puede dar de alta, Crear. Empresas solo tiene Listar, Consultar y Editar: no se crea una sociedad desde ahi. Si dentro del submodulo hay un boton o una pantalla extra, el submodulo se escribe Padre > boton o pantalla, y la funcion es la accion de ese extra. Ejemplo: Ordenes de compra > Enviar a aprobacion, funcion Enviar."),
        ("Como marcar el estado",
         "Pendiente de prueba: aun no la toman. En prueba: la estan mirando. OK: la accion funciona. Rebote: no funciona o falta un ajuste; el comentario va en Feedback. No aplica: esa operacion no la usa la empresa. Dias en manos del cliente se calcula entre la fecha de entrega vigente y la fecha del feedback."),
    ]
    row = 5
    for titulo, texto in ((acentuar(t), acentuar(x)) for t, x in bloques):
        inst.cell(row, 1, titulo).font = Font(name="Calibri", size=13, bold=True, color=VERDE)
        inst.merge_cells(start_row=row, start_column=1, end_row=row, end_column=2)
        row += 1
        cell = inst.cell(row, 1, texto)
        cell.font = BODY
        cell.alignment = Alignment(wrap_text=True, vertical="top")
        inst.merge_cells(start_row=row, start_column=1, end_row=row, end_column=2)
        inst.row_dimensions[row].height = 72
        row += 2
    inst.column_dimensions["A"].width = 28
    inst.column_dimensions["B"].width = 118
    inst.row_dimensions[1].height = 28
    inst["A2"] = acentuar(inst["A2"].value)
    inst["A3"] = acentuar(inst["A3"].value)

    seg = wb.create_sheet("Seguimiento", 1)
    seg.sheet_properties.tabColor = "C4A35A"
    seg.freeze_panes = "E2"
    seg.page_setup.orientation = "landscape"
    seg.page_setup.fitToPage = True
    seg.page_setup.fitToWidth = 1
    seg.page_setup.fitToHeight = 0
    seg.page_setup.paperSize = seg.PAPERSIZE_TABLOID
    seg.page_setup.horizontalCentered = True
    seg.page_margins = PageMargins(left=0.4, right=0.4, top=0.6, bottom=0.5, header=0.25, footer=0.25)
    seg.oddHeader.left.text = "ERP Almahue"
    seg.oddHeader.right.text = "Seguimiento de pruebas"
    seg.oddFooter.right.text = "Pagina &P de &N"
    seg.print_title_rows = "1:1"
    seg.sheet_properties.pageSetUpPr.fitToPage = True
    seg.sheet_view.zoomScale = 120
    seg.sheet_view.view = "normal"
    seg.print_options.horizontalCentered = True

    widths = {
        "A": 6, "B": 22, "C": 46, "D": 24, "E": 18, "F": 20,
        "G": 36, "H": 22, "I": 40, "J": 20, "K": 24, "L": 16, "M": 36,
    }
    for col, w in widths.items():
        seg.column_dimensions[col].width = w

    header_fill = PatternFill("solid", fgColor=VERDE)
    for col, name in enumerate([acentuar(h) for h in HEADERS], 1):
        cell = seg.cell(1, col, name)
        cell.font = HEADER_FONT
        cell.fill = header_fill
        cell.alignment = Alignment(wrap_text=True, vertical="center", horizontal="center")
    seg.row_dimensions[1].height = 32

    alt = PatternFill("solid", fgColor="F7F8F6")
    white = PatternFill("solid", fgColor="FFFFFF")
    for i, (modulo, sub, funcion, area) in enumerate(ROWS, 1):
        r = i + 1
        values = [
            i,
            acentuar(modulo),
            acentuar(sub),
            acentuar(funcion),
            acentuar(area),
            None,
            None,
            "Pendiente de prueba",
            None,
            None,
            None,
            None,
            None,
        ]
        fill = alt if i % 2 == 0 else white
        for c, val in enumerate(values, 1):
            cell = seg.cell(r, c, val)
            cell.font = BOLD if c in (1, 4) else BODY
            cell.fill = fill
            cell.border = THIN
            cell.alignment = Alignment(
                wrap_text=True,
                vertical="center",
                horizontal="center" if c in (1, 12) else "left",
            )
        seg.cell(r, 6).number_format = "DD-MM-YYYY"
        seg.cell(r, 10).number_format = "DD-MM-YYYY"
        seg.cell(r, 12).number_format = "0"
        seg.cell(r, 12).value = f'=IF(OR(F{r}="",J{r}=""),"",IF(J{r}<F{r},"Espera feedback nuevo",J{r}-F{r}))'
        seg.row_dimensions[r].height = 22

    last = len(ROWS) + 1
    seg.auto_filter.ref = f"A1:M{last}"
    dv = DataValidation(type="list", formula1='"' + ",".join(ESTADOS) + '"', allow_blank=False)
    dv.error = "Elige un estado de la lista"
    dv.errorTitle = "Estado"
    dv.add(f"H2:H{last}")
    seg.add_data_validation(dv)
    seg.conditional_formatting.add(f"H2:H{last}", FormulaRule(formula=['$H2="OK"'], fill=PatternFill("solid", fgColor="CDEAD8")))
    seg.conditional_formatting.add(f"H2:H{last}", FormulaRule(formula=['$H2="Rebote"'], fill=PatternFill("solid", fgColor="F4C7C3")))
    seg.conditional_formatting.add(f"H2:H{last}", FormulaRule(formula=['$H2="En prueba"'], fill=PatternFill("solid", fgColor="F8E3B0")))
    seg.conditional_formatting.add(f"H2:H{last}", FormulaRule(formula=['$H2="No aplica"'], fill=PatternFill("solid", fgColor="E4E4E4")))
    seg.conditional_formatting.add(f"H2:H{last}", FormulaRule(formula=['$H2="Pendiente de prueba"'], fill=PatternFill("solid", fgColor="E7EEF8")))

    res = wb.create_sheet("Resumen", 2)
    res.sheet_properties.tabColor = "8C6A3D"
    res.sheet_view.showGridLines = False
    res.freeze_panes = "A8"
    res.page_setup.orientation = "landscape"
    res.page_setup.fitToPage = True
    res.page_setup.fitToWidth = 1
    res.page_setup.fitToHeight = 1
    res.page_setup.paperSize = res.PAPERSIZE_TABLOID
    res.page_setup.horizontalCentered = True
    res.sheet_properties.pageSetUpPr.fitToPage = True
    res.page_margins = PageMargins(left=0.6, right=0.6, top=0.7, bottom=0.6)
    res.oddHeader.left.text = "ERP Almahue - resumen de pruebas"
    res.sheet_view.zoomScale = 130
    res.print_title_rows = "1:4"
    res["A1"] = acentuar("Resumen por modulo")
    res["A1"].font = Font(name="Calibri", size=20, bold=True, color=VERDE)
    res.merge_cells("A1:G1")
    res["A2"] = acentuar("Se calcula solo desde Seguimiento. Un rebote se corrige y se vuelve a entregar actualizando la fecha.")
    res["A2"].font = Font(name="Calibri", size=12, color="333333")
    res.merge_cells("A2:G2")
    res.row_dimensions[1].height = 28
    res.row_dimensions[2].height = 22

    res_headers = [acentuar(h) for h in ["Modulo", "Funciones", "Pendiente de prueba", "En prueba", "OK", "Rebote", "No aplica"]]
    for c, name in enumerate(res_headers, 1):
        cell = res.cell(4, c, name)
        cell.font = HEADER_FONT
        cell.fill = header_fill
        cell.alignment = Alignment(wrap_text=True, vertical="center", horizontal="center")
        cell.border = THIN
    res.row_dimensions[4].height = 30

    modulos = []
    for modulo, *_ in ROWS:
        modulo = acentuar(modulo)
        if modulo not in modulos:
            modulos.append(modulo)
    for i, modulo in enumerate(modulos):
        r = 5 + i
        res.cell(r, 1, modulo).font = BOLD
        res.cell(r, 2, f'=COUNTIF(Seguimiento!B:B,A{r})')
        res.cell(r, 3, f'=COUNTIFS(Seguimiento!B:B,A{r},Seguimiento!H:H,C$4)')
        res.cell(r, 4, f'=COUNTIFS(Seguimiento!B:B,A{r},Seguimiento!H:H,D$4)')
        res.cell(r, 5, f'=COUNTIFS(Seguimiento!B:B,A{r},Seguimiento!H:H,E$4)')
        res.cell(r, 6, f'=COUNTIFS(Seguimiento!B:B,A{r},Seguimiento!H:H,F$4)')
        res.cell(r, 7, f'=COUNTIFS(Seguimiento!B:B,A{r},Seguimiento!H:H,G$4)')
        fill = alt if i % 2 else white
        for c in range(1, 8):
            cell = res.cell(r, c)
            cell.fill = fill
            cell.border = THIN
            cell.alignment = Alignment(vertical="center", horizontal="center" if c > 1 else "left")
            if c > 1:
                cell.font = BODY
        res.row_dimensions[r].height = 22

    total_row = 5 + len(modulos)
    res.cell(total_row, 1, "Total").font = Font(name="Calibri", size=11, bold=True, color="FFFFFF")
    for c in range(1, 8):
        cell = res.cell(total_row, c)
        cell.fill = header_fill
        cell.font = Font(name="Calibri", size=11, bold=True, color="FFFFFF")
        cell.border = THIN
        cell.alignment = Alignment(vertical="center", horizontal="center" if c > 1 else "left")
        if c > 1:
            cell.value = f"=SUM({get_column_letter(c)}5:{get_column_letter(c)}{total_row - 1})"
    res.conditional_formatting.add(
        f"F5:F{total_row - 1}",
        CellIsRule(operator="greaterThan", formula=["0"], fill=PatternFill("solid", fgColor="F4C7C3")),
    )
    res.conditional_formatting.add(
        f"E5:E{total_row - 1}",
        CellIsRule(operator="greaterThan", formula=["0"], fill=PatternFill("solid", fgColor="CDEAD8")),
    )
    for col, w in zip("ABCDEFG", (28, 14, 24, 16, 12, 14, 14)):
        res.column_dimensions[col].width = w
    res.auto_filter.ref = f"A4:G{total_row - 1}"

    wb.properties.title = "Seguimiento de pruebas ERP Almahue"
    wb.properties.subject = "Modulo, submodulo y funcion desglosada"
    wb.properties.creator = "ERP Almahue"

    destinos = [
        Path(r"E:\source\repos\Almahue\docs\seguimiento\seguimiento-pruebas-modulos-2026-11-27.xlsx"),
        Path(r"G:\Mi unidad\ERP ALMHAUE\Sesiones\Semana 19 - 2026-11-23 a 2026-11-29\Seguimiento pruebas modulos Almahue 2026-11-27.xlsx"),
    ]
    for path in destinos:
        path.parent.mkdir(parents=True, exist_ok=True)
        wb.save(path)
        print(f"WROTE {path} filas={len(ROWS)}")


if __name__ == "__main__":
    main()
