# E:\source\repos\Almahue\docs\sesiones\revision-semana-2026-10-27-a-2026-11-05\informe-unificado-acuerdos-por-semana-erp-almahue.docx
mtime=1794270259.7665792 size=52163
paragraphs=646
count[En QA]=19
count[Codeado]=112
count[Pendiente]=8
count[revisión]=115
count[Organigrama]=6
count[usuarios]=7
count[proforma]=26
count[OV]=47
--- FIRST 100 PARAS ---
ERP ALMAHUE · CONTROL EJECUTIVO Y AUDITORÍA DE REUNIONES
Informe Unificado de Acuerdos con el Cliente por Semana
Matriz de Cumplimiento tipo Checklist (Semana, Día, Acuerdos de Reunión, Solicitante, Módulo y Estado) y Detalle Técnico Pormenorizado con Evidencia en Código y Visores Interactivos
FECHA DE EMISIÓN
10 de Noviembre de 2026
ALCANCE AUDITADO
3 Semanas de Reuniones (19/10 al 05/11/2026)
TOTAL ACUERDOS CLIENTE
63 Requerimientos Formales
ESTADO GENERAL
8 En QA · 55 Codeados sin revisión
1. Matriz de Cumplimiento y Checklist por Semana y Día
A continuación se presenta la matriz general de control donde se auditan exclusivamente los acuerdos levantados en las sesiones con los clientes y contrapartes operativas de Agrícola Almahue (María Jesús Vial, Francisca [Fran], Lupe Montero, Agustín Vial y Mario Rodríguez). No se incluyen propuestas técnicas internas ni tareas que no hayan sido acordadas formalmente en reunión.Convención de Estados:• ⏳ En QA: Acuerdos acordados en la reunión del jueves 05/11 (Organigrama & Reglas unificadas, Administración de Usuarios con derivación, Topes multimoneda, Tope obligatorio en GG y Modalidades colegiadas AND/OR) implementados a nivel integral y listos para validación funcional en el ciclo de pruebas.• 💻 Codeados sin revisión: Acuerdos con el cliente implementados en código fuente (backend NestJS y frontend React), pendientes de contraste y validación operativa conjunta con el usuario.Nota de ordenamiento: Los acuerdos están organizados cronológicamente del más antiguo al más nuevo (19/10 al 05/11). Los 8 acuerdos de la reunión del 05/11 marcados como '⏳ En QA' se ubican en el bloque de dicha jornada (filas 49 a 56).
N°
SEMANA
DÍA
ACUERDO / REQUERIMIENTO AUDITADO
SOLICITANTE
MÓDULO
ESTADO
1
Semana 19–23 Oct
19/10
Ficha única de contraparte compartida por RUT para clientes y proveedores.
Agustín / Mario
Contrapartes
💻 Codeado sin revisión
2
Semana 19–23 Oct
19/10
Flag esProductor en contraparte (manteniendo el maestro Productor fuera como entidad independiente).
Agustín Vial
Contrapartes
💻 Codeado sin revisión
3
Semana 19–23 Oct
19/10
Separación de click de fila (detalle) versus botón explícito de edición.
Mario Rodríguez
Front / UI
💻 Codeado sin revisión
4
Semana 19–23 Oct
19/10
Asociación de DTE a gastos generales y servicios sin obligar entrada a bodega.
Lupe Montero
Compras / DTE
💻 Codeado sin revisión
5
Semana 19–23 Oct
20/10
Emisión DTE con GoSocket en modalidad fail-closed (bloqueo ante caída del proveedor).
Agustín Vial
Facturación / DTE
💻 Codeado sin revisión
6
Semana 19–23 Oct
20/10
Devolución de mercadería sin rebajar el documento físico original.
Lupe Montero
Insumos / Bodega
💻 Codeado sin revisión
7
Semana 19–23 Oct
20/10
Cierre mensual de bodegas bloqueando movimientos extemporáneos.
Lupe Montero
Insumos / Bodega
💻 Codeado sin revisión
8
Semana 19–23 Oct
21/10
Registro de guías manuales de insumos sin obligatoriedad de factura inmediata.
Agustín Vial
Insumos
💻 Codeado sin revisión
9
Semana 19–23 Oct
21/10
Hijas sin saldo: control de recepción parcial sobre órdenes madre.
Agustín Vial
Compras / Insumos
💻 Codeado sin revisión
10
Semana 19–23 Oct
21/10
Cierre operativo de contratistas al término de la temporada agrícola.
María Jesús Vial
Contratistas
💻 Codeado sin revisión
11
Semana 19–23 Oct
22/10
Anulación de comprobante contable sin emitir contra-asiento distorsionador; comprobante queda ANULADO.
María Jesús Vial
Contabilidad
💻 Codeado sin revisión
12
Semana 19–23 Oct
22/10
--- LAST 40 PARAS ---
Contexto y Decisión de Negocio: Revisión de usabilidad pactada con la administración: tarjetas de totales plegables arriba de cada libro, unificación de formularios de edición y esquema seguro de desactivación.
Acuerdos Formales de la Reunión:
[#45 · 💻 Codeado sin revisión] Normalización visual de totales en tarjetas plegables según diseño acordado.
[#46 · 💻 Codeado sin revisión] Unificación de vistas de detalle y edición en tablas para evitar clicks sin respuesta.
[#47 · 💻 Codeado sin revisión] Esquema de eliminación seguro en Parametrización: desactivar primero; borrar definitivo solo admin.
[#48 · 💻 Codeado sin revisión] Revisión y ajuste contable de reversa en Tesorería.
Impacto e Implementación en Código:
• ERP/erp_front/src/components/common/CollapsibleLibroSection.tsx
• ERP/erp_front/src/features/compras/LibroComprasPage.tsx
• ERP/erp_front/src/features/parametrizacion/ParametrizacionPages.tsx
Visores en Línea (GitHub Pages 1536×960): 🧭 Ver Recorrido Interactivo   |   🔍 Ver Comparación Antes/Después
📅 Jueves 05 de Noviembre de 2026 — Reunión Sala Cliente: Organigrama Jerárquico, Aprobaciones por Área, Topes Multimoneda y Reglas de Negocio
Cliente / Solicitante(s) en Reunión: Francisca (Fran) y María Jesús Vial (MJ)
Contexto y Decisión de Negocio: Sesión principal con las clientes Fran y MJ (Screen Recording 2026-11-05 124610.mp4 / transcripcion-2026-11-05-reunion.md). Se acordaron los 4 niveles jerárquicos del organigrama (Gerencia General, Gerencia de Área, Jefatura, Analista), el retiro de 'Administradores por módulo', la derivación automática de jefaturas y topes al gestionar usuarios, el mantenimiento de cadenas de visación por área operativa, la obligatoriedad de firma de la jefatura, tope supremo en Gerencia General para evitar errores de tipeo, topes multimoneda (CLP/USD/Yuan) con tipo de cambio fijo del Banco Central, y reglas colegiadas multi-aprobador (unánime AND vs suplencia operativa OR).
Acuerdos Formales de la Reunión:
[#49 · ⏳ En QA] Estructura jerárquica unificada de 4 niveles acordada con Fran y MJ (Gerencia General, Gerencia de Área, Jefatura, Analista/Asistente).
[#50 · ⏳ En QA] Retiro definitivo del mantenedor 'Administradores por módulo'; control de acceso y operación basado estrictamente en roles.
[#51 · ⏳ En QA] Administración de usuarios ligada a la jerarquía: selección por área/rama y nivel con derivación automática de jefatura y topes.
[#52 · ⏳ En QA] Mantenimiento de grupos y ramas de aprobación por área operativa (Agrícola, Packing, Finanzas, Contratistas) con topes diferenciados.
[#53 · ⏳ En QA] Regla estricta de visación: la orden de compra siempre pasa por la jefatura del área (sin saltarse a gerencia aunque el monto sea menor).
[#54 · ⏳ En QA] Tope máximo de visación obligatorio en el último aprobador de la escala (Gerencia General) para contención de errores de tipeo.
[#55 · ⏳ En QA] Topes de visación multimoneda (CLP, USD, Yuanes) con tipo de cambio oficial del Banco Central editable y persistido fijo.
[#56 · ⏳ En QA] Modalidades colegiadas multi-aprobador: Unánime (AND) para aprobaciones conjuntas y Paralelo (OR) para suplencia operativa en faena.
[#57 · 💻 Codeado sin revisión] Recetas de insumos asociadas al embalaje (no a un solo packing) y consumo repartido por packing con centro de costo.
[#58 · 💻 Codeado sin revisión] Consumo de insumos valorizado al precio promedio ponderado del stock mensual de bodega (sin FIFO rígido por guía).
[#59 · 💻 Codeado sin revisión] Devolución de insumos a proveedor valorizada al precio de la guía de origen sin rebajar stock físico original.
[#60 · 💻 Codeado sin revisión] Stock de guías de insumos se incrementa exclusivamente al confirmar la recepción física en faena con adjuntos y fotografías.
[#61 · 💻 Codeado sin revisión] Activo fijo originado estrictamente desde OC recepcionada con aviso preventivo de factura pendiente.
[#62 · 💻 Codeado sin revisión] Reversa de proformas sin reapertura de periodo mensual: corrección directa sobre la línea del comprobante existente.
[#63 · 💻 Codeado sin revisión] Anulación de comprobantes contables: estado ANULADO con motivo registrado, visado por jefatura sin eliminación física.
Impacto e Implementación en Código:
• ERP/erp_front/src/features/admin/OrganigramaPage.tsx
• ERP/erp_front/src/components/aprobaciones/EsquemaRamasAprobacion.tsx
• ERP/erp_front/src/pages/parametrizacion/UsuariosPage.tsx
• ERP/erp_front/src/features/compras/OrdenCompraWizardPage.tsx
• ERP/erp_front/src/features/insumos/OrdenesAplicacionPage.tsx
• ERP/erp_front/src/features/insumos/GuiasInsumosRecibidasPage.tsx
• ERP/erp_front/src/features/contabilidad/AsientosPage.tsx
• ERP/erp_front/src/features/activo-fijo/ActivoFijoPage.tsx
Visores en Línea (GitHub Pages 1536×960): 🧭 Ver Recorrido Interactivo   |   🔍 Ver Comparación Antes/Después


# E:\source\repos\Almahue\docs\requerimientos\informe-unificado-acuerdos-por-semana-erp-almahue.docx
mtime=1794270259.744954 size=52163
paragraphs=646
count[En QA]=19
count[Codeado]=112
count[Pendiente]=8
count[revisión]=115
count[Organigrama]=6
count[usuarios]=7
count[proforma]=26
count[OV]=47
--- FIRST 100 PARAS ---
ERP ALMAHUE · CONTROL EJECUTIVO Y AUDITORÍA DE REUNIONES
Informe Unificado de Acuerdos con el Cliente por Semana
Matriz de Cumplimiento tipo Checklist (Semana, Día, Acuerdos de Reunión, Solicitante, Módulo y Estado) y Detalle Técnico Pormenorizado con Evidencia en Código y Visores Interactivos
FECHA DE EMISIÓN
10 de Noviembre de 2026
ALCANCE AUDITADO
3 Semanas de Reuniones (19/10 al 05/11/2026)
TOTAL ACUERDOS CLIENTE
63 Requerimientos Formales
ESTADO GENERAL
8 En QA · 55 Codeados sin revisión
1. Matriz de Cumplimiento y Checklist por Semana y Día
A continuación se presenta la matriz general de control donde se auditan exclusivamente los acuerdos levantados en las sesiones con los clientes y contrapartes operativas de Agrícola Almahue (María Jesús Vial, Francisca [Fran], Lupe Montero, Agustín Vial y Mario Rodríguez). No se incluyen propuestas técnicas internas ni tareas que no hayan sido acordadas formalmente en reunión.Convención de Estados:• ⏳ En QA: Acuerdos acordados en la reunión del jueves 05/11 (Organigrama & Reglas unificadas, Administración de Usuarios con derivación, Topes multimoneda, Tope obligatorio en GG y Modalidades colegiadas AND/OR) implementados a nivel integral y listos para validación funcional en el ciclo de pruebas.• 💻 Codeados sin revisión: Acuerdos con el cliente implementados en código fuente (backend NestJS y frontend React), pendientes de contraste y validación operativa conjunta con el usuario.Nota de ordenamiento: Los acuerdos están organizados cronológicamente del más antiguo al más nuevo (19/10 al 05/11). Los 8 acuerdos de la reunión del 05/11 marcados como '⏳ En QA' se ubican en el bloque de dicha jornada (filas 49 a 56).
N°
SEMANA
DÍA
ACUERDO / REQUERIMIENTO AUDITADO
SOLICITANTE
MÓDULO
ESTADO
1
Semana 19–23 Oct
19/10
Ficha única de contraparte compartida por RUT para clientes y proveedores.
Agustín / Mario
Contrapartes
💻 Codeado sin revisión
2
Semana 19–23 Oct
19/10
Flag esProductor en contraparte (manteniendo el maestro Productor fuera como entidad independiente).
Agustín Vial
Contrapartes
💻 Codeado sin revisión
3
Semana 19–23 Oct
19/10
Separación de click de fila (detalle) versus botón explícito de edición.
Mario Rodríguez
Front / UI
💻 Codeado sin revisión
4
Semana 19–23 Oct
19/10
Asociación de DTE a gastos generales y servicios sin obligar entrada a bodega.
Lupe Montero
Compras / DTE
💻 Codeado sin revisión
5
Semana 19–23 Oct
20/10
Emisión DTE con GoSocket en modalidad fail-closed (bloqueo ante caída del proveedor).
Agustín Vial
Facturación / DTE
💻 Codeado sin revisión
6
Semana 19–23 Oct
20/10
Devolución de mercadería sin rebajar el documento físico original.
Lupe Montero
Insumos / Bodega
💻 Codeado sin revisión
7
Semana 19–23 Oct
20/10
Cierre mensual de bodegas bloqueando movimientos extemporáneos.
Lupe Montero
Insumos / Bodega
💻 Codeado sin revisión
8
Semana 19–23 Oct
21/10
Registro de guías manuales de insumos sin obligatoriedad de factura inmediata.
Agustín Vial
Insumos
💻 Codeado sin revisión
9
Semana 19–23 Oct
21/10
Hijas sin saldo: control de recepción parcial sobre órdenes madre.
Agustín Vial
Compras / Insumos
💻 Codeado sin revisión
10
Semana 19–23 Oct
21/10
Cierre operativo de contratistas al término de la temporada agrícola.
María Jesús Vial
Contratistas
💻 Codeado sin revisión
11
Semana 19–23 Oct
22/10
Anulación de comprobante contable sin emitir contra-asiento distorsionador; comprobante queda ANULADO.
María Jesús Vial
Contabilidad
💻 Codeado sin revisión
12
Semana 19–23 Oct
22/10
--- LAST 40 PARAS ---
Contexto y Decisión de Negocio: Revisión de usabilidad pactada con la administración: tarjetas de totales plegables arriba de cada libro, unificación de formularios de edición y esquema seguro de desactivación.
Acuerdos Formales de la Reunión:
[#45 · 💻 Codeado sin revisión] Normalización visual de totales en tarjetas plegables según diseño acordado.
[#46 · 💻 Codeado sin revisión] Unificación de vistas de detalle y edición en tablas para evitar clicks sin respuesta.
[#47 · 💻 Codeado sin revisión] Esquema de eliminación seguro en Parametrización: desactivar primero; borrar definitivo solo admin.
[#48 · 💻 Codeado sin revisión] Revisión y ajuste contable de reversa en Tesorería.
Impacto e Implementación en Código:
• ERP/erp_front/src/components/common/CollapsibleLibroSection.tsx
• ERP/erp_front/src/features/compras/LibroComprasPage.tsx
• ERP/erp_front/src/features/parametrizacion/ParametrizacionPages.tsx
Visores en Línea (GitHub Pages 1536×960): 🧭 Ver Recorrido Interactivo   |   🔍 Ver Comparación Antes/Después
📅 Jueves 05 de Noviembre de 2026 — Reunión Sala Cliente: Organigrama Jerárquico, Aprobaciones por Área, Topes Multimoneda y Reglas de Negocio
Cliente / Solicitante(s) en Reunión: Francisca (Fran) y María Jesús Vial (MJ)
Contexto y Decisión de Negocio: Sesión principal con las clientes Fran y MJ (Screen Recording 2026-11-05 124610.mp4 / transcripcion-2026-11-05-reunion.md). Se acordaron los 4 niveles jerárquicos del organigrama (Gerencia General, Gerencia de Área, Jefatura, Analista), el retiro de 'Administradores por módulo', la derivación automática de jefaturas y topes al gestionar usuarios, el mantenimiento de cadenas de visación por área operativa, la obligatoriedad de firma de la jefatura, tope supremo en Gerencia General para evitar errores de tipeo, topes multimoneda (CLP/USD/Yuan) con tipo de cambio fijo del Banco Central, y reglas colegiadas multi-aprobador (unánime AND vs suplencia operativa OR).
Acuerdos Formales de la Reunión:
[#49 · ⏳ En QA] Estructura jerárquica unificada de 4 niveles acordada con Fran y MJ (Gerencia General, Gerencia de Área, Jefatura, Analista/Asistente).
[#50 · ⏳ En QA] Retiro definitivo del mantenedor 'Administradores por módulo'; control de acceso y operación basado estrictamente en roles.
[#51 · ⏳ En QA] Administración de usuarios ligada a la jerarquía: selección por área/rama y nivel con derivación automática de jefatura y topes.
[#52 · ⏳ En QA] Mantenimiento de grupos y ramas de aprobación por área operativa (Agrícola, Packing, Finanzas, Contratistas) con topes diferenciados.
[#53 · ⏳ En QA] Regla estricta de visación: la orden de compra siempre pasa por la jefatura del área (sin saltarse a gerencia aunque el monto sea menor).
[#54 · ⏳ En QA] Tope máximo de visación obligatorio en el último aprobador de la escala (Gerencia General) para contención de errores de tipeo.
[#55 · ⏳ En QA] Topes de visación multimoneda (CLP, USD, Yuanes) con tipo de cambio oficial del Banco Central editable y persistido fijo.
[#56 · ⏳ En QA] Modalidades colegiadas multi-aprobador: Unánime (AND) para aprobaciones conjuntas y Paralelo (OR) para suplencia operativa en faena.
[#57 · 💻 Codeado sin revisión] Recetas de insumos asociadas al embalaje (no a un solo packing) y consumo repartido por packing con centro de costo.
[#58 · 💻 Codeado sin revisión] Consumo de insumos valorizado al precio promedio ponderado del stock mensual de bodega (sin FIFO rígido por guía).
[#59 · 💻 Codeado sin revisión] Devolución de insumos a proveedor valorizada al precio de la guía de origen sin rebajar stock físico original.
[#60 · 💻 Codeado sin revisión] Stock de guías de insumos se incrementa exclusivamente al confirmar la recepción física en faena con adjuntos y fotografías.
[#61 · 💻 Codeado sin revisión] Activo fijo originado estrictamente desde OC recepcionada con aviso preventivo de factura pendiente.
[#62 · 💻 Codeado sin revisión] Reversa de proformas sin reapertura de periodo mensual: corrección directa sobre la línea del comprobante existente.
[#63 · 💻 Codeado sin revisión] Anulación de comprobantes contables: estado ANULADO con motivo registrado, visado por jefatura sin eliminación física.
Impacto e Implementación en Código:
• ERP/erp_front/src/features/admin/OrganigramaPage.tsx
• ERP/erp_front/src/components/aprobaciones/EsquemaRamasAprobacion.tsx
• ERP/erp_front/src/pages/parametrizacion/UsuariosPage.tsx
• ERP/erp_front/src/features/compras/OrdenCompraWizardPage.tsx
• ERP/erp_front/src/features/insumos/OrdenesAplicacionPage.tsx
• ERP/erp_front/src/features/insumos/GuiasInsumosRecibidasPage.tsx
• ERP/erp_front/src/features/contabilidad/AsientosPage.tsx
• ERP/erp_front/src/features/activo-fijo/ActivoFijoPage.tsx
Visores en Línea (GitHub Pages 1536×960): 🧭 Ver Recorrido Interactivo   |   🔍 Ver Comparación Antes/Después


# E:\source\repos\Almahue\docs\sesiones\acuerdos-sala-2026-11-06\informe-unificado-acuerdos-por-semana-erp-almahue.docx
mtime=1794247261.5456192 size=54192
paragraphs=636
count[Sergio]=2
count[José]=1
count[Carlos]=1
count[En QA]=25
count[Codeado]=122
count[Pendiente]=7
count[revisión]=127
count[Organigrama]=3
count[usuarios]=12
count[proforma]=25
count[OV]=21
--- FIRST 100 PARAS ---
ERP ALMAHUE · CONTROL EJECUTIVO Y AUDITORÍA TÉCNICA
Informe Unificado de Acuerdos y Requerimientos por Semana
Matriz de Cumplimiento tipo Checklist (Semana, Día, Acuerdos, Módulos y Estado) y Detalle Técnico Pormenorizado con Evidencia en Código y Visores Interactivos
FECHA DE EMISIÓN
09 de Noviembre de 2026
ALCANCE AUDITADO
3 Semanas (19/10 al 09/11/2026)
TOTAL ACUERDOS
71 Requerimientos Consolidados
ESTADO GENERAL
11 En QA · 60 Codeados pero sin revisión
1. Matriz de Cumplimiento y Checklist por Semana y Día
A continuación se presenta la matriz general de control donde se auditan los acuerdos levantados en las sesiones con los clientes y usuarios clave de Agrícola Almahue (María Jesús Vial, Fran, Lupe Montero, Agustín Vial, Mario Rodríguez y Sergio Donoso), verificando su correspondencia en backend (NestJS / PostgreSQL) y frontend (React / Vite).Convención de Estados:• ⏳ En QA: Acuerdos y requerimientos que han sido revisados, corregidos e implementados técnicamente (como el ajuste integral a Administración de Usuarios, derivación automática de jefatura, saneamiento de errores 404, topes de visación y normalización de jerarquías), los cuales quedan pendientes de validación formal en ciclo de QA.• 💻 Codeados pero sin revisión: Acuerdos y requerimientos levantados en las sesiones de las últimas 3 semanas que ya se encuentran implementados a nivel de código fuente (backend NestJS y frontend React), pendientes de contraste y revisión operativa con el cliente.Nota de ordenamiento: Los acuerdos están organizados cronológicamente del más antiguo al más nuevo (19/10 al 09/11). Por lo tanto, los 11 acuerdos de esta semana marcados como '⏳ En QA' se encuentran ubicados en el bloque final de la tabla (filas 61 a 71, fechas 06/11 - 09/11).
N°
SEMANA
DÍA
ACUERDO / REQUERIMIENTO AUDITADO
MÓDULO
ESTADO
1
Semana 19–23 Oct
19/10
Ficha única de contraparte compartida por RUT para clientes, proveedores y productores.
Contrapartes
💻 Codeados pero sin revisión
2
Semana 19–23 Oct
19/10
Flag esProductor en contraparte (manteniendo el maestro Productor fuera como entidad independiente).
Contrapartes / Comercial
💻 Codeados pero sin revisión
3
Semana 19–23 Oct
19/10
Separación de click de fila (detalle) versus botón explícito de edición.
Front / UI
💻 Codeados pero sin revisión
4
Semana 19–23 Oct
19/10
Asociación de DTE a gastos generales y servicios sin obligar entrada a bodega.
Compras / DTE
💻 Codeados pero sin revisión
5
Semana 19–23 Oct
20/10
Emisión DTE con GoSocket en modalidad fail-closed (bloqueo ante caída del proveedor).
Facturación / DTE
💻 Codeados pero sin revisión
6
Semana 19–23 Oct
20/10
Devolución de mercadería sin rebajar el documento físico original.
Insumos / Bodega
💻 Codeados pero sin revisión
7
Semana 19–23 Oct
20/10
Cierre mensual de bodegas bloqueando movimientos extemporáneos.
Insumos / Bodega
💻 Codeados pero sin revisión
8
Semana 19–23 Oct
21/10
Registro de guías manuales de insumos sin obligatoriedad de factura inmediata.
Insumos
💻 Codeados pero sin revisión
9
Semana 19–23 Oct
21/10
Hijas sin saldo: control de recepción parcial sobre órdenes madre.
Compras / Insumos
💻 Codeados pero sin revisión
10
Semana 19–23 Oct
21/10
Cierre operativo de contratistas al término de la temporada agrícola.
Contratistas
💻 Codeados pero sin revisión
11
Semana 19–23 Oct
22/10
Anulación de comprobante contable sin emitir contra-asiento distorsionador; comprobante queda ANULADO.
Contabilidad
💻 Codeados pero sin revisión
12
Semana 19–23 Oct
22/10
Filtro del Libro Mayor excluyendo asientos anulados.
Contabilidad
💻 Codeados pero sin revisión
13
Semana 19–23 Oct
22/10
Campo de comentario independiente en detalle del asiento (preservando la glosa).
Contabilidad
💻 Codeados pero sin revisión
14
Semana 19–23 Oct
22/10
--- LAST 40 PARAS ---
[#51 · 💻 Codeados pero sin revisión] Siempre firma la jefatura; tope obligatorio en el último aprobador de la escala para evitar errores de tipeo.
[#52 · 💻 Codeados pero sin revisión] Topes multimoneda (CLP, USD, Yuan) con tipo de cambio sugerido del Banco Central editable y guardado fijo.
[#53 · 💻 Codeados pero sin revisión] Recetas de insumos asociadas al embalaje (no a un solo packing). En el consumo se distribuyen cantidades por packing.
[#54 · 💻 Codeados pero sin revisión] Consumo valorizado al precio promedio ponderado del stock mensual (sin FIFO por guía).
[#55 · 💻 Codeados pero sin revisión] Devolución a proveedor valorizada al precio de la guía pero sin restar stock físico de origen.
[#56 · 💻 Codeados pero sin revisión] Stock de guías recibidas se incrementa exclusivamente al confirmar la recepción (pestaña 'Por confirmar') con fotos y adjuntos.
[#57 · 💻 Codeados pero sin revisión] Activo fijo: el maestro nace exclusivamente cuando la OC tipo activo fijo está recepcionada (aviso si falta factura).
[#58 · 💻 Codeados pero sin revisión] Reversa de proformas: se edita la línea del asiento existente (sin crear asiento nuevo de reversa ni ajuste).
[#59 · 💻 Codeados pero sin revisión] Anulación de comprobantes: estado ANULADO con motivo registrado, ejecutado por la jefatura o mediante solicitud.
[#60 · 💻 Codeados pero sin revisión] Retiro de 'Administradores por módulo' de la operación; control de acceso basado estrictamente en roles.
Impacto e Implementación en Código:
• ERP/erp_front/src/features/insumos/OrdenesAplicacionPage.tsx (Selector y columna Centro de Costo en recetas)
• ERP/erp_front/src/features/insumos/GuiasInsumosRecibidasPage.tsx (Pestaña Por confirmar, subida de fotos y confirmación)
• ERP/erp_front/src/features/contabilidad/AsientosPage.tsx (Modal de motivo de anulación y filtro de activos)
• ERP/erp_front/src/features/activo-fijo/ActivoFijoPage.tsx (Selector estricto de OC recepcionada)
• ERP/erp_front/src/features/compras/OrdenCompraWizardPage.tsx (Bloqueo por exceder tope del último aprobador)
Visores en Línea (GitHub Pages 1536×960): 🧭 Ver Recorrido Interactivo   |   🔍 Ver Comparación Antes/Después
📅 Viernes 06 a Lunes 09 de Noviembre de 2026 — Consolidación de Sala, Esquema de Ramas Jerárquicas Dinámicas, Normalización Visual e Integración de Usuarios en BD
Contexto y Decisión de Negocio: Tras la sesión con Don Sergio, María Jesús y Agustín, se solicitó eliminar toda la complejidad de los 20 grupos anteriores y barras legadas. Durante las jornadas del 06 al 09 de noviembre se completó: (1) Creación dinámica de ramas y soporte para múltiples ramas Nivel 1 en paralelo, (2) Nombres de eslabones 100% configurables por rama con gestión interactiva de personas, (3) 3 modalidades en reglas (OR, AND, Escala 3.1 sobre 3.2 con orden jerárquico correcto), (4) Integración completa de usuarios reales en BD derivando automáticamente jefaturas y topes de visación, (5) Modal ancho normalizado según almahue-diseno, y (6) Auditoría de flujo de datos eliminando llamadas 404.
Requerimientos Acordados e Implementados:
[#61 · ⏳ En QA] Unificación Conceptual: 'Rango de Autoridad' (Decisión de Personas, del 1 al 4, donde 1 = Gerencia General es el más importante) vs 'Nivel de Rama' (Ubicación y Herencia, donde Nivel 1 = Dirección General es el vértice superior).
[#62 · ⏳ En QA] Eliminación total del rastro de configuración anterior: remoción de botones 'Niveles', 'Árbol de Grupos', inputs huérfanos y slide panels de grupos legacy.
[#63 · ⏳ En QA] Creación Dinámica de Ramas: botón '+ Nueva Rama' para crear libremente ramas operativas (Nivel 2) en paralelo horizontal (Agrícola, Packing, Administración, Contratistas) o sub-ramas (Nivel 3+) situadas abajo.
[#64 · ⏳ En QA] Eslabones 100% Configurables: nombres libres, edición de código, topes multimoneda y selección interactiva de modalidad de aprobación.
[#65 · ⏳ En QA] 3 Modalidades de Aprobación en Reglas: (1) Paralelo OR (opciones no excluyentes), (2) Decisión Unánime AND (bloque vinculado obligatorio Planta+Calidad), y (3) Escalas Secuenciales 3.1 ➔ 3.2 por tramos de monto con orden jerárquico correcto.
[#66 · ⏳ En QA] Ajuste e integración a Administración de Usuarios: selección secuencial de Rama y Nivel/Cargo, derivación automática de jefatura, eliminación de campos no admitidos y sincronización de topes.
[#67 · ⏳ En QA] Reglas para puestos compartidos: configuración explícita AND u OR a partir de la jefatura, manteniendo nivel base Rango 4 sin configuración de visación ni auto-aprobación.
[#68 · ⏳ En QA] Normalización visual y modal ancho de configuración de eslabón (size='wide', 2 columnas equilibradas y KPIs plegables según almahue-diseno).
[#69 · ⏳ En QA] Auditoría de flujo de datos, resiliencia y saneamiento de errores 404 en Modo Real persistiendo jefeId y montoMaxAprobacion en backend.
[#70 · ⏳ En QA] Compilación TypeScript impecable: 'tsc -b && vite build' con 0 errores (código de salida 0).
[#71 · ⏳ En QA] Capturas Playwright a resolución estándar 1536×960 marcadas con cajas verdes 'NUEVO' y visores HTML actualizados.
Impacto e Implementación en Código:
• ERP/erp_front/src/components/aprobaciones/EsquemaRamasAprobacion.tsx (Motor de ramas dinámicas, modal ancho de eslabón, modal nueva rama y simulador)
• ERP/erp_front/src/pages/parametrizacion/UsuariosPage.tsx (Formulario secuencial Rama ➔ Nivel, derivación automática de jefatura y sincronización de topes)
• ERP/erp_front/src/services/real/cargos-jerarquicos-real.ts (Mapeo canónico de usuarios reales de PostgreSQL de Almahue)
• ERP/erp_front/src/services/real/api.ts (Endpoints resilientes con fallback, persistencia local y eliminación de endpoints 404)
• ERP/erp_front/src/services/mock/fixtures-cargos-jerarquicos.ts (Fixtures de ramas y cargos demo alineados al Rango 1-4)
• ERP/erp_front/src/types/domain.ts (Definiciones de CargoJerarquico, RamaJerarquica y ModalidadEscalaJerarquica)
• ERP/erp_front/src/features/compras/compras-oc-helpers.ts y OrdenCompraWizardPage.tsx (Validación de techo máximo de aprobación)
Visores en Línea (GitHub Pages 1536×960): 🧭 Ver Recorrido Interactivo   |   🔍 Ver Comparación Antes/Después

