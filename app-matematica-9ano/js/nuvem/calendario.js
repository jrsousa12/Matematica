// A liberação que o professor publicou pelo painel (turmas/{turma}/publico/calendario). Vale no lugar do calendario.json.
import { lerDocumento } from './rede.js';
import { lerCalendarioNuvem } from '../motor/calendario-nuvem.js';
import { obterConfig, definirConfig } from '../db/progress-repo.js';

// true quando chegou uma liberação nova.
export async function buscarCalendario({ nuvem, token }) {
  const doc = await lerDocumento(token, `turmas/${nuvem.turma}/publico/calendario`);
  const calendario = doc && lerCalendarioNuvem(doc.texto);
  if (!calendario) return false;
  const atual = await obterConfig('calendario_nuvem');
  if (atual?.publicado_em === doc.publicado_em) return false;
  await definirConfig('calendario_nuvem', { publicado_em: doc.publicado_em, calendario });
  return true;
}
