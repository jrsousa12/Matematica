#!/usr/bin/env python3
"""8 acessórios do astronauta (etapa 3 do refinamento, 24/12/2026). Desenhados na caixa 200 x 200 das poses de materiais/mascotes-v20.
Cada peça tem camada de trás (entra antes do grupo "mochila") e da frente (entra no grupo vazio "acessorio", que fica dentro
do corpo e por isso acompanha a inclinação de cada pose).
Uso: python3 materiais/acessorios/gerar.py  -> grava desenhos/<id>.svg (peça sozinha, com as camadas em <g id="tras|frente">)."""
import os
AQUI = os.path.dirname(os.path.abspath(__file__))
T = '#0a0e33'  # mesmo contorno das poses
def grad(i, cores, d='x1="0" y1="0" x2="0" y2="1"'):
    n = len(cores) - 1
    return f'<linearGradient id="{i}" {d}>' + ''.join(f'<stop offset="{round(100*k/n)}%" stop-color="{c}"/>' for k, c in enumerate(cores)) + '</linearGradient>'
OURO = grad('ac-ouro', ['#fff0a8', '#ffd23f', '#e09f14'])
CORAL = grad('ac-coral', ['#ff9c8f', '#ff7a6b', '#d9483a'])
CIANO = grad('ac-ciano', ['#7be1fb', '#1fb8e8', '#1187b0'])
ACO = grad('ac-aco', ['#ffffff', '#cbd5f0', '#8796c4'], 'x1="0" y1="0" x2="1" y2="0"')
LENTE = grad('ac-lente', ['#5b3fd1', '#1b2a6b', '#0e163d'])
ELMO = 'M100 25.5 C122.5 25.5 135.5 38.5 135.5 60 C135.5 81.5 121.5 94.5 100 94.5 C78.5 94.5 64.5 81.5 64.5 60 C64.5 38.5 77.5 25.5 100 25.5 Z'
ESTRELA = lambda x, y, r: 'M' + 'L'.join(f'{x + (r if k % 2 == 0 else r*.45) * __import__("math").sin(k*.62831853):.1f} {y - (r if k % 2 == 0 else r*.45) * __import__("math").cos(k*.62831853):.1f}' for k in range(10)) + 'Z'

def adesivo(miolo, x=126, y=39, r=12):
    # borda branca recortada e cantinho levantado: parece adesivo colado
    return (f'<g transform="rotate(12 {x} {y})"><circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" stroke="{T}" stroke-width="2"/>{miolo}'
            f'<path d="M{x-r+1.2} {y+4} Q{x-r+4} {y+r-2.4} {x-2.5} {y+r-.8} Q{x-7} {y+5.5} {x-r+1.2} {y+4} Z" fill="#cbd5f0" stroke="{T}" stroke-width="1.3"/></g>')

def jato(x):
    return (f'<path d="M{x-6} 146 Q{x-9} 158 {x} 171 Q{x+9} 158 {x+6} 146 Z" fill="#ff7a6b" stroke="{T}" stroke-width="1.8"/>'
            f'<path d="M{x-3} 146 Q{x-4.5} 155 {x} 162 Q{x+4.5} 155 {x+3} 146 Z" fill="#ffd23f"/>'
            f'<path d="M{x-6} 138 L{x-9} 148 H{x+9} L{x+6} 138 Z" fill="#28408f" stroke="{T}" stroke-width="2.2"/>'
            f'<path d="M{x-10} 104 C{x-10} 94 {x-4} 89 {x} 86 C{x+4} 89 {x+10} 94 {x+10} 104 V138 H{x-10} Z" fill="url(#ac-aco)" stroke="{T}" stroke-width="2.4"/>'
            f'<path d="M{x-10} 104 C{x-10} 94 {x-4} 89 {x} 86 C{x+4} 89 {x+10} 94 {x+10} 104 Z" fill="url(#ac-coral)" stroke="{T}" stroke-width="2.2"/>'
            f'<rect x="{x-10}" y="118" width="20" height="6" fill="url(#ac-ciano)" stroke="{T}" stroke-width="1.6"/>')

