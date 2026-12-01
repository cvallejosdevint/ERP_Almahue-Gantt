# Plan de normalizacion UI - Composer 2.5

Fecha: 2026-12-01. Quien implementa codigo: **Composer 2.5**. Este documento es la orden de trabajo. No rediseñar marca. No crear C11.

Docs hermanas: estilo-actual, inventario, objetos. Skill: `.cursor/skills/almahue-diseno/`. Matriz 2026-11-04 = historico.

## Criterio de hecho (Definition of Done) por pantalla

Recorrer el checklist de la skill (titulo > totales > tabla). Ademas:

1. Solo componentes C1-C10 o extensiones listadas en `objetos.md`.
2. Tokens de `index.css`; cero `bg-emerald-*` / banners `*-50` en la pantalla tocada.
3. Click fila = detalle; Editar datos aparte.
4. Listas: `DataTable` + `enableExport` (salvo excepcion escrita: arbol plan cuentas, organigrama, login).
5. Historial en modal/tab propio.
6. Sin cambiar reglas de negocio, JWT, Prisma, ni flujos Guardar/Pagar/Contabilizar.
7. Inventario: tachar Desv de esa ruta.
8. Prueba visual (seccion 4) en verde o deuda documentada.

## Fases (orden obligatorio)

No abrir dos modulos a la vez. Un PR/commit logico por fase (cuando Carlos lo pida).

### F0 - Design system (1 sesion, bajo riesgo)

Archivos: `CollapsibleLibroSection`, `RowActions` (tone success), `DteTrackerModal`, tokens si hace falta mapear emerald > `--color-success`.

Hecho: ningun primitive C* usa Tailwind emerald/sky/amber de paleta suelta.

Riesgo: hover de iconos success cambia de tono; comparar claro/oscuro.

### F1 - Parametrizacion / MockList (PRIMER MODULO DE PANTALLAS)

**Empieza aqui.** Maximo reuso: un arreglo en `MockListPage` o en el trio AD/Ed/Del beneficia 15+ rutas.

Pantallas: unidades, familias, temporadas, centros, areas, conceptos, codigos, tipos doc, factor honorarios, contratista param, AF param, bancos, monedas, indicadores BC (solo tokens, no inventar CRUD), plan cuentas (click=detalle, sin rehacer el arbol a DataTable en esta fase).

Hecho: click=detalle; Acciones Activar/Desactivar + Editar datos + Eliminar donde hay API; C5 sin col 3 vacia; export encendido.

Riesgo: Eliminar hard-delete sin API; no inventar delete. Plan cuentas es C4 de referencia: no aplastar tabs.

### F2 - Contratistas

Listado, ingreso diario (densidad C5), proformas (HTML > bloques C4, items+adjuntos en ficha), bandeja, traspaso C2, reporte ingresos (semanas en segunda fila C2, no KPI/dia).

Riesgo: no tocar cadena de aprobacion ni DEFINITIVA. No guardar proformas para fotos.

### F3 - Compras

OC listado + wizard + bandeja + recepciones + libro + notas cobro + reportes.

Hecho: filtros en barra; dos badges estado/contabilizacion en libro; wizard usa Field/FormGrid; NC cobro sin boton emerald ni HTML innecesario.

Riesgo: correlativo OC, PIN bandeja, no asociar factura de verdad en QA visual.

### F4 - Ventas

OV, Emitir, Libro, Guias, Clientes, COMEX, reportes.

Hecho: Emitir sin banner; lineas no son tabla HTML suelta si pueden ser C3 interno o FormGrid; descuento sigue en `CollapsibleRightPanel`; clientes click=detalle.

Riesgo: no emitir DTE real; no wizard para cotiz/OC. Lookup RUT no reabrir en Emitir (D7).

### F5 - Insumos / Bodega

Maestro (sidebar stock solo si denso), movimientos, OA, cierre, guias recibidas, stock, auditoria.

Riesgo: cierre de mes y stock; no mover inventario en pruebas visuales.

### F6 - Tesoreria

Cartola (preview puede quedar tabla densa **dentro de modal** documentada; listado = C3), conciliacion, pagos, flujo, compromisos, nominas, CC.

