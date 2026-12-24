#!/usr/bin/env python3
"""Figurinhas do álbum, uma por habilidade (59; etapa 4 do refinamento, 24/12/2026). Caixa 96 x 96, recorte branco de adesivo,
cor de fundo pela área. Usa as peças de materiais/cartas-desenhos/gerar.py. Uso: python3 materiais/figurinhas/gerar.py"""
import os, sys
sys.dont_write_bytecode = True
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(AQUI, '..', 'cartas-desenhos'))
from gerar import BASE, T, P, L, C, R, E, X, G, grad, pol, pts, estrela, engrenagem, quadrado
from math import sin, cos, pi
FUNDO = {'N': ['#6fb0ff', '#2f62d8'], 'A': ['#a98bf5', '#5f3cc4'], 'G': ['#45cdb9', '#14807f'], 'M': ['#ffbd66', '#e5762a'], 'E': ['#ff97bd', '#cf3f7f']}
O, V, Z, Y, W, B, S = 'url(#coral)', 'url(#verde)', 'url(#ciano)', 'url(#ouro)', 'url(#papel)', 'url(#roxo)', 'url(#aco)'
D = lambda d, cor, sw=3, borda=2.6: L(d, T, sw + borda) + L(d, cor, sw)       # traço colorido com contorno
seta = lambda x, y, g, cor=W, e=1: G(f'translate({x} {y}) rotate({g}) scale({e})', P('M-9 -3 H1 V-8 L11 0 L1 8 V3 H-9 Z', cor, 2))
ficha = lambda x, y, w, h, t, s, f=W, cor=T: R(x, y, w, h, 5, f, 2.4) + X(x + w / 2, y + h / 2 + s * .35, t, s, cor)
frac = lambda x, y, a, b, s, cor=T: X(x, y - 3, a, s, cor) + L(f'M{x-s*.42} {y} H{x+s*.42}', cor, 2.2) + X(x, y + s * .82, b, s, cor)
eixos = lambda: R(14, 14, 68, 68, 7, '#182468', 2.6) + ''.join(L(f'M{14+k*11.3:.1f} 17 V79 M17 {14+k*11.3:.1f} H79', '#9db7ff', .9, .45) for k in range(1, 6)) + L('M25 18 V78 M18 71 H78', '#fff', 2.2)
barras = lambda x, y, hs, cs, w=10, g=3: ''.join(R(x + i * (w + g), y - h, w, h, 2, c, 2.2) for i, (h, c) in enumerate(zip(hs, cs)))
setor = lambda x, y, r, a, b, f, sw=2: P(f'M{x} {y} L{x+r*sin(a):.1f} {y-r*cos(a):.1f} A{r} {r} 0 {int(b-a > pi)} 1 {x+r*sin(b):.1f} {y-r*cos(b):.1f} Z', f, sw)
boneco = lambda x, y, f, e=1: G(f'translate({x} {y}) scale({e})', P('M-9 20 C-9 6 -5 2 0 2 C5 2 9 6 9 20 Z', f, 2.4) + C(0, -5, 7, f, 2.4))
def cubo(x, y, a, f, l='#1187b0', t='#8be7fd'):
    h = a * .45
    return P(f'M{x} {y} H{x+a} V{y+a} H{x} Z', f, 2.2) + P(f'M{x} {y} L{x+h} {y-h} H{x+a+h} L{x+a} {y} Z', t, 2.2) + P(f'M{x+a} {y} L{x+a+h} {y-h} V{y+a-h} L{x+a} {y+a} Z', l, 2.2)
def balanca(e, d):
    prato = lambda x, y: L(f'M{x} {y-19} L{x-13} {y} M{x} {y-19} L{x+13} {y}', T, 2) + P(f'M{x-16} {y} H{x+16} Q{x+11} {y+10} {x} {y+10} Q{x-11} {y+10} {x-16} {y} Z', Y, 2.4)
    return P('M34 84 Q36 74 48 74 Q60 74 62 84 Z', Y, 2.4) + R(45, 26, 6, 50, 2, Y, 2.4) + e + d + prato(25, 53) + prato(71, 53) + P('M21 31 Q48 21 75 31 V36 Q48 27 21 36 Z', Y, 2.4) + C(48, 25, 6, Z, 2.4)
