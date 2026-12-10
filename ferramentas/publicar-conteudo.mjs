// Publica o conteúdo 2027 dentro do app: copia conteudo-2027/ (a única fonte, onde se edita) para
// app-matematica-9ano/js/data/2027/, um arquivo por bimestre, que o celular baixa e guarda.
// Uso (na raiz): node ferramentas/publicar-conteudo.mjs   (rodar sempre que conteudo-2027/ mudar;
// o conferir-versoes.mjs acusa FALHA se a cópia do app estiver velha). Nada em conteudo-2027/ é alterado.
// Saída: indice.json (versão, habilidades e resumo dos bimestres) e bimestre-1.json a bimestre-4.json
// ({ bimestre, questoes, licoes }), um item por linha para a diferença no git ficar legível.
import { writeFileSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { lerConteudo, RAIZ } from './conteudo/leitor.mjs';

export const DESTINO = join(RAIZ, 'app-matematica-9ano', 'js', 'data', '2027');
export const BIMESTRES = [1, 2, 3, 4];

// Tira os campos que o leitor acrescenta (de qual arquivo veio), que não fazem parte do conteúdo.
const limpar = ({ arquivo: _a, habilidadeDoArquivo: _h, ...item }) => item;

const lista = (itens) => (itens.length ? `[\n${itens.map((i) => JSON.stringify(i)).join(',\n')}\n]` : '[]');

// Devolve { erros, arquivos: { 'indice.json': texto, 'bimestre-1.json': texto, ... } } sem gravar nada.
export function gerarPublicacao(pasta) {
  const c = lerConteudo(pasta);
  const bimestreDe = new Map(c.indice.habilidades.map((h) => [h.codigo, h.bimestre]));
  const arquivos = {};
  const resumo = [];
  for (const b of BIMESTRES) {
    const doBim = (item) => bimestreDe.get(item.habilidade) === b;
    const questoes = c.questoes.filter(doBim).map(limpar);
    const licoes = c.licoes.filter(doBim).map(limpar);
    const nome = `bimestre-${b}.json`;
    arquivos[nome] = `{\n"bimestre": ${b},\n"questoes": ${lista(questoes)},\n"licoes": ${lista(licoes)}\n}\n`;
    resumo.push({ numero: b, arquivo: nome, questoes: questoes.length, licoes: licoes.length });
  }
  const indice = {
    content_version: c.indice.content_version,
    origem: 'gerado por ferramentas/publicar-conteudo.mjs a partir de conteudo-2027/ (não editar à mão)',
    bimestres: resumo,
    habilidades: c.indice.habilidades.map(({ codigo, titulo, bimestre, ordem }) => ({ codigo, titulo, bimestre, ordem }))
  };
  arquivos['indice.json'] = `{\n"content_version": ${JSON.stringify(indice.content_version)},\n"origem": ${JSON.stringify(indice.origem)},\n` +
    `"bimestres": ${lista(indice.bimestres)},\n"habilidades": ${lista(indice.habilidades)}\n}\n`;
  return { erros: c.erros, arquivos };
}

if (process.argv[1]?.endsWith('publicar-conteudo.mjs')) {
  const { erros, arquivos } = gerarPublicacao();
  if (erros.length) { erros.forEach((e) => console.log(`FALHA  ${e}`)); process.exit(1); }
  mkdirSync(DESTINO, { recursive: true });
  for (const velho of readdirSync(DESTINO)) if (!arquivos[velho]) rmSync(join(DESTINO, velho));
  for (const [nome, texto] of Object.entries(arquivos)) writeFileSync(join(DESTINO, nome), texto);
  console.log(`OK     ${Object.keys(arquivos).length} arquivos em app-matematica-9ano/js/data/2027/`);
}
