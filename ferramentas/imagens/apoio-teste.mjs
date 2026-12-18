// Ajudas dos testes de imagem (não é teste): WebP só com o cabeçalho (rápido, para as regras) e WebP de verdade feito pelo Chromium.
import { chromium } from '../cobertura/navegador.mjs';

// tipo: 'VP8X' | 'VP8L' | 'VP8 '. extra = bytes a mais no fim (para pesar). O tamanho do RIFF sempre bate com o arquivo.
export function webpFalso(tipo, largura, altura, extra = 0) {
  const corpo = Buffer.alloc(18 + extra);
  corpo.write(tipo, 0, 'latin1');
  if (tipo === 'VP8X') { corpo.writeUInt32LE(10, 4); corpo.writeUIntLE(largura - 1, 12, 3); corpo.writeUIntLE(altura - 1, 15, 3); }
  if (tipo === 'VP8L') { corpo.writeUInt32LE(5, 4); corpo[8] = 0x2f; corpo.writeUInt32LE((largura - 1) | ((altura - 1) << 14), 9); }
  if (tipo === 'VP8 ') { corpo.writeUInt32LE(10, 4); corpo.set([0x9d, 0x01, 0x2a], 11); corpo.writeUInt16LE(largura, 14); corpo.writeUInt16LE(altura, 16); }
  const topo = Buffer.alloc(12);
  topo.write('RIFF', 0, 'latin1'); topo.writeUInt32LE(corpo.length + 4, 4); topo.write('WEBP', 8, 'latin1');
  return Buffer.concat([topo, corpo]);
}

// WebP de verdade (desenhado e gravado pelo Chromium). ruido = quantos retângulos coloridos (mais ruído, arquivo mais pesado).
const DESENHO = `async ({ largura, altura, ruido }) => {
  const tela = document.createElement('canvas'); tela.width = largura; tela.height = altura;
  const x = tela.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, largura, altura);
  for (let i = 0; i < ruido; i++) { x.fillStyle = 'rgb(' + (i * 53 % 256) + ',' + (i * 97 % 256) + ',' + (i * 191 % 256) + ')'; x.fillRect((i * 37) % largura, (i * 91) % altura, 20, 20); }
  const blob = await new Promise((ok) => tela.toBlob(ok, 'image/webp', 0.95));
  return await new Promise((ok) => { const l = new FileReader(); l.onload = () => ok(String(l.result).split(',')[1]); l.readAsDataURL(blob); });
}`;

export async function webpsReais(especificacoes) {
  const navegador = await chromium.launch();
  try {
    const pagina = await navegador.newPage();
    const saida = [];
    for (const e of especificacoes) saida.push(Buffer.from(await pagina.evaluate(`(${DESENHO})(${JSON.stringify({ ruido: 0, ...e })})`), 'base64'));
    return saida;
  } finally { await navegador.close(); }
}
