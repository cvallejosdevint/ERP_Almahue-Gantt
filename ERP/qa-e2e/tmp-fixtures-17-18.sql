UPDATE erp."Empresa"
SET "vbReversaContratistasUsuarioId" = 'U-EX-BRUNO'
WHERE id = 'EMP-EXPORT';

INSERT INTO erp."PeriodoCierreContratista" (id, "empresaId", periodo, cerrado, glosa, "createdAt", "updatedAt")
VALUES
  ('QA-P17-07', 'EMP-EXPORT', '2026-07', true, 'QA fixture P-17', NOW(), NOW()),
  ('QA-P17-08', 'EMP-EXPORT', '2026-08', true, 'QA fixture P-17', NOW(), NOW()),
  ('QA-P17-09', 'EMP-EXPORT', '2026-09', true, 'QA fixture P-17', NOW(), NOW()),
  ('QA-P17-10', 'EMP-EXPORT', '2026-10', true, 'QA fixture P-17', NOW(), NOW())
ON CONFLICT ("empresaId", periodo) DO UPDATE SET cerrado = true;

UPDATE erp."PeriodoContable"
SET estado = 'CERRADO'
WHERE "empresaId" = 'EMP-EXPORT' AND codigo = '2026-07';

UPDATE erp."SolicitudReaperturaModulo"
SET estado = 'RECHAZADA', "motivoRechazo" = 'QA retest cleanup'
WHERE "empresaId" = 'EMP-EXPORT'
  AND periodo IN ('2026-07', '2026-08', '2026-09', '2026-10')
  AND estado IN ('PENDIENTE', 'PENDIENTE_EJECUCION', 'VB_JEFATURA');