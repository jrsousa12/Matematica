# Centros das outras 4 areas: Algebra, Geometria, Grandezas e Medidas, Probabilidade e Estatistica.
# Disco de raio 94 em (200,185), atras da moldura. Rodar: python3 centros.py
from base import *
O='#3d1a00'
def disco(s,fundo,meio,claro):
    s.add(f'<circle cx="200" cy="185" r="94" fill="{s.rad([(0,claro),(.55,meio),(1,fundo)],.42,.36,.72)}"/>')
    for i in range(16):
        a=i*22.5; s.path(pts([(CX,CY),P(90,a-4),P(90,a+4)]),'#fff','opacity=".055"')
    s.circ(83,1.6,'#fff','opacity=".28"')
def sombra(s,fundo,nome,bx,by):
    s.anel(84,94,s.lin([(0,'000000',.6),(.45,'000000',.2),(.7,'000000',0)]))
    s.brilho(bx,by,11,'fff6c0'); s.salvar(nome)
def barra(s): return s.lin([(0,'fffbd0'),(.35,'ffd23f'),(.7,'e08f0c'),(1,'9a4b00')])
def poli(s,l,c,w=2.6,o=O): s.path(pts(l),c,f'stroke="{o}" stroke-width="{w}"')
def cubo(s,cx,cy,t,R,o,pip=None,cp='#fff'):
    k=.866*t; h=t/2
    topo=[(cx,cy-t),(cx+k,cy-h),(cx,cy),(cx-k,cy-h)]
    esq=[(cx-k,cy-h),(cx,cy),(cx,cy+t),(cx-k,cy+h)]; dr=[(cx,cy),(cx+k,cy-h),(cx+k,cy+h),(cx,cy+t)]
    poli(s,topo[:2]+[(cx+k,cy+h),(cx,cy+t),(cx-k,cy+h),(cx-k,cy-h)],o,6,o)
    s.path(pts(topo),s.lin([(0,R[4]),(.5,R[3]),(1,R[2])])); s.path(pts(esq),s.lin([(0,R[3]),(.4,R[2]),(1,R[1])])); s.path(pts(dr),s.lin([(0,R[1]),(1,R[0])]))
    s.add(f'<path d="M{f(cx-k+2)} {f(cy-h+1)}L{f(cx)} {f(cy+1)}L{f(cx+k-2)} {f(cy-h+1)}M{f(cx)} {f(cy)}V{f(cy+t-2)}" fill="none" stroke="#fff" stroke-width="1.6" opacity=".7"/>')
    if not pip: return
    F={1:[(.5,.5)],2:[(.27,.27),(.73,.73)],3:[(.24,.24),(.5,.5),(.76,.76)],4:[(.27,.27),(.73,.27),(.27,.73),(.73,.73)],5:[(.24,.24),(.76,.24),(.5,.5),(.24,.76),(.76,.76)]}
    for n,(u,v,g) in zip(pip,(((k,h),(-k,h),(cx,cy-t)),((k,h),(0,t),(cx-k,cy-h)),((k,-h),(0,t),(cx,cy)))):
        s.add(f'<g transform="matrix({f(u[0])} {f(u[1])} {f(v[0])} {f(v[1])} {f(g[0])} {f(g[1])})" fill="{cp}">'+''.join(f'<circle cx="{a}" cy="{b}" r=".115"/>' for a,b in F[n])+'</g>')

