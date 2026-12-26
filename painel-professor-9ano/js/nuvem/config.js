// Projetos do Firebase no painel, um por ambiente (materiais/firebase/criar-projetos.md). Enquanto for null, a aba Turma
// guarda só a lista e nada sai do computador. projectId e apiKey são os mesmos do app (js/nuvem/config.js de lá).
// Formato: { projectId: 'mat9-teste', apiKey: 'AIza...', clientId: '123-abc.apps.googleusercontent.com' }.
// São dados públicos; quem protege são as regras do banco. Nunca colocar aqui chave de conta de serviço nem senha.
import { EM_TESTE } from '../util/ambiente.js';

export const PROJETOS = { teste: null, principal: null };

export const projetoAtual = (teste = EM_TESTE) => (teste ? PROJETOS.teste : PROJETOS.principal);
export const nuvemExiste = () => projetoAtual() !== null;