Riesgo: no importar cartola ni pagar. Asiento banco = cartola (negocio intacto).

### F7 - Contabilidad + presupuestos

Asientos (quitar amber-50), periodos, reversas, libros, EEFF, auditoria, Presupuestos (barra emerald > Badge/C7 o token success), modales TC/cierre anual.

Riesgo: no contabilizar ni cerrar periodo para evidencia.

### F8 - Admin, activo fijo, dashboard, perfil

Empresas/usuarios/roles (export), organigrama (no forzar C3), AF maestro/traspaso, dashboard C1 minimo.

## Plan de pruebas

### Visual (obligatorio cada fase)

Herramienta: Playwright plugin (`almahue-playwright`). **No** navegador interno Cursor. **No** viewport menor que la ventana. Captura de pagina completa (menu + contenido + paneles).

Cuenta: `admin@almahue.local` / demo. Periodo ya abierto.

**Prohibido** para evidencia: Guardar, Enviar a aprobacion, Contabilizar, Emitir, Pagar, Cerrar mes, importar cartola.

Por pantalla tocada:

1. Abrir ruta del menu.
2. Foto: titulo alineado, totales debajo, filtros en barra.
3. Click **una** fila: se abre detalle lectura. Cerrar. No pulsar Editar salvo para comprobar que existe y luego Cancelar.
4. Hover Acciones: nombres visibles, iconos distintos.
5. Si hay export: el boton outline esta; no hace falta descargar archivo en CI.
6. Modal corto: no hay tercera columna vacia. Modal denso: tabs llenos.
7. Claro y, si el cambio fue token F0, una foto dark.

Reportes: anotar ruta, pasa/falla, captura en `docs/requerimientos/` solo si Carlos pide evidencias; si no, checklist en el commit de la fase.

### Playwright automatizable (opcional, no bloquea F1)

Asserts de presencia: `h1`, barra de tabla, ausencia de `bg-emerald-600` en DOM de la pagina objetivo, `role=dialog` al click fila. Sin submits.

### Que no es regresion de esta iniciativa

- Huecos de negocio (H9 SMTP, H14 deploy, DTE sandbox).
- Falta de API delete en un catalogo.
- Arbol de plan de cuentas que no es DataTable.

## Plan de correccion de errores

| Tipo | Ejemplo | Quien | Como |
|---|---|---|---|
| Regresion visual de fase | Filtro volvio arriba del titulo | Composer | Reabrir **solo** esa ruta; no relanzar F0-F8 |
| Regresion de negocio | Click detalle no carga items | Composer + skill modulo | Restaurar bloques items/adjuntos; test del modulo |
| Deuda conocida | Organigrama custom, arbol cuentas | No "arreglar" como C3 | Documentar excepcion en inventario |
| Token roto en dark | accent-soft ilegible | F0 hotfix | Cambiar token, no parche por pagina |
| Invento C11 | Banner nuevo "ayuda" | Rechazar en review | Reemplazar por C9 |

Flujo: QA anota ruta + codigo Desv (D-HTML, etc.). Composer no cierra la fase si queda D-* nuevo no listado como excepcion.

Reabrir: copiar el ID de fase + ruta + screenshot. No re-normalizar modulo vecino.

## Riesgos transversales

- Git anidado: commits de **codigo** front en `ERP/erp_front`. Este plan (docs/skill) vive en repo **Almahue**.
- `formExtra` sidebar en insumos: no convertirlo a below si el panel de stock es denso.
- Reporteria anidada en Sidebar: no aplanar en esta iniciativa (fuera de alcance menu).
- Caracteres en UI y docs: `-` y `>`, nunca raya larga ni flecha unicode.

## Primer paso para Composer 2.5

1. Leer skill `almahue-diseno` + este plan + estilo-actual.
2. Ejecutar **F0**.
3. Ejecutar **F1 Parametrizacion** empezando por `MockListPage` (verificar defaults) y `CatalogosPages` / bancos / monedas.
4. Actualizar inventario al cerrar F1.
5. Parar y reportar. No saltar a Ventas.
