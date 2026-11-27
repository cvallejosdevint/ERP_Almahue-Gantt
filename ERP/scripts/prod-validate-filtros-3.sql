SELECT COUNT(*) AS ramas FROM erp."RamaJerarquica";
SELECT codigo, nombre, activa FROM erp."RamaJerarquica" ORDER BY codigo;

SELECT COUNT(*) AS cargos FROM erp."CargoJerarquico";
SELECT nivel, COUNT(*) AS n FROM erp."CargoJerarquico" GROUP BY 1 ORDER BY 1;

SELECT
  COUNT(*) FILTER (WHERE "cargoJerarquicoId" IS NOT NULL) AS con_cargo,
  COUNT(*) AS usuarios
FROM erp."Usuario";

SELECT COUNT(*) AS solicitudes_reversa FROM erp."SolicitudReversaEdicion";
SELECT estado::text AS estado, COUNT(*) AS n
FROM erp."SolicitudReversaEdicion"
GROUP BY 1 ORDER BY 2 DESC;

SELECT COUNT(*) AS proformas FROM erp."ProformaContratista";
SELECT estado::text AS estado, COUNT(*) AS n
FROM erp."ProformaContratista"
GROUP BY 1 ORDER BY 2 DESC;

SELECT COUNT(*) AS asientos FROM erp."Asiento";
SELECT estado::text AS estado, COUNT(*) AS n FROM erp."Asiento" GROUP BY 1 ORDER BY 2 DESC;
SELECT tipo::text AS tipo, COUNT(*) AS n FROM erp."Asiento" GROUP BY 1 ORDER BY 2 DESC;

SELECT COUNT(*) AS historial FROM erp."HistorialDocumento";
SELECT entidad, COUNT(*) AS n
FROM erp."HistorialDocumento"
GROUP BY 1
ORDER BY 2 DESC
LIMIT 15;

SELECT COUNT(*) AS oc FROM erp."OrdenCompra";
SELECT estado::text AS estado, COUNT(*) AS n FROM erp."OrdenCompra" GROUP BY 1 ORDER BY 2 DESC;

SELECT COUNT(*) AS migrations FROM erp."_prisma_migrations";
