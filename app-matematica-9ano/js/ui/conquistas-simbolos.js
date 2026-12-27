// Símbolos das 21 conquistas de 27/12/2026 (prévia aprovada em materiais/pranchas-conquistas/medalhas-novas.html).
// A moldura e as cores de cada grupo ficam em conquistas-desenho.js.

import { K, est, num } from './conquistas-pecas.js';

const L=(d,c,w,b=w+6)=>`<path d="${d}" fill="none" stroke="${K}" stroke-width="${b}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const P=(d,f,w=3)=>`<path d="${d}" fill="${f}" stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const C=(x,y,r,f,w=2.6)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${K}" stroke-width="${w}"/>`;
const ceu=(n,s=32)=>`${est(60,42,22)}${est(33,50,8)}${est(87,50,8)}${num(n,91,s)}`;
const pilha=(n,s,k)=>[...Array(k)].map((_,i)=>`<rect x="${34+(k-1-i)*4}" y="${28+(k-1-i)*-4+4}" width="46" height="56" rx="5" fill="${i==k-1?'#fff':'#cfe9da'}" stroke="${K}" stroke-width="2.8"/>`).join('')+`<path d="M41 44H64M41 53H72" stroke="#9fb0c8" stroke-width="4" stroke-linecap="round"/>`+num(n,88,s);
const livro=P('M60 42C50 33 36 32 26 35V80C36 77 50 78 60 87 70 78 84 77 94 80V35C84 32 70 33 60 42Z','#fff')+P('M60 42V87','none')+'<path d="M34 46Q44 45 52 50M34 56Q44 55 52 60M68 50Q76 45 86 46M68 60Q76 55 86 56" fill="none" stroke="#9fb0d8" stroke-width="3" stroke-linecap="round"/>';
const cal=(n,s)=>`<rect x="30" y="31" width="60" height="58" rx="8" fill="#fff" stroke="${K}" stroke-width="3"/>`+P('M30 47V39A8 8 0 0 1 38 31H82A8 8 0 0 1 90 39V47Z','#ff5a2a')+L('M44 25V36M76 25V36','#dfe6ff',3.5,8)+num(n,82,s);

