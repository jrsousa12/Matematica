// Imagem da questão (Fase 6, passo 6.1e): endereço do arquivo e texto da voz.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { urlImagem, falaImagem } from '../js/motor/imagem.js';

const q = { id: '9N1.7_q051', habilidade: '9N1.7', imagem: { arquivo: '9N1.7_q051.svg', descricao: 'Pizza dividida em 8 partes.', fonte: 'gemini' } };

test('o endereço é imagens/2027/<habilidade>/<arquivo>; sem imagem não há endereço', () => {
  assert.equal(urlImagem(q), 'imagens/2027/9N1.7/9N1.7_q051.svg');
  assert.equal(urlImagem({ ...q, imagem: undefined }), null);
  assert.equal(urlImagem({ ...q, habilidade: undefined }), null);
  assert.equal(urlImagem(null), null);
});

test('a voz lê "Imagem: <descrição>" e fica calada sem descrição', () => {
  assert.equal(falaImagem(q), 'Imagem: Pizza dividida em 8 partes.');
  assert.equal(falaImagem({ ...q, imagem: undefined }), '');
});
