# Plan de pruebas: organigrama, escalas y complementos sala 18/11/2026

Fecha: 2026-11-20. Casos: [`casos-de-uso.md`](casos-de-uso.md) (CU-ORG-01 a CU-ORG-29). Encaje as-is: [`plan-integracion.md`](plan-integracion.md). Mapa area/modulo: [`../organigrama-mj-2026-11-18/mapa-area-modulo.md`](../organigrama-mj-2026-11-18/mapa-area-modulo.md). Inventario local: [`../organigrama-mj-2026-11-18/inventario-local.md`](../organigrama-mj-2026-11-18/inventario-local.md).

Este plan **no se ejecuta aqui**. No codigo de producto. No commit. No SQL de ramas/cargos/usuarios. No `seed-organigrama-*.mjs`. No `prisma migrate deploy`.

Fuentes primarias: transcripcion 18/11 (MJ, Fran, sala organigrama `[01:43]` a `[02:13]`). Carlos en demo = hipotesis. Topes numericos en PDF/correo: **Pendiente de dato** (no inventar montos).

## Armado comun de corrida

| Regla | Detalle |
| :--- | :--- |
| Empresa | **ALMAHUE EXPORT SPA** (`EMP-EXPORT`, `empresaId` tenant). Salvo **P-ORG-ALM-HUECO** (contrastar `EMP-SERVICES`). |
| URLs base | Front `http://localhost:5174`. API `http://localhost:3001/api/v1` (solo lectura de errores de red; no SQL). |
| Playwright | Pagina completa (menu + contenido + paneles laterales). **No** viewport chico. **No** navegador interno de Cursor. |
| Configuracion organigrama | Rol **Administrador operativo** (ej. Maria Jesus), **distinto** de `admin@almahue.local`. Si no existe en BD, **P-ORG-ADMIN** es stopper: el resto de parametrizacion **no** se acredita usando solo admin@. |
| admin@ | Solo bootstrap puntual para otorgar rol Administrador operativo; **no** usarlo para validar CU-ORG-02 a CU-ORG-13 ni limites de carga. |
| Prohibido en corrida | Emitir DTE (33/34/52/56/61/110). Pagar. Contabilizar para destrabar. Cerrar/reabrir mes contable. Cierre bodega / traspaso contratistas completos. PIN de aprobacion **solo** donde el caso exija contrastar bandeja (no cerrar el paso solo para foto). |
| OC / proforma | Preferir **vista previa de cadena** y bandeja **sin** dejar documentos en estado irreversible si basta para el contraste. Borrador OC = `BORRADOR` sin enviar, cuando el caso sea solo UI. |
| Pasa el caso | Solo si se cumple **Resultado esperado (sala)** sin atajos (admin@ para config, Todos en bandeja si el caso lo prohibe, aprobar para foto, etc.). |

### Operadores (nombres de sala)

