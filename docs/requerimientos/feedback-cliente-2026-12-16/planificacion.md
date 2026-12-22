# Plan de implementacion - feedback 15-16/12 + respuestas 17/12

**Jerarquia:** transcripcion 18/12 (Fran / MJ / Agustin) > briefing cadena-por-rol 18/12 > PDF 16/12 (semilla de montos y tipos de documento, no motor por area). Carlos/Sergio en sala = hipotesis. [`preguntas.md`](preguntas.md).

**Backlog vivo 22/12** (abiertos + hechos prod + PTT Mari): [`../pendientes-cliente-2026-12-22.md`](../pendientes-cliente-2026-12-22.md). Este archivo sigue siendo el plan de **releases**, no la lista del dia.

**Como se suelta:** un **release por concepto**. No mezclar GoSocket con aprobaciones ni con copiar empresas.

---

## Release G - GoSocket acuses (prioridad 1)

El resto espera este corte si hay que elegir.

| Id | Que | Listo cuando |
|---|---|---|
| G-1 | Orden **32 ERM** > **30 ARR** > **33 ACD**. No partir en 30. El **34** es tacito (SII); el ERP solo avisa dias | El API y la UI siguen ese orden. Rechazo 31 bloquea ERM y ACD |
| G-2 | Postman del flujo (PDF Pablo) | Coleccion B3=32, B4=30, B5=33. PDF/eml/tabla en esta carpeta |
| G-3 | En el **listado de recepciones**: aviso de dias restantes (tope 8 ACD) | Visible en la grilla |
| G-4 | Solo acciones segun estado del documento | No mostrar 30 si falta 32 |

---

## Release 0 - Usuarios huerfanos

| Id | Que |
|---|---|
| U-1 | Borrar Bastian Bozo en prueba (sin historial) |
| U-2 | En uso real: desactivar aunque no tenga rama. No eliminar |

---

## Release A - Aprobaciones (cadena por rol, 18/12)

**Motor:** cadena **lineal por rol**. El organigrama es informativo (jefaturas visibles, cargo opcional). El PDF 16/12 y la maqueta HTML de area+reglas quedan **SUPERSEDIDOS** como motor; los montos del PDF (jefe 1M, OC doble desde 5M, gerencia 300M, OA 2M, pago 3M, ajuste 500k) son semilla editable.

Un usuario = **un rol** = una cadena hogar. Si necesita otra, se le cambia el rol.

Alta de cadena: elijo el **rol eslabon base** > se crea. Luego agrego eslabones: otro **rol**, o **una cadena ya creada** (se pinta agrupada en una card; anidacion N, sin ciclos). El motor aplana el arbol. Quien crea no firma (eslabon 0). ROL-1 Administrador entra (ultimo eslabon tipico) y **sigue sin firmar**.

Un PIN: Mi Perfil. No hay PIN aparte. No hay "solicitud de compra": solo **OC** en el motor vivo (D4). OV no se reabre.

Topes: conceptos filtrados por **accesos del rol**, monto por moneda (CLP/USD/CNY). Si el rol no tiene tesoreria, no ve tope de pago.

| Id | Que |
|---|---|
| A-1 | Cadena = lista ordenada de roles. Eslabon = rol u otra cadena (card). Flatten sin ciclos. Organigrama deja de escribir escalas |
| A-2 | Ficha usuario: rol obligatorio **antes** de jefe. Jefatura = usuarios del siguiente eslabon aplanado. Relevos desde-hasta + motivo. Panel lectura: una cadena, eslabones, topes del rol |
| A-3 | Topes en el rol (concepto x moneda), no regla documento+area. Semilla numerica del PDF |
| A-4 | OC primero. Preview: default jefe o suplente vigente. Dropdown si hay mas de 5 del siguiente eslabon. Quien crea no firma. Admin no firma. Recalculo si sube el monto |
| A-5 | Relevos (`DelegacionAprobacion`). Derivar/backup del PDF se relee contra la transcripcion 18/12 |
| A-6 | OA, proforma, pago, NC, ajuste: misma forma de dato **despues** de OC (A-6 diferido) |
| A-7 | Reportes del PDF en **Administracion > Control de aprobaciones**. Organigrama no es el lugar |

---

## Release C - Copiar / traspasar (cualquier maestro)

| Id | Que |
|---|---|
| C-0 | Boton **Traspasar a otra empresa** solo si el usuario tiene **mas de una** empresa. Si tiene una, no se muestra. Destino: solo empresas a las que tiene acceso |
| C-1 | Flujo: 1) lista con check de que copiar 2) resumen de lo elegido con correlativo ya corregido 3) se puede editar codigo o nombre 4) confirmar |
| C-2 | Columna **Multiempresa**: en que empresas existe el registro |
| C-3 | Plan de cuentas y elementos: se copia **cuando se pida** (este flujo) |
| C-4 | Cliente/proveedor: nace en una; se puede trasladar con el mismo flujo |
| C-5 | Articulos: no se copian por defecto; cada empresa los crea |
| C-6 | Bancos: no se traspasan (16/12). Completar cuenta contable demo y marcar cuales avisar al cliente |
| C-7 | Centros de costo: nomenclatura por empresa; el correlativo se corrige en el paso 2 |

---

## Release M - Unidades de medida

| Id | Que |
|---|---|
| M-1 | Codigo numerico **el mismo en todas** las empresas |
| M-2 | Corregir las viejas (GR, CA, etc.) a correlativo numerico |
| M-3 | No borrar si hay historial: desactivar. Plantilla / exportar / importar como 16/12 |

---

## Release E - Correos

| Id | Que |
|---|---|
| E-1 | Cada envio: destinatario (proveedor/contratista) marcado; copia a quien envia desmarcada; se puede cambiar |
| E-2 | Alta de usuario: clave temporal por correo (este release, no mezclar con G ni A) |

---

## Release X - No entra

* Reportabilidad / viaje diciembre: no es codigo.
* Orden de menu: esperar documento del cliente.
* Planilla Google: dueña Maria Jesus; la armamos nosotros. Export 18/12 401 (sin sesion Google usable). Contraste en [`planilla-2026-12-18.csv`](planilla-2026-12-18.csv).

---

## Orden de releases

1. **G GoSocket 32** (prioridad dicha 17/12). PDF/eml de Pablo en esta carpeta.
2. **0** Bastian / desactivar sin rama.
3. **A** cadena por rol (OC) + anidacion N + topes por accesos. Proforma/NC/OA/pago/ajuste diferidos.
4. **C** traspaso (regla de visibilidad por empresas del usuario).
5. **M** unidades.
6. **E** correos.

Prueba en base de prueba. No seed prod. No `migrate deploy` a ciegas.
