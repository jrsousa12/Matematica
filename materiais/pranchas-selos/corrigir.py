# Correções nos selos V2.4 enviados pelo professor (enviado/ -> corrigido/). Uso: python3 corrigir.py
import math, os
D = os.path.dirname(os.path.abspath(__file__))

def corrige(nome, trocas, saida=None):
    t = open(f'{D}/enviado/{nome}.svg', encoding='utf-8').read()
    for a, b in trocas:
        assert t.count(a) == 1, (nome, a[:50], t.count(a))
        t = t.replace(a, b)
    open(f'{D}/corrigido/{saida or nome}.svg', 'w', encoding='utf-8').write(t)

# Pitágoras: catetos 38 e 52, com um quadrado de verdade em cada lado
corrige('centro-geometria-3-ouro', [('width="52" height="46"', 'width="52" height="52"'),
    ('M186 168L222 120L270 156L238 206Z', 'M186 168L224 116L276 154L238 206Z')])
# Parábola e reta: os pontos ficam onde as duas se cruzam (conta: t = 0,287 e 0,9463 na curva)
corrige('centro-algebra-5-lendario', [('cx="165" cy="206"', 'cx="177" cy="198.7"'), ('cx="229" cy="162"', 'cx="248.2" cy="150.1"')])
# Raiz: sai o resto de um "x" escondido atrás da estrela
corrige('centro-numeros-3-ouro', [('<path d="M222 172l12 24 12-24" fill="none" stroke="#ffffff" stroke-opacity="0.7" stroke-width="4"/>', '')])
# Pizza: 3/4 desenhados de verdade, sem o remendo quadrado atrás da fatia
corrige('centro-numeros-2-prata', [
    ('<circle cx="196" cy="188" r="56" fill="#0f172a" fill-opacity="0.35"/>', '<path d="M196 188V132A56 56 0 1 0 252 188Z" fill="#0f172a" fill-opacity="0.35"/>'),
    ('<circle cx="194" cy="186" r="54" fill="#ea580c"', '<path d="M194 186V132A54 54 0 1 0 248 186Z" fill="#ea580c"'),
    ('<circle cx="194" cy="186" r="44" fill="#fde047"', '<path d="M194 186V142A44 44 0 1 0 238 186Z" fill="#fde047"'),
    ('<path d="M194 186V130H252V186Z" fill="#252c9e"/>', ''), ('M194 132V240M140 186H248', 'M194 132V240M140 186H248')])

# Opção B da Geometria Lendário: icosaedro (sólido de 20 faces) visto de frente, no lugar da estrela de 6 pontas
R, r, cx, cy = 60, 60 * 0.618, 200, 185
p = lambda raio, g: (cx + raio * math.cos(math.radians(g)), cy + raio * math.sin(math.radians(g)))
F = [p(R, -90 + 60 * k) for k in range(6)]
I = [p(r, -90 + 120 * k) for k in range(3)]
faces = [(I[0], I[1], I[2], '#fff3b0')]
for k in range(3):
    a, b, o = I[k], I[(k + 1) % 3], 2 * k
    faces += [(a, b, F[(o + 1) % 6], ['#5eead4', '#0f766e', '#2dd4bf'][k])]
    faces += [(a, F[o], F[(o + 1) % 6], ['#a7f3d0', '#14b8a6', '#5eead4'][k]), (b, F[(o + 2) % 6], F[(o + 1) % 6], ['#2dd4bf', '#115e59', '#99f6e4'][k])]
poli = lambda q: ' '.join(f'{x:.1f},{y:.1f}' for x, y in q)
novo = ''.join(f'<polygon points="{poli(f[:3])}" fill="{f[3]}" stroke="url(#aug5r)" stroke-width="3.6"/>' for f in faces)
novo = f'<polygon points="{poli(F)}" fill="none" stroke="#042f2e" stroke-width="13"/>' + novo + f'<polygon points="{poli(F)}" fill="none" stroke="url(#aug5r)" stroke-width="5"/>'
t = open(f'{D}/enviado/centro-geometria-5-lendario.svg', encoding='utf-8').read()
i = t.index('<polygon points="200,120 256,218 144,218"'); j = t.index('<polygon points="200.0,168.0')
open(f'{D}/corrigido/centro-geometria-5-lendario-b.svg', 'w', encoding='utf-8').write(t[:i] + novo + t[j:].replace('stroke-width="2.6"', 'stroke-width="2.6" transform="translate(200 185) scale(.8) translate(-200 -185)"', 1))
