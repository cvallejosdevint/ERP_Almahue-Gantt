import { PrismaClient } from '@prisma/client';

const p = new PrismaClient();
const empId = 'EMP-EXPORT';

// Bruno Lagos = designado reapertura CTR (plan P-17)
await p.empresa.update({
  where: { id: empId },
  data: { vbReversaContratistasUsuarioId: 'U-EX-BRUNO' },
});

const periodosFixture = ['2026-08', '2026-09', '2026-10', '2026-07'];
for (const periodo of periodosFixture) {
  await p.periodoCierreContratista.upsert({
    where: { empresaId_periodo: { empresaId: empId, periodo } },
    create: {
      empresaId: empId,
      periodo,
      cerrado: true,
      glosa: `QA fixture P-17 retest ${periodo}`,
    },
    update: { cerrado: true },
  });
}

// Periodo contable desechable CERRADO para P-18 (CU-12 gris)
const perCerr = await p.periodoContable.findFirst({
  where: { empresaId: empId, codigo: '2026-07' },
});
if (perCerr) {
  await p.periodoContable.update({
    where: { id: perCerr.id },
    data: { estado: 'CERRADO' },
  });
}

// Limpiar solicitudes activas en periodos de prueba (no ejecutar reabrir)
await p.solicitudReaperturaModulo.updateMany({
  where: {
    empresaId: empId,
    periodo: { in: periodosFixture },
    estado: { in: ['PENDIENTE', 'PENDIENTE_EJECUCION', 'VB_JEFATURA'] },
  },
  data: { estado: 'RECHAZADA', motivoRechazo: 'QA retest cleanup' },
});

console.log('fixtures OK: Bruno designado, CTR cerrado 07-10, contable 2026-07 CERRADO');
await p.$disconnect();