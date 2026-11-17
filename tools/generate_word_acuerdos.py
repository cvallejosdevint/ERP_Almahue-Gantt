# -*- coding: utf-8 -*-
"""
Generador del Informe Unificado de Acuerdos y Requerimientos por Semana (ERP Almahue)
Formato: Microsoft Word (.docx)
Enfoque: Acuerdos legítimos con el cliente en reuniones grabadas
(María Jesús Vial, Francisca [Fran], Lupe Montero, Agustín Vial y Mario Rodríguez).
Sin propuestas internas de Sergio, José, Diego o Carlos.
"""

import os
import re
import docx
import docx.opc.constants
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import parse_xml, OxmlElement
from docx.oxml.ns import nsdecls, qn

checklist_data = [
    # SEMANA 1: 19–23 OCTUBRE (19/10 AL 23/10)
    ("Semana 19–23 Oct", "19/10", "Ficha única de contraparte compartida por RUT para clientes y proveedores.", "Agustín / Mario", "Contrapartes", "💻 Codeado sin revisión"),
    ("Semana 19–23 Oct", "19/10", "Flag esProductor en contraparte (manteniendo el maestro Productor fuera como entidad independiente).", "Agustín Vial", "Contrapartes", "💻 Codeado sin revisión"),
    ("Semana 19–23 Oct", "19/10", "Separación de click de fila (detalle) versus botón explícito de edición.", "Mario Rodríguez", "Front / UI", "💻 Codeado sin revisión"),
    ("Semana 19–23 Oct", "19/10", "Asociación de DTE a gastos generales y servicios sin obligar entrada a bodega.", "Lupe Montero", "Compras / DTE", "💻 Codeado sin revisión"),

    ("Semana 19–23 Oct", "20/10", "Emisión DTE con GoSocket en modalidad fail-closed (bloqueo ante caída del proveedor).", "Agustín Vial", "Facturación / DTE", "💻 Codeado sin revisión"),
    ("Semana 19–23 Oct", "20/10", "Devolución de mercadería sin rebajar el documento físico original.", "Lupe Montero", "Insumos / Bodega", "💻 Codeado sin revisión"),
    ("Semana 19–23 Oct", "20/10", "Cierre mensual de bodegas bloqueando movimientos extemporáneos.", "Lupe Montero", "Insumos / Bodega", "💻 Codeado sin revisión"),

    ("Semana 19–23 Oct", "21/10", "Registro de guías manuales de insumos sin obligatoriedad de factura inmediata.", "Agustín Vial", "Insumos", "💻 Codeado sin revisión"),
    ("Semana 19–23 Oct", "21/10", "Hijas sin saldo: control de recepción parcial sobre órdenes madre.", "Agustín Vial", "Compras / Insumos", "💻 Codeado sin revisión"),
    ("Semana 19–23 Oct", "21/10", "Cierre operativo de contratistas al término de la temporada agrícola.", "María Jesús Vial", "Contratistas", "💻 Codeado sin revisión"),

    ("Semana 19–23 Oct", "22/10", "Anulación de comprobante contable sin emitir contra-asiento distorsionador; comprobante queda ANULADO.", "María Jesús Vial", "Contabilidad", "💻 Codeado sin revisión"),
    ("Semana 19–23 Oct", "22/10", "Filtro del Libro Mayor excluyendo asientos anulados.", "María Jesús Vial", "Contabilidad", "💻 Codeado sin revisión"),
    ("Semana 19–23 Oct", "22/10", "Campo de comentario independiente en detalle del asiento (preservando la glosa).", "María Jesús Vial", "Contabilidad", "💻 Codeado sin revisión"),
    ("Semana 19–23 Oct", "22/10", "Exportación a Excel y PDF con formato institucional en balances y presupuestos.", "Mario Rodríguez", "Contabilidad", "💻 Codeado sin revisión"),

    ("Semana 19–23 Oct", "23/10", "Ciclo de vida seguro de registros: desactivar primero; borrar definitivo restringido.", "Mario Rodríguez", "Parametrización", "💻 Codeado sin revisión"),
    ("Semana 19–23 Oct", "23/10", "Formulario de parámetros de empresa con validación de RUT y giro tributario.", "Mario Rodríguez", "Parametrización", "💻 Codeado sin revisión"),
    ("Semana 19–23 Oct", "23/10", "Auditoría distribuida con historial de cambios accesible en cada tabla.", "María Jesús Vial", "Auditoría", "💻 Codeado sin revisión"),

    # SEMANA 2: 26–30 OCTUBRE (26/10 AL 30/10)
    ("Semana 26–30 Oct", "26/10", "Estado de Resultados mensual versus Estado de Situación Financiera clasificado al 31/12.", "María Jesús Vial", "Contabilidad", "💻 Codeado sin revisión"),
    ("Semana 26–30 Oct", "26/10", "Carga masiva de asientos contables restrictiva tipo Agrosoft (transacción atómica todo-o-nada).", "María Jesús Vial", "Contabilidad", "💻 Codeado sin revisión"),
    ("Semana 26–30 Oct", "26/10", "Presupuestos por departamento con semáforos porcentuales de ejecución.", "María Jesús Vial", "Presupuestos", "💻 Codeado sin revisión"),
    ("Semana 26–30 Oct", "26/10", "Líneas de imputación contable múltiple en Orden de Compra.", "María Jesús Vial", "Compras", "💻 Codeado sin revisión"),
    ("Semana 26–30 Oct", "26/10", "Alerta de dimensiones contables faltantes con solicitud directa al administrador.", "María Jesús Vial", "Compras / Contabilidad", "💻 Codeado sin revisión"),

    ("Semana 26–30 Oct", "27/10", "Balance de 8 columnas acumulativo anual desde el 1 de enero hasta el mes de corte.", "María Jesús Vial", "Contabilidad", "💻 Codeado sin revisión"),
    ("Semana 26–30 Oct", "27/10", "Notas de cobro: modalidad de gasto directo para Asoex y proveedores exentos.", "María Jesús Vial", "Compras / Facturas", "💻 Codeado sin revisión"),
    ("Semana 26–30 Oct", "27/10", "Carga masiva de notas de cobro con archivo Excel estructurado.", "Mario Rodríguez", "Compras", "💻 Codeado sin revisión"),
    ("Semana 26–30 Oct", "27/10", "Reversa de proformas en periodo cerrado condicionada a aprobación previa.", "María Jesús Vial", "Contratistas / Contabilidad", "💻 Codeado sin revisión"),
    ("Semana 26–30 Oct", "27/10", "Activo fijo originado en OC recepcionada (reemplazando criterio de alta libre).", "Agustín Vial", "Activo Fijo", "💻 Codeado sin revisión"),

    ("Semana 26–30 Oct", "28/10", "Cartola bancaria: no duplicar movimientos al reimportar el archivo semanal del mismo periodo; se omiten las lineas ya cargadas y se avisa cuantas. [02:18:21]", "Lupe Montero", "Tesorería", "💻 Codeado sin revisión"),
    ("Semana 26–30 Oct", "28/10", "Flujo de caja: check Ver en pesos con tipo de cambio del Banco Central de hoy (informativo, no cambia saldos nativos). No es la cartola. [02:37:40] [02:39:10]", "Lupe Montero", "Tesorería", "💻 Codeado sin revisión"),
    ("Semana 26–30 Oct", "28/10", "Asiento de banco anclado a la cartola (CARTOLA:{id}): el pago no genera asiento PAGO:{id} redundante. [02:30:57]", "María Jesús Vial", "Tesorería / Contabilidad", "💻 Codeado sin revisión"),
    ("Semana 26–30 Oct", "28/10", "Devolucion a proveedor: precio comercial de la guia (o digitado); el stock baja al costo promedio; la guia de llegada no se desarma. [01:38:17]", "Lupe Montero", "Insumos / Bodega", "💻 Codeado sin revisión"),
    ("Semana 26–30 Oct", "28/10", "Estado de cuenta por RUT (cliente, proveedor y productor). El folio abre el PDF de la factura o un modal del movimiento bancario; el historico pide rango de fechas. [02:57:46] [02:58:44] [02:59:03]", "Lupe / María Jesús", "Tesorería / Contrapartes", "💻 Codeado sin revisión"),

    ("Semana 26–30 Oct", "29/10", "Protocolo de Doble Visto Bueno para modificación de proformas confirmadas.", "María Jesús Vial", "Contratistas", "💻 Codeado sin revisión"),
    ("Semana 26–30 Oct", "29/10", "Matriz 2x2 para control de cuadrillas, jornales y tratos por faena.", "María Jesús Vial", "Contratistas", "💻 Codeado sin revisión"),
    ("Semana 26–30 Oct", "29/10", "Control de acceso con PIN de seguridad para supervisores de temporada.", "María Jesús Vial", "Seguridad / PIN", "💻 Codeado sin revisión"),

    ("Semana 26–30 Oct", "30/10", "Cobertura parcial de proformas por contratista y fecha de pago.", "María Jesús Vial", "Contratistas", "💻 Codeado sin revisión"),
    ("Semana 26–30 Oct", "30/10", "Compras Módulo 2: validación estricta de asociación factura-OC antes de pago.", "María Jesús Vial", "Compras", "💻 Codeado sin revisión"),
    ("Semana 26–30 Oct", "30/10", "Comex: soporte para liquidaciones y notas de cobro de embarcadores y Asoex.", "Agustín Vial", "Compras / Comex", "💻 Codeado sin revisión"),

    # SEMANA 3: 02–05 NOVIEMBRE
    ("Semana 02–05 Nov", "03/11", "No reabrir periodo contable desde Traspaso: las correcciones deben nacer directamente desde la proforma.", "María Jesús Vial", "Contratistas / Traspaso", "💻 Codeado sin revisión"),
    ("Semana 02–05 Nov", "03/11", "Wizard de reversa: en periodo cerrado no ofrecer ingreso directo de clave; exigir motivo y 2 vistos buenos.", "María Jesús Vial", "Contratistas / Proformas", "💻 Codeado sin revisión"),
    ("Semana 02–05 Nov", "03/11", "Grilla de proformas filtrada por mes exacto (no arrastrar meses previos en rangos).", "María Jesús Vial", "Contratistas / Proformas", "💻 Codeado sin revisión"),
    ("Semana 02–05 Nov", "03/11", "Libro de Compras: no mostrar botón 'Contabilizar' si el documento no está asociado a una OC o Proforma.", "María Jesús Vial", "Compras / Libro Compras", "💻 Codeado sin revisión"),
    ("Semana 02–05 Nov", "03/11", "Hijas de insumos: solo la última guía recepcionada ajusta el saldo de la orden madre.", "Agustín Vial", "Insumos / Compras", "💻 Codeado sin revisión"),
    ("Semana 02–05 Nov", "03/11", "Calce de guías por código de artículo del maestro al recepcionar.", "Agustín Vial", "Insumos / Guías", "💻 Codeado sin revisión"),

    ("Semana 02–05 Nov", "04/11", "Normalización visual de totales en tarjetas plegables según diseño acordado.", "María Jesús Vial", "Front / UI", "💻 Codeado sin revisión"),
    ("Semana 02–05 Nov", "04/11", "Unificación de vistas de detalle y edición en tablas para evitar clicks sin respuesta.", "María Jesús Vial", "Front / UI", "💻 Codeado sin revisión"),
    ("Semana 02–05 Nov", "04/11", "Esquema de eliminación seguro en Parametrización: desactivar primero; borrar definitivo solo admin.", "Mario Rodríguez", "Parametrización", "💻 Codeado sin revisión"),
    ("Semana 02–05 Nov", "04/11", "Revisión y ajuste contable de reversa en Tesorería.", "Lupe Montero", "Tesorería / Contabilidad", "💻 Codeado sin revisión"),

    # SEMANA 3: JUEVES 05/11/2026 - REUNIÓN CON CLIENTES (FRANCISCA Y MARÍA JESÚS)
    ("Semana 02–05 Nov", "05/11", "Estructura jerárquica unificada de 4 niveles acordada con Fran y MJ (Gerencia General, Gerencia de Área, Jefatura, Analista/Asistente).", "Fran / MJ", "Admin / Organigrama", "⏳ En QA"),
    ("Semana 02–05 Nov", "05/11", "Retiro definitivo del mantenedor 'Administradores por módulo'; control de acceso y operación basado estrictamente en roles.", "Fran / MJ", "Admin / Seguridad", "⏳ En QA"),
    ("Semana 02–05 Nov", "05/11", "Administración de usuarios ligada a la jerarquía: selección por área/rama y nivel con derivación automática de jefatura y topes.", "Fran / MJ", "Admin / Usuarios", "⏳ En QA"),
    ("Semana 02–05 Nov", "05/11", "Mantenimiento de grupos y ramas de aprobación por área operativa (Agrícola, Packing, Finanzas, Contratistas) con topes diferenciados.", "María Jesús Vial", "Compras / Aprobaciones", "⏳ En QA"),
    ("Semana 02–05 Nov", "05/11", "Regla estricta de visación: la orden de compra siempre pasa por la jefatura del área (sin saltarse a gerencia aunque el monto sea menor).", "María Jesús Vial", "Compras / Aprobaciones", "⏳ En QA"),
    ("Semana 02–05 Nov", "05/11", "Tope máximo de visación obligatorio en el último aprobador de la escala (Gerencia General) para contención de errores de tipeo.", "Fran / MJ", "Compras / Aprobaciones", "⏳ En QA"),
    ("Semana 02–05 Nov", "05/11", "Topes de visación multimoneda (CLP, USD, Yuanes) con tipo de cambio oficial del Banco Central editable y persistido fijo.", "Fran / MJ", "Parametrización / Monedas", "⏳ En QA"),
    ("Semana 02–05 Nov", "05/11", "Modalidades colegiadas multi-aprobador: Unánime (AND) para aprobaciones conjuntas y Paralelo (OR) para suplencia operativa en faena.", "Fran / MJ", "Admin / Aprobaciones", "⏳ En QA"),

    ("Semana 02–05 Nov", "05/11", "Recetas de insumos asociadas al embalaje (no a un solo packing) y consumo repartido por packing con centro de costo.", "MJ / Agustín", "Insumos / Recetas", "💻 Codeado sin revisión"),
    ("Semana 02–05 Nov", "05/11", "Consumo de insumos valorizado al precio promedio ponderado del stock mensual de bodega (sin FIFO rígido por guía).", "María Jesús Vial", "Insumos / Bodega", "💻 Codeado sin revisión"),
    ("Semana 02–05 Nov", "05/11", "Devolución de insumos a proveedor valorizada al precio de la guía de origen sin rebajar stock físico original.", "María Jesús Vial", "Insumos / Bodega", "💻 Codeado sin revisión"),
    ("Semana 02–05 Nov", "05/11", "Stock de guías de insumos se incrementa exclusivamente al confirmar la recepción física en faena con adjuntos y fotografías.", "María Jesús Vial", "Insumos / Guías", "💻 Codeado sin revisión"),
    ("Semana 02–05 Nov", "05/11", "Activo fijo originado estrictamente desde OC recepcionada con aviso preventivo de factura pendiente.", "María Jesús Vial", "Activo Fijo", "💻 Codeado sin revisión"),
    ("Semana 02–05 Nov", "05/11", "Reversa de proformas sin reapertura de periodo mensual: corrección directa sobre la línea del comprobante existente.", "María Jesús Vial", "Contabilidad / Proformas", "💻 Codeado sin revisión"),
    ("Semana 02–05 Nov", "05/11", "Anulación de comprobantes contables: estado ANULADO con motivo registrado, visado por jefatura sin eliminación física.", "María Jesús Vial", "Contabilidad / Asientos", "💻 Codeado sin revisión"),
]


