// Projetos do Firebase, um por ambiente (materiais/firebase/criar-projetos.md). Enquanto for null, a nuvem não existe
// para o aluno: nenhum cartão aparece e nada sai do celular. Estes dados são públicos; quem protege são as regras do banco.
// Formato: { projectId: 'mat9-teste', apiKey: 'AIza...' }. Nunca colocar aqui chave de conta de serviço.
import { EM_TESTE } from '../util/ambiente.js';

export const PROJETOS = { teste: null, principal: null };

export const projetoAtual = (teste = EM_TESTE) => (teste ? PROJETOS.teste : PROJETOS.principal);
export const nuvemExiste = () => projetoAtual() !== null;
