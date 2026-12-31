# Junta as fotos do e2e-olimpiadas.mjs --fotos na página da prévia (artefato): python3 -I materiais/pranchas-olimpiadas/montar.py
import base64, io, os
from PIL import Image
AQUI = os.path.dirname(os.path.abspath(__file__)); FOTOS = os.path.join(AQUI, '../../ferramentas/saida/fotos-olimpiadas/')
def foto(nome, texto, corte=1500):
    im = Image.open(FOTOS + nome + '.png').convert('RGB'); im = im.crop((0, 0, im.width, min(im.height, int(im.width * corte / 390))))
    im = im.resize((560, int(im.height * 560 / im.width))); b = io.BytesIO(); im.save(b, 'WEBP', quality=80)
    return f'<figure><img loading="lazy" src="data:image/webp;base64,{base64.b64encode(b.getvalue()).decode()}" alt="{texto}"><figcaption>{texto}</figcaption></figure>'
PARTES = [
 ('Onde fica e como se escolhe', 'Botão novo na aba Praticar. Duas provas, opcionais e sem nota.', [('praticar', 'Praticar, com o botão Olimpíadas'), ('escolha', 'A escolha da prova'), ('obmep', 'OBMEP: 5 temas e 2 simulados'), ('olitef', 'OLITEF: 5 temas e 2 simulados')]),
 ('Treino por tema', 'Uma questão por vez, corrigida na hora. O treino seguinte traz só as que faltam acertar.', [('treino', 'Questão de A a E'), ('treino-correcao', 'Errou: por que a letra marcada não serve'), ('passos', 'Solução comentada em passos'), ('tema-completo', 'Tema completo: 10 moedas, uma vez')]),
 ('Simulado', 'Relógio da prova, troca de resposta e correção só no fim. Saiu no meio, continua de onde parou.', [('simulado', 'O simulado, com a grade das 20 questões'), ('entregar', 'Aviso das questões em branco'), ('resultado', 'Resultado: rever as que faltaram')]),
 ('Tema escuro', 'As mesmas telas à noite.', [('escuro-obmep', 'Trilha no escuro'), ('escuro-simulado', 'Simulado no escuro')]),
]
corpo = ''.join(f'<section><h2>{t}</h2><p>{s}</p><div class="fila">{"".join(foto(*f) for f in fs)}</div></section>' for t, s, fs in PARTES)
open(os.path.join(AQUI, 'previa.html'), 'w').write(f'''<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Prévia das Olimpíadas</title>
<meta name="claude:search" content="Prévia das telas de Olimpíadas do app de Matemática: treino por tema e simulados da OBMEP e da OLITEF, com fotos reais do celular no claro e no escuro.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Lexend:wght@400;600&family=Lilita+One&display=swap">
<style>:root{{color-scheme:dark}}*{{box-sizing:border-box;min-width:0}}body{{margin:0;background:#1b0f4f;color:#fff;font:16px/1.55 Lexend,sans-serif;overflow-x:clip}}
header,section{{padding:32px max(16px,calc((100vw - 1200px)/2))}}header{{background:#ffc51f;color:#14103a}}section:nth-of-type(even){{background:#120a3a}}
h1,h2{{font-family:"Lilita One",sans-serif;font-weight:400;line-height:1.05;margin:0 0 8px}}h1{{font-size:clamp(34px,7vw,52px)}}h2{{font-size:32px}}p{{margin:0 0 16px;max-width:68ch}}
ul{{margin:0;padding-left:20px;max-width:68ch}}.fila{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),280px));gap:24px;align-items:start}}
figure{{margin:0}}img{{width:100%;display:block;border-radius:18px;border:3px solid #6a5bd0}}figcaption{{padding-top:8px;font-size:15px}}</style></head><body>
<header><h1>Olimpíadas: OBMEP e OLITEF</h1><p>Fotos reais do app de teste, versão 3.7.0.</p><ul><li>80 questões novas: 40 de cada prova, 8 por tema, todas com solução em passos.</li>
<li>OBMEP: 20 questões em 2h30. OLITEF: 20 questões em 1h40, com 3, 4 e 5 pontos (regulamento de 2025).</li><li>O simulado usa as mesmas questões do treino; a tela avisa para fazer antes de treinar.</li>
<li>O progresso fica só no celular do aluno: ainda não aparece no painel.</li></ul></header>{corpo}</body></html>''')
