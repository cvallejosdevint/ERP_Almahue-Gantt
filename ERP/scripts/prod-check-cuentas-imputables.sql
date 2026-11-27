SELECT COUNT(*) AS cuentas_imputables
FROM erp."CuentaContable"
WHERE "empresaId" = 'EMP-1' AND activa = true AND "noImputable" = false;

SELECT id, codigo, nombre
FROM erp."CuentaContable"
WHERE "empresaId" = 'EMP-1' AND activa = true AND "noImputable" = false
ORDER BY codigo
LIMIT 20;
