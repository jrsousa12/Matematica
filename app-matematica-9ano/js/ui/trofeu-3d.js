// Desenha o troféu em 3D numa <canvas> com o WebGL do próprio celular (sem biblioteca). Acabamento "Brinquedo", escolhido
// pelo professor: cores vivas em 3 tons e brilho de desenho animado. A base leva a cor do bimestre.
// As imagens paradas de icons/trofeus/ saem deste mesmo desenho (materiais/pranchas-trofeu/gerar-imagens.mjs).

import { montarTrofeu, NUMEROS_POR_PONTO } from '../motor/trofeu-modelo.js';

const COR_BASE = { 1: [0.12, 0.72, 0.91], 2: [0.55, 0.36, 1], 3: [0.08, 0.72, 0.54], 4: [1, 0.54, 0.24] };

const PONTOS = `attribute vec3 p,n;attribute float m;uniform float giro,incl;varying vec3 N,P;varying float M;
void main(){float c=cos(giro),s=sin(giro),a=cos(incl),b=sin(incl);
mat3 R=mat3(1,0,0,0,a,b,0,-b,a)*mat3(c,0,-s,0,1,0,s,0,c);N=R*n;P=R*(p+vec3(0,.1,0));M=m;
float z=5.2-P.z;gl_Position=vec4(P.xy*3.9,(z-4.)*z/3.-z*.5,z);}`;

const CORES = `precision highp float;varying vec3 N,P;varying float M;uniform vec3 cor;
void main(){vec3 n=normalize(N),v=normalize(vec3(0,0,5.2)-P);if(dot(n,v)<0.)n=-n;
vec3 l=normalize(vec3(-.55,.8,.75));float d=max(dot(n,l),0.);
vec3 b=M<.5?vec3(1.,.80,.16):M<1.5?cor:M<2.5?vec3(1.,.95,.78):vec3(.72,.42,.08);
float t=smoothstep(.10,.20,d)*.5+smoothstep(.50,.60,d)*.5;
vec3 sombra=b*mix(vec3(.93,.62,.45),vec3(.62,.6,.85),step(.5,M)*step(M,1.5));
vec3 c=mix(sombra,b*1.08,t)+vec3(.85)*smoothstep(.965,.975,dot(reflect(-v,n),l));
c+=b*smoothstep(.55,.8,1.-max(dot(n,v),0.))*.28;if(M>2.5)c*=.62;gl_FragColor=vec4(clamp(c,0.,1.),1.);}`;

// Devolve { desenhar(giro, inclinacao), soltar() } ou null se o aparelho não desenha em 3D.
export function criarTrofeu3d(tela, bimestre) {
  const gl = tela.getContext('webgl', { alpha: true, antialias: true });
  if (!gl) return null;
  const programa = gl.createProgram();
  for (const [tipo, texto] of [[gl.VERTEX_SHADER, PONTOS], [gl.FRAGMENT_SHADER, CORES]]) {
    const s = gl.createShader(tipo);
    gl.shaderSource(s, texto);
    gl.compileShader(s);
    gl.attachShader(programa, s);
  }
  gl.linkProgram(programa);
  const soltar = () => gl.getExtension('WEBGL_lose_context')?.loseContext(); // devolve a memória do aparelho
  if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) { soltar(); return null; }
  gl.useProgram(programa);

  const pontos = montarTrofeu();
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, pontos, gl.STATIC_DRAW);
  for (const [nome, quantos, inicio] of [['p', 3, 0], ['n', 3, 12], ['m', 1, 24]]) {
    const i = gl.getAttribLocation(programa, nome);
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, quantos, gl.FLOAT, false, NUMEROS_POR_PONTO * 4, inicio);
  }
  gl.enable(gl.DEPTH_TEST);
  gl.uniform3fv(gl.getUniformLocation(programa, 'cor'), COR_BASE[bimestre] || COR_BASE[1]);
  const giro = gl.getUniformLocation(programa, 'giro'), incl = gl.getUniformLocation(programa, 'incl');
  const desenhar = (g, i) => {
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(giro, g);
    gl.uniform1f(incl, i);
    gl.drawArrays(gl.TRIANGLES, 0, pontos.length / NUMEROS_POR_PONTO);
  };
  return { desenhar, soltar };
}
