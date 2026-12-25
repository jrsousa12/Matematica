// Botão Tirar e resposta pronta para copiar (vai dentro da página de revisão das figuras).
{
const CH=document.body.dataset.chave, fora=new Set();
try{(JSON.parse(localStorage.getItem(CH))||[]).forEach(id=>fora.add(id))}catch(e){}
const resp=document.getElementById('resposta'), btc=document.getElementById('copiar');
function atualizar(){
  document.querySelectorAll('.cartao').forEach(c=>{const f=fora.has(c.dataset.id);c.classList.toggle('fora',f);const b=c.querySelector('.tirar');b.setAttribute('aria-pressed',f);b.textContent=f?'Fica de fora':'Tirar'});
  resp.textContent=fora.size?'aprovado menos '+[...fora].sort().join(', '):'aprovado';
  try{localStorage.setItem(CH,JSON.stringify([...fora]))}catch(e){}
}
document.addEventListener('click',e=>{const b=e.target.closest('.tirar');if(!b)return;const id=b.closest('.cartao').dataset.id;fora.has(id)?fora.delete(id):fora.add(id);atualizar()});
btc.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(resp.textContent);btc.textContent='Copiada'}catch(e){btc.textContent='Selecione o texto ao lado'}setTimeout(()=>btc.textContent='Copiar resposta',2200)});
atualizar();
}
