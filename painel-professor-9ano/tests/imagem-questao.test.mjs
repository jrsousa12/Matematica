// Imagem da questão no painel (Fase 6, passo 6.1e): o HTML da imagem pequena com a descrição.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { htmlImagem } from '../js/ui/imagem-questao.js';

const q = { id: '9N1.7_q051', habilidade: '9N1.7', imagem: { arquivo: '9N1.7_q051.svg', descricao: 'Pizza com "8" partes <iguais>.', fonte: 'gemini' } };

test('mostra a imagem pelo endereço publicado, com a descrição no alt e embaixo (texto escapado)', () => {
  const html = htmlImagem(q);
  assert.match(html, /src="imagens\/2027\/9N1\.7\/9N1\.7_q051\.svg"/);
  assert.match(html, /alt="Pizza com &quot;8&quot; partes &lt;iguais&gt;\."/);
  assert.match(html, /<figcaption class="suave">Imagem: Pizza com &quot;8&quot; partes &lt;iguais&gt;\.<\/figcaption>/);
  assert.match(html, /loading="lazy"/);
});

test('questão sem imagem não ganha nada', () => {
  assert.equal(htmlImagem({ ...q, imagem: undefined }), '');
  assert.equal(htmlImagem({ id: 'x' }), '');
});
