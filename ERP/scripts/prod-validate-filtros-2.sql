SELECT tablename
FROM pg_tables
WHERE schemaname = 'erp'
  AND (
    tablename ILIKE '%reversa%'
    OR tablename ILIKE '%proforma%'
    OR tablename ILIKE '%rama%'
    OR tablename ILIKE '%asiento%'
    OR tablename ILIKE '%organ%'
    OR tablename ILIKE '%historial%'
    OR tablename ILIKE '%cargo%'
    OR tablename ILIKE '%orden%'
  )
ORDER BY 1;

SELECT column_name
FROM information_schema.columns
WHERE table_schema = 'erp' AND table_name = 'Asiento'
ORDER BY ordinal_position;

SELECT r.codigo, r.nombre, COUNT(c.id) AS cargos
FROM erp."RamaAprobacion" r
LEFT JOIN erp."CargoJerarquico" c ON c."ramaId" = r.id
GROUP BY r.id, r.codigo, r.nombre
ORDER BY r.codigo
LIMIT 20;