| Etiqueta plan | Persona / rol sala | Uso tipico |
| :--- | :--- | :--- |
| Administrador operativo | Maria Jesus (MJ) o cuenta nueva con rol Administrador | Organigrama, topes, usuarios, roles |
| Fran | Francisca Vasquez, analista contabilidad | Emisor cruzado, permisos conta, OC, notas cobro |
| Mari | Maria Carmen Marin (o aprobadora jefatura OR) | Bandeja OC, OR primer eslabon |
| JT | Jose Tomas, jefe abastecimiento / contratistas | Proforma, OC insumos, topes modulo |
| Pia | Pia Maulen, jefe Comex | Cadena OC Comex |
| Martin | Martin Claro, gerencia comercial | Segundo nivel por monto |
| Agustin | Gerente administracion y finanzas (GAF) | Segundo nivel Comex / backup transversal |
| Mario / Lupe | Primer eslabon OR historico | Contrastar #26 vs triple bandeja |
| Sigrid | Analista control y gestion (si existe en tenant) | Permisos vs Fran (#35), emision OC |

Si una cuenta de sala no existe en el tenant, anotar **stopper de datos** y contrastar solo lo que permita un operador sustituto **sin** reclamar pase.

### Como leer las tablas

| Columna | Significado |
| :--- | :--- |
| Resultado esperado (sala) | Lo que pidio MJ/correo 18/11. **Unica columna que da pase.** |
| Resultado HOY (codigo) | Comportamiento documentado en `plan-integracion.md` a noviembre 2026. |
| Criterio de stopper | Condicion que **corta la corrida** del caso o del paquete (falta usuario, 403 API, Pendiente de dato bloqueante, etc.). |

---

## Indice

| ID | CU | Resumen |
| :---: | :---: | :--- |
| P-ORG-ADMIN | - | Gate: Administrador != admin@ guarda rama organigrama |
| P-ORG-01 | CU-ORG-01 | Primer eslabon OC OR sin triple bandeja/notificacion (#26) |
| P-ORG-02 | CU-ORG-02 | Jerarquia real en ramas (#27) |
| P-ORG-03 | CU-ORG-03 | Areas/subareas; usuario nutre jerarquia (#28) |
| P-ORG-04 | CU-ORG-04 | Tab topes por modulo en usuario (#29) |
| P-ORG-05 | CU-ORG-05 | Titular y backup mismo tope (#30) |
| P-ORG-06 | CU-ORG-06 | Cadena por monto, sin dos fijos sin monto (#31) |
| P-ORG-07 | CU-ORG-07 | Proforma al jefe JT; no primer clic paralelo (#32) |
| P-ORG-08 | CU-ORG-08 | Selector destinatario; default jefe (#33) |
| P-ORG-09 | CU-ORG-09 | Ramas por modulo (#34) |
| P-ORG-10 | CU-ORG-10 | Permisos Fran != Sigrid (#35) |
| P-ORG-11 | CU-ORG-11 | Vista informativa vs topes por modulo (#36) |
| P-ORG-12 | CU-ORG-12 | Arbol muestra cargos, no personas (#37) |
| P-ORG-13 | CU-ORG-13 | Cargar organigrama PDF (#38) |
| P-ORG-14 | CU-ORG-14 | Un solo selector contratista en ingreso (#39) |
| P-ORG-15 | CU-ORG-15 | Bandeja OC sin filtro Todos (#40) |
| P-ORG-16 | CU-ORG-16 | Jefe reapertura insumos (#41) |
| P-ORG-17 | CU-ORG-17 | Nota embarcador total y orden lista (#42) |
| P-ORG-18 | CU-ORG-18 | Dos elementos costo misma cuenta OC (#43) |
| P-ORG-19 | CU-ORG-19 | Subcuentas OC insumos; labor contratistas (#44) |
| P-ORG-20 | CU-ORG-20 | Regla 1: OC Comex y topes (correo MJ) |
| P-ORG-21 | CU-ORG-21 | Regla 2: conta emite Comex; backup transversal |
| P-ORG-22 | CU-ORG-22 | Regla 3: topes JT insumos vs contratistas |
| P-ORG-23 | CU-ORG-23 | Area Comex cadena segun PDF |
| P-ORG-24 | CU-ORG-24 | Conta emisor cruzado; no sustituye jefe area |
| P-ORG-25 | CU-ORG-25 | OC abastecimiento/insumos > JT > Martin |
| P-ORG-26 | CU-ORG-26 | Proforma contratistas > JT > Martin |
| P-ORG-27 | CU-ORG-27 | Gerencia comercial 2do nivel Comex/insumos |
| P-ORG-28 | CU-ORG-28 | GAF 2do nivel Comex / visado transversal |
| P-ORG-29 | CU-ORG-29 | Edicion organigrama solo Administrador negocio |
| P-ORG-L-EMISOR | limite | Emisor fuera de area: Fran emite OC Comex |
| P-ORG-L-TOPE-EXACTO | limite | Monto = tope jefe de area (**Pendiente de dato**) |
| P-ORG-L-TOPE-MAS1 | limite | Monto = tope + 1 (**Pendiente de dato**) |
| P-ORG-L-BACKUP | limite | Backup en eslabon hereda mismo tope (#30) |
| P-ORG-L-VACACIONES | limite | Selector #33: Fran > Agustin (MJ de vacaciones) |
| P-ORG-ALM-HUECO | limite | Tenant ALM SERVICES sin PDF organigrama |
| P-ORG-LOCK | limite | Editar organigrama con OC `PENDIENTE_APROBACION` |

**Cantidad total de pruebas en este plan: 37** (29 CU + 8 limites/named).

---

## Gate de configuracion

### P-ORG-ADMIN. Administrador operativo distinto de admin@ guarda rama

- **CU:** CU-ORG-29 (gate del paquete). Informe sala `[01:46:51]` `[01:47:09]`.
- **Operador:** cuenta **Administrador operativo** (no `admin@almahue.local`).
- **Empresa:** ALMAHUE EXPORT SPA.
- **URL:** `http://localhost:5174/admin/organigrama` (vista Ramas / Esquema de ramas de aprobacion).
- **Precondicion:** rol con permiso de escritura de aprobaciones (`admin:write` o equivalente sala). Si solo existe `U-1` admin@, crear Administrador operativo **desde front** (Roles + Usuarios) con un unico uso previo de admin@ permitido para otorgar rol. Playwright pagina completa.
- **Entrada:** editar nombre de rama de prueba o crear rama hija de prueba **sin** seed SQL. Guardar. Observar toast/200 vs 403.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Guardado | MJ/Fran parametriza ramas sin cuenta raiz. | Solo `ROL-1` `*` en admin@; MJ/Fran reciben 403 en API organigrama write. |
| admin@ | Bootstrap puntual, no operacion diaria. | admin@ es el unico que guarda hoy. |

- **Criterio de stopper:** **Si no hay Administrador operativo y el front no permite crearlo, STOP paquete organigrama.** Los P-ORG-02 a P-ORG-13 y limites de carga **no pasan** acreditados con admin@. Anotar en informe: inventario #47.

---

## P-ORG-01 a P-ORG-29 (un caso, una prueba)

### P-ORG-01. Primer eslabon OC OR sin triple bandeja (#26)

- **CU:** CU-ORG-01.
- **Operador:** Fran (crea/envia OC); Mari, Mario o Lupe (bandeja); solo lectura de notificaciones sin aprobar con PIN salvo contraste indispensable.
- **Empresa:** ALMAHUE EXPORT SPA.
- **URL:** `http://localhost:5174/compras/ordenes/nueva` > enviar a aprobacion; `http://localhost:5174/compras/aprobaciones`.
- **Precondicion:** organigrama con primer eslabon OR (varios miembros) **solo si** P-ORG-ADMIN paso. OC de compras en borrador o recien enviada. No usar admin@ como emisor habitual.
- **Entrada:** enviar OC a aprobacion. Contar filas en bandeja del primer paso y notificaciones por usuario del pool OR.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Bandeja | Un pool OR: cualquiera del trio puede aprobar **sin** disenar triple fila/notificacion como regla fija. | `persistirFilasPaso` crea **una fila por persona** del paso OR; notifica a cada uno. |
| Diseno | Sustituye competencia de primer clic en paralelo en ese eslabon. | Runtime OR: un PIN cierra paso, pero la bandeja sigue multi-fila. |

- **Criterio de stopper:** P-ORG-ADMIN fallido; sin escala OC sincronizada; no hay cuentas Mari/Mario/Lupe.

---

### P-ORG-02. Jerarquia en ramas reales (#27)

- **CU:** CU-ORG-02.
- **Operador:** Administrador operativo.
- **Empresa:** ALMAHUE EXPORT SPA.
- **URL:** `http://localhost:5174/admin/organigrama` (Esquema de ramas).
- **Precondicion:** P-ORG-ADMIN paso.
- **Entrada:** revisar arbol de ramas/cargos vs PDF (Sigrid > Mario, Fran > MJ, Lupe > Agustin). Captura Playwright pagina completa.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Estructura | Ramas padre-hijo; no un solo nodo con Mario/Mari/Lupe equivalentes. | Demo/holding puede mostrar rama plana o toggle jefaturas desalineado. |
| PDF | Coherente con ORGANIGRAMA GENERAL Almahue Export. | Estructura vacia o parcial hasta CU-ORG-13. |

- **Criterio de stopper:** no se puede guardar ramas (403); PDF no cargado y sin baseline acordado con MJ.

---

### P-ORG-03. Organigrama areas/subareas; usuario nutre jerarquia (#28)

- **CU:** CU-ORG-03.
- **Operador:** Administrador operativo; Fran como usuario de ejemplo (ficha).
- **Empresa:** ALMAHUE EXPORT SPA.
- **URL:** `http://localhost:5174/admin/organigrama`; `http://localhost:5174/admin/usuarios`.
- **Precondicion:** ramas sin personas en cajas del arbol formal.
- **Entrada:** crear/editar usuario Fran: area, cargo jerarquico, jefatura. Ver sync en vista jefaturas.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Formal | Casillas = areas/subareas/cargos. | Ramas en editor usan cargos; vista jefaturas = personas `jefeId`. |
| Operativo | Personas en ficha usuario alimentan jerarquia. | Backend sync `CargoJerarquicoMiembro`; motor lee membresia. |

- **Criterio de stopper:** P-ORG-ADMIN; sin rol para editar usuarios.

---

### P-ORG-04. Tab topes por modulo en usuario (#29)

- **CU:** CU-ORG-04.
- **Operador:** Administrador operativo.
- **Empresa:** ALMAHUE EXPORT SPA.
- **URL:** `http://localhost:5174/admin/usuarios` (editar JT o cargo con modulos Compras y Contratistas).
- **Precondicion:** usuario con rama y eslabon definidos.
- **Entrada:** buscar tab **organigrama / topes** por modulo. Intentar habilitar tope en modulo sin rama.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| UI | Tab aparte; matriz usuario x modulo; topes **Pendiente de dato** hasta carga cliente. | Panel Topes en usuario es **solo lectura** desde cargo; edicion en modal cargo del esquema. |
| Regla | No habilitar topes sin rama/eslabon. | Un `montoMaxAprobacion` global al guardar usuario. |

- **Criterio de stopper:** no existe JT/usuario objetivo; 403 en usuarios.

---

### P-ORG-05. Titular y backup mismo tope en el eslabon (#30)

- **CU:** CU-ORG-05.
- **Operador:** Administrador operativo.
- **Empresa:** ALMAHUE EXPORT SPA.
- **URL:** `http://localhost:5174/admin/organigrama` (miembros del mismo cargo/eslabon).
- **Precondicion:** dos usuarios titular + backup en un cargo con `suplenteUsuarioId` o co-miembros OR.
- **Entrada:** comparar tope CLP/USD en nodo sync para ambos en mismo modulo.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Tope | Un solo tope efectivo por eslabon-modulo para titular y backup. | Mismo `topeClp` en nodo; sync lista todos en OR. |
| Escalar | Backup puede aprobar y escalar igual que titular. | `resolveAprobadorEfectivo` con suplente. |

- **Criterio de stopper:** P-ORG-ADMIN; sin segundo miembro en cargo.

---

### P-ORG-06. Cadena por monto; no dos aprobaciones fijas sin monto (#31)

- **CU:** CU-ORG-06.
- **Operador:** Fran (wizard OC); JT y Martin (solo en vista previa de cadena).
- **Empresa:** ALMAHUE EXPORT SPA.
- **URL:** `http://localhost:5174/compras/ordenes/nueva` (panel vista previa cadena / preview).
- **Precondicion:** topes en organigrama **Pendiente de dato**; si no hay cifras, usar dos montos de contraste **marcados Pendiente de dato** en informe (ej. sala JT 50M solo como referencia textual, no como dato cargado).
- **Entrada:** variar monto total OC en preview: bajo primer tope vs sobre tope. **No enviar** a aprobacion si basta el preview.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Secuencia | Solo sube eslabones cuando el monto lo exige; sin "siempre MJ y JT". | `buildCadenaDesdeGrupo` por `eslabonCubreMonto`. |
| Fijos | Sin eslabones restrictivos independientes del monto. | Parametrizacion AND/topes bajos podria simular fijos. |

- **Criterio de stopper:** sin preview de cadena; topes no cargados impiden contrastar monto (anotar Pendiente de dato, no inventar).

---

### P-ORG-07. Proforma al jefe JT; no primer clic paralelo (#32)

- **CU:** CU-ORG-07 (MJ 18/11 gana corte 21/08).
- **Operador:** Fran o digitador contratistas; JT (bandeja).
- **Empresa:** ALMAHUE EXPORT SPA.
- **URL:** `http://localhost:5174/contratistas/proformas`; `http://localhost:5174/contratistas/aprobaciones`.
- **Precondicion:** escala Contratistas sincronizada con jefatura JT.
- **Entrada:** solicitar definitiva / enviar a aprobacion. Ver unico destinatario inicial en bandeja JT (no carrera entre dos aprobadores).

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Destino | Solicitud al **jefe del area** (JT). | `idPartidaOrganigrama` + bandeja si hay escala. |
| Paralelo | No competencia de primer clic entre dos del mismo eslabon. | OR en primer eslabon repite patron OC multi-fila. |
| Corte 21/08 | Bandeja PIN proforma vigente segun MJ. | Si no hay escala, superadmin salta a DEFINITIVA. |

- **Criterio de stopper:** sin modulo contratistas; sin usuario JT; escala vacia.

---

### P-ORG-08. Selector destinatario; default jefe del area (#33)

- **CU:** CU-ORG-08.
- **Operador:** Fran (emisor).
- **Empresa:** ALMAHUE EXPORT SPA.
- **URL:** wizard envio OC `http://localhost:5174/compras/ordenes/nueva` o flujo proforma definitiva.
- **Precondicion:** jefe de area calculable para el documento.
- **Entrada:** en paso "enviar a aprobacion", verificar default = jefe del **area del documento**; lista de alternativos visible.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Default | Jefe del area del documento. | Sin `destinatarioUsuarioId` en OC; cadena fija al calcular. |
| Desvio | Solo desvio explicito pisa escala Reu6. | DTO proforma ignorado (`void dto`). |

- **Criterio de stopper:** sin paso UI de destinatario (fallo esperado hasta integracion).

---

### P-ORG-09. Ramas de aprobacion ligadas al modulo (#34)

- **CU:** CU-ORG-09.
- **Operador:** Fran (OC Compras); JT (proforma Contratistas).
- **Empresa:** ALMAHUE EXPORT SPA.
- **URL:** previews en `/compras/ordenes/nueva` y `/contratistas/proformas`.
- **Precondicion:** misma persona en ramas distintas Compras vs Contratistas.
- **Entrada:** contrastar grupo/cadena resuelta por modulo del documento.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Modulo | Cadena segun modulo activo; escalar al jefe de **su** gerencia. | `resolveGrupoSolicitante` por ramas del solicitante; riesgo de cruce. |
| Topes | Sin mezclar topes entre gerencias ("pasteler a sus pasteles"). | `Usuario.montoMaxAprobacion` unico puede mezclar. |

- **Criterio de stopper:** usuario sin membresia dual; P-ORG-ADMIN.

---

### P-ORG-10. Permisos operativos Fran != Sigrid (#35)

- **CU:** CU-ORG-10.
- **Operador:** Fran; Sigrid (si existe en tenant); Administrador operativo (lectura matrices).
- **Empresa:** ALMAHUE EXPORT SPA.
- **URL:** `http://localhost:5174/admin/roles`; menu lateral con login de cada uno.
- **Precondicion:** dos usuarios con cargo "analista" distinto en PDF.
- **Entrada:** comparar permisos: Fran contabilizacion/revision; Sigrid creador OC sin contabilizacion.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Matriz | Permisos por usuario especifico, no solo plantilla de rol. | RBAC por `rolId` + `rolHeredadoId` del cargo. |
| Menu | Sigrid emite OC para Mario; Fran no hereda lo mismo. | Depende de seed de permisos holding. |

- **Criterio de stopper:** falta usuario Sigrid; ambos con mismo rol = no contrastable.

---

### P-ORG-11. Vista organigrama informativa; topes por modulo (#36)

- **CU:** CU-ORG-11.
- **Operador:** Administrador operativo (lectura); Fran (operador).
- **Empresa:** ALMAHUE EXPORT SPA.
- **URL:** `http://localhost:5174/admin/organigrama` (toggle jefaturas vs ramas).
- **Precondicion:** topes cargados en esquema por modulo **Pendiente de dato**.
- **Entrada:** verificar que arbol informativo no edita topes; topes mandan en tab/esquema por modulo.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Referencia | Arbol = quien es jefe posible. | Mezcla edicion y referencia en misma ruta. |
| Mandato | Configuracion efectiva = topes/cadenas por modulo. | Topes en cargo del esquema. |

- **Criterio de stopper:** sin acceso lectura organigrama.

---

### P-ORG-12. Nodos del arbol muestran cargos, no personas (#37)

- **CU:** CU-ORG-12.
- **Operador:** Administrador operativo.
- **Empresa:** ALMAHUE EXPORT SPA.
- **URL:** `http://localhost:5174/admin/organigrama` (vista Ramas / tarjetas de cargo).
- **Precondicion:** cargos con miembros asignados.
- **Entrada:** captura arbol: nodos deben mostrar **nombre de cargo**, no lista de personas en caja.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Nodo | Etiqueta = cargo (ej. Jefe de contabilidad). | Tarjetas muestran `usuariosAsignados`. |
| Personas | Solo en ficha usuario. | Vista jefaturas = personas. |

- **Criterio de stopper:** P-ORG-ADMIN.

---

### P-ORG-13. Cargar organigrama formal PDF (#38)

- **CU:** CU-ORG-13 (**Pendiente de dato** validacion completa con MJ).
- **Operador:** Administrador operativo.
- **Empresa:** ALMAHUE EXPORT SPA.
- **URL:** `http://localhost:5174/admin/organigrama`.
- **Precondicion:** PDF correo MJ + `transcripcion-cajas.md` en mano del ejecutor; **sin** seed SQL.
- **Entrada:** parametrizar areas/subareas/cargos (GG, GAF, G. Comercial, Comex, Abastecimiento, Contabilidad, etc.). Checklist contra cajas. CAF adjunto **no** cuenta como organigrama.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Cobertura | Estructura lista para nutrir usuarios (#28). | CRUD manual; vacio o demo. |
| Montos | Sin topes en PDF; topes Pendiente de dato en front. | Topes solo si se cargan a mano. |
| ALM | No inventar ramas ALM Services sin PDF. | Ver P-ORG-ALM-HUECO. |

- **Criterio de stopper:** P-ORG-ADMIN; MJ no valida PDF; bloquea fino #26-#37.

---

### P-ORG-14. Un solo selector contratista en ingreso (#39)

- **CU:** CU-ORG-14.
- **Operador:** Fran.
- **Empresa:** ALMAHUE EXPORT SPA.
- **URL:** `http://localhost:5174/contratistas/ingreso-diario`.
- **Precondicion:** periodo contratistas abierto; no guardar solo para foto si no hace falta.
- **Entrada:** por linea de ingreso, contar controles "contratista". Playwright pagina completa.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| UI | Un solo selector contratista por linea. | Codigo local: un `contratistaId`; "doble" de sala **Pendiente de repro**. |

- **Criterio de stopper:** sin permiso contratistas:write/read.

---

### P-ORG-15. Bandeja OC visible en periodo activo sin Todos (#40)

- **CU:** CU-ORG-15.
- **Operador:** Mari (aprobadora).
- **Empresa:** ALMAHUE EXPORT SPA.
- **URL:** `http://localhost:5174/compras/aprobaciones`.
- **Precondicion:** al menos una OC `PENDIENTE_APROBACION` con fecha en mes distinto al banner de sesion (usar OC existente; no crear solo para esto si ya hay pendiente).
- **Entrada:** abrir bandeja **sin** marcar filtro Todos / sin ensanchar periodo.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Visibilidad | Pendientes visibles en periodo de trabajo activo. | `filterBandejaAprobaciones`: pendientes siempre visibles. |
| Filtro | No obligar Todos. | Comentario alineado CU-21 en `periodoVista.ts`. |

- **Criterio de stopper:** cero OC pendientes en tenant.

---

### P-ORG-16. Jefe con poder de reapertura modulo insumos (#41)

- **CU:** CU-ORG-16.
- **Operador:** JT; Fran (contabilidad, solo UI).
- **Empresa:** ALMAHUE EXPORT SPA.
- **URL:** `http://localhost:5174/insumos/cierre` (pantalla cierre/reapertura).
- **Precondicion:** **no** ejecutar cierre/reapertura real (prohibido en corrida).
- **Entrada:** identificar en UI/parametro quien tiene primer VB reapertura insumos (paridad contratistas).

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Rol jefe | Jefe insumos/abastecimiento (JT u otro confirmado MJ) primer VB. | Reapertura atada a permisos genericos; sin mapa organigrama PDF. |
| Flujo | Solicitud > jefatura > contabilidad (#17 otro paquete). | Contratistas tiene doble VB visible. |

- **Criterio de stopper:** mes/cierre bloqueado; sin usuario JT.

---

### P-ORG-17. Nota embarcador: total informativo y lista facturas (#42)

- **CU:** CU-ORG-17.
- **Operador:** Fran.
- **Empresa:** ALMAHUE EXPORT SPA.
- **URL:** `http://localhost:5174/compras/notas-cobro` (tipo embarcador).
- **Precondicion:** facturas del libro ya existentes o carga manual **sin** contabilizar ni pagar.
- **Entrada:** seleccionar facturas; comparar total informativo con suma; orden de lista.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Total | Cuadrado con facturas elegidas. | Verificar bug de orden/total sala `[01:37]`. |
| Lista | Orden corregido respecto a sala. | Complemento compras; puede tener aprobacion (#14). |

- **Criterio de stopper:** sin facturas de prueba; sin permiso compras.

---

### P-ORG-18. Dos elementos de costo en lineas misma cuenta OC (#43)

- **CU:** CU-ORG-18.
- **Operador:** Sigrid o Fran (compras:write).
- **Empresa:** ALMAHUE EXPORT SPA.
- **URL:** `http://localhost:5174/compras/ordenes/nueva` (o editar borrador).
- **Precondicion:** OC borrador; **no** enviar a aprobacion.
- **Entrada:** dos lineas, misma cuenta contable, distinto `elementoCostoId`. Cambiar cuenta en linea 2; verificar que linea 1 conserva su elemento.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Persistencia | Ambos elementos persisten. | Al cambiar cuenta en una linea se limpia elemento de **esa** linea; verificar si afecta otra. |

- **Criterio de stopper:** sin elementos de costo en catalogo.

---

### P-ORG-19. Subcuentas OC insumos; actividad/labor contratistas (#44)

- **CU:** CU-ORG-19 (depende CU-24 ajustes-sala).
- **Operador:** Fran.
- **Empresa:** ALMAHUE EXPORT SPA.
- **URL:** `http://localhost:5174/insumos/ordenes/nueva`; `http://localhost:5174/contratistas/ingreso-diario`.
- **Precondicion:** plan de cuentas sin entidad Subcuenta en schema.
- **Entrada:** buscar campo subcuenta en linea OC insumos y labor/actividad por linea contratistas.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| OC insumos | Subcuenta por linea alineada a CU-24. | Solo `elementoCostoId` + cuenta. |
| Contratistas | Actividad/labor por linea. | `laborId` + `actividadId` en ingreso existen. |

- **Criterio de stopper:** CU-24 no implementado (esperado fallo en subcuenta OC).

---

### P-ORG-20. Regla 1 correo MJ: OC Comex y topes

- **CU:** CU-ORG-20.
- **Operador:** Pia (jefe); emisor Bastian o Fran segun fila del mapa.
- **Empresa:** ALMAHUE EXPORT SPA.
- **URL:** `http://localhost:5174/compras/ordenes/nueva` (OC tipo/area Comex en lineas o metadata cuando exista).
- **Precondicion:** topes Jefe Comex y Gerencia Comercial **Pendiente de dato**.
- **Entrada:** preview cadena: monto bajo tope (solo Pia) vs sobre tope (Pia luego Martin). **Area documento Comex**, no emisor.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Bajo tope | Solo Jefe Comex (Pia). | Sin distincion area Comex en DTO; grupo del solicitante. |
| Sobre tope | Pia y despues Gerencia Comercial (Martin). | Escalamiento por nodos si estan parametrizados. |

- **Criterio de stopper:** hueco area-documento; topes Pendiente de dato impiden sub-case monto.

---

### P-ORG-21. Regla 2: backup transversal conta; emisor cruzado OC Comex

- **CU:** CU-ORG-21.
- **Operador:** Fran (emisor conta).
- **Empresa:** ALMAHUE EXPORT SPA.
- **URL:** `http://localhost:5174/compras/ordenes/nueva`.
- **Precondicion:** OC con area/gasto Comex; topes **Pendiente de dato**.
- **Entrada:** Fran crea OC Comex; preview cadena: primer eslabon = Pia (no MJ). Sobre tope: Martin **o** Agustin segun regla (**Pendiente de dato** prioridad OR Comercial vs GAF).

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Primer paso | Jefe Comex aunque emisor sea conta. | `resolveGrupoSolicitante` por ramas del emisor (riesgo grupo conta). |
| Emisor | No redefine area del documento. | Sin `ramaId` por area en OC. |

- **Criterio de stopper:** ver tambien **P-ORG-L-EMISOR** (limite dedicado).

---

### P-ORG-22. Regla 3: topes JT insumos vs contratistas

- **CU:** CU-ORG-22.
- **Operador:** Administrador operativo (config); JT (contraste).
- **Empresa:** ALMAHUE EXPORT SPA.
- **URL:** `http://localhost:5174/admin/usuarios` + esquema ramas.
- **Precondicion:** JT en modulo Compras/Insumos y en Contratistas.
- **Entrada:** cargar o visualizar dos topes distintos (**Pendiente de dato** dos cifras). Preview OC insumos vs proforma.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Matriz | Dos limites independientes por modulo. | Un cargo puede mezclar modulos JSON; sin matriz UI en ficha. |

- **Criterio de stopper:** P-ORG-ADMIN; cifras no cargadas (anotar Pendiente de dato).

---

### P-ORG-23. Area Comex: cadena segun PDF y correo

- **CU:** CU-ORG-23.
- **Operador:** Pia; Martin (2do nivel).
- **Empresa:** ALMAHUE EXPORT SPA.
- **URL:** `/compras/ordenes/nueva`; referencia OV COMEX en ventas **sin** emitir DTE.
- **Precondicion:** ramas Comercio exterior parametrizadas post PDF.
- **Entrada:** contrastar cadena OC Comex; confirmar **sin** G. Produccion Agricola en OC.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Jefatura | Pia en primer eslabon Comex. | Parametrizacion manual. |
| OV COMEX | Ventas #21 es flujo distinto. | OV exportacion sin cadena OC. |

- **Criterio de stopper:** CU-ORG-13 incompleto.

---

### P-ORG-24. Area Contabilidad: emisor cruzado y visado transversal

- **CU:** CU-ORG-24.
- **Operador:** Fran; Pia (control que no le llega primer eslabon por ser jefa conta).
- **Empresa:** ALMAHUE EXPORT SPA.
- **URL:** `/compras/ordenes/nueva` (OC no conta).
- **Precondicion:** OC Comex emitida por Fran.
- **Entrada:** verificar que MJ/Fran/Agustin como backup **no** sustituyen a Pia en primer eslabon.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Ruta | Cadena = jefe del **area del gasto**. | Permisos conta amplios; cadena por solicitante. |
| Visado | Backup transversal no es primer eslabon por defecto. | `suplenteUsuarioId` en cargo. |

- **Criterio de stopper:** hueco area-documento.

---

### P-ORG-25. Area Abastecimiento e Insumos: JT y escalamiento Martin

- **CU:** CU-ORG-25.
- **Operador:** Fran o Roxana (emisor); JT; Martin.
- **Empresa:** ALMAHUE EXPORT SPA.
- **URL:** `http://localhost:5174/insumos/ordenes/nueva` o `/compras/ordenes/nueva` ambito insumos.
- **Precondicion:** monto **Pendiente de dato**.
- **Entrada:** preview: bajo tope JT vs sobre tope (JT luego Martin).

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Cadena | OC insumos > JT > Martin si supera tope. | Grupo por solicitante; escala por `escalaAId` si parametrizado. |
| Backup GAF/conta | Mismo tope que JT en eslabon (#30). | Ver P-ORG-L-BACKUP. |

- **Criterio de stopper:** topes Pendiente de dato.

---

### P-ORG-26. Area Contratistas: proforma JT; escala sin backup ajeno

- **CU:** CU-ORG-26.
- **Operador:** Fran; JT; Martin.
- **Empresa:** ALMAHUE EXPORT SPA.
- **URL:** `/contratistas/proformas`; `/contratistas/aprobaciones`.
- **Precondicion:** tope JT modulo Contratistas **Pendiente de dato**.
- **Entrada:** envio proforma; si JT no puede por tope, escala a Martin, **no** MJ otra gerencia por defecto.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Jefe | Proforma a JT (#32). | Bandeja con escala Contratistas. |
| Escala | Martin como jefe comercial de JT. | `nextCurrentId` segun organigrama. |

- **Criterio de stopper:** sin escala contratistas.

---

### P-ORG-27. Gerencia Comercial segundo nivel Comex e Insumos

- **CU:** CU-ORG-27.
- **Operador:** Martin.
- **Empresa:** ALMAHUE EXPORT SPA.
- **URL:** bandejas `/compras/aprobaciones` e `/insumos/aprobaciones` (solo lectura si no hay documento sobre tope).
- **Precondicion:** OC/proforma en preview o pendiente con monto sobre tope jefe de area (**Pendiente de dato**).
- **Entrada:** verificar paso Gerencia Comercial en cadena; sin G. Produccion Agricola.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Rol | Martin como aprobador superior por monto. | Nodo GG en organigrama si existe. |
| Exclusion | No G. Produccion Agricola en esta cadena. | Depende de parametrizacion ramas. |

- **Criterio de stopper:** sin documento sobre tope; topes no cargados.

---

### P-ORG-28. Area GAF (Agustin): 2do nivel Comex y visado transversal

- **CU:** CU-ORG-28.
- **Operador:** Agustin; Fran (emisor conta OC Comex sobre tope).
- **Empresa:** ALMAHUE EXPORT SPA.
- **URL:** `/compras/ordenes/nueva` preview + bandeja si aplica.
- **Precondicion:** ambiguedad Martin **o** Agustin en 2do nivel **Pendiente de dato** MJ.
- **Entrada:** contrastar si Agustin aparece como 2do nivel Comex o solo visado transversal sin reemplazar Pia.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| 2do nivel | GAF cuando corresponda por regla correo 2. | Agustin en ramas PDF; prioridad OR no definida. |
| Visado | No reemplaza primer eslabon area. | Backup no separado de primer eslabon en motor. |

- **Criterio de stopper:** regla OR Comercial vs GAF sin confirmar (anotar, no inventar).

---

### P-ORG-29. Edicion organigrama solo Administrador negocio (#29)

- **CU:** CU-ORG-29 (cierre del caso; complementa P-ORG-ADMIN).
- **Operador:** Administrador operativo; Fran (debe **no** poder guardar ramas).
- **Empresa:** ALMAHUE EXPORT SPA.
- **URL:** `/admin/organigrama`; API 403 visible en red si Fran intenta guardar.
- **Precondicion:** P-ORG-ADMIN paso una vez.
- **Entrada:** Fran intenta editar rama (debe fallar). Administrador operativo guarda (debe pasar). admin@ no usado en paso de pase.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Fran/MJ operativo | Carga organigrama con rol Administrador dedicado. | Fran sin `admin:write` / AdminConcepto. |
| admin@ | Solo bootstrap. | Unico con `*`. |

- **Criterio de stopper:** mismo que P-ORG-ADMIN si operativo no guarda.

---

## Limites adicionales (no duplican pase; acotan o exigen dato)

### P-ORG-L-EMISOR. Emisor fuera de area: conta emite OC Comex

- **CU:** refuerzo CU-ORG-21 / CU-ORG-24; mapa Compras OC Comex.
- **Operador:** Fran.
- **Empresa:** ALMAHUE EXPORT SPA.
- **URL:** `http://localhost:5174/compras/ordenes/nueva`.
- **Precondicion:** lineas/documento area Comex; Fran solo membresia contabilidad.
- **Entrada:** solo preview cadena y etiquetas de aprobadores; **no** enviar si no hace falta.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Cadena | Pia primer eslabon; no MJ por ser jefa conta. | Grupo puede resolver por ramas de Fran (conta). |

- **Criterio de stopper:** hueco area-documento = fallo esperado documentado hasta integracion.

---

### P-ORG-L-TOPE-EXACTO. Monto igual al tope del jefe de area

- **CU:** CU-ORG-06, CU-ORG-20, CU-ORG-25.
- **Operador:** Fran (arma OC); Pia o JT segun area bajo prueba.
- **Empresa:** ALMAHUE EXPORT SPA.
- **URL:** wizard OC correspondiente (Comex o insumos).
- **Precondicion:** **Pendiente de dato:** cifra exacta de tope cargada en front por MJ. Si no hay cifra, **no ejecutar** subpaso numerico; anotar stopper "tope no cargado".
- **Entrada:** monto total = tope (cuando exista dato). Preview cadena: debe cerrar en jefe sin subir.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Limite | En tope exacto, jefe aprueba sin escalamiento. | `montoEntraEnCadena` / `eslabonCubreMonto` segun implementacion. |

- **Criterio de stopper:** **Pendiente de dato** obligatorio si MJ no entrego montos.

---

### P-ORG-L-TOPE-MAS1. Monto tope + 1

- **CU:** CU-ORG-06, CU-ORG-27.
- **Operador:** Fran; Martin (aparece en preview).
- **Empresa:** ALMAHUE EXPORT SPA.
- **URL:** wizard OC Comex o insumos.
- **Precondicion:** tope cargado (**Pendiente de dato**); si no, stopper igual que P-ORG-L-TOPE-EXACTO.
- **Entrada:** monto = tope + 1 (unidad minima CLP). Preview debe incluir Gerencia Comercial (o GAF si regla aplica y MJ confirma).

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Escalamiento | Un peso sobre tope dispara siguiente eslabon. | Misma logica `buildCadenaDesdeGrupo`. |

- **Criterio de stopper:** Pendiente de dato en tope; ambiguedad Martin vs Agustin en Comex.

---

### P-ORG-L-BACKUP. Backup en eslabon hereda mismo tope (#30)

- **CU:** refuerzo CU-ORG-05 / mapa backup GAF-conta en eslabon JT.
- **Operador:** Administrador operativo; Agustin o Lupe como backup en eslabon JT.
- **Empresa:** ALMAHUE EXPORT SPA.
- **URL:** `/admin/organigrama`; preview OC insumos con backup en paso JT.
- **Precondicion:** backup asignado al mismo cargo/eslabon que JT.
- **Entrada:** comparar tope mostrado para JT y backup; preview con monto bajo tope: backup puede figurar en pool sin tope distinto.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Herencia | Mismo tope modulo Compras/Insumos. | Un nodo, un tope; miembros OR. |
| Error 5M/50M | No dejar backup sin escalar por tope menor. | Riesgo si se cargan topes por usuario sueltos. |

- **Criterio de stopper:** P-ORG-ADMIN; sin backup asignado.

---

### P-ORG-L-VACACIONES. Selector #33 vacaciones: Fran envia a Agustin

- **CU:** refuerzo CU-ORG-08 / informe #33.
- **Operador:** Fran (emisor); Agustin (destinatario alternativo); MJ ausente.
- **Empresa:** ALMAHUE EXPORT SPA.
- **URL:** envio a aprobacion OC o proforma (wizard).
- **Precondicion:** default calculado = MJ; escenario vacaciones narrado en sala.
- **Entrada:** elegir explicitamente Agustin en selector destinatario; **no** PIN salvo contrastar bandeja de Agustin.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Desvio | Solicitud en bandeja de Agustin, no MJ. | Sin selector en OC; destinatario = primer aprobador cadena. |
| Default | Si no desvia, jefe area. | Cadena fija. |

- **Criterio de stopper:** UI selector ausente (fallo hasta CU-ORG-08 integrado).

---

### P-ORG-ALM-HUECO. Tenant ALM SERVICES sin PDF organigrama

- **CU:** CU-ORG-13 extension; inventario `EMP-SERVICES`.
- **Operador:** Administrador operativo (tras login).
- **Empresa:** cambiar selector a **ALM SERVICES SPA** (`EMP-SERVICES`).
- **URL:** `http://localhost:5174/admin/organigrama`; `http://localhost:5174/admin/empresas`.
- **Precondicion:** tenant existe en BD local; **sin** cajas PDF en correo MJ.
- **Entrada:** documentar estado: vacio, copia parcial, o mensaje de hueco. **No** inventar ramas. Playwright pagina completa con empresa ALM seleccionada.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Dato | Fase 3: parametrizar solo con PDF MJ; si no hay, fila hueco explicita. | Tenant activo sin estructura formal cargada. |
| Export | ALMAHUE EXPORT es empresa de prueba principal. | ALM separado en multi-tenant. |

- **Criterio de stopper:** ninguno (prueba de documentacion); no bloquea EXPORT salvo mezclar tenants sin logout.

---

### P-ORG-LOCK. Editar organigrama con OC pendiente de aprobacion

- **CU:** riesgo integracion (no numero informe; depende CU-ORG-01/15).
- **Operador:** Administrador operativo; Mari (OC pendiente existente).
- **Empresa:** ALMAHUE EXPORT SPA.
- **URL:** `/admin/organigrama` mientras existe OC `PENDIENTE_APROBACION` en `/compras/aprobaciones`.
- **Precondicion:** al menos una OC en bandeja (no aprobar con PIN en esta prueba).
- **Entrada:** intentar cambiar rama/cargo/tope del eslabon que afecta esa OC. Observar aviso, bloqueo o inconsistencia en bandeja.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Seguridad | Editar organigrama con pendientes debe avisar o bloquear (definir con MJ en Fase 2). | Sin lock explicito documentado; sync puede alterar escala en caliente. |

- **Criterio de stopper:** sin OC pendiente (no contrastable); si editar libre rompe bandeja, anotar **bug/regresión** sin aprobar OC.

---

## Orden sugerido de ejecucion

1. **P-ORG-ADMIN** (gate). Si stopper, ejecutar solo pruebas de **lectura** que no acrediten config y documentar huecos.
2. **P-ORG-13**, **P-ORG-02**, **P-ORG-03**, **P-ORG-12** (estructura PDF y jerarquia).
3. **P-ORG-04**, **P-ORG-05**, **P-ORG-22**, **P-ORG-L-BACKUP** (topes; esperar dato MJ para L-TOPE-*).
4. **P-ORG-10**, **P-ORG-29** (permisos y Administrador).
5. **P-ORG-L-EMISOR**, **P-ORG-20** a **P-ORG-28**, **P-ORG-06**, **P-ORG-L-TOPE-EXACTO**, **P-ORG-L-TOPE-MAS1** (cadenas; montos solo si hay dato).
6. **P-ORG-01**, **P-ORG-07**, **P-ORG-08**, **P-ORG-L-VACACIONES**, **P-ORG-26**, **P-ORG-15** (bandejas y envios).
7. **P-ORG-09**, **P-ORG-11**, **P-ORG-24**, **P-ORG-21** (modulo y conta cruzada).
8. Complementos **P-ORG-14**, **P-ORG-16**, **P-ORG-17**, **P-ORG-18**, **P-ORG-19** (paralelo paquete ajustes-sala).
9. **P-ORG-ALM-HUECO**, **P-ORG-LOCK** (limites transversales).

---

## Stoppers potenciales (lista para informe)

| ID / tema | Cuando corta o suspende |
| :--- | :--- |
| **P-ORG-ADMIN** | No existe Administrador operativo != admin@ o API 403 al guardar organigrama. **Corta acreditacion de parametrizacion.** |
| **CU-ORG-13 / P-ORG-13** | PDF organigrama no validado con MJ; bloqueante fino #26-#37. |
| **Topes numericos** | **Pendiente de dato** MJ: **P-ORG-L-TOPE-EXACTO** y **P-ORG-L-TOPE-MAS1** quedan suspendidos (no inventar 50M ni otros). |
| **Hueco area-documento** | **P-ORG-20** a **P-ORG-28**, **P-ORG-L-EMISOR**, **P-ORG-21**, **P-ORG-24**: fallo esperado hasta modelo area en OC. |
| **P-ORG-L-VACACIONES / P-ORG-08** | Sin UI selector destinatario. |
| **CU-ORG-28** | Ambiguedad Gerente Comercial vs GAF 2do nivel Comex sin decision MJ. |
| **P-ORG-19** | Subcuentas CU-24 no implementadas. |
| **Usuarios holding** | Faltan Fran, JT, Pia, Martin, Agustin, Sigrid, Mari/Mario/Lupe en `EMP-EXPORT`. |
| **P-ORG-07 / #32** | Escala Contratistas vacia: proforma salta a DEFINITIVA sin bandeja. |
| **P-ORG-ALM-HUECO** | No stopper de EXPORT; documentar hueco ALM sin PDF. |
| **P-ORG-LOCK** | Sin OC pendiente: prueba no contrastable. |
| **Prohibiciones corrida** | Intentar emitir DTE, pagar, cerrar mes o SQL: invalida la corrida (no stopper de producto, error de ejecutor). |

---

## Entregable

- **Ruta:** `E:\source\repos\Almahue\docs\requerimientos\organigrama-escalas-2026-11-18\plan-pruebas.md`
- **Cantidad de pruebas (P-):** **37** (29 alineados CU-ORG-01..29 + 8 limites: P-ORG-ADMIN, P-ORG-L-EMISOR, P-ORG-L-TOPE-EXACTO, P-ORG-L-TOPE-MAS1, P-ORG-L-BACKUP, P-ORG-L-VACACIONES, P-ORG-ALM-HUECO, P-ORG-LOCK)

Por cada ID ejecutado, registrar en informe: operador, ALMAHUE EXPORT SPA (o ALM si aplica), URL, precondicion, tabla sala vs HOY, y si aplico criterio de stopper.