foguete = lambda x, y, e: G(f'translate({x} {y}) scale({e})', P('M-8 6 L-15 18 L-6 15 Z M8 6 L15 18 L6 15 Z', O, 2.4) + P('M0 -26 C11 -16 11 2 8 15 H-8 C-11 2 -11 -16 0 -26 Z', W, 2.6) + C(0, -7, 4.6, Z, 2.2) + P('M-5 16 Q0 34 5 16 Z', Y, 2))
lupa = lambda x, y, r: D(f'M{x+r*.75} {y+r*.75} L{x+r*1.55} {y+r*1.55}', '#ff7a6b', 6) + f'<circle cx="{x}" cy="{y}" r="{r}" fill="#dff7ff" fill-opacity=".45" stroke="{T}" stroke-width="6.4"/>' + C(x, y, r, 'none', 2.8, '#ffd23f')
pino = lambda x, y, f=O: P(f'M{x} {y} C{x-5} {y-9} {x-9} {y-13} {x-9} {y-19} A9 9 0 0 1 {x+9} {y-19} C{x+9} {y-13} {x+5} {y-9} {x} {y} Z', f, 2.4) + C(x, y - 19, 3.4, '#fff', 1.8)
xis = lambda x, y, a=15: R(x, y, a, a, 3, O, 2.2) + X(x + a / 2, y + a * .78, 'x', a * .92, '#fff')

