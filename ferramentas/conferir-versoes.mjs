// Motor de versões: confere se o conteúdo e o cache do app estão em dia.
// Uso (na raiz): node ferramentas/conferir-versoes.mjs   (imprime OK / FALHA; FALHA = esqueceu de atualizar algo)
// Confere: (1) content_version do blocos.json == VERSAO do sw.js do app (mat9-vX.Y.Z);
// (2) cada lote citado em blocos.json existe e todo JSON de dados abre; (3) a ficha materiais/revisao-conteudo.md
// é igual à que o exportar-revisao.mjs geraria agora (o arquivo é restaurado no fim, nada é alterado);
// (4) a ficha materiais/revisao-conteudo-2027.md (formato 2027, por habilidade) é igual à que o exportar-revisao-2027.mjs geraria;
// (5) a cópia do conteúdo 2027 no app e no painel (js/data/2027/) é igual à que o publicar-conteudo.mjs geraria agora;
// (5b) as imagens das questões (SVG) em imagens/2027/ do app e do painel são iguais às de conteudo-2027/imagens/;
// (6) os motores copiados para o painel (js/compartilhado/) são iguais aos do app.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gerarFicha2027, FICHA_2027 } from './exportar-revisao-2027.mjs';
import { gerarPublicacao, DESTINO, DESTINO_PAINEL } from './publicar-conteudo.mjs';
import { diferencasImagens, DESTINO_IMAGENS, DESTINO_IMAGENS_PAINEL } from './conteudo/publicar-imagens.mjs';
import { gerarCopiaMotores, PASTA_COMPARTILHADA } from './conteudo/copia-painel.mjs';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const DADOS = join(RAIZ, 'app-matematica-9ano/js/data');
const FICHA = join(RAIZ, 'materiais/revisao-conteudo.md');
let falhas = 0;
const ok = (m) => console.log(`OK     ${m}`);
const falha = (m) => { falhas += 1; console.log(`FALHA  ${m}`); };

// (2) JSONs de dados abrem
const jsons = {};
for (const f of readdirSync(DADOS).filter((n) => n.endsWith('.json'))) {
  try { jsons[f] = JSON.parse(readFileSync(join(DADOS, f), 'utf8')); } catch (e) { falha(`${f}: JSON inválido (${e.message})`); }
}
const blocos = jsons['blocos.json'];
if (!blocos) { falha('blocos.json não encontrado ou inválido'); process.exit(1); }

// (1) content_version x VERSAO do sw.js
const sw = readFileSync(join(RAIZ, 'app-matematica-9ano/sw.js'), 'utf8').match(/const VERSAO = ['"]([^'"]+)['"]/);
if (!sw) falha('sw.js do app: VERSAO não encontrada');
else if (sw[1] !== `mat9-v${blocos.content_version}`) falha(`content_version ${blocos.content_version} não combina com VERSAO ${sw[1]} do sw.js (esperado mat9-v${blocos.content_version})`);
else ok(`content_version ${blocos.content_version} combina com VERSAO ${sw[1]}`);

// (2) lotes citados existem
const citados = JSON.stringify(blocos.lotes || []).match(/[\w.-]+\.json/g) || [];
const ausentes = citados.filter((f) => !jsons[f]);
ausentes.forEach((f) => falha(`blocos.json cita ${f}, que não existe`));
if (!ausentes.length) ok(`${Object.keys(jsons).length} arquivos de dados abrem; lotes citados existem`);

// (3) ficha de revisão em dia
const antes = readFileSync(FICHA, 'utf8');
const r = spawnSync(process.execPath, ['ferramentas/exportar-revisao.mjs'], { cwd: RAIZ, encoding: 'utf8' });
const depois = readFileSync(FICHA, 'utf8');
writeFileSync(FICHA, antes);
if (r.status !== 0) falha(`exportar-revisao.mjs falhou: ${r.stderr.trim().split('\n').pop()}`);
else if (antes !== depois) falha('materiais/revisao-conteudo.md está desatualizada: rode node ferramentas/exportar-revisao.mjs');
else ok('materiais/revisao-conteudo.md está em dia com o conteúdo');

// (4) ficha 2027 em dia (compara com o texto gerado agora, sem gravar nada)
if (!existsSync(FICHA_2027) || readFileSync(FICHA_2027, 'utf8') !== gerarFicha2027().texto) falha('materiais/revisao-conteudo-2027.md está desatualizada: rode node ferramentas/exportar-revisao-2027.mjs');
else ok('materiais/revisao-conteudo-2027.md está em dia com o conteudo-2027');

// (5) cópia do conteúdo 2027 dentro do app e do painel em dia (compara com o texto gerado agora, sem gravar nada)
const { arquivos: doApp, painel, imagens, erros } = gerarPublicacao();
erros.forEach(falha);
for (const [pasta, nome, arquivos] of [[DESTINO, 'app-matematica-9ano', doApp], [DESTINO_PAINEL, 'painel-professor-9ano', painel]]) {
  const presentes = existsSync(pasta) ? readdirSync(pasta) : [];
  const velhos = Object.keys(arquivos).filter((f) => !existsSync(join(pasta, f)) || readFileSync(join(pasta, f), 'utf8') !== arquivos[f]);
  const sobrando = presentes.filter((f) => !arquivos[f]);
  if (velhos.length || sobrando.length) falha(`${nome}/js/data/2027/ desatualizada (${[...velhos, ...sobrando].join(', ')}): rode node ferramentas/publicar-conteudo.mjs`);
  else ok(`conteúdo 2027 em ${nome} em dia com o conteudo-2027 (${presentes.length} arquivos)`);
}

// (5b) imagens das questões (SVG) copiadas para o app e para o painel (imagens/2027/), iguais às de conteudo-2027/imagens/
for (const [pasta, nome] of [[DESTINO_IMAGENS, 'app-matematica-9ano'], [DESTINO_IMAGENS_PAINEL, 'painel-professor-9ano']]) {
  const { velhas, sobrando } = diferencasImagens(pasta, imagens);
  if (velhas.length || sobrando.length) falha(`${nome}/imagens/2027/ desatualizada (${[...velhas, ...sobrando].join(', ')}): rode node ferramentas/publicar-conteudo.mjs`);
  else ok(`imagens em ${nome} em dia com o conteudo-2027 (${Object.keys(imagens).length} imagens)`);
}

// (6) motores do painel iguais aos do app
const motoresVelhos = Object.entries(gerarCopiaMotores())
  .filter(([f, texto]) => !existsSync(join(PASTA_COMPARTILHADA, f)) || readFileSync(join(PASTA_COMPARTILHADA, f), 'utf8') !== texto).map(([f]) => f);
if (motoresVelhos.length) falha(`painel-professor-9ano/js/compartilhado/ diferente do app (${motoresVelhos.join(', ')}): rode node ferramentas/publicar-conteudo.mjs`);
else ok('motores do painel (js/compartilhado/) iguais aos do app');

console.log(falhas ? `\n${falhas} falha(s).` : '\nTudo certo.');
process.exitCode = falhas ? 1 : 0; // sem process.exit: ele pode cortar o fim da saída quando outro programa a lê
