# ERP Almahue

## Alcance funcional por módulos y submódulos

| | |
|---|---|
| **Cliente** | Grupo Almahue (Almahue Export SpA, ALM Services y sociedades relacionadas) |
| **Documento** | Alcance funcional del ERP |
| **Versión** | 1.2 |
| **Fecha** | 23 de noviembre de 2026 |
| **Base** | Menú del sistema y acuerdos de las reuniones de levantamiento y validación con el cliente, hasta el 18 de noviembre de 2026 |

El ERP opera por empresa. Al iniciar sesión se pregunta el periodo de trabajo. Contratistas e Insumos cierran y reabren su módulo; Compras, Ventas y Tesorería respetan el cierre del mes contable. La emisión y recepción de DTE se integran con GoSocket.

Este documento presenta primero el alcance de cada módulo y, a continuación, el detalle por submódulo del menú.

## Alcance general por módulo

| Módulo | Alcance |
|---|---|
| Panel operativo | Punto de entrada diario. Resume pendientes, accesos y el periodo de trabajo de la empresa activa, e incluye las solicitudes propias del usuario. |
| Administración | Gobierno de sociedades, usuarios, permisos, organigrama y cadenas de aprobación. Define quién opera, quién visan y cómo se notifica. |
| Parametrización | Catálogos maestros que alimentan el resto del ERP: monedas, unidades, plan de cuentas, contrapartes, bancos, dimensiones de costo, tipos de documento e indicadores. El operativo no parametriza. |
| Contratistas | Ciclo de labores diarias de contratistas: ingreso, agrupación en proformas, visación, calce con factura y cierre mensual con asiento de facturas por recibir. |
| Ventas | Ciclo comercial de salida: orden de venta (nacional y exportación COMEX), emisión de DTE, libro de ventas y ficha de clientes. La orden se confirma al guardar; facturar es un paso posterior. |
| Compras | Ciclo de abastecimiento: orden de compra, cadena de aprobación, recepción, libro de compras (DTE recibidos) y notas de cobro. La cotización externa es solo referencia en la orden. |
| Insumos / Bodega | Maestro de artículos, existencias por bodega, movimientos, recetas y consumo de packing, órdenes de insumos o aplicación, y cierre de bodega. La recepción de la orden de compra no mueve stock; lo hace la guía. |
| Activo fijo | Vida del bien desde la orden de compra de tipo activo fijo: alta, depreciación, corrección IPC, traspaso contable y reportería. |
| Contabilidad | Periodos, comprobantes, libros, estados financieros, presupuestos y auditoría. El cierre de mes bloquea Compras, Ventas y Tesorería. |
| Tesorería | Cartolas, conciliación, pagos (total, anticipo y productor), nómina semanal, flujo de caja y estado de cuenta. El pago calza con documentos ya contabilizados; no genera asiento propio. |

## Detalle por submódulo