semanas_detalle = [
    {
        "nombre": "SEMANA 1: SEMANA 19–23 OCTUBRE (19/10 AL 23/10/2026)",
        "resumen": "Semana de arquitectura base: unificación de fichas de contrapartes por RUT, robustecimiento de emisión DTE fail-closed con GoSocket, auditoría distribuida y anulación no distorsionadora de comprobantes contables.",
        "dias": [
            {
                "fecha": "Lunes 19 de Octubre de 2026",
                "titulo": "Fichas de Contraparte y Modales de Edición",
                "solicitantes": "Agustín Vial, Mario Rodríguez y Lupe Montero",
                "contexto": "Definición operativa de contrapartes acordada con el cliente: la contraparte es una ficha única identificada por RUT (sin duplicar datos entre cliente y proveedor). El productor se mantiene con flag 'esProductor' sin crear maestro independiente.",
                "requerimientos": [
                    "Ficha única de contraparte compartida por RUT para clientes y proveedores.",
                    "Flag esProductor en contraparte (manteniendo el maestro Productor fuera como entidad independiente).",
                    "Separación de click de fila (detalle) versus botón explícito de edición.",
                    "Asociación de DTE a gastos generales y servicios sin obligar entrada a bodega."
                ],
                "codigo": [
                    "ERP/erp_front/src/features/comercial/FichaContraparteModal.tsx",
                    "ERP/erp_front/src/features/proveedores/ProveedoresPage.tsx"
                ],
                "visores": "docs/sesiones/carlos-vs-jose-2026-10-19/recorrido.html y comparacion.html"
            },
            {
                "fecha": "Martes 20 de Octubre de 2026",
                "titulo": "Procesos de Bodega, Devolución y Cierres DTE",
                "solicitantes": "Agustín Vial y Lupe Montero",
                "contexto": "Reglas de inventario en bodega central y frigorífico: la devolución valorizada no debe alterar el documento físico original de la recepción.",
                "requerimientos": [
                    "Emisión DTE con GoSocket en modalidad fail-closed (bloqueo ante caída del proveedor).",
                    "Devolución de mercadería sin rebajar el documento físico original.",
                    "Cierre mensual de bodegas bloqueando movimientos extemporáneos."
                ],
                "codigo": [
                    "ERP/erp_back/src/modules/billing/billing-gateway.service.ts",
                    "ERP/erp_front/src/features/insumos/CierreBodegaPage.tsx"
                ],
                "visores": "docs/sesiones/revision-semana-2026-10-27-a-2026-11-05/recorrido.html y comparacion.html"
            },
            {
                "fecha": "Miércoles 21 de Octubre de 2026",
                "titulo": "Guías Manuales, Hijas sin Saldo y Cierre de Contratistas",
                "solicitantes": "Agustín Vial y María Jesús Vial",
                "contexto": "Control en recepción de guías de campo y cierre formal de faenas de contratistas al final del ciclo agrícola.",
                "requerimientos": [
                    "Registro de guías manuales de insumos sin obligatoriedad de factura inmediata.",
                    "Hijas sin saldo: control de recepción parcial sobre órdenes madre.",
                    "Cierre operativo de contratistas al término de la temporada agrícola."
                ],
                "codigo": [
                    "ERP/erp_front/src/features/insumos/GuiasInsumosRecibidasPage.tsx",
                    "ERP/erp_front/src/features/contratistas/ProformasContratistaNivel1Page.tsx"
                ],
                "visores": "docs/sesiones/revision-semana-2026-10-27-a-2026-11-05/recorrido.html y comparacion.html"
            },
            {
                "fecha": "Jueves 22 de Octubre de 2026",
                "titulo": "Auditoría Contable: Anulación de Asientos y Libro Mayor",
                "solicitantes": "María Jesús Vial y Mario Rodríguez",
                "contexto": "Integridad del libro mayor: la anulación no genera contra-asiento distorsionador; el comprobante pasa a estado ANULADO y queda fuera del libro oficial.",
                "requerimientos": [
                    "Anulación de comprobante contable sin emitir contra-asiento distorsionador; comprobante queda ANULADO.",
                    "Filtro del Libro Mayor excluyendo asientos anulados.",
                    "Campo de comentario independiente en detalle del asiento (preservando la glosa).",
                    "Exportación a Excel y PDF con formato institucional en balances y presupuestos."
                ],
                "codigo": [
                    "ERP/erp_front/src/features/contabilidad/AsientosPage.tsx",
                    "ERP/erp_front/src/features/contabilidad/LibroMayorPage.tsx"
                ],
                "visores": "docs/sesiones/revision-semana-2026-10-27-a-2026-11-05/recorrido.html y comparacion.html"
            },
            {
                "fecha": "Viernes 23 de Octubre de 2026",
                "titulo": "Ciclo de Desactivación Segura y Parámetros de Empresa",
                "solicitantes": "Mario Rodríguez y María Jesús Vial",
                "contexto": "Protección de datos: política de eliminación segura en parametrización desactivando registros antes de permitir borrado definitivo.",
                "requerimientos": [
                    "Ciclo de vida seguro de registros: desactivar primero; borrar definitivo restringido.",
                    "Formulario de parámetros de empresa con validación de RUT y giro tributario.",
                    "Auditoría distribuida con historial de cambios accesible en cada tabla."
                ],
                "codigo": [
                    "ERP/erp_front/src/features/parametrizacion/ParametrizacionPages.tsx",
                    "ERP/erp_front/src/features/admin/EmpresasAdminPage.tsx"
                ],
                "visores": "docs/sesiones/revision-semana-2026-10-27-a-2026-11-05/recorrido.html y comparacion.html"
            }
        ]
    },
    {
        "nombre": "SEMANA 2: SEMANA 26–30 OCTUBRE (26/10 AL 30/10/2026)",
        "resumen": "Reportes financieros avanzados, cartola bancaria sin duplicidades, notas de cobro Asoex, protocolo de doble visto bueno en contratistas y activo fijo vinculado a OC.",
        "dias": [
            {
                "fecha": "Lunes 26 de Octubre de 2026",
                "titulo": "Reportes Financieros y Carga Masiva Tipo Agrosoft",
                "solicitantes": "María Jesús Vial",
                "contexto": "Diferenciación contable estricta: Estado de Resultados mensual versus Estado de Situación Financiera clasificado al 31 de diciembre.",
                "requerimientos": [
                    "Estado de Resultados mensual versus Estado de Situación Financiera clasificado al 31/12.",
                    "Carga masiva de asientos contables restrictiva tipo Agrosoft (transacción atómica todo-o-nada).",
                    "Presupuestos por departamento con semáforos porcentuales de ejecución.",
                    "Líneas de imputación contable múltiple en Orden de Compra.",
                    "Alerta de dimensiones contables faltantes con solicitud directa al administrador."
                ],
                "codigo": [
                    "ERP/erp_front/src/features/contabilidad/EstadoResultadosPage.tsx",
                    "ERP/erp_front/src/features/contabilidad/SituacionFinancieraPage.tsx",
                    "ERP/erp_front/src/features/contabilidad/CargaMasivaAsientosModal.tsx"
                ],
                "visores": "docs/sesiones/revision-semana-2026-10-27-a-2026-11-05/recorrido.html y comparacion.html"
            },
            {
                "fecha": "Martes 27 de Octubre de 2026",
                "titulo": "Balance 8 Columnas, Notas de Cobro y Activo Fijo",
                "solicitantes": "María Jesús Vial y Agustín Vial",
                "contexto": "Consolidación de balance acumulativo desde inicio de año tributario y tratamiento de notas de cobro de exportación.",
                "requerimientos": [
                    "Balance de 8 columnas acumulativo anual desde el 1 de enero hasta el mes de corte.",
                    "Notas de cobro: modalidad de gasto directo para Asoex y proveedores exentos.",
                    "Carga masiva de notas de cobro con archivo Excel estructurado.",
                    "Reversa de proformas en periodo cerrado condicionada a aprobación previa.",
                    "Activo fijo originado en OC recepcionada (reemplazando criterio de alta libre)."
                ],
                "codigo": [
                    "ERP/erp_front/src/features/contabilidad/BalanceOchoColumnasPage.tsx",
                    "ERP/erp_front/src/features/compras/NotasCobroPage.tsx",
                    "ERP/erp_front/src/features/activo-fijo/ActivoFijoPage.tsx"
                ],
                "visores": "docs/sesiones/revision-semana-2026-10-27-a-2026-11-05/recorrido.html y comparacion.html"
            },
            {
                "fecha": "Miércoles 28 de Octubre de 2026",
                "titulo": "Tesorería: Cartola, flujo en pesos y Estado de Cuenta",
                "solicitantes": "Lupe Montero y María Jesús Vial",
                "contexto": "Conciliación bancaria exacta: el asiento de banco nace exclusivamente de la cartola (CARTOLA:{id}) para evitar duplicación con el pago.",
                "requerimientos": [
                    "Cartola bancaria: no duplicar movimientos al reimportar el archivo semanal del mismo periodo; se omiten las lineas ya cargadas y se avisa cuantas. [02:18:21]",
                    "Flujo de caja: check Ver en pesos con tipo de cambio del Banco Central de hoy (informativo, no cambia saldos nativos). No es la cartola. [02:37:40] [02:39:10]",
                    "Asiento de banco anclado a la cartola (CARTOLA:{id}): el pago no genera asiento PAGO:{id} redundante. [02:30:57]",
                    "Devolucion a proveedor: precio comercial de la guia (o digitado); el stock baja al costo promedio; la guia de llegada no se desarma. [01:38:17]",
                    "Estado de cuenta por RUT (cliente, proveedor y productor). El folio abre el PDF de la factura o un modal del movimiento bancario; el historico pide rango de fechas. [02:57:46] [02:58:44] [02:59:03]"
                ],
                "codigo": [
                    "ERP/erp_front/src/features/tesoreria/CartolaBancariaPage.tsx",
                    "ERP/erp_front/src/features/tesoreria/EstadoCuentaRutPage.tsx"
                ],
                "visores": "docs/sesiones/revision-semana-2026-10-27-a-2026-11-05/recorrido.html y comparacion.html"
            },
            {
                "fecha": "Jueves 29 de Octubre de 2026",
                "titulo": "Contratistas: Doble Visto Bueno y Matriz de Cuadrillas",
                "solicitantes": "María Jesús Vial",
                "contexto": "Seguridad en faena agrícola: modificación de proformas confirmadas requiere autorización formal de 2 niveles y clave PIN.",
                "requerimientos": [
                    "Protocolo de Doble Visto Bueno para modificación de proformas confirmadas.",
                    "Matriz 2x2 para control de cuadrillas, jornales y tratos por faena.",
                    "Control de acceso con PIN de seguridad para supervisores de temporada."
                ],
                "codigo": [
                    "ERP/erp_front/src/features/contratistas/ProformasContratistaNivel1Page.tsx",
                    "ERP/erp_front/src/features/contratistas/MatrizCuadrillasModal.tsx"
                ],
                "visores": "docs/sesiones/revision-semana-2026-10-27-a-2026-11-05/recorrido.html y comparacion.html"
            },
            {
                "fecha": "Viernes 30 de Octubre de 2026",
                "titulo": "Liquidaciones Comex, Proformas Parciales y Asociación OC",
                "solicitantes": "María Jesús Vial y Agustín Vial",
                "contexto": "Cierre operativo de compras y comercio exterior con soporte para pagos parciales de proformas.",
                "requerimientos": [
                    "Cobertura parcial de proformas por contratista y fecha de pago.",
                    "Compras Módulo 2: validación estricta de asociación factura-OC antes de pago.",
                    "Comex: soporte para liquidaciones y notas de cobro de embarcadores y Asoex."
                ],
                "codigo": [
                    "ERP/erp_front/src/features/contratistas/ProformasContratistaNivel1Page.tsx",
                    "ERP/erp_front/src/features/compras/LibroComprasPage.tsx"
                ],
                "visores": "docs/sesiones/revision-semana-2026-10-27-a-2026-11-05/recorrido.html y comparacion.html"
            }
        ]
    },
    {
        "nombre": "SEMANA 3: SEMANA 02–05 NOVIEMBRE (02/11 AL 05/11/2026)",
        "resumen": "Reuniones de profundización técnica y sesión presencial con el cliente del jueves 05/11 (Francisca y María Jesús): unificación jerárquica de Organigrama y Aprobaciones, administración de usuarios derivada, topes multimoneda y reglas operativas de bodega.",
        "dias": [
            {
                "fecha": "Martes 03 de Noviembre de 2026",
                "titulo": "Traspaso de Proformas, Reversa sin Apertura de Periodo y Calce de Guías",
                "solicitantes": "María Jesús Vial y Agustín Vial",
                "contexto": "Definición sobre integridad contable: un periodo cerrado no se reabre bajo ninguna circunstancia. Toda corrección de proforma requiere protocolo formal de 2 vistos buenos y genera ajuste directo.",
                "requerimientos": [
                    "No reabrir periodo contable desde Traspaso: las correcciones deben nacer directamente desde la proforma.",
                    "Wizard de reversa: en periodo cerrado no ofrecer ingreso directo de clave; exigir motivo y 2 vistos buenos.",
                    "Grilla de proformas filtrada por mes exacto (no arrastrar meses previos en rangos).",
                    "Libro de Compras: no mostrar botón 'Contabilizar' si el documento no está asociado a una OC o Proforma.",
                    "Hijas de insumos: solo la última guía recepcionada ajusta el saldo de la orden madre.",
                    "Calce de guías por código de artículo del maestro al recepcionar."
                ],
                "codigo": [
                    "ERP/erp_front/src/features/contratistas/ProformasContratistaNivel1Page.tsx",
                    "ERP/erp_front/src/features/compras/LibroComprasPage.tsx",
                    "ERP/erp_front/src/features/insumos/GuiasInsumosRecibidasPage.tsx"
                ],
                "visores": "docs/sesiones/gaps-reunion-03-11-2026-11-04/recorrido.html y comparacion.html"
            },
            {
                "fecha": "Miércoles 04 de Noviembre de 2026",
                "titulo": "Normalización Visual Integral (almahue-diseno) y Unificación Detalle/Edición",
                "solicitantes": "María Jesús Vial, Mario Rodríguez y Lupe Montero",
                "contexto": "Revisión de usabilidad pactada con la administración: tarjetas de totales plegables arriba de cada libro, unificación de formularios de edición y esquema seguro de desactivación.",
                "requerimientos": [
                    "Normalización visual de totales en tarjetas plegables según diseño acordado.",
                    "Unificación de vistas de detalle y edición en tablas para evitar clicks sin respuesta.",
                    "Esquema de eliminación seguro en Parametrización: desactivar primero; borrar definitivo solo admin.",
                    "Revisión y ajuste contable de reversa en Tesorería."
                ],
                "codigo": [
                    "ERP/erp_front/src/components/common/CollapsibleLibroSection.tsx",
                    "ERP/erp_front/src/features/compras/LibroComprasPage.tsx",
                    "ERP/erp_front/src/features/parametrizacion/ParametrizacionPages.tsx"
                ],
                "visores": "docs/sesiones/review-cambios-cliente-2026-11-04/recorrido.html y comparacion.html"
            },
            {
                "fecha": "Jueves 05 de Noviembre de 2026",
                "titulo": "Reunión Sala Cliente: Organigrama Jerárquico, Aprobaciones por Área, Topes Multimoneda y Reglas de Negocio",
                "solicitantes": "Francisca (Fran) y María Jesús Vial (MJ)",
                "contexto": "Sesión principal con las clientes Fran y MJ (Screen Recording 2026-11-05 124610.mp4 / transcripcion-2026-11-05-reunion.md). Se acordaron los 4 niveles jerárquicos del organigrama (Gerencia General, Gerencia de Área, Jefatura, Analista), el retiro de 'Administradores por módulo', la derivación automática de jefaturas y topes al gestionar usuarios, el mantenimiento de cadenas de visación por área operativa, la obligatoriedad de firma de la jefatura, tope supremo en Gerencia General para evitar errores de tipeo, topes multimoneda (CLP/USD/Yuan) con tipo de cambio fijo del Banco Central, y reglas colegiadas multi-aprobador (unánime AND vs suplencia operativa OR).",
                "requerimientos": [
                    "Estructura jerárquica unificada de 4 niveles acordada con Fran y MJ (Gerencia General, Gerencia de Área, Jefatura, Analista/Asistente).",
                    "Retiro definitivo del mantenedor 'Administradores por módulo'; control de acceso y operación basado estrictamente en roles.",
                    "Administración de usuarios ligada a la jerarquía: selección por área/rama y nivel con derivación automática de jefatura y topes.",
                    "Mantenimiento de grupos y ramas de aprobación por área operativa (Agrícola, Packing, Finanzas, Contratistas) con topes diferenciados.",
                    "Regla estricta de visación: la orden de compra siempre pasa por la jefatura del área (sin saltarse a gerencia aunque el monto sea menor).",
                    "Tope máximo de visación obligatorio en el último aprobador de la escala (Gerencia General) para contención de errores de tipeo.",
                    "Topes de visación multimoneda (CLP, USD, Yuanes) con tipo de cambio oficial del Banco Central editable y persistido fijo.",
                    "Modalidades colegiadas multi-aprobador: Unánime (AND) para aprobaciones conjuntas y Paralelo (OR) para suplencia operativa en faena.",
                    "Recetas de insumos asociadas al embalaje (no a un solo packing) y consumo repartido por packing con centro de costo.",
                    "Consumo de insumos valorizado al precio promedio ponderado del stock mensual de bodega (sin FIFO rígido por guía).",
                    "Devolución de insumos a proveedor valorizada al precio de la guía de origen sin rebajar stock físico original.",
                    "Stock de guías de insumos se incrementa exclusivamente al confirmar la recepción física en faena con adjuntos y fotografías.",
                    "Activo fijo originado estrictamente desde OC recepcionada con aviso preventivo de factura pendiente.",
                    "Reversa de proformas sin reapertura de periodo mensual: corrección directa sobre la línea del comprobante existente.",
                    "Anulación de comprobantes contables: estado ANULADO con motivo registrado, visado por jefatura sin eliminación física."
                ],
                "codigo": [
                    "ERP/erp_front/src/features/admin/OrganigramaPage.tsx",
                    "ERP/erp_front/src/components/aprobaciones/EsquemaRamasAprobacion.tsx",
                    "ERP/erp_front/src/pages/parametrizacion/UsuariosPage.tsx",
                    "ERP/erp_front/src/features/compras/OrdenCompraWizardPage.tsx",
                    "ERP/erp_front/src/features/insumos/OrdenesAplicacionPage.tsx",
                    "ERP/erp_front/src/features/insumos/GuiasInsumosRecibidasPage.tsx",
                    "ERP/erp_front/src/features/contabilidad/AsientosPage.tsx",
                    "ERP/erp_front/src/features/activo-fijo/ActivoFijoPage.tsx"
                ],
                "visores": "docs/sesiones/revision-semana-2026-10-27-a-2026-11-05/recorrido.html y comparacion.html"
            }
        ]
    }
]


