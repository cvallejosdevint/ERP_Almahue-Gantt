SELECT id, "razonSocial", rut FROM erp."Empresa" ORDER BY id;

SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'erp'
  AND (table_name ILIKE '%Rama%' OR table_name ILIKE '%Cargo%' OR table_name ILIKE '%Organigrama%')
ORDER BY 1;

SELECT id, email, nombre, activo, "empresaId", "jefeId"
FROM erp."Usuario"
ORDER BY "empresaId", nombre;

SELECT u.id, u.nombre, u.email, j.nombre AS jefe, u."empresaId"
FROM erp."Usuario" u
LEFT JOIN erp."Usuario" j ON j.id = u."jefeId"
ORDER BY COALESCE(u."jefeId", u.id), u.nombre;
