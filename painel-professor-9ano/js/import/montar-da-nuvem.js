// Monta, com os pacotes da nuvem (situação + dias), o mesmo arquivo que o aluno exportaria, e passa pelo mesmo
// validador da importação. O nome vem da lista da chamada. Função pura.
import { validarSnapshot } from './validator.js';
import { isoLocal } from '../util/datas.js';

const lista = (dias, campo) => dias.flatMap((d) => JSON.parse(d[campo]));

// situacao: documento do aluno; dias: [{ sessoes, respostas }] (textos JSON). { ok, snapshot } ou { ok: false, erro }.
export function montarDaNuvem({ situacao, dias, nome, turma }) {
  let texto;
  const quando = isoLocal(new Date(situacao.enviado_em)); // a nuvem responde na hora de Greenwich
  try {
    const { perfil, nuvem: _contas, ...extras } = JSON.parse(situacao.extras); // _contas: só serve para juntar dois celulares (N4)
    texto = JSON.stringify({ ...extras, schema_version: situacao.schema_version, app_version: situacao.app_version, content_version: situacao.content_version,
      progresso: situacao.progresso, exported_at: quando, turma_codigo: turma, perfil: { ...perfil, nome },
      export_log: { ultima_exportacao: quando, total_exportacoes: null }, sessoes: lista(dias, 'sessoes'), respostas: lista(dias, 'respostas') });
  } catch { return { ok: false, erro: 'O envio chegou com defeito.' }; }
  const r = validarSnapshot(texto, { turma_codigo: turma, versoes: ['2.0', '2.1'] });
  return r.ok ? { ok: true, snapshot: r.snapshot } : { ok: false, erro: r.erros[0] };
}
