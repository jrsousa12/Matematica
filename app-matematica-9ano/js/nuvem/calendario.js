// A liberação que o professor publicou pelo painel (turmas/{turma}/publico/calendario). Vale a mais nova entre ela e o calendario.json.
import { lerDocumento } from './rede.js';
import { lerCalendarioNuvem } from '../motor/calendario-nuvem.js';
import { obterConfig, definirConfig } from '../db/progress-repo.js';

// true quando a liberação mudou: chegou uma nova, ou o professor tirou a que havia (volta a valer o arquivo).
export async function buscarCalendario({ nuvem, token }) {
  const doc = await lerDocumento(token, `turmas/${nuvem.turma}/publico/calendario`);
  const atual = await obterConfig('calendario_nuvem');
  if (!doc && atual) { await definirConfig('calendario_nuvem', null); return true; }
  const calendario = doc && lerCalendarioNuvem(doc.texto);
  if (!calendario) return false;
  if (atual?.publicado_em === doc.publicado_em) return false;
  await definirConfig('calendario_nuvem', { publicado_em: doc.publicado_em, calendario });
  return true;
}
