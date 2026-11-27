SET search_path TO erp, public;

SELECT COUNT(*) AS migrations FROM erp."_prisma_migrations";

SELECT migration_name, finished_at IS NOT NULL AS ok
FROM erp."_prisma_migrations"
ORDER BY finished_at DESC NULLS LAST
LIMIT 10;

SELECT
  to_regclass('erp."SolicitudReversa"') AS solicitud_reversa,
  to_regclass('erp."HistorialDocumento"') AS historial_documento,
  to_regclass('erp."Asiento"') AS asiento,
  to_regclass('erp."CargoJerarquico"') AS cargo_jerarquico,
  to_regclass('erp."RamaOrganigrama"') AS rama_organigrama;

SELECT COUNT(*) AS asientos FROM erp."Asiento";
SELECT COUNT(*) AS solicitudes_reversa FROM erp."SolicitudReversa";
SELECT estado::text AS estado, COUNT(*) AS n
FROM erp."SolicitudReversa"
GROUP BY 1
ORDER BY 2 DESC;

SELECT COUNT(*) AS historial FROM erp."HistorialDocumento";
SELECT COUNT(*) AS ramas FROM erp."RamaOrganigrama";
SELECT COUNT(*) AS cargos FROM erp."CargoJerarquico";

SELECT
  COUNT(*) FILTER (WHERE "cargoJerarquicoId" IS NOT NULL) AS usuarios_con_cargo,
  COUNT(*) AS usuarios
FROM erp."Usuario";

SELECT COUNT(*) AS oc FROM erp."OrdenCompra";

SELECT estado::text AS estado, COUNT(*) AS n
FROM erp."Proforma"
GROUP BY 1
ORDER BY 2 DESC;

SELECT COUNT(*) AS asientos_con_tipo_doc
FROM erp."Asiento"
WHERE COALESCE("tipoDocumento", '') <> '';

SELECT "tipoDocumento", COUNT(*) AS n
FROM erp."Asiento"
WHERE COALESCE("tipoDocumento", '') <> ''
GROUP BY 1
ORDER BY 2 DESC
LIMIT 15;
