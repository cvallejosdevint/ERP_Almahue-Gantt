UPDATE erp."RamaJerarquica" h
SET "padreRamaId" = p.id
FROM erp."RamaJerarquica" p
WHERE h."padreRamaId" IS NULL
  AND h.nivel >= 3
  AND p.nivel = 2
  AND p.codigo = 'AGRICOLA'
  AND h."empresaId" = p."empresaId"
  AND (h.codigo IN ('RIEGO', 'COSECHA', 'RIE', 'COS') OR h.nombre ILIKE '%riego%' OR h.nombre ILIKE '%cosecha%');

SELECT codigo, nombre, nivel, "padreRamaId"
FROM erp."RamaJerarquica"
ORDER BY nivel, codigo;
