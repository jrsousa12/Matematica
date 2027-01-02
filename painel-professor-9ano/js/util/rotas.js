// Endereços do painel (#/aba?parte=...). Função pura. Os endereços de antes da organização de 2027 (Simulados, Revisão,
// Importar, Exportar, Documentos) continuam valendo: abrem na parte certa da tela que os recebeu.
export const AREAS = {
  hoje: ['hoje'], turma: ['painel', 'habilidades', 'contas', 'turma'],
  aula: ['liberacao', 'codigos', 'questoes', 'abertas'], ajustes: ['arquivos', 'config']
};
const ANTIGOS = {
  simulados: ['codigos', 'simulado'], revisao: ['codigos', 'revisao'],
  importar: ['arquivos', 'receber'], exportar: ['arquivos', 'relatorios'], documentos: ['arquivos', 'imprimir']
};

export const areaDe = (aba) => Object.keys(AREAS).find((a) => AREAS[a].includes(aba));

// Devolve { aba, parte }; parte null = a primeira da tela.
export function lerRota(hash) {
  const resto = String(hash ?? '').replace(/^#\/?/, '');
  const nome = resto.split(/[/?]/)[0];
  if (!nome && resto.startsWith('?r=')) return { aba: 'arquivos', parte: 'receber' }; // link do relatório do aluno (F11.2)
  if (Object.hasOwn(ANTIGOS, nome)) return { aba: ANTIGOS[nome][0], parte: ANTIGOS[nome][1] };
  return { aba: areaDe(nome) ? nome : 'hoje', parte: new URLSearchParams(resto.split('?')[1] ?? '').get('parte') };
}
