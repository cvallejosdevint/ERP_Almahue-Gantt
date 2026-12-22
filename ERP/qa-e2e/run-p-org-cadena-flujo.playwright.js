/**
 * Suite E2E cadena Comex: preview 1/2/3 eslabones + envio y firmas con PIN.
 */
const {
  DEFAULT_BASE,
  PIN,
  login,
  shot,
  previewCadenaCompras,
  resumenCadenaApi,
  enviarOcComex,
  avanzarCadenaHastaAprobado,
  contarFirmasAprobacionOc,
  findRamaId,
} = require('./p-org-helpers');

module.exports = async function runPOrgCadenaFlujo(page, opts = {}) {
  const BASE = opts.base || DEFAULT_BASE;
  const STAMP = opts.stamp || new Date().toISOString().slice(0, 10);
  const TAG = `QA-E2E-P-ORG-CAD-${STAMP}`;
  // CORTE 2026-12: motor vivo = Admin > Cadenas por rol. Este harness asume usuarios en eslabon (organigrama/packing).
  if (!opts.forceLegacyUsuarioEslabon) {
    const skip = {
      id: 'P-ORG-CAD-SKIP',
      result: 'SKIP',
      detalle: 'Cadena viva = rol (Admin > Cadenas). No usuarios en eslabon. Usar run-cadena-por-rol-e2e.mjs',
    };
    if (opts.log !== false) console.log(`[SKIP] ${skip.id}: ${skip.detalle}`);
    return { results: [skip], tag: TAG, base: BASE };
  }

  /** @type {{id:string,result:string,detalle:string,evidencia?:string}[]} */
  const results = [];
  const record = (id, result, detalle, evidencia) => {
    results.push({ id, result, detalle, evidencia });
    if (opts.log !== false) console.log(`[${result}] ${id}: ${detalle}`);
  };

  const FLUJOS = [
    {
      id: 'P-ORG-CAD-1',
      neto: 400_000,
      esperadoPasos: 1,
      aprobadores: ['pia'],
      desc: 'Un solo eslabon (jefe Comex)',
    },
    {
      id: 'P-ORG-CAD-2',
      neto: 2_000_000,
      esperadoPasos: 2,
      aprobadores: ['pia', 'martin'],
      desc: 'Dos eslabones (Comex + gerencia comercial)',
    },
    {
      id: 'P-ORG-CAD-3',
      neto: 12_000_000,
      esperadoPasos: 2,
      minFirmas: 2,
      aprobadores: ['pia', 'martin', 'gg'],
      desc: 'Monto alto; tercer eslabon si parametrizacion lo exige',
    },
  ];

  await login(page, 'bastian', BASE);
  const ramaComex = await findRamaId(page, /comercio exterior|comex/i);

  for (const f of FLUJOS) {
    try {
      const prev = await previewCadenaCompras(page, { monto: f.neto, ramaDocumentoId: ramaComex });
      const res = resumenCadenaApi(prev.data);
      if (!prev.ok || res.pasos < 1) {
        record(f.id, 'BLOCKED', `Preview API fallo (status=${prev.status}) o sin pasos`);
        continue;
      }
      const glosa = `${TAG}-${f.id}-${f.neto}`;
      const folio = await enviarOcComex(page, BASE, { glosa, neto: f.neto });
      const evEnvio = await shot(page, STAMP, f.id.toLowerCase(), 'enviada');
      if (!folio) {
        record(f.id, 'FAIL', `No se obtuvo folio OC tras enviar (${f.neto} CLP)`, evEnvio);
        continue;
      }
      const { firmas, estado } = await avanzarCadenaHastaAprobado(page, BASE, folio, f.aprobadores);
      const evFin = await shot(page, STAMP, f.id.toLowerCase(), 'tras-firmas');
      const firmasBd = await contarFirmasAprobacionOc(page, folio);

      const pasosOk = f.id === 'P-ORG-CAD-3'
        ? res.pasos >= f.esperadoPasos
        : res.pasos === f.esperadoPasos;
      const minFirmas = f.minFirmas ?? f.aprobadores.length;
      const firmasOk = firmas >= Math.min(minFirmas, res.pasos) && estado === 'APROBADO';

      if (pasosOk && firmasOk) {
        record(
          f.id,
          'PASS',
          `${folio} ${f.neto}: preview ${res.pasos} paso(s) [${res.texto}] | firmas UI=${firmas} BD=${firmasBd} | estado=${estado}`,
          `${evEnvio}, ${evFin}`,
        );
      } else if (estado === 'APROBADO' && firmas >= 1) {
        record(
          f.id,
          'PARTIAL',
          `${folio}: aprobada con ${firmas} firma(s) pero preview=${res.pasos} pasos (esperado ${f.esperadoPasos}). Cadena: ${res.texto}`,
          `${evEnvio}, ${evFin}`,
        );
      } else {
        record(
          f.id,
          'FAIL',
          `${folio}: pasos=${res.pasos} firmas=${firmas} estado=${estado} preview=${res.texto}`,
          `${evEnvio}, ${evFin}`,
        );
      }
      await login(page, 'bastian', BASE);
    } catch (e) {
      record(f.id, 'BLOCKED', String(e));
    }
  }

  const summary = {
    pass: results.filter((r) => r.result === 'PASS').length,
    fail: results.filter((r) => r.result === 'FAIL').length,
    blocked: results.filter((r) => r.result === 'BLOCKED').length,
    partial: results.filter((r) => r.result === 'PARTIAL').length,
  };

  return { stamp: STAMP, base: BASE, results, summary, tag: TAG, pin: PIN };
};