def algebra():
    s=Svg('a'); disco(s,'2b0650','6a1bb0','a94bf0'); g=barra(s)
    # base e coluna
    s.add('<ellipse cx="203" cy="253" rx="42" ry="7" fill="#1c0338" opacity=".55"/>')
    s.path('M164 250q0-9 9-9h54q9 0 9 9z',g,f'stroke="{O}" stroke-width="3"')
    s.path('M181 241q3-10 13-13h12q10 3 13 13z',g,f'stroke="{O}" stroke-width="3"')
    s.path('M195 230L196.500 136h7L205 230z',g,f'stroke="{O}" stroke-width="3"')
    s.add('<path d="M198.500 140L197.800 226" stroke="#fffbe0" stroke-width="1.8"/>')
    for lx in (149,251):
        # fios e prato
        s.add(f'<path d="M{lx} 143L{lx-24} 203M{lx} 143L{lx+24} 203" stroke="{O}" stroke-width="4.5"/><path d="M{lx} 143L{lx-24} 203M{lx} 143L{lx+24} 203" stroke="#ffe27a" stroke-width="2"/>')
    cubo(s,149,184,17,CIA,'#03305a')           # a caixa: o valor que se procura
    for x,y in ((239,193),(263,193),(251,174)): # as unidades conhecidas
        s.add(f'<circle cx="{x}" cy="{y}" r="11" fill="{s.rad([(0,"ffffff"),(.3,"ffb3dd"),(.65,"f03a9b"),(1,"8a0b5c")],.35,.3,.8)}" stroke="#4d0535" stroke-width="2.4"/>')
    for lx in (149,251):
        s.path(f'M{lx-29} 202h58q-3 18-29 18t-29-18z',g,f'stroke="{O}" stroke-width="3"')
        s.add(f'<path d="M{lx-23} 206.500h30" stroke="#fffbe0" stroke-width="2.2" stroke-linecap="round"/>')
    # travessao: horizontal, em equilibrio
    s.path('M143 141.500Q172 127 200 133Q228 127 257 141.500Q228 137 200 145Q172 137 143 141.500z',g,f'stroke="{O}" stroke-width="3"')
    s.gema(200,136,12,12,CIA,8,22.5,'#ffd23f',O); 
    for lx in (149,251): s.add(f'<circle cx="{lx}" cy="142" r="5" fill="{g}" stroke="{O}" stroke-width="2.4"/>')
    estrela4=[(200,106),(204,115),(200,124),(196,115)]; poli(s,estrela4,g)
    sombra(s,'', '../centro-algebra.svg',153,128)

def geometria():
    s=Svg('e'); disco(s,'04264f','0a62ad','27a5ee'); g=barra(s)
    # circulo que o compasso traca
    s.add('<ellipse cx="200" cy="238" rx="50" ry="15" fill="#021c3d" opacity=".45"/><path d="M147 236A53 17 0 0 0 253 236" fill="none" stroke="#ffe27a" stroke-width="3.4" stroke-linecap="round"/><path d="M253 236A53 17 0 0 0 147 236" fill="none" stroke="#ffe27a" stroke-width="2.4" stroke-dasharray="6 6" opacity=".8"/>')
    # solido: octaedro lapidado
    c=(200,203); A,B=(200,160),(200,246); l,m,r=(167,199),(193,212),(233,197)
    poli(s,[A,r,B,l],'#4d0535',6,'#4d0535')
    for t,v in (([A,l,m],.95),([A,m,r],.62),([B,l,m],.45),([B,m,r],.12)):
        s.path(pts(t),s.lin([(0,ramp(RSA,v)[1:]),(1,ramp(RSA,max(0,v-.28))[1:])]))
    s.add('<path d="M200 160L193 212L200 246M167 199L193 212L233 197" fill="none" stroke="#fff" stroke-width="1.6" opacity=".75"/><path d="M194 172L176 196L189 204z" fill="#fff" opacity=".45"/>')
    # compasso
    for d in (-1,1):
        X=lambda x:200+d*x
        poli(s,[(X(1),124),(X(12),122),(X(48),206),(X(41),211)],g,3)
        s.add(f'<path d="M{X(8 if d>0 else 9)} 131L{X(41)} 203" stroke="#fffbe0" stroke-width="2" stroke-linecap="round"/>')
        poli(s,[(X(39),206),(X(49),201),(X(52),209),(X(42),214)],s.lin([(0,'ffffff'),(.5,'9fb6de'),(1,'4e6a9c')]),2.6)
    poli(s,[(153,212),(156,213.500),(147,238)],s.lin([(0,'ffffff'),(1,'6f88b8')]),2.4)
    poli(s,[(242,214),(252,209),(257,226),(253,238),(248,229)],s.lin([(0,'7ee04a'),(1,'23801c')]),2.4); s.path(pts([(251.500,232),(255,231.500),(253,238)]),'#2a1030')
    s.path('M194 100h12v16h-12z',g,f'stroke="{O}" stroke-width="3"'); s.add('<path d="M197.500 103v10" stroke="#fffbe0" stroke-width="2" stroke-linecap="round"/>')
    s.add(f'<circle cx="200" cy="126" r="16" fill="{g}" stroke="{O}" stroke-width="3"/>'); s.gema(200,126,8.5,8.5,CIA,8,22.5,None,O)
    sombra(s,'','../centro-geometria.svg',160,150)

