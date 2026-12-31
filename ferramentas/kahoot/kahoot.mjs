// Exportar para o Kahoot (F12.7): converte questões do app para a planilha de importação do Kahoot (.xlsx).
// Sem biblioteca: monta o .xlsx à mão (um zip sem compressão). Funções puras, testadas em kahoot.test.mjs.
// Só entram questões de escolha (2 a 4 alternativas) e verdadeiro/falso; numéricas ficam de fora (o Kahoot não digita).
// Limites conservadores do Kahoot: pergunta até 95 caracteres e resposta até 60; o que passar é listado e pulado.

import { textoPlano } from '../../app-matematica-9ano/js/motor/ficha.js';

export const LIMITE_PERGUNTA = 95;
export const LIMITE_RESPOSTA = 60;
export const TEMPOS = [5, 10, 20, 30, 60, 90, 120, 240];

// Devolve { linhas: [{ id, pergunta, respostas[], certa(1-4) }], puladas: [{ id, motivo }] }.
export function converterQuestoes(questoes) {
  const linhas = [];
  const puladas = [];
  for (const q of questoes) {
    let respostas;
    let certa;
    if (['multipla_escolha', 'lacuna', 'predicao'].includes(q.tipo)) {
      if (q.alternativas.length > 4) { puladas.push({ id: q.id, motivo: 'tem 5 alternativas (a planilha do Kahoot só aceita 4)' }); continue; }
      respostas = q.alternativas.map(textoPlano);
      certa = 'ABCD'.indexOf(q.correta) + 1;
    } else if (q.tipo === 'verdadeiro_falso') {
      respostas = ['Verdadeiro', 'Falso'];
      certa = q.correta === true || q.correta === 'V' ? 1 : 2;
    } else if (q.tipo === 'numerica') { puladas.push({ id: q.id, motivo: 'resposta digitada (o Kahoot só tem escolha)' }); continue; }
    else { puladas.push({ id: q.id, motivo: 'tipo sem equivalente no Kahoot (análise do erro, ordenar, ligar pares ou cálculo guiado)' }); continue; }
    const pergunta = textoPlano(q.enunciado);
    if (q.figura || q.imagem) { puladas.push({ id: q.id, motivo: 'tem figura ou imagem (o Kahoot só aceita imagem enviada à parte)' }); continue; }
    if (pergunta.length > LIMITE_PERGUNTA) { puladas.push({ id: q.id, motivo: `pergunta com ${pergunta.length} caracteres (limite ${LIMITE_PERGUNTA})` }); continue; }
    if (respostas.some((r) => !r || r.length > LIMITE_RESPOSTA)) { puladas.push({ id: q.id, motivo: `alternativa vazia ou acima de ${LIMITE_RESPOSTA} caracteres` }); continue; }
    linhas.push({ id: q.id, pergunta, respostas, certa });
  }
  return { linhas, puladas };
}

const CABECALHO = ['', `Question - max ${LIMITE_PERGUNTA} characters`, 'Answer 1 - max 60 characters', 'Answer 2 - max 60 characters',
  'Answer 3 - max 60 characters', 'Answer 4 - max 60 characters', 'Time limit (sec) - 5, 10, 20, 30, 60, 90, 120, or 240 secs',
  'Correct answer(s) - choose at least one'];

// Linhas da planilha (matriz de células): 7 linhas de título, o cabeçalho na linha 8 e as perguntas da linha 9 em diante.
export function matrizKahoot(linhas, tempo = 30) {
  if (!TEMPOS.includes(tempo)) throw new RangeError(`tempo ${tempo} não existe no Kahoot (${TEMPOS.join(', ')})`);
  const topo = [['Kahoot Quiz Template'], [], ['Gerado pelo app de Matemática do 9º ano. Importe em kahoot.com (Criar > Importar planilha).'], [], [], [], []];
  const corpo = linhas.map((l, i) => [i + 1, l.pergunta, l.respostas[0], l.respostas[1], l.respostas[2] ?? '', l.respostas[3] ?? '', tempo, l.certa]);
  return [...topo, CABECALHO, ...corpo];
}

// ---------- .xlsx mínimo (zip sem compressão) ----------
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const coluna = (i) => String.fromCharCode(65 + i);

function planilhaXml(matriz) {
  const linhas = matriz.map((cels, r) => `<row r="${r + 1}">${cels.map((v, c) => {
    if (v === '' || v === undefined) return '';
    const ref = `${coluna(c)}${r + 1}`;
    return typeof v === 'number' ? `<c r="${ref}"><v>${v}</v></c>` : `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${esc(v)}</t></is></c>`;
  }).join('')}</row>`).join('');
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${linhas}</sheetData></worksheet>`;
}

const TABELA_CRC = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
export function crc32(buf) { let c = 0xffffffff; for (const b of buf) c = TABELA_CRC[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }

export function zipSemCompressao(arquivos) {
  const partes = [];
  const central = [];
  let desloc = 0;
  for (const [nome, texto] of arquivos) {
    const n = Buffer.from(nome); const d = Buffer.from(texto); const crc = crc32(d);
    const cab = Buffer.alloc(30); cab.writeUInt32LE(0x04034b50, 0); cab.writeUInt16LE(20, 4); cab.writeUInt32LE(crc, 14);
    cab.writeUInt32LE(d.length, 18); cab.writeUInt32LE(d.length, 22); cab.writeUInt16LE(n.length, 26);
    partes.push(cab, n, d);
    const ent = Buffer.alloc(46); ent.writeUInt32LE(0x02014b50, 0); ent.writeUInt16LE(20, 4); ent.writeUInt16LE(20, 6); ent.writeUInt32LE(crc, 16);
    ent.writeUInt32LE(d.length, 20); ent.writeUInt32LE(d.length, 24); ent.writeUInt16LE(n.length, 28); ent.writeUInt32LE(desloc, 42);
    central.push(ent, n);
    desloc += 30 + n.length + d.length;
  }
  const tamCentral = central.reduce((t, b) => t + b.length, 0);
  const fim = Buffer.alloc(22); fim.writeUInt32LE(0x06054b50, 0); fim.writeUInt16LE(arquivos.length, 8); fim.writeUInt16LE(arquivos.length, 10);
  fim.writeUInt32LE(tamCentral, 12); fim.writeUInt32LE(desloc, 16);
  return Buffer.concat([...partes, ...central, fim]);
}

export function montarXlsx(matriz) {
  const ns = 'xmlns="http://schemas.openxmlformats.org/package/2006/relationships"';
  const rel = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  return zipSemCompressao([
    ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>'],
    ['_rels/.rels', `<?xml version="1.0" encoding="UTF-8"?><Relationships ${ns}><Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${rel}"><sheets><sheet name="Kahoot" sheetId="1" r:id="rId1"/></sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `<?xml version="1.0" encoding="UTF-8"?><Relationships ${ns}><Relationship Id="rId1" Type="${rel}/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`],
    ['xl/worksheets/sheet1.xml', planilhaXml(matriz)]
  ]);
}