def create_document():
    doc = docx.Document()

    # Configuración de márgenes de página (2 cm = ~0.787 in)
    sections = doc.sections
    for s in sections:
        s.top_margin = Inches(0.8)
        s.bottom_margin = Inches(0.8)
        s.left_margin = Inches(0.8)
        s.right_margin = Inches(0.8)

    # Colores corporativos
    C_GREEN = "15803D"       # Verde Almahue principal
    C_GREEN_DARK = "0F5132"  # Verde oscuro
    C_GREEN_LIGHT = "DCFCE7" # Verde claro para fondos/badges
    C_GRAY_LIGHT = "F3F4F6"  # Gris suave zebra
    C_GRAY_BORDER = "D1D5DB" # Borde de tablas
    C_TEXT = "1F2937"        # Texto principal
    C_MUTED = "4B5563"       # Texto secundario

    def add_hyperlink(paragraph, url, text, color="1D4ED8", underline=True):
        part = paragraph.part
        r_id = part.relate_to(url, docx.opc.constants.RELATIONSHIP_TYPE.HYPERLINK, is_external=True)
        hyperlink = OxmlElement('w:hyperlink')
        hyperlink.set(qn('r:id'), r_id)
        new_run = OxmlElement('w:r')
        rPr = OxmlElement('w:rPr')
        if color:
            c = OxmlElement('w:color')
            c.set(qn('w:val'), color)
            rPr.append(c)
        if underline:
            u = OxmlElement('w:u')
            u.set(qn('w:val'), 'single')
            rPr.append(u)
        rFonts = OxmlElement('w:rFonts')
        rFonts.set(qn('w:ascii'), 'Segoe UI')
        rFonts.set(qn('w:hAnsi'), 'Segoe UI')
        rPr.append(rFonts)
        sz = OxmlElement('w:sz')
        sz.set(qn('w:val'), '17')
        rPr.append(sz)
        new_run.append(rPr)
        new_run.text = text
        hyperlink.append(new_run)
        paragraph._p.append(hyperlink)
        return hyperlink

    def set_cell_background(cell, fill_hex):
        tcPr = cell._element.get_or_add_tcPr()
        shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill_hex}"/>')
        tcPr.append(shd)

    def set_cell_margins(cell, top=120, bottom=120, left=150, right=150):
        tcPr = cell._element.get_or_add_tcPr()
        tcMar = parse_xml(
            f'<w:tcMar {nsdecls("w")}>'
            f'<w:top w:w="{top}" w:type="dxa"/>'
            f'<w:bottom w:w="{bottom}" w:type="dxa"/>'
            f'<w:left w:w="{left}" w:type="dxa"/>'
            f'<w:right w:w="{right}" w:type="dxa"/>'
            f'</w:tcMar>'
        )
        tcPr.append(tcMar)

    def set_table_borders(table, color="D1D5DB", sz="4"):
        tblPr = table._element.xpath('w:tblPr')
        if tblPr:
            borders = parse_xml(
                f'<w:tblBorders {nsdecls("w")}>'
                f'<w:top w:val="single" w:sz="{sz}" w:space="0" w:color="{color}"/>'
                f'<w:bottom w:val="single" w:sz="{sz}" w:space="0" w:color="{color}"/>'
                f'<w:left w:val="none"/>'
                f'<w:right w:val="none"/>'
                f'<w:insideH w:val="single" w:sz="{sz}" w:space="0" w:color="{color}"/>'
                f'<w:insideV w:val="none"/>'
                f'</w:tblBorders>'
            )
            tblPr[0].append(borders)

    # ──────────────────────────────────────────────────────────────────────────
    # 1. ENCABEZADO Y PORTADA INSTITUCIONAL
    # ──────────────────────────────────────────────────────────────────────────
    title_p = doc.add_paragraph()
    title_p.paragraph_format.space_before = Pt(0)
    title_p.paragraph_format.space_after = Pt(2)
    run_pre = title_p.add_run("ERP ALMAHUE · CONTROL EJECUTIVO Y AUDITORÍA DE REUNIONES")
    run_pre.font.name = "Segoe UI"
    run_pre.font.size = Pt(10)
    run_pre.font.bold = True
    run_pre.font.color.rgb = RGBColor(21, 128, 61)

    h1 = doc.add_paragraph()
    h1.paragraph_format.space_before = Pt(2)
    h1.paragraph_format.space_after = Pt(6)
    run_h1 = h1.add_run("Informe Unificado de Acuerdos con el Cliente por Semana")
    run_h1.font.name = "Segoe UI"
    run_h1.font.size = Pt(22)
    run_h1.font.bold = True
    run_h1.font.color.rgb = RGBColor(15, 81, 50)

    sub_p = doc.add_paragraph()
    sub_p.paragraph_format.space_before = Pt(0)
    sub_p.paragraph_format.space_after = Pt(14)
    run_sub = sub_p.add_run(
        "Matriz de Cumplimiento tipo Checklist (Semana, Día, Acuerdos de Reunión, Solicitante, Módulo y Estado) "
        "y Detalle Técnico Pormenorizado con Evidencia en Código y Visores Interactivos"
    )
    run_sub.font.name = "Segoe UI"
    run_sub.font.size = Pt(11)
    run_sub.font.italic = True
    run_sub.font.color.rgb = RGBColor(75, 85, 99)

    # Tarjeta de Metadatos Ejecutivos
    meta_table = doc.add_table(rows=2, cols=4)
    meta_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(meta_table, color="BBF7D0", sz="6")

    meta_items = [
        ("FECHA DE EMISIÓN", "10 de Noviembre de 2026"),
        ("ALCANCE AUDITADO", "3 Semanas de Reuniones (19/10 al 05/11/2026)"),
        ("TOTAL ACUERDOS CLIENTE", "63 Requerimientos Formales"),
        ("ESTADO GENERAL", "8 En QA · 55 Codeados sin revisión"),
    ]

    for idx, (lbl, val) in enumerate(meta_items):
        row_idx = idx // 2
        col_idx = (idx % 2) * 2
        
        # Label cell
        c_lbl = meta_table.cell(row_idx, col_idx)
        set_cell_background(c_lbl, "F0FDF4")
        set_cell_margins(c_lbl, top=80, bottom=80, left=120, right=120)
        p_l = c_lbl.paragraphs[0]
        p_l.paragraph_format.space_before = Pt(0)
        p_l.paragraph_format.space_after = Pt(0)
        r_l = p_l.add_run(lbl)
        r_l.font.name = "Segoe UI"
        r_l.font.size = Pt(8.5)
        r_l.font.bold = True
        r_l.font.color.rgb = RGBColor(21, 128, 61)

        # Value cell
        c_val = meta_table.cell(row_idx, col_idx + 1)
        set_cell_background(c_val, "FFFFFF")
        set_cell_margins(c_val, top=80, bottom=80, left=120, right=120)
        p_v = c_val.paragraphs[0]
        p_v.paragraph_format.space_before = Pt(0)
        p_v.paragraph_format.space_after = Pt(0)
        r_v = p_v.add_run(val)
        r_v.font.name = "Segoe UI"
        r_v.font.size = Pt(9.5)
        r_v.font.bold = True
        r_v.font.color.rgb = RGBColor(31, 41, 55)

    doc.add_paragraph().paragraph_format.space_after = Pt(12)

    # ──────────────────────────────────────────────────────────────────────────
    # 2. SECCIÓN 1: MATRIZ DE CONTROL Y CHECKLIST GLOBAL
    # ──────────────────────────────────────────────────────────────────────────
    sec1_h = doc.add_paragraph()
    sec1_h.paragraph_format.space_before = Pt(16)
    sec1_h.paragraph_format.space_after = Pt(4)
    run_s1 = sec1_h.add_run("1. Matriz de Cumplimiento y Checklist por Semana y Día")
    run_s1.font.name = "Segoe UI"
    run_s1.font.size = Pt(15)
    run_s1.font.bold = True
    run_s1.font.color.rgb = RGBColor(15, 81, 50)

    p_intro = doc.add_paragraph()
    p_intro.paragraph_format.space_before = Pt(0)
    p_intro.paragraph_format.space_after = Pt(8)
    r_intro = p_intro.add_run(
        "A continuación se presenta la matriz general de control donde se auditan exclusivamente los acuerdos "
        "levantados en las sesiones con los clientes y contrapartes operativas de Agrícola Almahue "
        "(María Jesús Vial, Francisca [Fran], Lupe Montero, Agustín Vial y Mario Rodríguez). "
        "No se incluyen propuestas técnicas internas ni tareas que no hayan sido acordadas formalmente en reunión.\n\n"
        "Convención de Estados:\n"
        "• ⏳ En QA: Acuerdos acordados en la reunión del jueves 05/11 (Organigrama & Reglas unificadas, "
        "Administración de Usuarios con derivación, Topes multimoneda, Tope obligatorio en GG y Modalidades colegiadas AND/OR) "
        "implementados a nivel integral y listos para validación funcional en el ciclo de pruebas.\n"
        "• 💻 Codeados sin revisión: Acuerdos con el cliente implementados en código fuente (backend NestJS y frontend React), "
        "pendientes de contraste y validación operativa conjunta con el usuario.\n\n"
        "Nota de ordenamiento: Los acuerdos están organizados cronológicamente del más antiguo al más nuevo (19/10 al 05/11). "
        "Los 8 acuerdos de la reunión del 05/11 marcados como '⏳ En QA' se ubican en el bloque de dicha jornada (filas 49 a 56)."
    )
    r_intro.font.name = "Segoe UI"
    r_intro.font.size = Pt(9.5)
    r_intro.font.color.rgb = RGBColor(75, 85, 99)

    # Datos exhaustivos del checklist (orden cronológico ascendente: del más antiguo al más nuevo)
    # Formato: (Semana, Día, Acuerdo, Solicitante, Módulo, Estado)
    # Construcción de la tabla Matriz / Checklist con Numeración Correlativa
    cols = [
        ("N°", Inches(0.40)),
        ("SEMANA", Inches(0.90)),
        ("DÍA", Inches(0.55)),
        ("ACUERDO / REQUERIMIENTO AUDITADO", Inches(2.70)),
        ("SOLICITANTE", Inches(0.95)),
        ("MÓDULO", Inches(0.90)),
        ("ESTADO", Inches(1.10)),
    ]

    chk_table = doc.add_table(rows=len(checklist_data) + 1, cols=len(cols))
    chk_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(chk_table, color="D1D5DB", sz="4")

    # Header de la tabla
    hdr_cells = chk_table.rows[0].cells
    for i, (col_name, col_w) in enumerate(cols):
        c = hdr_cells[i]
        c.width = col_w
        set_cell_background(c, "15803D")
        set_cell_margins(c, top=100, bottom=100, left=80, right=80)
        p = c.paragraphs[0]
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(0)
        if i in [0, 2, 6]:
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r = p.add_run(col_name)
        r.font.name = "Segoe UI"
        r.font.size = Pt(8.5)
        r.font.bold = True
        r.font.color.rgb = RGBColor(255, 255, 255)

    # Filas de datos
    current_week = ""
    for row_idx, item in enumerate(checklist_data, start=1):
        semana, dia, acuerdo, solicitante, modulo, estado = item
        cells = chk_table.rows[row_idx].cells

        # Color de fondo: alternar suave
        bg_color = "F9FAFB" if row_idx % 2 == 0 else "FFFFFF"
        if semana != current_week:
            current_week = semana

        valores_fila = [str(row_idx), semana, dia, acuerdo, solicitante, modulo, estado]
        for i, val in enumerate(valores_fila):
            c = cells[i]
            c.width = cols[i][1]
            if i == 6: # Estado
                if "QA" in val:
                    set_cell_background(c, "FEF3C7") # Ámbar suave
                else:
                    set_cell_background(c, "EFF6FF") # Azul suave
            else:
                set_cell_background(c, bg_color)

            set_cell_margins(c, top=70, bottom=70, left=60, right=60)
            p = c.paragraphs[0]
            p.paragraph_format.space_before = Pt(0)
            p.paragraph_format.space_after = Pt(0)

            if i in [0, 2, 6]: # N°, Día, Estado centrados
                p.alignment = WD_ALIGN_PARAGRAPH.CENTER

            r = p.add_run(val)
            r.font.name = "Segoe UI"

            if i == 0: # N°
                r.font.size = Pt(8.5)
                r.font.bold = True
                r.font.color.rgb = RGBColor(180, 83, 9) if "QA" in estado else RGBColor(31, 41, 55)
            elif i == 1: # Semana
                r.font.size = Pt(8)
                r.font.bold = True
                r.font.color.rgb = RGBColor(15, 81, 50) if "02–05" in val else RGBColor(55, 65, 81)
            elif i == 2: # Día
                r.font.size = Pt(8)
                r.font.bold = True
                r.font.color.rgb = RGBColor(31, 41, 55)
            elif i == 3: # Acuerdo
                r.font.size = Pt(8.5)
                r.font.color.rgb = RGBColor(31, 41, 55)
            elif i == 4: # Solicitante
                r.font.size = Pt(8)
                r.font.bold = True
                r.font.color.rgb = RGBColor(15, 81, 50)
            elif i == 5: # Módulo
                r.font.size = Pt(8)
                r.font.color.rgb = RGBColor(75, 85, 99)
            elif i == 6: # Estado
                r.font.size = Pt(8)
                r.font.bold = True
                if "QA" in val:
                    r.font.color.rgb = RGBColor(180, 83, 9) # Ámbar / Naranja (En QA)
                else:
                    r.font.color.rgb = RGBColor(29, 78, 216) # Azul corporativo (Codeados sin revisión)

    doc.add_page_break()

    # ──────────────────────────────────────────────────────────────────────────
    # 3. SECCIÓN 2: DETALLE PORMENORIZADO POR SEMANA Y POR DÍA
    # ──────────────────────────────────────────────────────────────────────────
    sec2_h = doc.add_paragraph()
    sec2_h.paragraph_format.space_before = Pt(16)
    sec2_h.paragraph_format.space_after = Pt(4)
    run_s2 = sec2_h.add_run("2. Detalle Pormenorizado de Requerimientos con el Cliente por Semana y Día")
    run_s2.font.name = "Segoe UI"
    run_s2.font.size = Pt(16)
    run_s2.font.bold = True
    run_s2.font.color.rgb = RGBColor(15, 81, 50)

    p_portal = doc.add_paragraph()
    p_portal.paragraph_format.space_before = Pt(0)
    p_portal.paragraph_format.space_after = Pt(8)
    r_por1 = p_portal.add_run("🌐 Portal General en Línea (GitHub Pages): ")
    r_por1.font.name = "Segoe UI"
    r_por1.font.size = Pt(9.5)
    r_por1.font.bold = True
    r_por1.font.color.rgb = RGBColor(21, 128, 61)
    add_hyperlink(p_portal, "https://cvallejosdevint.github.io/ERP_Almahue-Gantt/", "https://cvallejosdevint.github.io/ERP_Almahue-Gantt/")

    # Detalle estructurado
    req_num = 0
    for sem in semanas_detalle:
        # Encabezado de la semana
        p_sem = doc.add_paragraph()
        p_sem.paragraph_format.space_before = Pt(14)
        p_sem.paragraph_format.space_after = Pt(2)
        r_sem = p_sem.add_run(sem["nombre"])
        r_sem.font.name = "Segoe UI"
        r_sem.font.size = Pt(13)
        r_sem.font.bold = True
        r_sem.font.color.rgb = RGBColor(15, 81, 50)

        p_res = doc.add_paragraph()
        p_res.paragraph_format.space_before = Pt(0)
        p_res.paragraph_format.space_after = Pt(8)
        r_res = p_res.add_run(sem["resumen"])
        r_res.font.name = "Segoe UI"
        r_res.font.size = Pt(9.5)
        r_res.font.italic = True
        r_res.font.color.rgb = RGBColor(75, 85, 99)

        for dia in sem["dias"]:
            # Caja / Título del día
            p_dia = doc.add_paragraph()
            p_dia.paragraph_format.space_before = Pt(10)
            p_dia.paragraph_format.space_after = Pt(2)
            r_d1 = p_dia.add_run(f"📅 {dia['fecha']} — {dia['titulo']}")
            r_d1.font.name = "Segoe UI"
            r_d1.font.size = Pt(11)
            r_d1.font.bold = True
            r_d1.font.color.rgb = RGBColor(21, 128, 61)

            # Solicitante(s)
            p_sol = doc.add_paragraph()
            p_sol.paragraph_format.space_before = Pt(0)
            p_sol.paragraph_format.space_after = Pt(2)
            r_sh1 = p_sol.add_run("Cliente / Solicitante(s) en Reunión: ")
            r_sh1.font.name = "Segoe UI"
            r_sh1.font.size = Pt(9)
            r_sh1.font.bold = True
            r_sh1.font.color.rgb = RGBColor(15, 81, 50)
            r_sh2 = p_sol.add_run(dia["solicitantes"])
            r_sh2.font.name = "Segoe UI"
            r_sh2.font.size = Pt(9)
            r_sh2.font.color.rgb = RGBColor(31, 41, 55)

            # Contexto
            p_ctx = doc.add_paragraph()
            p_ctx.paragraph_format.space_before = Pt(0)
            p_ctx.paragraph_format.space_after = Pt(4)
            r_ctx_lbl = p_ctx.add_run("Contexto y Decisión de Negocio: ")
            r_ctx_lbl.font.name = "Segoe UI"
            r_ctx_lbl.font.size = Pt(9)
            r_ctx_lbl.font.bold = True
            r_ctx_lbl.font.color.rgb = RGBColor(31, 41, 55)
            r_ctx_txt = p_ctx.add_run(dia["contexto"])
            r_ctx_txt.font.name = "Segoe UI"
            r_ctx_txt.font.size = Pt(9)
            r_ctx_txt.font.color.rgb = RGBColor(55, 65, 81)

            # Requerimientos (Bullets)
            p_req_hdr = doc.add_paragraph()
            p_req_hdr.paragraph_format.space_before = Pt(2)
            p_req_hdr.paragraph_format.space_after = Pt(2)
            r_rh = p_req_hdr.add_run("Acuerdos Formales de la Reunión:")
            r_rh.font.name = "Segoe UI"
            r_rh.font.size = Pt(9)
            r_rh.font.bold = True
            r_rh.font.color.rgb = RGBColor(15, 81, 50)

            for req in dia["requerimientos"]:
                req_num += 1
                # Encontrar estado en checklist_data
                item_chk = checklist_data[req_num - 1]
                estado_item = item_chk[5]
                is_qa = "QA" in estado_item

                p_b = doc.add_paragraph(style='List Bullet')
                p_b.paragraph_format.space_before = Pt(0)
                p_b.paragraph_format.space_after = Pt(2)

                # Badge numerado y con estado
                r_badge = p_b.add_run(f"[#{req_num} · {estado_item}] ")
                r_badge.font.name = "Segoe UI"
                r_badge.font.size = Pt(8.5)
                r_badge.font.bold = True
                if is_qa:
                    r_badge.font.color.rgb = RGBColor(180, 83, 9) # Ámbar para QA
                else:
                    r_badge.font.color.rgb = RGBColor(29, 78, 216) # Azul para Codeados

                r_b = p_b.add_run(req)
                r_b.font.name = "Segoe UI"
                r_b.font.size = Pt(8.5)
                r_b.font.color.rgb = RGBColor(31, 41, 55)

            # Impacto en código
            p_cod = doc.add_paragraph()
            p_cod.paragraph_format.space_before = Pt(3)
            p_cod.paragraph_format.space_after = Pt(2)
            r_ch = p_cod.add_run("Impacto e Implementación en Código:")
            r_ch.font.name = "Segoe UI"
            r_ch.font.size = Pt(8.5)
            r_ch.font.bold = True
            r_ch.font.color.rgb = RGBColor(55, 65, 81)

            for cod in dia["codigo"]:
                p_cb = doc.add_paragraph()
                p_cb.paragraph_format.left_indent = Inches(0.2)
                p_cb.paragraph_format.space_before = Pt(0)
                p_cb.paragraph_format.space_after = Pt(1)
                r_cb = p_cb.add_run(f"• {cod}")
                r_cb.font.name = "Consolas"
                r_cb.font.size = Pt(8)
                r_cb.font.color.rgb = RGBColor(75, 85, 99)

            # Visores en Línea (GitHub Pages)
            p_vis = doc.add_paragraph()
            p_vis.paragraph_format.space_before = Pt(2)
            p_vis.paragraph_format.space_after = Pt(6)
            r_vh = p_vis.add_run("Visores en Línea (GitHub Pages 1536×960): ")
            r_vh.font.name = "Segoe UI"
            r_vh.font.size = Pt(8.5)
            r_vh.font.bold = True
            r_vh.font.color.rgb = RGBColor(21, 128, 61)

            # Extraer enlaces y agregar hipervínculos navegables
            raw_visores = dia["visores"]
            base_gh = "https://cvallejosdevint.github.io/ERP_Almahue-Gantt/"
            full_matches = re.findall(r'(docs/sesiones/[a-zA-Z0-9_\-]+/[a-zA-Z0-9_\-]+\.html)', raw_visores)
            if len(full_matches) == 1 and 'comparacion.html' in raw_visores and 'comparacion.html' not in full_matches[0]:
                folder = '/'.join(full_matches[0].split('/')[:-1])
                full_matches.append(f'{folder}/comparacion.html')

            for link_idx, m in enumerate(full_matches):
                if link_idx > 0:
                    r_sep = p_vis.add_run("   |   ")
                    r_sep.font.name = "Segoe UI"
                    r_sep.font.size = Pt(8.5)
                    r_sep.font.color.rgb = RGBColor(156, 163, 175)
                lbl = "🧭 Ver Recorrido Interactivo" if "recorrido" in m else "🔍 Ver Comparación Antes/Después"
                add_hyperlink(p_vis, base_gh + m, lbl)

    # ──────────────────────────────────────────────────────────────────────────
    # GUARDAR DOCUMENTO
    # ──────────────────────────────────────────────────────────────────────────
    def safe_save(document, target_path):
        try:
            document.save(target_path)
            print(f"Documento guardado: {target_path}")
            return target_path
        except PermissionError:
            alt_path = target_path.replace(".docx", "-actualizado.docx")
            try:
                document.save(alt_path)
                print(f"AVISO: {target_path} está abierto en Word. Guardado como alternativa: {alt_path}")
                return alt_path
            except Exception as e:
                print(f"Error al guardar {alt_path}: {e}")
                return None

    out_dir = "E:/source/repos/Almahue/docs/requerimientos"
    os.makedirs(out_dir, exist_ok=True)
    out_path = os.path.join(out_dir, "informe-unificado-acuerdos-por-semana-erp-almahue.docx")
    saved1 = safe_save(doc, out_path)

    # Copia en docs/sesiones/revision-semana-2026-10-27-a-2026-11-05/
    out_dir_sesion = "E:/source/repos/Almahue/docs/sesiones/revision-semana-2026-10-27-a-2026-11-05"
    os.makedirs(out_dir_sesion, exist_ok=True)
    out_path_sesion = os.path.join(out_dir_sesion, "informe-unificado-acuerdos-por-semana-erp-almahue.docx")
    saved2 = safe_save(doc, out_path_sesion)

    print(f"Total acuerdos en checklist: {len(checklist_data)}, total en detalle: {req_num}")

if __name__ == "__main__":
    create_document()
