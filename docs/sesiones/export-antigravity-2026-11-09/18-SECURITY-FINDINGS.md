# Security review · [Security review](551f82d8-4ca5-422e-9f31-01376a94a08e)

**3 Critical** (tenant isolation en organigrama fase 2). C2 workflowConfig OK.

| ID | Issue | Fix requerido |
|---|---|---|
| S1 | `miembroIds` > `updateMany` sin `empresaId` | Filtrar usuarios por tenant |
| S2 | `padreCargoId` / `ramaId` del DTO sin check tenant | Validar mismo `empresaId` |
| S3 | `derivarDesdeCargo` sin filtro empresa | Scope por `empresaId` del request |

Estado: fix despachado.