| Módulo | Submódulo | Alcance |
|---|---|---|
| Panel operativo | Panel operativo | Tablero de inicio: pendientes, accesos y resumen de la empresa y periodo activos. |
| Panel operativo | Mis solicitudes | Solicitudes del usuario (reapertura, reversa u otras en curso). |
| Administración | Empresas | Sociedades del grupo, datos fiscales y selector de empresa activa. Un usuario puede estar asignado a una o varias empresas. |
| Administración | Plantilla documentos | Logo y formatos de PDF por sociedad. |
| Administración | Usuarios | Alta y vigencia por empresa. Cargo, área y jefatura alimentan el organigrama. Topes de aprobación por módulo en pestaña aparte. El usuario cambia su clave; el administrador restablece una temporal y no la visualiza. |
| Administración | Organigrama y aprobaciones | Áreas, subáreas y árbol de cargos. Ramas ligadas al módulo (Compras distinto de Contratistas). Cadena por monto. Primer eslabón de OC indistinto entre Mario, María Jesús y Lupe. Proforma llega al jefe de la rama. Titular y backup heredan el mismo tope. Selector de destinatario. El organigrama formal completo de la empresa está pendiente de entrega por María Jesús. |
| Administración | Visto bueno de reversa | Bandeja para autorizar reapertura de módulo o reversa. El usuario solicita, la jefatura visan y Contabilidad ejecuta. |
| Administración | Roles y permisos | Lectura y escritura por pantalla. El operativo no parametriza. Permisos por usuario. Solo gerencia general y jefatura de contabilidad parametrizan; el resto audita su módulo. |
| Administración | Configuración de correos | Casilla de salida y formatos de notificación (aprobación distinta del PDF de factura al cliente). El operador se informa por bandeja; el correo no es masivo de cada pendiente. |
| Parametrización | Monedas | Peso, dólar, yuan y euro. Uso en documentos y comprobantes. |
| Parametrización | Unidades de medida | Catálogo con vigencia (activo o inactivo). |
| Parametrización | Familias y subfamilias | Clasificación del maestro de insumos, independiente del activo fijo. Unicidad junto con la descripción del artículo. |
| Parametrización | Temporadas | Mantenedor general (corte 26/27). El operativo no elige un año suelto ni se bloquea por falta de temporada. |
| Parametrización | Bancos | Banco con una o más cuentas. Cada cuenta tiene número, tipo (por defecto cuenta corriente) y moneda. |
| Parametrización | Centros de costo | Por empresa. Muestra cuántas cuentas del plan están ligadas. En documentos solo se ofrecen los asociados a la cuenta. |
| Parametrización | Elementos de costo | Por empresa, con el mismo criterio de vínculo al plan. En la línea el orden es cuenta, centro de costo y elemento. |
| Parametrización | Áreas de negocio | Dimensión del plan. No se carga el desglose importación/exportación mientras Control de gestión no lo solicite. |
| Parametrización | Conceptos | Conceptos de flujo para agrupar movimientos de tesorería. |
| Parametrización | Códigos financieros | Códigos que alimentan el flujo de caja. |
| Parametrización | Tipos de documento | Catálogo de tipos usados en libros y emisión. |
| Parametrización | Plan de cuentas | Plan imputable con exigencias por cuenta (centro, elemento, área, variedad, no imputable). Varios centros, elementos y áreas por cuenta. Subcuentas debajo de la cuenta, heredan centro y elemento; cada subcuenta pertenece a una sola cuenta. Historial de cambios en lenguaje de operador. |
| Parametrización | Factor de honorarios | Factor vigente e historial. Honorarios y gastos legales se registran con rendición y pago efectivo. |
| Parametrización | Indicadores BC | Tipo de cambio del Banco Central, actualización matutina, feriados a mano, aviso si falta el del día. |
| Parametrización | Proveedores | Ficha de proveedor. Si el RUT ya es cliente, se copian datos y se marca la dualidad. |
| Parametrización | Productores | Misma ficha de contraparte con indicador de productor (anticipo y reglas de tesorería). |
| Parametrización | Contratista | Ficha con código propio distinto del RUT. Predio opcional (agrícola sí, ALM no). Cuartel y faena de mantenedor. La actividad determina las labores. |
| Parametrización | Activo fijo | Catálogo de parametrización del módulo (vidas útiles, cuentas e IPC). |
| Contratistas | Listado | Ficha de contratistas: alta, edición y vigencia. El histórico no se borra. RUT único. |
| Contratistas | Ingreso diario | Registro diario de labores sobre centros de costo de la empresa activa. Segundo ingreso del día en blanco. Un solo selector de contratista. |
| Contratistas | Proformas y facturas | Agrupa ingresos. Varias proformas calzan con una factura; no se parcializa. Listado con lo más reciente arriba. Correo al contratista solo si está aprobada. Al calzar, facturas por recibir a nombre y RUT del contratista. Indicio de modificación con antes y después. |
| Contratistas | Aprobaciones | Se visan la proforma, no cada ingreso. El jefe ve todos los movimientos y el detalle de lo modificado. |
| Contratistas | Auditoría | Historial del módulo. La corrección se etiqueta como modificada. El vínculo abre esa proforma. |
| Contratistas | Traspaso contable y cierre de mes | Al cerrar: gasto por centro de costo contra facturas por recibir, con auxiliar RUT, aunque la factura aún no exista. Reapertura con visto bueno y actualización del asiento al volver a cerrar. Indicador de cambios posteriores al cierre. |
| Contratistas | Reporte ingresos | Reportería de ingresos diarios. |
| Contratistas | Labores por centro de costo | Reportería de labores imputadas por centro. |
| Contratistas | Control de producción | Reportería de producción asociada a ingresos y proformas. |
| Ventas | Órdenes de venta | Documento de arranque. Al guardar se valida stock si la empresa maneja inventario y la orden queda confirmada. Facturar es un paso posterior. Venta nacional: no se vende bajo el precio de compra del maestro. Exportación: el precio lo define COMEX, sin ese piso. Cuenta y centro se asignan al contabilizar el libro. Criterio de inventario de la exportadora pendiente de Agustín; ALM Services sí controla stock. |
| Ventas | Importar COMEX | Carga y datos COMEX en el primer paso de la orden de exportación (país, vía, cláusulas, puertos, marca y bulto, forma de pago). El analista Comex arma la orden; el jefe factura. No se emite factura de exportación sin orden ni sin COMEX. |
| Ventas | Emitir DTE | Factura, nota de crédito, nota de débito y guía. Borradores en esta pantalla. PDF y XML del facturador. La nota de crédito se precarga desde la factura, con tipo de cambio de origen editable. Flete como recargo. ALM Services no emite factura de exportación. |
| Ventas | Libro de ventas | Órdenes confirmadas pendientes de facturar y DTE emitidos pendientes de contabilizar. Contabilización con cuenta y centro por ítem. |
| Ventas | Clientes | Ficha con RUT, razón social, giro y dirección. Auditoría del usuario que la creó. Dualidad con proveedor si el RUT ya existe. |
| Ventas | Libro de ventas SII | Reportería alineada al formato SII. |
| Ventas | Ventas por cliente y producto | Reportería operativa de ventas. |
| Compras | Órdenes de compra | Documento de arranque. Digitación directa. Referencia opcional a cotización externa (tipo, folio y fecha). Borrador o envío a aprobación. Líneas: cuenta, centro de costo y elemento; subcuentas cuando apliquen. Adjuntos. Aviso si la fecha no es del periodo de sesión. PDF al proveedor sin dimensiones contables. |
| Compras | Aprobaciones | Cadena por monto, también en montos bajos. Rechazo con motivo. Todo cambio de monto reaprueba. Detalle con cuenta, centro y elemento. Pendientes del periodo activo visibles sin filtro adicional. |
| Compras | Recepciones | Recepción con fecha contable. Fotos y comentarios opcionales. No mueve stock. |
| Compras | Libro de compras | Bandeja de DTE recibidos e ingreso manual. Asociación a orden aprobada o a proformas de contratistas. Factura de orden no aprobada se destaca y no se contabiliza ni se paga. Plazo de aceptación comercial parametrizable (8 días). Neto e IVA pueden tener vencimientos distintos. Contabilización con cuenta y centro por línea. Aviso al responsable si falta la orden. |
| Compras | Notas de cobro | Gasto directo (beneficiario, glosa, cantidad uno, cuenta, centro y precio; triple moneda; IVA en pesos al tipo de cambio del documento) y nota de embarcador (facturas que pagó el embarcador; debe proveedores originales, haber quien pagó; total cuadrado). Ambas pasan por aprobación; al aprobar se genera el asiento. Las facturas tomadas no se pagan directo en tesorería. Exportación a Excel. |
| Compras | OC pendientes de recepción | Reportería de órdenes sin recepción completa. |
| Compras | OC por depto y usuario | Reportería de órdenes por departamento y solicitante. |
| Insumos / Bodega | Maestro artículos | Maestro único. Unicidad familia, subfamilia y descripción. Precio de compra usado como piso en venta nacional. |
| Insumos / Bodega | Bodegas | Bodegas de la empresa activa. |
| Insumos / Bodega | Packings | Destinos de consumo de embalaje (ALM). |
| Insumos / Bodega | Stock por bodega / producto | Existencias por bodega y artículo. |
| Insumos / Bodega | Movimientos / NC | Entrada de proveedor (parcial), traslado, consumo y nota de crédito vinculada a una factura. Primero el tipo; destino solo en traslado. |
| Insumos / Bodega | Devoluciones a proveedor | En ALM, al precio de esa factura o guía, sin descontar el stock de origen de la guía. No aplica en la exportadora. |
| Insumos / Bodega | Órdenes de aplicación | Consumo agrícola. Cadena de insumos, bodega por línea, baja de stock al aprobar, aviso si la fecha está fuera de periodo. No se usa para cajas de packing. Divisor de fórmula y nivel del elemento de costo pendientes de dato operativo. |
| Insumos / Bodega | Consumo por packing | El analista declara y la jefatura aprueba. Existencia totalizada entre bodegas. |
| Insumos / Bodega | Consumo manual | Ítem suelto sin receta (caja, bolsa u otro). |
| Insumos / Bodega | Recetas de embalaje | Receta con centro de costo y costo histórico mensual. Creación sin cadena. El precio del maestro no se actualiza solo al consumir. Carga masiva desde Excel pendiente de archivo del cliente. |
| Insumos / Bodega | Cierre de bodega | Centralización con cuentas por tipo de movimiento. Reapertura en paridad con Contratistas, con jefe identificable. |
| Insumos / Bodega | Órdenes de insumos | Orden madre informativa (solo insumos) e hijas al recepcionar la guía. Si el monto sube, reaprueban. La factura de fin de mes se asocia a las hijas recepcionadas. |
| Insumos / Bodega | Aprobaciones | Bandeja de visación de órdenes de insumos y de aplicación. |
| Insumos / Bodega | Recepciones | Recepción física asociada a la orden de insumos. No es el movimiento de stock; el stock lo confirma la guía. |
| Insumos / Bodega | Libro de guías | Guías recibidas (GoSocket e ingreso manual). La guía mueve stock al precio de la orden. El stock sube al confirmar la recepción física. Adjunto de guía firmada. |
| Insumos / Bodega | Auditoría | Historial del módulo: totales de aprobadas y rechazadas. |
| Activo fijo | Maestro | Alta desde orden de compra de tipo activo fijo, recepcionada, con ficha ligada a esa orden y factura en el libro de compras. Vida útil en meses (tributaria igual a contable). Depreciación tributaria y corrección IPC con historial de valor neto. |
| Activo fijo | Traspaso contable | Centralización del módulo hacia contabilidad. |
| Activo fijo | Reportes | Reportería consolidada mensual. |
| Activo fijo | Auditoría | Trazabilidad de la vida del bien. |
| Contabilidad | Períodos contables | Apertura y cierre de mes con motivo. Compras, ventas y tesorería no ingresan si el mes está cerrado. Reabrir un módulo operativo con el mes cerrado exige abrir ambos. |
| Contabilidad | Comprobantes / asientos | Tipos apertura, egresos, ingresos, proveedores, traspasos y ventas. Detalle en peso, dólar y yuan. Glosa y comentario independientes. Adjunto de rendición. Manual pide tipo; si nace de otro módulo, el tipo es automático. Auxiliar RUT. Carga masiva con plantilla restrictiva y rechazo por línea. Anulación con motivo. |
| Contabilidad | Solicitudes de reversa | Solicitud fuera del libro mayor. Visto bueno y ejecución según el flujo de Administración. |
| Contabilidad | Presupuestos | Por centro de costo, agrupados por departamento, con totalizados y alerta por porcentaje de ejecución. |
| Contabilidad | Libro diario | Comprobantes del periodo. Filtro mes y año. |
| Contabilidad | Libro mayor | Movimientos por cuenta. Arrastre de saldo de un año a otro. La opción de todos se limita al año en curso. |
| Contabilidad | Balance de 8 columnas | Cuadre del año actual. Las cuentas de resultado se traspasan de temporada. |
| Contabilidad | Estado de resultados | Resultado del año en curso. El 31 de diciembre la utilidad pasa a situación financiera como resultado acumulado. |
| Contabilidad | Situación financiera | Puede incorporar años anteriores. Recibe el resultado acumulado al cierre del ejercicio. |
| Contabilidad | Auditoría contable | Historial de comprobantes, anulaciones y cambios. |
| Tesorería | Cartolas | Carga del archivo bancario, sin alterar el contenido ni duplicar movimientos. Cada línea contabilizada genera el asiento de banco. Desconciliar no reversa el mes. |
| Tesorería | Conciliación | Pendientes y conciliados, línea a línea desde la cartola. |
| Tesorería | Flujo de caja | Informe en pesos, sumando bancos, por código financiero. Saldos por banco y moneda en cartola, sin convertir. Apertura inmutable. El flujo proyectado no tiene diseño cerrado. |
| Tesorería | Pagos | Pago total, anticipo y anticipo a productor. No genera asiento. Calza con la cartola y con documentos ya contabilizados. |
| Tesorería | Compromisos de anticipo | Registro y seguimiento de anticipos comprometidos (incluido productor). |
| Tesorería | Nómina semanal | Compromisos de pago por semana. Mover la semana no cambia el vencimiento legal del DTE. Tesorería edita; Contabilidad consulta. Los egresos de cartola calzan en monto con la nómina. |
| Tesorería | Estado de cuenta | Kardex por RUT, cliente y proveedor a la vez, con número de cuenta corriente. |
