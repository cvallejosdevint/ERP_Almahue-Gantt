# Guía de recorrido - filtros + acuerdos testeados (10/11/2026)

URL prod: http://45.7.229.46/almahue-erp/  
Login demo: `admin@almahue.local` / `Admin123!` (re-login tras el deploy).

Documento de estados: https://docs.google.com/document/d/14guwdS-lEtpr9ttd4Mmyh4wVF-AaNklY/edit

---

## A. Cómo mostrar solo «testeado y listo»

1. Abre el informe unificado en Drive (link arriba).
2. `Ctrl+F` y busca exactamente: `testeado y listo`.
3. En el **detalle por día**, los badges verdes `[#N - testeado y listo]` son los cerrados en QA.
4. En la **tabla checklist** (inicio del doc), la columna de estado en verde marca los mismos ítems.
5. Hoy hay **17** en detalle (#23 a #39). La tabla puede mostrar 14 filas si alguna fila aún no sincronizó el estado; el detalle manda.

Lista corta para presentar:

| # | Acuerdo |
|---|---|
| 23 | No reabrir periodo desde Traspaso |
| 24 | Wizard reversa: motivo + 2 VºBº (sin clave directa) |
| 25 | Proformas filtradas por mes exacto |
| 26 | Libro compras: Contabilizar solo con OC/Proforma |
| 27 | Hijas insumos: solo última guía ajusta madre |
| 28 | Calce guías por código maestro |
| 29-36 | Organigrama / escalas / topes / OR-AND |
| 37-39 | Recetas packing / consumo valorizado / stock al confirmar |

---

## B. Recorrido en el ERP (orden sugerido)

No guardes ni contabilices: solo navega y filtra.

### 1. Contabilidad › Comprobantes / asientos
- Abre **Filtros**.
- **Tipo doc** debe ser dropdown con búsqueda (no caja de texto).
- Prueba Estado / Periodo / Ver en la barra.

### 2. Contabilidad › Solicitudes de reversa (#24)
- Presets Todas / Pendientes / Aprobadas en la barra.
- Filtro de módulo en la barra (no duplicar estado en «Más filtros»).

### 3. Contratistas › Proformas (#25)
- Filtra por mes exacto del periodo de sesión.
- No deben aparecer meses anteriores «arrastrados».

### 4. Contratistas › Traspaso (#23)
- Confirma que no hay acción de «reabrir periodo» contable desde aquí.
- Correcciones nacen desde la proforma / wizard de reversa.

### 5. Compras › Libro de compras (#26)
- Documento sin OC/Proforma: sin botón Contabilizar.
- Emisión / vencimiento: filtros de fecha (rango).

### 6. Compras › Aprobaciones OC
- Estado de bandeja: Pendiente / Firmado / Aprobada / Rechazada.

### 7. Compras › Notas de cobro
- Tipo / Estado en barra; monto filtra por total real.

### 8. Insumos › Órdenes / Guías / Aplicación (#27 #28)
- Fecha con calendario.
- Bodega / cuartel como select con búsqueda donde aplique.
- Recepción: calce por código maestro; hijas no mueven saldo madre salvo última guía.

### 9. Tesorería › Pagos / Cartola / Flujo de caja
- Pagos: Tipo / Estado / Moneda en barra.
- Cartola: banco/moneda/estado en barra (sin duplicar en Más filtros).
- Flujo: filtro Moneda / Periodo reales (no el texto «busqueda»).

### 10. Admin › Usuarios / Organigrama (#29-36)
- Ramas y cargos con niveles 1-4 y subrangos 3.1.
- Topes CLP/USD/Yuan y modalidad OR/AND.

### 11. Auditorías (Contabilidad / Contratistas / Insumos)
- Desde / Hasta + Entidad / Acción como select.
- Eventos de reversa/ajuste con Antes | Después cuando existan.

---

## C. Deploy y BD (hecho 10/11)

- Health API: 200
- Sin token en grupos-aprobacion: 401 (ruta viva)
- Migraciones aplicadas: 148 (última `20261110120000_rama_padre_topes_suplencia`)
- Organigrama en prod: 7 ramas, 16 cargos, 12/12 usuarios con cargo
- Datos operativos en esta BD: 0 asientos, 0 OC, 0 proformas, 0 solicitudes de reversa (schema OK, sin volumen de prueba)

Si necesitas datos para demo de asientos/Tipo doc, hay que cargar o seedear documentos en ese tenant (no se hizo seed destructivo).