export const SIMBOLOS_NOVOS = {
  dominadas_10:()=>ceu(10),dominadas_25:()=>ceu(25),dominadas_40:()=>ceu(40),
  dominadas_59:()=>`<circle cx="60" cy="60" r="33" fill="#1b1f6b" stroke="${K}" stroke-width="3"/><path d="M38 52 50 40 62 52 78 44 84 62 68 78 48 74 38 52" fill="none" stroke="#8fe9ff" stroke-width="2"/>${[[38,52],[50,40],[78,44],[84,62],[68,78],[48,74]].map(([x,y])=>est(x,y,7,'#ffd23f',1.6)).join('')}${est(62,56,14)}`,
  cinco_mundos:()=>`<path d="M60 60 60 34M60 60 84 52M60 60 75 82M60 60 45 82M60 60 36 52" stroke="#c9f4ff" stroke-width="3"/>${C(60,33,11,'#8b5cff')}${C(85,52,11,'#ff9a3d')}${C(76,83,11,'#2fbf71')}${C(44,83,11,'#f0567a')}${C(35,52,11,'#5ef0ff')}${est(60,60,13)}`,
  questoes_100:()=>pilha(100,28,1),questoes_500:()=>pilha(500,28,2),questoes_1000:()=>pilha('1000',25,3),
  mente_dificil:()=>P('M41 88V76C30 69 27 52 36 40 45 27 68 25 79 36 87 44 86 52 91 62L84 66V75Q84 80 78 80H70V88Z','#ffe0c2')+P('M42 45C46 34 62 32 70 40 78 47 74 60 65 62 60 69 48 67 46 60 39 57 38 50 42 45Z','#ff8fae',2.6)+'<path d="M53 42Q57 48 52 53M64 42Q60 50 67 54" fill="none" stroke="#751133" stroke-width="2.4" stroke-linecap="round"/>'+est(84,34,11),
  volta_por_cima:()=>P('M36 76A24 24 0 0 1 84 76Z','#ffd23f')+L('M60 41V32M38 49 32 42M82 49 88 42','#ffd23f',4.5,10)+L('M29 77H91M39 89H81','#fff',4.5,10)+P('M60 57 70 69H50Z','#fff',2.4),
  virada_10:()=>L('M34 53A28 28 0 0 1 84 45','#fff',7,13.5)+P('M92 32 91 57 69 47Z','#fff')+L('M86 67A28 28 0 0 1 36 75','#ffd23f',7,13.5)+P('M28 88 29 63 51 73Z','#ffd23f')+num(10,71,27),
  subindo_regua:()=>P('M30 88V68H44V88ZM53 88V54H67V88ZM76 88V40H90V88Z','#fff')+L('M29 55 50 39 60 45 80 25','#ffd23f',5,11)+P('M69 21 88 18 85 37Z','#ffd23f',2.6),
  licoes_5:()=>livro+num(5,76,31),licoes_20:()=>[['28','#f0567a',46],['43','#ffd23f',56],['58','#5ef0ff',50]].map(([x,c,h])=>`<rect x="${x}" y="${86-h}" width="14" height="${h}" rx="2.5" fill="${c}" stroke="${K}" stroke-width="2.8"/><path d="M${+x+3} ${96-h}H${+x+11}" stroke="${K}" stroke-width="2.4"/>`).join('')+`<rect x="74" y="36" width="14" height="50" rx="2.5" fill="#2fbf71" stroke="${K}" stroke-width="2.8" transform="rotate(-9 81 86)"/>`+L('M24 88H96','#f5c592',4.5,10)+num(20,79,30),
  simulado_1:()=>`<rect x="33" y="29" width="54" height="64" rx="6" fill="#fff" stroke="${K}" stroke-width="3"/><rect x="47" y="23" width="26" height="12" rx="4" fill="#ffd23f" stroke="${K}" stroke-width="2.8"/>${[48,63,78].map((y,i)=>C(44,y,4.6,i==1?'#fff':'#2fbf71',2.2)+`<path d="M54 ${y}H78" stroke="#9fb0d8" stroke-width="4" stroke-linecap="round"/>`).join('')}`,
  explorador:()=>C(60,60,33,'#fff',3)+'<circle cx="60" cy="60" r="26" fill="none" stroke="#c9d2ff" stroke-width="2"/><path d="M60 31V37M60 83V89M31 60H37M83 60H89" stroke="'+K+'" stroke-width="3.4" stroke-linecap="round"/>'+P('M77 41 67 67 53 53Z','#ff5a5f',2.6)+P('M43 79 53 53 67 67Z','#dfe6ff',2.6)+C(60,60,4,'#ffd23f',2),
  dias_30:()=>cal(30,31),dias_100:()=>cal(100,27),
  dia_completo:()=>[33,54,75].map(y=>`<rect x="29" y="${y-8}" width="17" height="17" rx="4.5" fill="#2fbf71" stroke="${K}" stroke-width="2.6"/><path d="M33.5 ${y} 37 ${y+4} 42 ${y-3}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`+L(`M55 ${y}H88`,'#fff',5,10)).join('')+est(86,85,12),
  cinco_selos:()=>[['#8b5cff',60,34],['#ff9a3d',83,50],['#2fbf71',75,78],['#f0567a',45,78],['#5ef0ff',37,50]].map(([c,x,y])=>`<path d="M${x-5} ${y+7}V${y+19}L${x} ${y+15} ${x+5} ${y+19}V${y+7}Z" fill="${c}" stroke="${K}" stroke-width="2"/>`+C(x,y,10.5,c)+est(x,y,6,'#fff',1.4)).join(''),
  memoria_boa:()=>`<circle cx="60" cy="61" r="31" fill="#fff" stroke="${K}" stroke-width="3"/>`+L('M60 42V62L73 69','#6a3fe0',4.5,4.5)+C(60,62,3.4,K,0)+P('M71 78 81 88 98 66 91 60 80 74 77 71Z','#2fbf71',2.8),
  galeria:()=>`<g transform="rotate(-14 60 90)"><rect x="30" y="34" width="34" height="48" rx="5" fill="#5ef0ff" stroke="${K}" stroke-width="2.8"/></g><g transform="rotate(14 60 90)"><rect x="56" y="34" width="34" height="48" rx="5" fill="#f0567a" stroke="${K}" stroke-width="2.8"/></g><rect x="42" y="31" width="36" height="54" rx="5" fill="#fff" stroke="${K}" stroke-width="3"/><rect x="47" y="36" width="26" height="33" rx="3" fill="#ffd23f"/>${C(60,48,6.5,'#ffe0c2',2.2)}${P('M49 68C50 57 70 57 71 68Z','#6a3fe0',2.2)}<path d="M50 77H70" stroke="${K}" stroke-width="3" stroke-linecap="round"/>`
};
