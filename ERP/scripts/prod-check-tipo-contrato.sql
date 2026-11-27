SELECT e.id, e."razonSocial"
FROM erp."Empresa" e
ORDER BY e."razonSocial";

SELECT
  t."empresaId",
  e."razonSocial",
  t.id,
  t.codigo,
  t.nombre,
  t.activa
FROM erp."TipoContratoContratista" t
JOIN erp."Empresa" e ON e.id = t."empresaId"
ORDER BY e."razonSocial", t.codigo;

SELECT
  u.email,
  u.nombre,
  u."empresaId",
  e."razonSocial" AS empresa_primaria
FROM erp."Usuario" u
LEFT JOIN erp."Empresa" e ON e.id = u."empresaId"
WHERE u.email ILIKE '%maria%' OR u.nombre ILIKE '%maria%jesus%' OR u.nombre ILIKE '%maría%jesús%'
ORDER BY u.email;
