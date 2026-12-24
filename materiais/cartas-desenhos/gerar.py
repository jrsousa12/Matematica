#!/usr/bin/env python3
"""Ilustrações das 15 cartas colecionáveis (etapa 4 do refinamento, 24/12/2026). Uma cena por pessoa, ligada ao que ela fez,
sem rosto (decisão do professor). Caixa 160 x 160. Uso: python3 materiais/cartas-desenhos/gerar.py -> desenhos/<emblema>.svg"""
import os
from math import sin, cos, pi, radians
AQUI = os.path.dirname(os.path.abspath(__file__))
T = '#0a0e33'
def grad(i, cores, d='x1="0" y1="0" x2="0" y2="1"', tag='linearGradient'):
    n = len(cores) - 1
    return f'<{tag} id="{i}" {d}>' + ''.join(f'<stop offset="{round(100*k/n)}%" stop-color="{c}"/>' for k, c in enumerate(cores)) + f'</{tag}>'
BASE = (grad('ouro', ['#fff0a8', '#ffd23f', '#e09f14']) + grad('coral', ['#ffaa9e', '#ff7a6b', '#d9483a']) + grad('ciano', ['#8be7fd', '#1fb8e8', '#1187b0'])
        + grad('verde', ['#8ff0b4', '#35c274', '#1b8a4d']) + grad('roxo', ['#c9b5ff', '#8d6cf0', '#5b3fd1']) + grad('papel', ['#fffdf4', '#fbeecb', '#e8d196']) + grad('aco', ['#ffffff', '#cbd5f0', '#8796c4']))
FUNDO = {'Geometria': ['#2bb3a3', '#14646f', '#0c2f4a'], 'Álgebra': ['#8a63e8', '#4a2fa8', '#1f1660'], 'Números': ['#3f8cf0', '#2348b0', '#111f66']}
P = lambda d, fill='none', sw=3, cor=T, extra='': f'<path d="{d}" fill="{fill}" stroke="{cor}" stroke-width="{sw}" {extra}/>'
L = lambda d, cor, sw=2, op=1: P(d, 'none', sw, cor, f'stroke-opacity="{op}"')
C = lambda x, y, r, fill='none', sw=3, cor=T: f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" stroke="{cor}" stroke-width="{sw}"/>'
R = lambda x, y, w, h, r, fill, sw=3: f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" stroke="{T}" stroke-width="{sw}"/>'
E = lambda x, y, a, b, fill, sw=3: f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" fill="{fill}" stroke="{T}" stroke-width="{sw}"/>'
X = lambda x, y, t, s, cor=T: f'<text x="{x}" y="{y}" font-family="\'Lilita One\', sans-serif" font-size="{s}" text-anchor="middle" fill="{cor}">{t}</text>'
G = lambda t, c: f'<g transform="{t}">{c}</g>'
def pol(cx, cy, r, n, a0=0): return [(cx + r * sin(a0 + 2 * pi * k / n), cy - r * cos(a0 + 2 * pi * k / n)) for k in range(n)]
pts = lambda l: 'M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in l) + 'Z'
def estrela(x, y, r, n=5, m=.45): return pts([(x + (r if k % 2 == 0 else r * m) * sin(k * pi / n), y - (r if k % 2 == 0 else r * m) * cos(k * pi / n)) for k in range(2 * n)])
def engrenagem(x, y, r, n, fill, furo=.34):
    d = []
    for k in range(n):
        for da, rr in ((-.30, .82), (-.18, 1), (.18, 1), (.30, .82)): a = 2 * pi * (k + da) / n; d.append((x + r * rr * sin(a), y - r * rr * cos(a)))
    return P(pts(d), fill) + C(x, y, r * furo, '#1f1660')
def fundo(tema, sem):
    raios = ''.join(f'<path d="M80 84 L{80+170*sin(a-.1):.0f} {84-170*cos(a-.1):.0f} L{80+170*sin(a+.1):.0f} {84-170*cos(a+.1):.0f} Z" fill="#fff" fill-opacity=".07"/>' for a in [2 * pi * k / 12 for k in range(12)])
    est = ''.join(f'<path d="{estrela((sem*37+k*53)%148+6, (sem*61+k*29)%62+6, 2.4+k%3, 4, .3)}" fill="#fff" fill-opacity="{.5+.12*(k%4):.2f}"/>' for k in range(8))
    return f'<rect width="160" height="160" fill="url(#fundo)"/>{raios}{est}<circle cx="80" cy="84" r="60" fill="#fff" fill-opacity=".1"/>'