F = {
 '9N1.5': lambda: ''.join(ficha(x, y, 31, 31, t, 30, f, '#fff') for x, y, t, f in ((15, 15, '+', O), (50, 15, '−', V), (15, 50, '×', B), (50, 50, '÷', Y))),
 '9N2.1': lambda: P('M10 22 H22 L32 58 H72 L82 32 H25', 'none', 6.4) + P('M26 33 H81 L73 57 H33 Z', Y, 2.6) + L('M40 34 L43 56 M53 34 V56 M67 34 L64 56 M29 45 H77', T, 1.8) + D('M10 22 H22 L33 62 H72', '#cbd5f0', 2.8) + C(38, 73, 6, O, 2.6) + C(67, 73, 6, O, 2.6) + R(36, 15, 15, 18, 3, V, 2.2) + C(61, 24, 8, O, 2.2),
 '9N1.1': lambda: ficha(12, 18, 46, 30, '0,5', 24, W, '#2f62d8') + R(26, 53, 58, 26, 5, Y, 2.4) + X(55, 63.6, 'cinco', 11.5) + X(55, 75, 'décimos', 11.5) + G('translate(70 34) rotate(35)', P('M-5 -20 H5 V10 L0 20 L-5 10 Z', O, 2.4) + P('M-5 10 H5 L0 20 Z', W, 2) + P('M-5 -20 H5 V-14 H-5 Z', S, 2)),
 '9N1.2': lambda: quadrado((11, 22), (40, 0), (0, 40), 10, Z) + ''.join(R(58, 22 + 4 * k, 6, 4, .5, Y, 1.4) for k in range(10)) + ''.join(R(74, 30 + 11 * k, 7, 7, 1.5, O, 2) for k in range(3)) + X(31, 80, '1', 15, '#fff') + X(59, 80, '0,1', 10, '#fff') + X(78, 80, '0,01', 9.5, '#fff'),
 '9N1.7': lambda: C(48, 49, 33, '#e8a24a', 2.8) + ''.join(setor(48, 49, 27, a, a + pi / 2, Y, 2.4) for a in (pi / 2, pi, 3 * pi / 2)) + setor(48, 49, 27, 0, pi / 2, '#fff3d6', 2.4) + ''.join(C(x, y, 4, O, 1.8) for x, y in ((60, 61), (36, 61), (36, 38), (52, 68), (28, 52))),
 '9N1.8': lambda: ''.join(R(13 + k * 35, 20, 35, 20, 1, O if k < 1 else '#fff', 2.4) for k in range(2)) + ''.join(R(13 + k * 17.5, 56, 17.5, 20, 1, O if k < 2 else '#fff', 2.4) for k in range(4)) + X(48, 54, '=', 20, '#fff'),
 '9N1.9': lambda: C(48, 26, 16, O, 2.6) + frac(48, 26, '1', '2', 13, '#fff') + C(25, 65, 16, Y, 2.6) + X(25, 70, '0,5', 14.5) + C(71, 65, 16, V, 2.6) + X(71, 70, '50%', 13, '#fff') + D('M28 41 Q29 36 32 33 M68 41 Q67 36 64 33 M43 70 Q48 72 53 70', '#fff', 2.6),
 '9N1.4': lambda: D('M9 62 H87', '#fff', 3) + D(' '.join(f'M{x} 55 V69' for x in (20, 34, 48, 62, 76)), '#fff', 2.4) + X(20, 84, '−1', 12, '#fff') + X(48, 84, '0', 12, '#fff') + X(76, 84, '1', 12, '#fff') + pino(27, 56, Y) + pino(66, 56) ,
 '9N2.3': lambda: G('rotate(-14 48 48)', P('M14 48 L33 22 H80 A5 5 0 0 1 85 27 V69 A5 5 0 0 1 80 74 H33 Z', O, 2.8) + C(30, 48, 4.6, '#fff', 2.4) + X(60, 60, '%', 36, '#fff')) + D('M27 52 C14 60 12 74 20 82', '#ffd23f', 2),
 '9N1.11': lambda: D('M48 28 L30 46 M48 28 L66 46 M66 54 L52 72 M66 54 L80 72', '#fff', 2.6) + C(48, 23, 13, Y, 2.6) + X(48, 29, '12', 17) + C(28, 50, 11, O, 2.6) + X(28, 56, '2', 17, '#fff') + C(66, 50, 11, Y, 2.6) + X(66, 56, '6', 17) + C(50, 76, 10, O, 2.6) + X(50, 82, '2', 16, '#fff') + C(79, 76, 10, O, 2.6) + X(79, 82, '3', 16, '#fff'),
 '9N2.4': lambda: engrenagem(36, 40, 25, 12, Y) + engrenagem(70, 64, 18, 8, O) + X(36, 82, '12', 14, '#fff') + X(74, 37, '8', 14, '#fff'),
 '9N1.3': lambda: P('M10 26 A8 8 0 0 1 18 18 H42 A8 8 0 0 1 50 26 V50 A8 8 0 0 1 42 58 H30 L20 67 V58 H18 A8 8 0 0 1 10 50 Z', V, 2.6) + frac(30, 38, '3', '4', 17, '#fff') + P('M46 45 A8 8 0 0 1 54 37 H79 A8 8 0 0 1 87 45 V68 A8 8 0 0 1 79 76 H77 V85 L67 76 H54 A8 8 0 0 1 46 68 Z', O, 2.6) + L('M52 58 L56 57 L60 68 L66 46 H81', '#fff', 3.2) + X(73, 68, '2', 19, '#fff'),
 '9N1.10': lambda: R(9, 47, 78, 30, 8, W, 2.6) + X(48, 68, '0,333…', 19, '#2f62d8') + C(32, 27, 14.5, Y, 2.6) + frac(32, 27, '1', '3', 12.5) + X(56, 34, '=', 22, '#fff') + D('M62 82 A12 7 0 0 0 79 81', '#ff7a6b', 2.4),
 '9N1.6': lambda: ''.join(cubo(14 + 20 * i, 47 + 20 * j - 0, 20, Z) for j in (1, 0) for i in (0, 1)) + X(70, 36, '2', 32, '#fff') + X(83, 24, '3', 18, '#ffd23f'),
 '9N2.2': lambda: P('M24 16 L10 27 L16 38 L22 35 V55 H46 V35 L52 38 L58 27 L44 16 Q34 24 24 16 Z', O, 2.6) + P('M50 52 H82 L85 84 H70 L66 66 L62 84 H47 Z', Z, 2.6) + X(70, 42, '×', 26, '#fff') + L('M51 59 H82', T, 1.8),
 '9A2.2': lambda: R(24, 32, 48, 40, 7, Z, 2.8) + C(48, 52, 12, '#182468', 2.4) + L('M48 52 L55 46', '#ffd23f', 3) + P('M34 32 L30 20 H52 L48 32 Z', S, 2.4) + xis(33, 6, 14) + P('M72 54 H82 V66 H72 Z', S, 2.4) + C(80, 77, 8.5, Y, 2.4) + X(80, 82, '7', 14) + ''.join(R(x, 72, 9, 8, 2, S, 2.2) for x in (29, 56)),
 '9A1.4': lambda: ficha(14, 12, 68, 28, '2 (x + 1)', 16.5, W, '#5b3fd1') + X(48, 56, '=', 18, '#fff') + ''.join(R(11 + 24.5 * k, 60, 22, 22, 3, B, 2.2) + X(22 + 24.5 * k, 77, 'x', 17, '#fff') for k in (0, 1)) + ''.join(R(61, 60 + 0 * k, 0, 0, 0, Y, 0) + R(60.5 + 13 * k, 60, 11, 22, 2.5, Y, 2.2) + X(66 + 13 * k, 76.5, '1', 14) for k in (0, 1)),
 '9A1.3': lambda: ''.join(R(12 + 27 * c + 0, 76 - 11 * (h + 1), 20, 10, 2, f, 2) for c, n, f in ((0, 1, O), (1, 3, Y), (2, 5, V)) for h in range(n)) + D('M14 48 Q20 26 44 20', '#fff', 2.6) + G('translate(45 20) rotate(-8)', P('M-2 -6 L8 0 L-2 6 Z', '#fff', 2)),
 '9A1.1': lambda: balanca(xis(17, 38), R(59, 42, 11, 11, 2, S, 2) + R(72, 42, 11, 11, 2, S, 2) + R(65, 31, 11, 11, 2, S, 2)),
 '9A1.2': lambda: P('M12 32 H28 A6 6 0 1 1 38 32 H46 V44 A6 6 0 1 1 46 55 V66 H12 Z', O, 2.6) + X(28, 58, 'x', 24, '#fff') + P('M57 34 H84 V68 H73 A6 6 0 1 0 63 68 H57 V56 A6 6 0 1 0 57 45 Z', Y, 2.6) + X(74, 58, '=', 20),
 '9A2.3': lambda: eixos() + D('M24 26 L76 66', '#ff7a6b', 3.4) + D('M24 72 L74 22', '#8be7fd', 3.4) + P(estrela(48.5, 45.8, 10.5), Y, 2.2),
 '9A2.1': lambda: foguete(26, 58, .72) + foguete(63, 47, 1.42) + L('M14 80 H38 M42 87 H84', '#fff', 2.6),
 '9A1.5': lambda: eixos() + D('M20 78 L76 22', '#ffd23f', 3.4) + C(36.3, 61, 4, O, 2) + C(59, 39, 4, O, 2),
 '9A1.8': lambda: eixos() + D('M32 24 Q52 112 72 24', '#ff7a6b', 3.4) + D('M20 66 L78 34', '#8be7fd', 3.4),
 '9A2.5': lambda: P('M10 66 V54 C10 49 16 47 24 46 L32 32 Q33 29 37 29 H60 Q64 29 66 32 L73 46 C82 47 87 50 87 56 V66 Z', Y, 2.8) + P('M29 46 L36 34 H46 V46 Z M50 34 H60 L67 46 H50 Z', '#dff7ff', 2.2) + ficha(36, 15, 26, 13, 'TÁXI', 9.5) + ''.join(R(12 + 12.4 * k, 53, 6.2, 5, .5, T, 0) for k in range(6)) + C(28, 67, 9, '#182468', 2.8) + C(28, 67, 3.4, S, 1.8) + C(69, 67, 9, '#182468', 2.8) + C(69, 67, 3.4, S, 1.8) + D('M10 83 H86', '#fff', 2),
 '9A1.6': lambda: R(16, 27, 50, 50, 3, V, 2.8) + X(41, 61, 'x²', 28, '#fff') + D('M16 18 H66 M75 27 V77', '#ffd23f', 2.4) + ''.join(L(d, T, 2) for d in ('M16 13 V23', 'M66 13 V23', 'M70 27 H80', 'M70 77 H80')) + R(33, 9, 16, 16, 4, W, 2) + X(41, 21, 'x', 14) + R(68, 44, 16, 16, 4, W, 2) + X(76, 56, 'x', 14),
 '9A1.7': lambda: R(14, 14, 68, 68, 7, '#182468', 2.6) + ''.join(L(f'M{14+k*11.3:.1f} 17 V79 M17 {14+k*11.3:.1f} H79', '#9db7ff', .9, .45) for k in range(1, 6)) + L('M25 18 V78 M18 54 H78', '#fff', 2.2) + D('M25 20 Q48 126 71 20', '#ff7a6b', 3.6) + P(estrela(34.2, 54, 8.5), Y, 2) + P(estrela(61.8, 54, 8.5), Y, 2),
 '9A2.4': lambda: R(66, 14, 18, 26, 3, W, 2.4) + D('M62 41 H81', '#ff7a6b', 3.4) + L('M64 43 L67 56 H76 L79 43 M70 43 L72 56 M75 43 L69 56', '#fff', 1.6) + f'<path d="M20 74 Q36 4 71 34" stroke="#fff" stroke-width="2.6" stroke-dasharray="5 5"/>' + C(24, 66, 13, 'url(#coral)', 2.6) + L('M11 66 H37 M24 53 V79 M15 57 Q23 66 15 75 M33 57 Q25 66 33 75', T, 1.7),
 '9G1.9': lambda: D('M12 30 H84 M12 50 H84', '#ffd23f', 5) + D('M66 12 V84', '#ff7a6b', 5) + D('M16 84 L46 12', '#8be7fd', 5) + L('M66 59 H75 V50', '#fff', 2.4),
 '9G1.10': lambda: setor(57.2, 32, 17, pi / 2, pi + .43, O) + setor(41.6, 64, 17, pi / 2, pi + .43, O) + D('M11 32 H85 M11 64 H85', '#fff', 4) + D('M66 14 L33 82', '#ffd23f', 4),
 '9G1.5': lambda: P('M48 15 L84 76 H12 Z', W, 3) + setor(12, 76, 19, .53 + .0, pi / 2, O) + setor(84, 76, 19, -pi / 2, -.53, V) + setor(48, 15, 19, pi - .53, pi + .53, Y) + L('M48 15 L84 76 H12 Z', T, 3),
 '9G1.6': lambda: P('M30 12 L50 44 H10 Z', O, 2.8) + R(55, 16, 28, 28, 1, Y, 2.8) + P('M20 54 H46 L38 82 H12 Z', Z, 2.8) + P('M60 54 H78 L87 82 H51 Z', B, 2.8),
 '9G1.4': lambda: P(pts(pol(33, 37, 23, 6)), Y, 2.8) + P('M56 46 L84 40 L76 58 L86 80 L60 84 L44 68 L62 62 Z', O, 2.8) + ''.join(C(x, y, 2.8, '#fff', 1.8) for x, y in pol(33, 37, 23, 6)),
 '9G2.3': lambda: P(pts(pol(48, 50, 36, 5)), Y, 2.8) + ''.join(D(f'M{a[0]:.1f} {a[1]:.1f} L{b[0]:.1f} {b[1]:.1f}', '#5b3fd1', 1.8, 0) for a, b in [(pol(48, 50, 36, 5)[0], pol(48, 50, 36, 5)[k]) for k in (2, 3)]) + setor(*pol(48, 50, 36, 5)[0], 15, pi - .942, pi + .942, O),
 '9G1.7': lambda: ''.join(G(f'translate({x} {y}) scale({e})', P('M-14 0 V-18 L0 -32 L14 -18 V0 Z', O, 2.6 / e) + R(-4, -12, 8, 12, 1, W, 2 / e) + D('M-17.5 -15.5 L0 -34 L17.5 -15.5', '#ffd23f', 2 / e, 2.4 / e)) for x, y, e in ((23, 78, .7), (62, 78, 1.4))) + D('M9 79 H87', '#fff', 2.4),
 '9G2.5': lambda: C(70, 20, 9, Y, 2.4) + P('M20 78 V26 L86 78 Z', '#0c2f4a', 0).replace('fill="#0c2f4a"', 'fill="#fff" fill-opacity=".22"') + R(19, 48, 8, 30, 1, '#b5713a', 2.4) + C(23, 34, 16, V, 2.6) + C(17, 30, 3, '#8ff0b4', 0) + R(61, 60, 4.6, 18, 1, O, 2.2) + f'<path d="M23 18 L86 78" stroke="#ffd23f" stroke-width="2.6" stroke-dasharray="5 4"/>' + D('M10 79 H87', '#fff', 2.4),
 '9G2.6': lambda: D('M12 24 H84 M12 46 H84 M12 74 H84', '#fff', 3) + D('M36 13 L20 84', '#ff7a6b', 4) + D('M50 13 L78 84', '#ffd23f', 4) + ''.join(C(x, y, 4, Z, 2) for x, y in ((33.5, 24), (28.6, 46), (22.2, 74), (54.3, 24), (63, 46), (74, 74))),
 '9G2.4': lambda: ''.join(R(58 + (k % 2) * 6 - 0, 12 + 11 * k, 24 - (k % 2) * 6, 11, 1, '#ff9c8f', 1.8) for k in range(6)) + P('M58 20 V78 H14 Z', '#fff', 0).replace('fill="#fff"', 'fill="#fff" fill-opacity=".25"') + D('M14 78 L54 18 M23 81 L62 22', '#ffd23f', 3) + ''.join(D(f'M{17.6+7*k:.1f} {72.6-10.5*k:.1f} L{27+7*k:.1f} {75-10.5*k:.1f}', '#ffd23f', 2, 2) for k in range(1, 5)) + D('M10 80 H86', '#fff', 2.6) ,
 '9G1.8': lambda: C(48, 48, 35, W, 3) + D('M48 48 L73 24', '#ff7a6b', 3.4) + D('M14 55 L82 41', '#1fb8e8', 3.4) + D('M24 73 L62 80', '#ffd23f', 3.4) + C(48, 48, 4.4, O, 2.2),
 '9G2.7': lambda: C(48, 48, 34, '#182468', 3) + C(48, 48, 27, S, 2.4) + C(48, 48, 24, '#14807f', 1.6) + ''.join(L(f'M48 48 L{x:.1f} {y:.1f}', '#fff', 1.8) for x, y in pol(48, 48, 24, 12)) + C(48, 48, 6, O, 2.4) + D('M48 9 A39 39 0 0 1 86 40', '#ffd23f', 3),
 '9G1.2': lambda: P('M48 12 L14 66 L42 82 Z', Y, 2.6) + P('M48 12 L42 82 L84 62 Z', O, 2.6) + f'<path d="M14 66 L56 50 L84 62 M56 50 L48 12" stroke="{T}" stroke-width="1.8" stroke-dasharray="4 4" stroke-opacity=".7"/>' + ''.join(C(x, y, 4.6, '#fff', 2.2) for x, y in ((48, 12), (14, 66), (42, 82), (84, 62))),
 '9G1.3': lambda: ''.join(R(x, y, 19, 19, 1.5, f, 2.4) for x, y, f in ((29, 10, O), (10, 29, Z), (29, 29, Y), (48, 29, Z), (67, 29, B), (29, 48, O))) + cubo(57, 62, 17, Y, '#d9483a', '#8be7fd') ,
 '9G2.8': lambda: eixos() + D('M31 65 L70 26', '#8be7fd', 3) + C(31, 65, 5, O, 2.2) + C(70, 26, 5, O, 2.2) + P(estrela(50.5, 45.5, 9.5), Y, 2.2),
 '9G1.1': lambda: P('M12 74 V22 H22 V46 L40 74 Z', O, 2.8) + G('matrix(-1 0 0 1 96 0)', P('M12 74 V22 H22 V46 L40 74 Z', Z, 2.8)) + f'<path d="M48 10 V86" stroke="#fff" stroke-width="2.8" stroke-dasharray="6 5"/>' + D('M34 26 Q48 14 60 24', '#ffd23f', 2.6) + G('translate(61 25) rotate(45)', P('M-2 -5 L7 0 L-2 5 Z', Y, 1.8)),
 '9G2.1': lambda: P('M10 28 L34 20 V74 L10 82 Z M62 28 L86 20 V74 L62 82 Z', W, 2.6) + P('M34 20 L62 28 V82 L34 74 Z', '#cdeed6', 2.6) + P('M10 58 Q24 50 34 58 V74 L10 82 Z', Z, 1.6) + f'<path d="M20 48 Q34 34 44 52 T72 58" stroke="#d9483a" stroke-width="3" stroke-dasharray="5 4"/>' + C(20, 48, 4, Y, 2) + pino(72, 57),
 '9G2.2': lambda: P('M12 82 V28 L66 82 Z M23 70 V52 L41 70 Z', Y, 2.8, extra='fill-rule="evenodd"') + ''.join(L(f'M12 {y} H17', T, 1.6) for y in (40, 48, 56, 64, 72)) + G('translate(63 18) rotate(8)', P('M-4 2 L-19 50 L-19 58 L-13 52 L2 5 Z', S, 2.4) + P('M4 2 L13 50 L10 58 L5 52 L-2 5 Z', S, 2.4) + C(0, 0, 6, O, 2.4)),
 '9M2.1': lambda: G('rotate(-18 44 66)', R(8, 56, 74, 19, 3, Y, 2.6) + ''.join(L(f'M{14+6*k} 56 V{64 if k%3==0 else 61}', T, 1.8) for k in range(11))) + P('M52 12 H82 V44 A7 7 0 0 1 75 51 H59 A7 7 0 0 1 52 44 Z', '#fff', 0).replace('fill="#fff"', 'fill="#fff" fill-opacity=".5"') + P('M53 29 H81 V44 A6 6 0 0 1 75 50 H59 A6 6 0 0 1 53 44 Z', Z, 1.6) + L('M50 12 H82 V44 A7 7 0 0 1 75 51 H59 A7 7 0 0 1 52 44 V12', T, 2.6) + L('M75 20 H82 M77 27 H82 M75 34 H82 M77 41 H82', T, 1.8),
 '9M2.2': lambda: R(20, 26, 56, 46, 3, V, 2.6) + ''.join(L(d, '#1b8a4d', 1.6) for d in ('M48 27 V71',)) + C(48, 49, 8, 'none', 1.8, '#fff') + ''.join(R(x - 2.6, y - 7, 5.2, 13, 1.6, W, 1.8) for x, y in [(20 + 11.2 * k, 26) for k in range(6)] + [(20 + 11.2 * k, 72) for k in range(6)] + [(20, 41), (20, 57), (76, 41), (76, 57)]) + D('M12 84 H84 M86 80 V16', '#ffd23f', 2.4),
 '9M2.3': lambda: ''.join(R(14 + 17 * i, 14 + 17 * j, 17, 17, 1, (Z if (i + j) % 2 else '#fff') if i + 4 * j < 14 else 'none', 2.2) for i in range(4) for j in range(4)) + G('translate(72 72) rotate(-12)', R(-10, -10, 20, 20, 2, Y, 2.6)),
 '9M2.4': lambda: P('M12 32 V68 A17 7 0 0 0 46 68 V32 Z', '#fff', 0).replace('fill="#fff"', 'fill="#fff" fill-opacity=".55"') + P('M12 46 V68 A17 7 0 0 0 46 68 V46 A17 7 0 0 1 12 46 Z', Z, 1.6) + E(29, 46, 17, 7, '#8be7fd', 1.6) + L('M12 32 V68 A17 7 0 0 0 46 68 V32', T, 2.6) + E(29, 32, 17, 7, 'none', 2.6) + cubo(54, 50, 24, O, '#d9483a', '#ffc9c1') + P('M29 10 C24 17 23 19 23 21.5 A6 6 0 0 0 35 21.5 C35 19 34 17 29 10 Z', Z, 2.2),
 '9E2.4': lambda: G('rotate(-12 34 56)', R(12, 34, 42, 42, 8, '#fff', 2.8) + ''.join(C(x, y, 4, O, 0) for x, y in ((22, 44), (44, 44), (33, 55), (22, 66), (44, 66)))) + G('rotate(14 66 30)', R(51, 15, 30, 30, 6, O, 2.6) + ''.join(C(x, y, 3.2, '#fff', 0) for x, y in ((59, 23), (66, 30), (73, 37)))) + L('M64 62 Q74 64 78 74 M60 72 Q66 74 68 80', '#fff', 2.8),
 '9E1.2': lambda: R(11, 16, 36, 64, 4, W, 2.6) + P('M11 30 V20 A4 4 0 0 1 15 16 H43 A4 4 0 0 1 47 20 V30 Z', Z, 2.2) + L('M29 16 V80 M11 42 H47 M11 54 H47 M11 67 H47', T, 1.8) + barras(54, 80, (22, 44, 32), (O, Y, V), 9, 2) + L('M52 81 H87', T, 2.6),
 '9E2.1': lambda: R(12, 14, 58, 58, 5, W, 2.6) + barras(20, 64, (18, 34, 26, 42), (O, Y, V, Z), 9, 2) + lupa(58, 54, 17),
 '9E1.5': lambda: barras(14, 80, (26, 48, 34, 58, 40), (O, Y, V, B, Z), 12, 2) + D('M9 39 H87', '#fff', 3),
 '9E1.4': lambda: ''.join(C(x, y, 6.4, f, 2.2) for x, y, f in ((18, 60, Z), (33, 60, Z), (48, 60, O), (48, 46, O), (48, 32, O), (63, 60, Z), (63, 46, Z), (78, 60, Z))) + D('M10 69 H86', '#fff', 2.8) + D('M18 81 H78', '#ffd23f', 2.6) + P('M20 75 L11 81 L20 87 Z M76 75 L85 81 L76 87 Z', Y, 2) + P(estrela(48, 17, 8), Y, 2),
 '9E1.1': lambda: boneco(24, 34, S) + boneco(48, 26, S) + boneco(72, 34, S) + boneco(34, 60, Y, 1.12) + boneco(62, 60, O, 1.12),
 '9E1.3': lambda: C(42, 50, 32, '#fff', 2.8) + C(42, 50, 22.5, O, 2.2) + C(42, 50, 13, '#fff', 2.2) + C(42, 50, 5, O, 2) + D('M42 50 L74 22', '#ffd23f', 3.4) + P('M70 26 L72 13 L80 8 L79 17 L88 17 L83 25 Z', Z, 2.2),
 '9E2.3': lambda: D('M20 74 H40 Q50 74 50 64 V56 Q50 48 58 48 H66 Q76 48 76 38 V28', '#fff', 4) + ''.join(C(x, y, 10.5, f, 2.6) + X(x, y + 5.4, t, 15, c) for x, y, t, f, c in ((20, 74, '1', O, '#fff'), (49, 62, '2', Y, T), (75, 44, '3', V, '#fff'))) + P('M73 28 V8 H56 L61 14 L56 20 H73', O, 2.4) + R(12, 14, 30, 36, 4, W, 2.4) + L('M19 25 l3 3 l5 -6 M19 38 l3 3 l5 -6', '#1b8a4d', 2.6) + L('M31 25 H37 M31 38 H37', T, 2.2),
 '9E2.2': lambda: P('M10 24 A9 9 0 0 1 19 15 H77 A9 9 0 0 1 86 24 V58 A9 9 0 0 1 77 67 H42 L26 83 V67 H19 A9 9 0 0 1 10 58 Z', '#fff', 2.8) + setor(33, 41, 17, 0, 2.3, O) + setor(33, 41, 17, 2.3, 4.3, Y) + setor(33, 41, 17, 4.3, 2 * pi, Z) + barras(57, 57, (12, 20, 29), (V, B, O), 7, 1.4),
}
def svg(cod):
    area = cod[1]
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" fill="none" stroke-linecap="round" stroke-linejoin="round">'
      f'<defs>{BASE}{grad("f" + area, FUNDO[area])}</defs><rect x="1" y="1" width="94" height="94" rx="17" fill="#fff"/><rect x="4.5" y="4.5" width="87" height="87" rx="13.5" fill="url(#f{area})"/>'
      f'<path d="M4.5 40 V18 A13.5 13.5 0 0 1 18 4.5 H60 Z" fill="#fff" fill-opacity=".13"/>{F[cod]()}</svg>\n')
if __name__ == '__main__':
    sys.exit('Desenhos V1 substituídos em 24/12/2026: os atuais (V3, do professor) estão em desenhos/. Não regravar.')
    os.makedirs(f'{AQUI}/desenhos', exist_ok=True)
    for cod in F:
        with open(f'{AQUI}/desenhos/{cod}.svg', 'w') as f: f.write(svg(cod))
    print(f'{len(F)} figurinhas gravadas')