PECAS = {
 'adesivo-planeta': (CORAL + OURO, '', adesivo(
    '<circle cx="126" cy="39" r="6" fill="url(#ac-coral)" stroke="#0a0e33" stroke-width="1.4"/><path d="M121.4 37 H128 M122 41.4 H130.6" stroke="#ffd0c8" stroke-width="1.3"/>'
    '<path d="M120.6 41.6 C115.6 45.4 118.4 46 126.6 42.6 C135 39 137.6 34.8 131.2 36.2" stroke="#0a0e33" stroke-width="3.4" fill="none"/><path d="M120.6 41.6 C115.6 45.4 118.4 46 126.6 42.6 C135 39 137.6 34.8 131.2 36.2" stroke="#ffd23f" stroke-width="1.9" fill="none"/>')),
 'adesivo-raio': (OURO + CIANO, '', adesivo(
    '<circle cx="126" cy="39" r="9.2" fill="url(#ac-ciano)"/><path d="M128.6 31 L120.4 40.4 H125.4 L123.4 47.2 L131.8 37.4 H126.8 Z" fill="url(#ac-ouro)" stroke="#0a0e33" stroke-width="1.5"/>')),
 'capacete-dourado': (OURO, '',
    f'<path d="{ELMO}" stroke="{T}" stroke-width="7.4" fill="none"/><path d="{ELMO}" stroke="url(#ac-ouro)" stroke-width="4.4" fill="none"/>'
    '<path d="M72.5 41 C78 32.5 86 28.4 95 27.4" stroke="#fffbe6" stroke-width="2" fill="none"/><path d="M127 80 C122 87 115 91 107 92.4" stroke="#a86f05" stroke-width="1.6" fill="none"/>'
    f'<path d="M84 31 L82 16 L91.5 22.5 L100 11 L108.5 22.5 L118 16 L116 31 Q100 25.5 84 31 Z" fill="url(#ac-ouro)" stroke="{T}" stroke-width="2.3"/>'
    f'<circle cx="82" cy="15.4" r="2.6" fill="#ff7a6b" stroke="{T}" stroke-width="1.4"/><circle cx="118" cy="15.4" r="2.6" fill="#ff7a6b" stroke="{T}" stroke-width="1.4"/><circle cx="100" cy="10.4" r="3" fill="#1fb8e8" stroke="{T}" stroke-width="1.4"/>'
    '<path d="M88 25.6 Q100 21.8 112 25.6" stroke="#fffbe6" stroke-width="1.5" fill="none"/>'),
 'mochila-jato': (ACO + CORAL + CIANO, jato(54) + jato(146) + f'<path d="M60 112 H140" stroke="{T}" stroke-width="7"/><path d="M60 112 H140" stroke="#8796c4" stroke-width="3"/>', ''),
 'bone': (CORAL + CIANO, '',
    f'<path d="M70 41 C70 21 84 13.5 100 13.5 C116 13.5 130 21 130 41 Q100 31.5 70 41 Z" fill="url(#ac-ciano)" stroke="{T}" stroke-width="2.5"/>'
    f'<path d="M100 14 V35.5 M85.5 17.5 Q81 26 81.5 37.4 M114.5 17.5 Q119 26 118.5 37.4" stroke="{T}" stroke-width="1.3" stroke-opacity=".55" fill="none"/>'
    f'<path d="M97 35.2 C113 34 126 37 134 42.4 C143 45.4 150 45 153 41.6 C149 34.4 139 30.6 128.4 29.8 Q113 29 97 35.2 Z" fill="url(#ac-coral)" stroke="{T}" stroke-width="2.4"/>'
    f'<path d="M106 34 Q124 31.2 142 38" stroke="#ffd0c8" stroke-width="1.6" fill="none"/><circle cx="100" cy="13" r="3" fill="#ff7a6b" stroke="{T}" stroke-width="1.8"/>'
    '<path d="M76.5 31 C78.5 24 83 19.5 89 17.6" stroke="#dff7ff" stroke-width="2" fill="none"/>'
    f'<path d="{ESTRELA(92, 26.6, 5.2)}" fill="#ffd23f" stroke="{T}" stroke-width="1.3"/>'),
 'oculos': (LENTE + OURO, '',
    ''.join(f'<path d="{d}" fill="url(#ac-lente)" stroke="{T}" stroke-width="5.4"/><path d="{d}" fill="url(#ac-lente)" stroke="url(#ac-ouro)" stroke-width="2.6"/>'
      for d in ('M78 55.6 Q87 53.4 97 55.6 C98 65.6 93.6 70.6 87.4 70.6 C81 70.6 77 65.6 78 55.6 Z', 'M103 55.6 Q113 53.4 122 55.6 C123 65.6 119 70.6 112.6 70.6 C106.4 70.6 102 65.6 103 55.6 Z'))
    + f'<path d="M97 58 Q100 55.6 103 58" stroke="{T}" stroke-width="4.6" fill="none"/><path d="M97 58 Q100 55.6 103 58" stroke="#ffd23f" stroke-width="2.2" fill="none"/>'
    '<path d="M82 64 L87.4 57.4 M86.4 65.4 L91.8 58.8 M107 64 L112.4 57.4 M111.4 65.4 L116.8 58.8" stroke="#ffffff" stroke-opacity=".75" stroke-width="1.6"/>'),
 'fone': (CORAL + CIANO, '',
    f'<path d="M66 54 C64 14 136 14 134 54" stroke="{T}" stroke-width="9.6" fill="none"/><path d="M66 54 C64 14 136 14 134 54" stroke="url(#ac-ciano)" stroke-width="5.4" fill="none"/><path d="M77 31 C83 25.6 90 23.4 98 23" stroke="#dff7ff" stroke-width="1.7" fill="none"/>'
    + ''.join(f'<rect x="{x}" y="46" width="13" height="29" rx="6.5" fill="url(#ac-coral)" stroke="{T}" stroke-width="2.4"/><path d="M{x+4} 53 V63" stroke="#ffd0c8" stroke-width="1.8"/>' for x in (56, 131))
    + f'<path d="M139 74 C139 84 131 87.6 122 87.4" stroke="{T}" stroke-width="4" fill="none"/><path d="M139 74 C139 84 131 87.6 122 87.4" stroke="#8796c4" stroke-width="1.7" fill="none"/><circle cx="120" cy="87.2" r="3.6" fill="url(#ac-coral)" stroke="{T}" stroke-width="1.8"/>'),
 'capa': (CORAL + OURO,
    f'<path d="M77 96 C58 112 46 142 39 172 Q47 177 55 171.6 Q63 180 73 174 Q86 182 100 175.6 Q114 182 127 174 Q137 180 145 171.6 Q153 177 161 172 C154 142 142 112 123 96 Z" fill="url(#ac-coral)" stroke="{T}" stroke-width="2.6"/>'
    f'<path d="M66 116 C58 134 54 152 53 168 M134 116 C142 134 146 152 147 168" stroke="#a8281c" stroke-width="2" stroke-opacity=".6" fill="none"/><path d="M58 126 C52 140 48 154 45 166" stroke="#ffd0c8" stroke-width="2" stroke-opacity=".8" fill="none"/>',
    f'<path d="M77 95 Q100 107 123 95" stroke="{T}" stroke-width="6.4" fill="none"/><path d="M77 95 Q100 107 123 95" stroke="#ff7a6b" stroke-width="3" fill="none"/><path d="{ESTRELA(100, 101.4, 6.4)}" fill="url(#ac-ouro)" stroke="{T}" stroke-width="1.6"/>'),
}
# Recorte de cada peça sozinha (cartão do Perfil e baú). Vestir no astronauta não usa o recorte.
CAIXAS = {'bone': '62 4 96 48', 'oculos': '70 44 60 36', 'fone': '50 14 100 82', 'capa': '32 88 136 98', 'adesivo-planeta': '108 22 36 36',
          'adesivo-raio': '108 22 36 36', 'capacete-dourado': '56 2 88 98', 'mochila-jato': '34 80 132 96'}
if __name__ == '__main__':
    for nome, (defs, tras, frente) in PECAS.items():
        with open(f'{AQUI}/desenhos/{nome}.svg', 'w') as f:
            f.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{CAIXAS[nome]}" fill="none" stroke-linecap="round" stroke-linejoin="round">'
                    f'<defs>{defs}</defs><g id="tras">{tras}</g><g id="frente">{frente}</g></svg>\n')
    print(f'{len(PECAS)} acessórios gravados')