def quadrado(o, a, b, n, fill):  # quadrado de n x n casas: canto o, vetores do lado a e b
    p = lambda i, j: (o[0] + a[0] * i / n + b[0] * j / n, o[1] + a[1] * i / n + b[1] * j / n)
    g = ''.join(L(f'M{p(k,0)[0]:.1f} {p(k,0)[1]:.1f} L{p(k,n)[0]:.1f} {p(k,n)[1]:.1f} M{p(0,k)[0]:.1f} {p(0,k)[1]:.1f} L{p(n,k)[0]:.1f} {p(n,k)[1]:.1f}', '#ffffff', 1.3, .75) for k in range(1, n))
    return P(pts([p(0, 0), p(n, 0), p(n, n), p(0, n)]), fill) + g

def pitagoras():
    s = quadrado((24, 62), (33, 0), (0, 33), 3, 'url(#coral)') + quadrado((57, 95), (44, 0), (0, 44), 4, 'url(#ciano)') + quadrado((57, 62), (44, 33), (33, -44), 5, 'url(#ouro)')
    return G('translate(3 5)', s + P('M57 62 V95 H101 Z', '#ffffff') + L('M57 87 H65 V95', T, 2.2))
def euclides():
    papel = P('M30 44 H124 V124 H30 Z', 'url(#papel)') + P('M24 36 H130 A6 6 0 0 1 130 50 H24 A6 6 0 0 1 24 36 Z', 'url(#papel)') + P('M24 118 H130 A6 6 0 0 1 130 132 H24 A6 6 0 0 1 24 118 Z', 'url(#papel)')
    des = C(56, 96, 27, 'none', 2.4, '#1187b0') + C(83, 96, 27, 'none', 2.4, '#1187b0') + P('M56 96 H83 L69.5 72.6 Z', 'url(#ouro)', 2.4)
    comp = P('M92 26 L83 84 L83 96 L89.6 86 L100 32 Z', 'url(#aco)', 2.6) + P('M101 26 L112 84 L110.4 97 L104.6 87 L93 32 Z', 'url(#aco)', 2.6) + P('M112 84 L110.4 97 L104.6 87 Z', 'url(#coral)', 2.2) + C(96.6, 27, 8.5, 'url(#coral)', 2.6) + R(93.6, 9, 6, 12, 2, 'url(#ouro)', 2.2)
    return papel + des + comp
def hipatia():
    marcas = ''.join(L(f'M{80+47*sin(a):.1f} {90-47*cos(a):.1f} L{80+(40 if k%3 else 36)*sin(a):.1f} {90-(40 if k%3 else 36)*cos(a):.1f}', T, 2 if k % 3 else 2.8) for k, a in enumerate([2*pi*k/24 for k in range(24)]))
    return (C(80, 20, 9, 'none', 7.5) + C(80, 20, 9, 'none', 3.2, '#ffd23f') + P('M66 42 Q80 22 94 42 Z', 'url(#ouro)') + C(80, 90, 52, 'url(#ouro)') + marcas + C(80, 90, 33, '#4a2fa8') + C(80, 78, 19, 'none', 6) + C(80, 78, 19, 'none', 2.8, '#ffd23f')
        + P(estrela(66, 101, 6), '#fff0a8', 1.6) + P(estrela(96, 104, 5), '#fff0a8', 1.6) + P(estrela(101, 78, 4), '#fff0a8', 1.4)
        + G('rotate(38 80 90)', P('M80 40 L87 58 V122 L80 140 L73 122 V58 Z', 'url(#coral)', 2.6)) + C(80, 90, 6.5, 'url(#ouro)', 2.6))
def balanca():
    prato = lambda x, y: L(f'M{x} {y} L{x-21} {y+38} M{x} {y} L{x+21} {y+38}', T, 4) + L(f'M{x} {y} L{x-21} {y+38} M{x} {y} L{x+21} {y+38}', '#ffd23f', 1.6) + P(f'M{x-26} {y+38} H{x+26} Q{x+20} {y+53} {x} {y+53} Q{x-20} {y+53} {x-26} {y+38} Z', 'url(#ouro)')
    cx = lambda x, y: R(x, y, 19, 19, 3.5, 'url(#coral)', 2.4) + X(x + 9.5, y + 14.6, 'x', 17, '#fff')
    peso = lambda x, y, s: P(f'M{x-4*s} {y-15*s} H{x+4*s} L{x+3*s} {y-11*s} Q{x+9*s} {y-9*s} {x+9*s} {y} H{x-9*s} Q{x-9*s} {y-9*s} {x-3*s} {y-11*s} Z', 'url(#aco)', 2.2)
    return (P('M58 140 Q60 126 80 126 Q100 126 102 140 Z', 'url(#ouro)') + R(75.5, 40, 9, 90, 3, 'url(#ouro)') + cx(16, 69) + cx(36, 69) + peso(114, 88, 1.15) + peso(134, 88, .85)
        + prato(36, 50) + prato(124, 50) + P('M32 46 Q80 32 128 46 L127 53 Q80 41 33 53 Z', 'url(#ouro)') + C(80, 36, 9, 'url(#ciano)') + L('M80 32 V22', T, 3) + P(estrela(80, 18, 8), 'url(#ouro)', 2.2))
