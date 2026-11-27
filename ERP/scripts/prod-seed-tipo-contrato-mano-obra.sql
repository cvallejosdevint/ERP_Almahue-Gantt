-- Tipo contable operativo MANO_OBRA para contratistas (ingreso diario / proformas).
-- Debe: gasto mano de obra / contratistas; Haber: proveedores; Admin: mismo gasto.

WITH cuentas AS (
  SELECT id, codigo, nombre, tipo, "requiereCc", "requiereArea", "requiereElemento", "empresaId"
  FROM erp."CuentaContable"
  WHERE activa = true AND "noImputable" = false
),
ranked AS (
  SELECT
    c."empresaId",
    (
      SELECT id FROM cuentas x
      WHERE x."empresaId" = c."empresaId"
      ORDER BY
        CASE
          WHEN x.nombre ~* 'mano de obra.*contratista|contratista.*mano de obra' THEN 0
          WHEN x.nombre ~* 'contratista' AND x.tipo = 'GASTO' THEN 1
          WHEN x.nombre ~* 'mano de obra' AND x.tipo = 'GASTO' THEN 2
          WHEN x.tipo = 'GASTO' THEN 3
          ELSE 9
        END,
        (CASE WHEN x."requiereCc" THEN 1 ELSE 0 END
          + CASE WHEN x."requiereArea" THEN 1 ELSE 0 END
          + CASE WHEN x."requiereElemento" THEN 1 ELSE 0 END),
        x.codigo
      LIMIT 1
    ) AS debe_id,
    (
      SELECT id FROM cuentas x
      WHERE x."empresaId" = c."empresaId"
      ORDER BY
        CASE
          WHEN x.codigo = '2-1-04-01-001' THEN 0
          WHEN x.nombre ~* 'proveedor' AND x.tipo = 'PASIVO' THEN 1
          WHEN x.codigo = '2-1-01-01' THEN 2
          WHEN x.tipo = 'PASIVO' THEN 3
          ELSE 9
        END,
        (CASE WHEN x."requiereCc" THEN 1 ELSE 0 END
          + CASE WHEN x."requiereArea" THEN 1 ELSE 0 END
          + CASE WHEN x."requiereElemento" THEN 1 ELSE 0 END),
        x.codigo
      LIMIT 1
    ) AS haber_id
  FROM (SELECT DISTINCT "empresaId" FROM cuentas) c
)
INSERT INTO erp."TipoContratoContratista" (
  id, codigo, nombre, "cuentaDebeId", "cuentaHaberId", "cuentaAdministracionId",
  activa, "empresaId", "createdAt", "updatedAt"
)
SELECT
  'TC-MO-' || r."empresaId",
  'MANO_OBRA',
  'Mano de obra contratista',
  r.debe_id,
  r.haber_id,
  r.debe_id,
  true,
  r."empresaId",
  NOW(),
  NOW()
FROM ranked r
WHERE r.debe_id IS NOT NULL
  AND r.haber_id IS NOT NULL
  AND NOT EXISTS (
    SELECT 1
    FROM erp."TipoContratoContratista" t
    WHERE t."empresaId" = r."empresaId" AND t.codigo = 'MANO_OBRA'
  );

SELECT
  t."empresaId",
  e."razonSocial",
  t.id,
  t.codigo,
  t.nombre,
  t.activa,
  d.codigo AS cuenta_debe,
  h.codigo AS cuenta_haber
FROM erp."TipoContratoContratista" t
JOIN erp."Empresa" e ON e.id = t."empresaId"
JOIN erp."CuentaContable" d ON d.id = t."cuentaDebeId"
JOIN erp."CuentaContable" h ON h.id = t."cuentaHaberId"
ORDER BY t."empresaId";
