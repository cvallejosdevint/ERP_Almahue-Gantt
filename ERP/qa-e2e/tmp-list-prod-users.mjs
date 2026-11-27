const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
(async () => {
  const empresas = await p.empresa.findMany({ select: { id: true, razonSocial: true } });
  const users = await p.usuario.findMany({
    where: { activo: true },
    select: { id: true, email: true, nombre: true, empresaId: true },
    orderBy: { email: 'asc' },
    take: 120,
  });
  console.log(JSON.stringify({ empresas, users }, null, 2));
  await p.$disconnect();
})().catch(async (e) => {
  console.error(e);
  await p.$disconnect();
  process.exit(1);
});
