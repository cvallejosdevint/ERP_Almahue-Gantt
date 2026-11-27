import { PrismaClient } from '@prisma/client';

const p = new PrismaClient();
const empId = 'EMP-EXPORT';

const emp = await p.empresa.findUnique({
  where: { id: empId },
  select: {
    vbReversaContratistasUsuarioId: true,
    vbReversaContabilidadUsuarioId: true,
    vbReaperturaInsumosUsuarioId: true,
  },
});
const periodos = await p.periodoContable.findMany({
  where: { empresaId: empId },
  select: { id: true, codigo: true, estado: true },
  orderBy: { codigo: 'desc' },
  take: 10,
});
const cierres = await p.periodoCierreContratista.findMany({
  where: { empresaId: empId, cerrado: true },
  select: { periodo: true, cerrado: true },
  take: 8,
});
const sols = await p.solicitudReaperturaModulo.findMany({
  where: {
    empresaId: empId,
    estado: { in: ['PENDIENTE', 'PENDIENTE_EJECUCION', 'VB_JEFATURA'] },
  },
  select: { id: true, periodo: true, estado: true, modulo: true },
});
console.log(JSON.stringify({ emp, periodos, cierres, sols }, null, 2));
await p.$disconnect();