def medidas():
    s=Svg('m'); disco(s,'5a1204','c2410c','ff8a3d'); g=barra(s)
    # regua atras, na diagonal
    s.add('<g transform="rotate(-42 200 185)">')
    s.add(f'<rect x="122" y="173" width="160" height="33" rx="5" fill="#3a0b02" opacity=".4"/><rect x="120" y="168" width="160" height="33" rx="5" fill="{s.lin([(0,"d2fdff"),(.4,"3fd6ea"),(1,"0881b5")],0,0,0,1)}" stroke="#033a5c" stroke-width="3"/>')
    s.add('<path d="'+''.join(f'M{128+i*9} 170v{15 if i%4==0 else 8}' for i in range(17))+'" stroke="#033a5c" stroke-width="2.4"/><path d="M126 196.500h148" stroke="#fff" stroke-width="2" opacity=".6"/></g>')
    # ampulheta
    V='M174 126C174 158 194 168 195.500 185C194 202 174 212 174 244H226C226 212 206 202 204.500 185C206 168 226 158 226 126z'
    s.path(V,s.lin([(0,'ffffff'),(.4,'dff4ff'),(1,'8fc4e8')]),'stroke="#33140a" stroke-width="4"')
    a=s.lin([(0,'fffbd0'),(.4,'ffc93a'),(1,'d97a06')])
    s.path('M181 150Q200 157 219 150C214 165 204 172 202.500 183h-5C196 172 186 165 181 150z',a)
    s.path('M198.800 180h2.4v44h-2.4z',a)
    s.path('M178 240C178 232 190 226 200 212C210 226 222 232 222 240z',a)
    s.add('<path d="M181 131C181 147 187 156 191 162M182 236C183 224 187 217 191 211" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".95"/>')
    for y in (112,242): 
        s.add(f'<rect x="162" y="{y}" width="76" height="16" rx="6" fill="{g}" stroke="{O}" stroke-width="3"/><path d="M169 {y+4.5}h44" stroke="#fffbe0" stroke-width="2.4" stroke-linecap="round"/>')
    for x in (168.500,231.500): s.add(f'<rect x="{x-3.500}" y="128" width="7" height="114" fill="{g}" stroke="{O}" stroke-width="2.400"/>')
    for x in (168.500,231.500):
        for y in (120,250): s.gema(x,y,4.500,4.500,RSA,8,22.5,None,O)
    sombra(s,'','../centro-medidas.svg',156,142)

def dados():
    s=Svg('d'); disco(s,'023522','08794c','23c483'); g=barra(s)
    # grafico de barras
    B=[(143,178,CIA,'#03305a'),(173,150,OUR,O),(203,120,LIL,'#250a5e'),(233,160,RSA,'#4d0535')]
    for x,y,R,o in B:
        s.add(f'<rect x="{x}" y="{y}" width="24" height="{232-y}" rx="4" fill="{s.lin([(0,R[3]),(.35,R[2]),(1,R[1])])}" stroke="{o}" stroke-width="3"/><path d="M{x+6} {y+7}v{f(min(40,218-y))}" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>')
    s.path('M132 230h136v7h-136z',g,f'stroke="{O}" stroke-width="2.6"')
    s.add('<ellipse cx="200" cy="250" rx="52" ry="8" fill="#01170f" opacity=".5"/>')
    cubo(s,172,224,25,['8a0a24','c9183f','ff4f6d','ff93a6','ffd6dd'],'#4a0413',(1,4,2))
    cubo(s,224,229,23,['8fa3cc','bccbe8','e8f0fd','ffffff','ffffff'],'#1d2748',(5,3,1),'#1d2748')
    sombra(s,'','../centro-dados.svg',206,116)
algebra(); geometria(); medidas(); dados()
