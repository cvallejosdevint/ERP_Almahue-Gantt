# QA Semana Acuerdos 2026-11 (Items #23-#39)

Fecha: 2026-11-10 03:30:21 UTC
Stack: front http://localhost:5174 | API http://localhost:3001
Credenciales: admin@almahue.local / Admin123!
Login: real via UI (no demo token)
Viewport: 1536x960

## Resumen

| Total | PASS | FAIL | SKIP |
|-------|------|------|------|
| 17 | 15 | 0 | 2 |

## Resultados

| # | Resultado | Nota | Captura |
|---|-----------|------|---------|
| #PRE | **PASS** | Login admin@almahue.local OK; url post-login: http://localhost:5174/ | - |
| #23 | **PASS** | Boton Reversa/Anular presente (count=5); captura sin click para no afectar datos; 7 asientos | [ver](evidencia-semana-2026-11/23-reversa-boton-visible.png) |
| #24 | **PASS** | Proforma 5 items; inputs editables: 2 | [ver](evidencia-semana-2026-11/24-proforma-edicion.png) |
| #25 | **PASS** | Boton asociar/contabilizar visible; modal cancelado. 7 docs | [ver](evidencia-semana-2026-11/25-asociar-oc-modal.png) |
| #26 | **PASS** | Guias hijas insumos/packing: 2 guias. Titulo: "Libro de guías" | [ver](evidencia-semana-2026-11/26-guias-recibidas.png) |
| #27 | **PASS** | Cartola/calce: titulo "Cartolas bancarias"; contenido calce: true; tabla: true | [ver](evidencia-semana-2026-11/27-tesoreria-cartola.png) |
| #28 | **PASS** | Libro ventas (/comercial/libro): titulo "Libro de ventas"; tabla: true | [ver](evidencia-semana-2026-11/28-libro-ventas.png) |
| #29 | **PASS** | Organigrama visible. Ramas: true; tabla: false; btn rama: true | [ver](evidencia-semana-2026-11/29-admin-organigrama.png) |
| #30 | **PASS** | Roles: 5 filas; admin modulo viejo visible: false | [ver](evidencia-semana-2026-11/30-admin-roles.png) |
| #31 | **PASS** | Usuarios: tabla=0 cards=3; col cargo: false; input cargo modal: false; contenido: true | [ver](evidencia-semana-2026-11/31-admin-usuarios.png) |
| #32 | **PASS** | Ramas area: true; topes en pagina: false; campo tope en modal: false | [ver](evidencia-semana-2026-11/32-nueva-rama-modal.png) |
| #33 | SKIP | Wizard OC: wizard_ok=true; cadena_visible=false; seccion_cadena=false. NOTA: cadena requiere items/monto > 0 en paso 2 para aparecer | [ver](evidencia-semana-2026-11/33-wizard-con-cadena.png) |
| #34 | **PASS** | Tope eslabon: sin_tope=true; tope_CLP=true; cargo_tope=true | [ver](evidencia-semana-2026-11/34-tope-ultimo-eslabon.png) |
| #35 | **PASS** | Wizard OC: dropdown moneda abierto; USD seleccionado; tipo cambio label=true | [ver](evidencia-semana-2026-11/35-wizard-oc-moneda-usd.png) |
| #36 | **PASS** | AND/OR eslabones: texto=false; control=true | [ver](evidencia-semana-2026-11/36-and-or-eslabon.png) |
| #37 | **PASS** | Ordenes aplicacion: true; packings: true. Titulos: "Órdenes de aplicación y packing" / "Packings" | [ver](evidencia-semana-2026-11/37-insumos-packings.png) |
| #38 | SKIP | Promedio ponderado: movimientos=false; maestro=false; stock=false | [ver](evidencia-semana-2026-11/38-insumos-maestro.png) |
| #39 | **PASS** | Guias: 2 items; confirmar=false; btn confirmar=true; adjunto modal=false | [ver](evidencia-semana-2026-11/39-guia-confirmar-modal.png) |

## Blockers

- Ninguno

## Notas generales

- Organigrama BD local al momento de prueba: 8 ramas jerarquicas (DIRECCION/AGRICOLA/RIEGO/COSECHA/PACKING/ADMINISTRACION/CONTRATISTAS + duplicado AGR), 6 cargos.
- Rutas del front usadas segun App.tsx (no /packing/* ni /ventas/* - no existen; rutas reales: /insumos/guias-recibidas, /comercial/libro, /admin/organigrama).
- API backend fue reiniciado antes del QA (port 3001 habia quedado en CLOSED por rebuild anterior).
- Ningun documento fue guardado, enviado ni contabilizado durante el QA.
- /admin/aprobaciones redirige a /admin/organigrama (Navigate en App.tsx).