def parabola():
    grade = ''.join(L(f'M{34+k*15.4:.1f} 40 V132 M28 {46+k*15.4:.1f} H132', '#9db7ff', 1.2, .55) for k in range(6))
    return (R(22, 32, 116, 106, 10, 'url(#ouro)') + R(29, 39, 102, 92, 5, '#182468', 2.4) + grade + L('M80 44 V127 M34 104 H126', '#ffffff', 2.4) + L('M45 47 Q80 193 115 47', T, 8) + L('M45 47 Q80 193 115 47', '#ff7a6b', 4.4)
        + L('M80 49 V120', '#ffd23f', 2, .95) + C(63, 104, 6, 'url(#ouro)', 2.4) + C(97, 104, 6, 'url(#ouro)', 2.4) + C(80, 120, 5, 'url(#ciano)', 2.4))
def euler():
    pena = P('M136 22 C108 26 90 52 86 86 L82 104 L92 90 C118 84 134 58 136 22 Z', 'url(#coral)', 2.6) + L('M84 98 C94 66 110 44 130 28', T, 2) + L('M97 76 L112 70 M103 63 L120 56 M96 58 L95 70 M107 44 L105 58', T, 1.6, .7)
    livro = P('M80 124 C64 112 40 110 18 114 V68 C40 64 64 66 80 78 C96 66 120 64 142 68 V114 C120 110 96 112 80 124 Z', 'url(#papel)') + L('M80 78 V124', T, 2.6) + P('M18 114 C40 110 64 112 80 124 C96 112 120 110 142 114 V122 C120 118 98 120 80 132 C62 120 40 118 18 122 Z', 'url(#roxo)')
    return livro + X(49, 104, 'π', 42, '#5b3fd1') + X(112, 100, 'f(x)', 20, '#d9483a') + G('translate(-2 -10)', pena)
def gauss():
    tile = lambda x, t, f: R(x, 100, 21, 25, 4.5, f, 2.4) + X(x + 10.5, 117, t, 10.5 if len(t) > 2 else 14, T)
    arco = lambda a, b, h, c: L(f'M{a} 97 C{a} {h} {b} {h} {b} 97', T, 8) + L(f'M{a} 97 C{a} {h} {b} {h} {b} 97', c, 4.6)
    nomes = [('1', 'url(#coral)'), ('2', 'url(#ouro)'), ('3', 'url(#verde)'), ('98', 'url(#verde)'), ('99', 'url(#ouro)'), ('100', 'url(#coral)')]
    xs = [10, 33.5, 57, 82, 105.5, 129]
    return (R(5, 95, 150, 35, 8, '#111f66', 2.4) + arco(20.5, 139.5, 5, '#ff7a6b') + arco(44, 116, 36, '#ffd23f') + arco(67.5, 92.5, 66, '#5fd98f') + ''.join(tile(x, t, f) for x, (t, f) in zip(xs, nomes))
        + R(55, 134, 50, 20, 10, 'url(#ouro)', 2.4) + X(80, 149, '= 101', 14))
def ada():
    furos = ''.join(f'<rect x="{31+8.4*i:.1f}" y="{96+11*j}" width="4.6" height="7" rx="1.2" fill="{T}"/>' for i in range(11) for j in range(4) if (i * 5 + j * 3 + i * j) % 4 < 2)
    return (engrenagem(54, 58, 32, 12, 'url(#ouro)') + engrenagem(103, 46, 24, 10, 'url(#coral)') + engrenagem(118, 86, 19, 8, 'url(#aco)') + G('rotate(-5 78 116)', P('M24 88 H118 L130 100 V144 H24 Z', 'url(#papel)') + furos))
