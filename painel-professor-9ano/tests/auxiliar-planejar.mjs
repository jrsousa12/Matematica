// Arquivos de aluno montados para o e2e-planejar.mjs: quem fez o simulado e quem fez o desafio do bimestre.
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// Arquivo 2.0 de um aluno que fez o simulado: acerta as questões pares da prova.
export function comSimulado(arquivo, codigo, prova, conteudo, indice) {
  const s = JSON.parse(readFileSync(arquivo, 'utf8'));
  const porId = new Map(conteudo.questoes.map((q) => [q.id, q]));
  const respostas = prova.itens.map((it, i) => {
    const q = porId.get(it.questao_id);
    const certa = i % 2 === 0;
    // Gabarito no formato que o app grava: letra (múltipla escolha, lacuna, predição), número da linha (análise do erro),
    // 'V'/'F' (V ou F) e texto curto "a | b" (numérica, ordenar, ligar pares, cálculo guiado).
    const letras = ['A', 'B', 'C', 'D'];
    const texto = (v) => (Array.isArray(v) ? v.flat().join(' | ') : String(v));
    const [boa, ruim] = ['multipla_escolha', 'lacuna', 'predicao'].includes(q.tipo) ? [q.correta, letras.find((l) => l !== q.correta)]
      : q.tipo === 'analise_erro' ? [String(q.correta), String(q.correta) === '1' ? '2' : '1']
      : q.tipo === 'verdadeiro_falso' ? (q.correta ? ['V', 'F'] : ['F', 'V'])
      : q.tipo === 'numerica' ? [q.resposta, '999'] : [texto(q.correta), 'errado'];
    return { id: `rsim${i}`, sessao_id: 'sim1', questao_id: q.id, habilidade: q.habilidade, tipo: q.tipo, origem: 'simulado', tempo_seg: 30,
      resposta: certa ? boa : ruim, correta: certa, respondida_em: '2026-03-21T10:00:00-03:00' };
  });
  const acertos = respostas.filter((r) => r.correta).length;
  s.sessoes.push({ id: 'sim1', data: '2026-03-21T10:05:00-03:00', tipo: 'simulado_codigo', codigo, content_version: indice.content_version,
    habilidades: prova.habilidades, questoes_ids: prova.itens.map((i) => i.questao_id), xp_ganho: 0, acertos, total: respostas.length });
  s.respostas.push(...respostas);
  s.exported_at = '2026-03-21T10:10:00-03:00';
  const destino = join(mkdtempSync(join(tmpdir(), 'painel-sim-')), 'com-simulado.json');
  writeFileSync(destino, JSON.stringify(s));
  return { destino, acertos, total: respostas.length };
}

// Arquivo 2.0 de um aluno que fez 2 tentativas do desafio (5/10 e 9/10).
export function comDesafio(arquivo, codigo) {
  const s = JSON.parse(readFileSync(arquivo, 'utf8'));
  s.desafios = [{ codigo, bimestre: 1, tentativas: [{ acertos: 5, total: 10, dia: '2026-03-18' }, { acertos: 9, total: 10, dia: '2026-03-20' }] }];
  s.exported_at = '2026-03-21T10:20:00-03:00';
  const destino = join(mkdtempSync(join(tmpdir(), 'painel-des-')), 'com-desafio.json');
  writeFileSync(destino, JSON.stringify(s));
  return { destino, nome: s.perfil.nome };
}
