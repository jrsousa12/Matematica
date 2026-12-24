// Regras do figura-em-licao.mjs: onde a figura pode entrar e a troca nas lições, sem mudar mais nada.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { validar } from '../../app-matematica-9ano/js/figuras/figuras.js';

// Todas as lições da pasta: id -> { licao, caminho, conteudo (o arquivo inteiro) }.
export function indiceDasLicoes(pasta) {
  const mapa = new Map();
  for (const nome of readdirSync(pasta).filter((n) => n.endsWith('.json'))) {
    const caminho = join(pasta, nome);
    const conteudo = JSON.parse(readFileSync(caminho, 'utf8'));
    for (const licao of [conteudo].flat()) mapa.set(licao.id, { licao, caminho, conteudo });
  }
  return mapa;
}

// Só telas de ideia (ou texto) mostram figura no app. Devolve os problemas e os arquivos a gravar (Map caminho -> conteúdo).
export function aplicarFiguras(lista, licoes) {
  const problemas = [];
  const arquivos = new Map();
  for (const { licao: id, tela, figura } of lista) {
    const onde = `${id}, tela ${tela}`;
    const alvo = licoes.get(id);
    const t = alvo?.licao.telas[tela - 1];
    if (!alvo) problemas.push(`${onde}: a lição não existe`);
    else if (!t) problemas.push(`${onde}: a tela não existe`);
    else if (!['ideia', 'texto'].includes(t.tipo)) problemas.push(`${onde}: figura só entra em tela de ideia (esta é "${t.tipo}")`);
    else if (t.figura) problemas.push(`${onde}: já tem figura`);
    else if (!figura?.descricao?.trim()) problemas.push(`${onde}: figura sem "descricao" (texto lido em voz alta)`);
    else {
      const erros = validar(figura);
      erros.forEach((e) => problemas.push(`${onde}: ${e}`));
      if (!erros.length) { t.figura = figura; arquivos.set(alvo.caminho, alvo.conteudo); }
    }
  }
  return { problemas, arquivos };
}