def camelo():
    corpo = P('M34 116 L37 92 C33 80 38 70 48 70 C52 52 62 52 67 66 C72 70 76 70 79 66 C84 50 95 51 98 68 C104 74 108 72 111 62 L114 46 C115 37 123 34 130 37 L140 42 C143 45 141 50 136 50 L125 51 C124 66 122 82 109 91 L108 116 H100 L98 95 H88 L87 116 H79 L77 96 H58 L52 116 H44 L46 98 L42 116 Z', 'url(#ouro)')
    return ('<circle cx="122" cy="26" r="0"/>' + P('M40 14 A17 17 0 1 0 55 39 A14 14 0 1 1 40 14 Z', '#fff0a8', 2.4) + P('M0 160 V112 Q36 96 78 112 Q120 128 160 106 V160 Z', '#e9b04c') + corpo
        + P('M52 69 C64 62 84 62 96 69 L98 86 Q74 94 50 86 Z', 'url(#coral)', 2.6) + L('M54 77 Q74 84 96 77', '#fff0a8', 2.4) + ''.join(L(f'M{x} {y} V{y+6}', T, 2.4) for x, y in ((56, 88), (66, 90), (76, 91), (86, 90), (94, 87)))
        + C(129, 42, 1.7, T, 0) + L('M35 92 Q28 98 30 106', T, 3) + P('M0 160 V136 Q50 116 96 134 Q130 146 160 132 V160 Z', '#c98524') + R(94, 128, 42, 25, 8, 'url(#papel)', 2.4) + X(115, 146, '35', 19, '#d9483a'))
def piao():
    return (E(80, 141, 30, 6, '#0a0e33', 0).replace('fill="#0a0e33"', 'fill="#0a0e33" fill-opacity=".45"') + G('rotate(10 80 140)', P('M75 22 H85 V46 H75 Z', 'url(#aco)', 2.6) + C(80, 20, 6, 'url(#coral)', 2.6)
        + P('M36 62 C36 78 62 116 80 140 C98 116 124 78 124 62 Z', 'url(#coral)') + P('M41 76 Q80 96 119 76 C114 88 106 101 98 113 Q80 122 62 113 C54 101 46 88 41 76 Z', 'url(#ouro)', 2.4) + E(80, 60, 44, 15, 'url(#ciano)') + E(80, 57, 25, 8, '#8be7fd', 2.4) + P('M75 44 H85 V57 Q80 60 75 57 Z', 'url(#aco)', 2.4))
        + L('M24 44 Q14 62 24 80 M136 36 Q150 56 140 78 M15 52 Q8 63 13 74', '#ffffff', 3.4, .85))
def borboleta():
    asa = P('M78 70 C64 34 34 22 22 34 C12 46 22 76 44 84 C28 88 26 112 40 124 C56 134 74 112 78 90 Z', 'url(#coral)') + P('M70 66 C58 46 42 38 33 43 C28 52 38 68 56 74 Z', 'url(#ouro)', 2.2) + P('M70 92 C58 90 44 96 43 106 C46 116 60 112 70 92 Z', 'url(#ciano)', 2.2) + C(38, 52, 3.6, '#fff', 0) + C(49, 104, 3.2, '#fff', 0)
    return asa + G('matrix(-1 0 0 1 160 0)', asa.replace('url(#coral)', 'url(#roxo)').replace('url(#roxo)', 'url(#coral)')) + L('M80 60 C76 44 70 36 62 33 M80 60 C84 44 90 36 98 33', T, 3) + R(75.5, 58, 9, 62, 4.5, 'url(#aco)', 2.6) + f'<path d="M80 14 V150" stroke="#ffffff" stroke-width="2.6" stroke-dasharray="6 6"/>'
def capelo():
    dip = G('rotate(-12 80 118)', R(32, 106, 96, 24, 5, 'url(#papel)') + E(32, 118, 5, 12, '#fffdf4', 2.6) + E(128, 118, 5, 12, '#e8d196', 2.6) + R(73, 105, 15, 26, 2, 'url(#coral)', 2.4) + P('M74 129 L68 147 L77 142 L81 131 Z', 'url(#coral)', 2.2) + P('M87 129 L95 146 L85 142 L80 131 Z', 'url(#coral)', 2.2))
    return dip + P('M44 60 V84 C58 98 102 98 116 84 V60 Z', '#2348b0') + P('M80 26 L144 54 L80 82 L16 54 Z', '#182468') + L('M80 32 L130 54', '#6f95ff', 2, .9) + L('M80 54 Q112 56 124 68 V88', T, 5) + L('M80 54 Q112 56 124 68 V88', '#ffd23f', 2.4) + E(80, 54, 6, 3.4, 'url(#ouro)', 2.2) + P('M119 87 H129 L132 107 H116 Z', 'url(#verde)', 2.4) + L('M121 94 L120 105 M127 94 L128 105', '#ffd23f', 1.8)
