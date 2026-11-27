# DB review organigrama · [Revisar migración](25134d6f-7359-47a8-87a3-d08f46781abb)

**0 Critical, 3 High.** Migración no fallará al deploy.

| ID | Hallazgo | Acción |
|---|---|---|
| H1 | Falta índice `CargoJerarquicoMiembro.usuarioId` | **Parcheado** en schema + `20261109220000_.../migration.sql` (+ índice `Usuario.cargoJerarquicoId`) |
| H2 | `empresaId` denormalizado en miembro sin CHECK cruzado | Servicio: copiar siempre desde cargo padre (fase 2) |
| H3 | Doble vía `Usuario.cargoJerarquicoId` vs M:N | Fuente de verdad = M:N; FK usuario en misma TX (fase 2) |
