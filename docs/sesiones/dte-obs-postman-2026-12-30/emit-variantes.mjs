/**
 * Emite factura 33 ALM sandbox, una variante por POST. No imprime secretos.
 * Uso: node emit-variantes.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = __dirname;
const ENV_PATH = 'E:/source/repos/billing-gateway/.env';
const BASE = 'https://developers-sbx.gosocket.net/api/v1';
const BILLER = 'eda79c0c-8771-4a84-8c95-ef700ecc67c9';
const MAPPING = '11111111-1111-1111-1111-111111111111';
const SENDER = '77032639-7';

function loadEnv(file) {
  const out = {};
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf('=');
    if (i < 0) continue;
    out[t.slice(0, i)] = t.slice(i + 1);
  }
  return out;
}

const env = loadEnv(ENV_PATH);
const user = env.GOSOCKET_API_USER_ALMAHUE_EMP_SERVICES;
const pass = env.GOSOCKET_API_PASSWORD_ALMAHUE_EMP_SERVICES;
if (!user || !pass) {
  console.error('Faltan credenciales ALM en .env (nombres de keys, no valores)');
  process.exit(1);
}
const auth = 'Basic ' + Buffer.from(`${user}:${pass}`, 'utf8').toString('base64');

function xmlEsc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function baseGuf({ id, interno, extrasIdDoc, extrasEncabezado, afterDocumento }) {
  return [
    "<?xml version='1.0' encoding='ISO-8859-1'?>",
    "<DTE version='1.0'>",
    `<Documento ID='${id}'>`,
    '<Encabezado>',
    '<IdDoc>',
    '<Tipo>33</Tipo>',
    `<NumeroInterno>${xmlEsc(interno)}</NumeroInterno>`,
    '<FechaEmis>2026-12-30</FechaEmis>',
    '<FormaPago>1</FormaPago>',
    extrasIdDoc || '',
    '</IdDoc>',
    '<Emisor>',
    '<IDEmisor>77032639-7</IDEmisor>',
    '<RUTEmisor>77032639-7</RUTEmisor>',
    '<NmbEmisor>ALM SERVICES SPA</NmbEmisor>',
    '<RznSoc>ALM SERVICES SPA</RznSoc>',
    '<NombreEmisor><PrimerNombre>Servicios logisticos</PrimerNombre></NombreEmisor>',
    '<GiroEmis>Servicios logisticos</GiroEmis>',
    '<Acteco>016100</Acteco>',
    "<ExtraInfoEmisor name='Acteco'>016100</ExtraInfoEmisor>",
    '<DomFiscal><Calle>Av. Logistica 845, Modulo B</Calle><Municipio>Renca</Municipio><Ciudad>Santiago</Ciudad></DomFiscal>',
    '</Emisor>',
    '<Receptor>',
    '<IDReceptor>77032638-9</IDReceptor>',
    '<RUTRecep>77032638-9</RUTRecep>',
    '<DocRecep><NroDocRecep>77032638-9</NroDocRecep></DocRecep>',
    '<NmbRecep>ALMAHUE EXPORT SPA</NmbRecep>',
    '<RznSocRecep>ALMAHUE EXPORT SPA</RznSocRecep>',
    '<NombreRecep><PrimerNombre>Exportacion agricola</PrimerNombre></NombreRecep>',
    '<GiroRecep>Exportacion agricola</GiroRecep>',
    '<DomFiscalRcp><Calle>Camino Fundo El Maiten 1200</Calle><Ciudad>San Fernando</Ciudad><Municipio>San Fernando</Municipio></DomFiscalRcp>',
    '<LugarRecep><Calle>Camino Fundo El Maiten 1200</Calle><Ciudad>San Fernando</Ciudad><Municipio>San Fernando</Municipio></LugarRecep>',
    '<DirRecep>Camino Fundo El Maiten 1200</DirRecep>',
    '<CmnaRecep>San Fernando</CmnaRecep>',
    '<CiudadRecep>San Fernando</CiudadRecep>',
    '</Receptor>',
    '<Totales>',
    '<SubTotal>1000</SubTotal><MntNeto>1000</MntNeto><MntBase>1000</MntBase>',
    '<TasaImp>19</TasaImp><TasaIVA>19</TasaIVA>',
    '<MntImp>190</MntImp><MontoImp>190</MontoImp><IVA>190</IVA>',
    '<MntTotal>1190</MntTotal><VlrPagar>1190</VlrPagar>',
    "<ExtraInfoTotal name='MntNeto'>1000</ExtraInfoTotal>",
    "<ExtraInfoTotal name='MntTotal'>1190</ExtraInfoTotal>",
    "<ExtraInfoTotal name='TasaIVA'>19</ExtraInfoTotal>",
    "<ExtraInfoTotal name='IVA'>190</ExtraInfoTotal>",
    "<ExtraInfoTotal name='IVAProp'>190</ExtraInfoTotal>",
    '</Totales>',
    "<ExtraInfoDoc name='TipoDTE'>33</ExtraInfoDoc>",
    "<ExtraInfoDoc name='NmbDTE'>FACTURA ELECTRONICA</ExtraInfoDoc>",
    "<ExtraInfoDoc name='NmbDTEEn'>ELECTRONIC INVOICE</ExtraInfoDoc>",
    extrasEncabezado || '',
    '</Encabezado>',
    '<Detalle>',
    '<NroLinDet>1</NroLinDet>',
    '<CdgItem><TpoCodigo>INT1</TpoCodigo><VlrCodigo>QA-OBS</VlrCodigo></CdgItem>',
    '<NmbItem>Item QA observaciones PDF</NmbItem>',
    '<DscComercial>Item QA observaciones PDF</DscComercial>',
    '<QtyItem>1</QtyItem><UnmdItem>UN</UnmdItem>',
    '<PrcItem>1000</PrcItem><PrcBrutoItem>1000</PrcBrutoItem>',
    '<MontoItem>1000</MontoItem><MontoNetoItem>1000</MontoNetoItem><MontoTotalItem>1000</MontoTotalItem>',
    '</Detalle>',
    '<CAE><NroResolucion>0</NroResolucion><FechaResolucion>2020-02-14</FechaResolucion></CAE>',
    '</Documento>',
    afterDocumento || '',
    '</DTE>',
  ].join('');
}

function variants() {
  const stamp = '20261230';
  const A = `VARA-campoString-Observaciones-${stamp}`;
  const B = `VARB-campoString-OBSERVACIONES-${stamp}`;
  const C = `VARC-campoString-Observacion-${stamp}`;
  const D = `VARD-ExtraInfoDoc-IdDoc-Observaciones-${stamp}`;
  const E = `VARE-dte-Personalizados-Observaciones-${stamp}`;
  const F = `VARF-campoString-solo-sin-DocPers-${stamp}`;
  return [
    {
      id: 'A',
      desc: 'Solo Personalizados campoString name=Observaciones (Pablo), sin ExtraInfoDoc',
      texto: A,
      build(interno, dteId) {
        const t = xmlEsc(A);
        return baseGuf({
          id: dteId,
          interno,
          afterDocumento: `<Personalizados><DocPersonalizado dteID='${dteId}'><campoString name='Observaciones'>${t}</campoString></DocPersonalizado></Personalizados>`,
        });
      },
    },
    {
      id: 'B',
      desc: 'campoString name=OBSERVACIONES',
      texto: B,
      build(interno, dteId) {
        const t = xmlEsc(B);
        return baseGuf({
          id: dteId,
          interno,
          afterDocumento: `<Personalizados><DocPersonalizado dteID='${dteId}'><campoString name='OBSERVACIONES'>${t}</campoString></DocPersonalizado></Personalizados>`,
        });
      },
    },
    {
      id: 'C',
      desc: 'campoString name=Observacion',
      texto: C,
      build(interno, dteId) {
        const t = xmlEsc(C);
        return baseGuf({
          id: dteId,
          interno,
          afterDocumento: `<Personalizados><DocPersonalizado dteID='${dteId}'><campoString name='Observacion'>${t}</campoString></DocPersonalizado></Personalizados>`,
        });
      },
    },
    {
      id: 'D',
      desc: 'ExtraInfoDoc solo en IdDoc name=Observaciones (plantilla GUF Chile pack)',
      texto: D,
      build(interno, dteId) {
        const t = xmlEsc(D);
        return baseGuf({
          id: dteId,
          interno,
          extrasIdDoc: `<ExtraInfoDoc name='Observaciones'>${t}</ExtraInfoDoc>`,
        });
      },
    },
    {
      id: 'E',
      desc: 'dte:Personalizados + DocPersonalizado sin dteID',
      texto: E,
      build(interno, dteId) {
        const t = xmlEsc(E);
        return baseGuf({
          id: dteId,
          interno,
          afterDocumento: `<dte:Personalizados xmlns:dte='http://www.sii.cl/SiiDte'><dte:DocPersonalizado><dte:campoString name='Observaciones'>${t}</dte:campoString></dte:DocPersonalizado></dte:Personalizados>`,
        });
      },
    },
    {
      id: 'F',
      desc: 'campoString suelto (xpath stills: personalizado name Observaciones, sin ExtraInfoDoc)',
      texto: F,
      build(interno, dteId) {
        const t = xmlEsc(F);
        return baseGuf({
          id: dteId,
          interno,
          afterDocumento: `<Personalizados><campoString name='Observaciones'>${t}</campoString></Personalizados>`,
        });
      },
    },
  ];
}

async function postJson(url, body, { method = 'POST' } = {}) {
  const res = await fetch(url, {
    method,
    headers: {
      Authorization: auth,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: method === 'GET' ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = { _raw: text.slice(0, 500) };
  }
  return { status: res.status, json, text };
}

function pickGid(json) {
  return (
    json.GlobalDocumentId ||
    json.globalDocumentId ||
    json.Documents?.[0]?.GlobalDocumentId ||
    null
  );
}

function pickFolio(json) {
  const d = json.Documents?.[0] || json;
  const od = json.OtherData || d.OtherData || {};
  const v = d.Number || d.NumberStr || d.Folio || od.Folio || json.Number;
  if (v == null) return '';
  return String(v).replace(/^0+/, '') || String(v);
}

function extractPdfText(pdfPath) {
  const py = `
from pypdf import PdfReader
import sys
r = PdfReader(sys.argv[1])
print("\\n".join((p.extract_text() or "") for p in r.pages))
`;
  const r = spawnSync('python', ['-c', py, pdfPath], { encoding: 'utf8', maxBuffer: 10_000_000 });
  return (r.stdout || '') + (r.stderr || '');
}

function sleep(ms) {
  return new Promise((ok) => setTimeout(ok, ms));
}

async function downloadPdf(gid, pdfPath) {
  const url = `${BASE}/File/DownloadDocumentPdf?GlobalDocumentId=${encodeURIComponent(gid)}&type=pdf`;
  for (let i = 0; i < 12; i++) {
    const res = await fetch(url, {
      headers: { Authorization: auth, Accept: 'application/json' },
    });
    const text = await res.text();
    let json;
    try {
      json = JSON.parse(text);
    } catch {
      await sleep(4000);
      continue;
    }
    const b64 = json.Base64Content;
    if (typeof b64 === 'string' && b64.trim()) {
      const buf = Buffer.from(b64.replace(/\s+/g, ''), 'base64');
      if (buf.subarray(0, 4).equals(Buffer.from('%PDF'))) {
        fs.writeFileSync(pdfPath, buf);
        return { ok: true, bytes: buf.length };
      }
    }
    await sleep(4000);
  }
  return { ok: false, bytes: 0 };
}

async function run() {
  const rows = [];
  const list = variants();
  for (const v of list) {
    const interno = `QA-OBS-${v.id}-${Date.now()}`;
    const dteId = `DTE-${interno}`;
    const xml = v.build(interno, dteId);
    fs.writeFileSync(path.join(OUT, `guf-${v.id}.xml`), xml, 'latin1');
    console.log(`\n=== Variante ${v.id} ${v.desc}`);
    console.log(`texto=${v.texto}`);
    const sent = await postJson(`${BASE}/Document/SendDocumentToAuthority`, {
      FileContent: xml,
      Async: true,
      Mapping: MAPPING,
      Sign: true,
      DefaultCertificate: false,
      IgnoreDownWorkload: false,
      BillerId: BILLER,
      ValidateNumber: false,
    });
    const gid = pickGid(sent.json);
    let folio = pickFolio(sent.json);
    fs.writeFileSync(
      path.join(OUT, `send-${v.id}.json`),
      JSON.stringify(
        {
          http: sent.status,
          Success: sent.json.Success,
          Code: sent.json.Code,
          Description: sent.json.Description,
          GlobalDocumentId: gid,
          folio,
          Messages: sent.json.Messages,
        },
        null,
        2,
      ),
    );
    console.log(`http=${sent.status} Success=${sent.json.Success} gid=${gid} folio=${folio}`);
    if (!gid || String(gid) === '0') {
      rows.push({
        variante: v.id,
        folio: folio || '-',
        gid: gid || '-',
        pdf: 'no',
        textoEnPdf: 'no',
        nota: `Send fallo o GID invalido: ${sent.json.Description || sent.json.Code || sent.status}`,
      });
      continue;
    }
    for (let i = 0; i < 8 && !folio; i++) {
      await sleep(3000);
      const g = await postJson(`${BASE}/Document/GetDocument`, {
        Country: 'cl',
        SenderCode: SENDER,
        GlobalDocumentId: gid,
      });
      folio = pickFolio(g.json);
    }
    const pdfPath = path.join(OUT, `folio-${folio || v.id}.pdf`);
    const dl = await downloadPdf(gid, pdfPath);
    let pdfText = '';
    let hit = false;
    if (dl.ok) {
      pdfText = extractPdfText(pdfPath);
      fs.writeFileSync(path.join(OUT, `folio-${folio || v.id}.txt`), pdfText, 'utf8');
      hit = pdfText.includes(v.texto);
    }
    rows.push({
      variante: v.id,
      folio: folio || '-',
      gid,
      pdf: dl.ok ? 'si' : 'no',
      textoEnPdf: hit ? 'si' : 'no',
      nota: hit ? 'EXITO caja pinta el string' : dl.ok ? 'PDF listo, string ausente' : 'PDF no listo',
    });
    console.log(`folio=${folio} pdf=${dl.ok} textoEnPdf=${hit}`);
    if (hit) {
      console.log('STOP primer EXITO');
      break;
    }
  }
  fs.writeFileSync(path.join(OUT, 'resultados.json'), JSON.stringify(rows, null, 2));
  console.log('\nTABLA');
  console.log(JSON.stringify(rows, null, 2));
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