def orbita():
    cam = 'M36 122 C-2 92 28 44 66 62 C96 76 98 40 122 28 C144 18 156 44 138 54 C116 66 92 96 70 116 C58 128 46 130 36 122'
    lua = C(122, 42, 14, 'url(#aco)') + C(118, 38, 3, '#8796c4', 0) + C(127, 46, 2.4, '#8796c4', 0) + C(124, 34, 1.8, '#8796c4', 0)
    terra = C(50, 96, 27, 'url(#ciano)') + P('M30 88 C36 74 48 72 54 78 C58 84 48 88 50 94 C52 102 40 104 36 100 Z', 'url(#verde)', 1.8) + P('M58 102 C66 94 74 96 75 102 C73 110 66 116 60 114 Z', 'url(#verde)', 1.8) + L('M32 80 Q38 73 46 71', '#ffffff', 2.4, .8)
    nave = G('translate(98 78) rotate(42)', P('M0 -17 C8 -10 9 0 8 9 H-8 C-9 0 -8 -10 0 -17 Z', 'url(#papel)', 2.6) + C(0, -3, 3.6, 'url(#ciano)', 2) + P('M-8 9 L-14 15 L-6 13 Z M8 9 L14 15 L6 13 Z', 'url(#coral)', 2) + P('M-5 11 Q0 26 5 11 Z', 'url(#ouro)', 2))
    return f'<path d="{cam}" stroke="#ffffff" stroke-width="2.8" stroke-dasharray="5 6" fill="none"/>' + terra + lua + nave
def toro():
    return (E(80, 138, 46, 6, T, 0).replace(f'fill="{T}"', f'fill="{T}" fill-opacity=".4"') + E(80, 84, 62, 42, 'url(#roxo)') + L('M30 66 Q50 46 82 46', '#ffffff', 4, .6)
        + P('M50 80 Q80 104 110 80 Q80 62 50 80 Z', '#0c2f4a', 3) + L('M42 74 Q46 82 52 82 M118 74 Q114 82 108 82', T, 3) + L('M80 97 C66 104 64 122 76 126 M80 97 C94 104 96 122 84 126', T, 0.01)
        + L('M24 92 C38 58 122 56 137 90 C126 116 96 104 84 94', T, 7.5) + L('M24 92 C38 58 122 56 137 90 C126 116 96 104 84 94', '#ffd23f', 4) + f'<path d="M76 94 C60 106 36 112 24 92" stroke="#ffd23f" stroke-width="3" stroke-dasharray="4 5"/>' + C(24, 92, 5.5, 'url(#coral)', 2.4) + C(137, 90, 5.5, 'url(#coral)', 2.4))
def medalha():
    morro = P('M0 160 V126 C16 120 24 110 32 96 C42 80 60 82 66 102 C72 120 84 126 100 126 C120 124 136 118 160 122 V160 Z', '#1b8a4d') + P('M0 160 V142 Q40 132 80 142 T160 140 V160 Z', '#1fb8e8')
    fita = P('M50 8 H78 L92 58 L74 66 Z', 'url(#verde)') + P('M110 8 H82 L68 58 L86 66 Z', 'url(#ouro)')
    return morro + fita + C(80, 88, 34, 'url(#ouro)') + C(80, 88, 25, 'none', 2.2, '#a86f05') + P(estrela(80, 87, 17), '#fffbe6', 2.4) + L('M53 80 Q58 66 70 61', '#ffffff', 3, .85)

CENAS = {'pitagoras': (pitagoras, 'Geometria'), 'euclides': (euclides, 'Números'), 'hipatia': (hipatia, 'Álgebra'), 'alkhwarizmi': (balanca, 'Álgebra'), 'bhaskara': (parabola, 'Álgebra'), 'euler': (euler, 'Álgebra'), 'gauss': (gauss, 'Números'),
  'ada': (ada, 'Números'), 'malbatahan': (camelo, 'Números'), 'kovalevskaya': (piao, 'Álgebra'), 'noether': (borboleta, 'Álgebra'), 'gomide': (capelo, 'Números'), 'katherine': (orbita, 'Geometria'), 'mirzakhani': (toro, 'Geometria'), 'avila': (medalha, 'Números')}
if __name__ == '__main__':
    os.makedirs(f'{AQUI}/desenhos', exist_ok=True)
    for i, (nome, (cena, tema)) in enumerate(CENAS.items()):
        with open(f'{AQUI}/desenhos/{nome}.svg', 'w') as f:
            f.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" fill="none" stroke-linecap="round" stroke-linejoin="round"><defs>{BASE}{grad("fundo", FUNDO[tema])}</defs>{fundo(tema, i + 1)}{cena()}</svg>\n')
    print(f'{len(CENAS)} cartas gravadas')
