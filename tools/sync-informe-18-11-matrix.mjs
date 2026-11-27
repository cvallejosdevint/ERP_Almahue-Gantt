#!/usr/bin/env node
import fs from 'fs';

const INFORME = 'E:/source/repos/Almahue/docs/requerimientos/informe-acuerdos-2026-11-18.md';
const MATRIX = 'E:/source/repos/Almahue/docs/requerimientos/_matrix-18-11-from-drive.json';

const rows = JSON.parse(fs.readFileSync(MATRIX, 'utf8'));
let md = fs.readFileSync(INFORME, 'utf8');

md = md.replace(
  /^Total: 44 acuerdos\..*$/m,
  'Total: 44 acuerdos. Sincronizado con Drive 26/11/2026: 42 testeado y listo (95.5%), 1 En QA (#13), 0 Pendiente de codigo, 1 Pendiente de dato (#25). Deploy prod 20/11/2026 (rama qa/roles-organigrama-testeados-2026-11).',
);

md = md.replace(
  /^Resumen por estado.*$/m,
  'Resumen por estado (sincronizado Drive 26/11/2026)',
);

const resTable = `| Estado | Cantidad | % |
| :---: | :---: | :---: |
| En QA | 1 | 2.3% |
| testeado y listo | 42 | 95.5% |
| Codeado sin revision | 0 | 0% |
| Pendiente de codigo | 0 | 0% |
| Pendiente de dato | 1 | 2.3% |
| Total | 44 | 100% |`;

md = md.replace(
  /\| Estado \| Cantidad \| % \|\n\| :---: \| :---: \| :---[^\n]*\n[\s\S]*?\| Total \| 44 \| 100% \|\n\n/,
  `${resTable}\n\n`,
);

const matHeader = `| N | Dia | Acuerdo / Requerimiento Auditado | Solicitante | Modulo | Estado |
| :---: | :---: | :--- | :--- | :--- | :---: |`;
const body = rows.map((r) => `| ${r.n} | ${r.dia} | ${r.ac} | ${r.sol} | ${r.mod} | ${r.est} |`).join('\n');

const matRe = /\| N \| Dia \| Acuerdo \/ Requerimiento Auditado[\s\S]*?(?=\n\n# 2\.)/;
if (!matRe.test(md)) throw new Error('No encontre tabla matriz en informe MD');
md = md.replace(matRe, `${matHeader}\n${body}\n`);

for (const r of rows) {
  const re = new RegExp(`\\[#${r.n} - [^\\]]+\\]`, 'g');
  md = md.replace(re, `[#${r.n} - ${r.est}]`);
}

fs.writeFileSync(INFORME, md);
console.log('OK:', INFORME);