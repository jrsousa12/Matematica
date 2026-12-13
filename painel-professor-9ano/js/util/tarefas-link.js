// Tarefas por link (F11.3/F11.4) e leitura de relatório por link (F11.2) no painel.

function b64uEncode(obj) {
  const bytes = new TextEncoder().encode(JSON.stringify(obj));
  let bin = '';
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64uDecode(str) {
  const pad = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const bin = atob(pad);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

export function gerarLinkTarefa({ titulo, habilidades, meta = 5, recado = '' }) {
  const payload = {
    id: `t_${Date.now().toString(36)}`,
    titulo: String(titulo || 'Tarefa do professor'),
    habilidades: Array.isArray(habilidades) ? habilidades : [habilidades],
    meta: Number(meta) || 5,
    recado: String(recado || ''),
    data: new Date().toISOString().slice(0, 10)
  };
  const base = location.href.split('#')[0].replace(/painel-professor-9ano\/?.*$/, 'app-matematica-9ano/');
  return `${base}#/?t=${b64uEncode(payload)}`;
}

export function decodificarRelatorio(texto) {
  const m = /[#?&]r=([A-Za-z0-9_-]+)/.exec(String(texto || '').trim());
  const raw = m ? m[1] : String(texto || '').trim();
  if (!raw) return null;
  const dados = b64uDecode(raw);
  if (!dados || !dados.nome) throw new Error('Link de relatório inválido.');
  return dados;
}
