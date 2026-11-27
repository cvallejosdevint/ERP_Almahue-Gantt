INSERT INTO erp."PeriodoContable" (id, "empresaId", codigo, anio, mes, estado, "fechaDesde", "fechaHasta", "createdAt", "updatedAt")
SELECT
  'PER-EXPORT-2026-07',
  'EMP-EXPORT',
  '2026-07',
  2026,
  7,
  'CERRADO',
  '2026-07-01'::date,
  '2026-07-31'::date,
  NOW(),
  NOW()
WHERE NOT EXISTS (
  SELECT 1 FROM erp."PeriodoContable" WHERE "empresaId" = 'EMP-EXPORT' AND codigo = '2026-07'
);

UPDATE erp."PeriodoContable"
SET estado = 'CERRADO'
WHERE "empresaId" = 'EMP-EXPORT' AND codigo = '2026-07';