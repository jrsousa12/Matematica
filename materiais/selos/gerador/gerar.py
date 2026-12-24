from base import *
def contorno(s,l,linha,w=6,ri=100): s.path(silhueta(l,ri),linha,f'fill-rule="evenodd" stroke="{linha}" stroke-width="{w}" stroke-linejoin="round"')
def aro(s,R,linha,a,b,cor=None):
    s.anel(a,b,cor or s.metal(R))
def labio(s,R,linha):
    """borda interna do furo: chanfro que afunda"""
    s.anel(90,92,linha); s.anel(92,96,s.escuro(R))

def halo(s,c):
    g=s.rad([(.6,c[0],.8),(.75,c[1],.5),(.88,c[2],.17),(1,c[2],0)],CX,CY,176,True)
    s.anel(100,176,g)
    s.path(''.join(pts([P(120,a-w),P(176,a-w),P(176,a+w),P(120,a+w)]) for a,w in ((i*15-90,2.6 if i%2 else 4.2) for i in range(24))),s.rad([(.6,'ffffff',.6),(.78,c[0],.4),(1,c[0],0)],CX,CY,176,True))

def bronze():
    s=Svg('b'); L='#3b1208'
    for l in (-1,1): s.fita(l,('6b2016','96301f','c9553a','e79a6a'),linha=L)
    N=16; d=180/N; l=[]
    for i in range(N):
        a=i*360/N-90
        l+=[P(118,a-d),P(139,a-d*.56),P(139,a+d*.56),P(118,a+d)]
    contorno(s,l,L)
    for i in range(N):
        a=i*360/N-90
        o=[P(118,a-d),P(139,a-d*.56),P(139,a+d*.56),P(118,a+d)]
        n=[P(108,a-d*.8),P(130,a-d*.36),P(130,a+d*.36),P(108,a+d*.8)]
        s.path(pts([P(108,a-d),o[0],o[1],n[1],n[0]]),ramp(BRO,luz(a-75)))
        s.path(pts([o[1],o[2],n[2],n[1]]),ramp(BRO,luz(a)*1.05))
        s.path(pts([o[2],o[3],P(108,a+d),n[3],n[2]]),ramp(BRO,luz(a+75)))
        s.path(pts([n[0],n[1],n[2],n[3]]),ramp(BRO,.32+.3*luz(a)))
    s.anel(114,118,L,'opacity=".55"')
    s.anel(110,115.5,s.claro(BRO)); s.anel(96,110,s.metal(BRO)); s.circ(110,1.2,L,'opacity=".45"')
    labio(s,BRO,L)
    s.cunha(96.5,109.5,205,228,op=.42); s.cunha(96.5,109.5,232,236,op=.42); s.cunha(96.5,109.5,38,50,op=.3)
    s.arco(113,196,262,2.4,'#fff3e0',.9); s.arco(94,30,75,1.8,'#fff3e0',.8)
    s.salvar('moldura-1-bronze.svg')

def prata():
    s=Svg('p'); L='#1d2748'
    for l in (-1,1): s.fita(l,('2f4470','4e6a9c','8ba8d4','dfeaff'),linha=L)
    ramo(s,PRA,L,a0=106,a1=182,n=6,comp=32,larg=15)  # meio ramo: menos que o ouro
    N=12; d=180/N; q=lambda p:f'{f(p[0])} {f(p[1])}'
    # pontas finas nos vales
    for i in range(N):
        a=i*30-90+15
        s.path(pts([P(108,a-7),P(139,a),P(108,a+7)]),L,f'stroke="{L}" stroke-width="6" stroke-linejoin="round"')
    pet=[]
    for i in range(N):
        a=i*30-90
        pet.append((a,f'M{q(P(106,a-13))}C{q(P(129,a-15.5))} {q(P(127,a-5))} {q(P(140,a))}',f'C{q(P(127,a+5))} {q(P(129,a+15.5))} {q(P(106,a+13))}'))
    for a,x,y in pet: s.path(x+y+'z',L,f'stroke="{L}" stroke-width="6" stroke-linejoin="round"')
    s.junta()
    for i in range(N): dente(s,i*30-75,7,106,106,139,PRA)
    s.solta()
    for a,x,y in pet:
        s.path(x+y+'z',L,f'stroke="{L}" stroke-width="2"')
        s.path(x+f'L{q(P(106,a))}z',ramp(PRA,.12+.9*luz(a-65)))
        s.path(f'M{q(P(140,a))}'+y+f'L{q(P(106,a))}z',ramp(PRA,.12+.9*luz(a+65)))
        x0,y0=P(123.5,a); s.add(f'<circle cx="{f(x0)}" cy="{f(y0)}" r="2.7" fill="{ramp(PRA,.95)}" stroke="{L}" stroke-width="1.2"/>')
    s.anel(113.5,117.5,L,'opacity=".6"')
    s.anel(110.5,115.5,s.claro(PRA))
    # segundo aro: canal azul-escuro com losangos lapidados
    s.anel(101,110.5,s.lin([(0,'1d2a52'),(.6,'3a4f86'),(1,'5a74b0')]))
    M=30
    for i in range(M):
        a=i*12-90; t=[P(109.6,a),P(105.8,a+4.6),P(102,a),P(105.8,a-4.6)]; c=P(105.8,a)
        for j,k in ((0,-45),(1,45)): pass
        s.path(pts(t),ramp(PRA,.25+.6*luz(a+90)))
        s.path(pts([t[0],t[3],t[2]]),ramp(PRA,.45+.6*luz(a-90)))
    s.anel(96,101.5,s.metal(PRA)); s.circ(101.5,1.2,L,'opacity=".6"')
    labio(s,PRA,L)
    s.cunha(96.5,101,200,235,op=.8,inc=2)
    s.arco(113,192,265,2.4,'#fff',1); s.arco(113,35,60,1.6,'#cfe2ff',.9); s.arco(94,25,80,1.8,'#fff',.9)
    # fecho embaixo, onde os ramos se encontram
    s.add(f'<circle cx="200" cy="326" r="13" fill="{s.claro(PRA)}" stroke="{L}" stroke-width="3"/>'); estrela(s,200,326,7,PRA,L)
    # crista de prata em cima, sem pedra
    for a,k,w in ((-48,32,16),(48,32,16),(0,46,19)): s.folha(200,70,a-90,k,w,PRA,L)
    s.add(f'<circle cx="200" cy="69" r="10" fill="{s.claro(PRA)}" stroke="{L}" stroke-width="3"/><circle cx="200" cy="69" r="5.500" fill="{s.escuro(PRA)}"/>')
    x,y=P(119,232); s.brilho(x,y,15,'bcd8ff')
    s.salvar('moldura-2-prata.svg')

def ramo(s,R,L,lap=False,R2=None,r0=147,a0=104,a1=224,n=10,comp=37,larg=17.5,lados=(1,-1)):
    """dois ramos de louro espelhados"""
    for lado in lados:
        A=lambda a: a if lado>0 else 180-a
        x,y=P(r0,A(a0-8)); X,Y=P(r0,A(a1)); 
        d=f'M{f(x)} {f(y)}A{r0} {r0} 0 0 {int(lado>0)} {f(X)} {f(Y)}'
        s.add(f'<path d="{d}" fill="none" stroke="{L}" stroke-width="8" stroke-linecap="round"/><path d="{d}" fill="none" stroke="{ramp(R,.45)}" stroke-width="3.6" stroke-linecap="round"/>')
        for i in range(n):
            a=a0+(a1-a0)*i/(n-1)
            e=comp*(1-.28*i/(n-1)) 
            px,py=P(r0,A(a))
            C=R2 if (R2 and i%2) else R
            for k,q in ((-34,.86),(40,1)):  # folha de dentro, folha de fora
                s.folha(px,py,A(a+90+(-k)),e*q,larg,C,L,lap)
        px,py=P(r0,A(a1)); s.folha(px,py,A(a1+92),comp*.85,larg,R,L,lap)
def estrela(s,cx,cy,r,R,L,n=5,k=.48):
    p=[(cx+(r if i%2==0 else r*k)*cos(radians(-90+i*180/n)),cy+(r if i%2==0 else r*k)*sin(radians(-90+i*180/n))) for i in range(2*n)]
    s.path(pts(p),L,f'stroke="{L}" stroke-width="7" stroke-linejoin="round"')
    for i in range(2*n):
        j=(i+1)%(2*n); a=-90+(i+.5)*180/n+(40 if i%2==0 else -40)
        s.path(pts([p[i],p[j],(cx,cy)]),ramp(R,.1+.95*luz(a)))
def contas(s,r,n,t,R,L,a0=-90,pula=None):
    g=s.rad([(0,R[4]),(.35,R[3]),(.7,R[2]),(1,R[1])],.35,.3,.75)
    o=''
    for i in range(n):
        if pula and pula(i): continue
        x,y=P(r,a0+i*360/n); o+=f'<circle cx="{f(x)}" cy="{f(y)}" r="{t}"/>'
    s.add(f'<g fill="{g}" stroke="{L}" stroke-width="1">{o}</g>')

def ouro():
    s=Svg('o'); L='#5a2300'
    halo(s,['ffd84a', 'ffc42e', 'ffb000'])
    for l in (-1,1): s.fita(l,('b23c00','e86a00','ffa126','ffe27a'),linha=L,fio=3.6)
    N=24; d=180/N
    R_=lambda i:140 if i%2==0 else 129
    l=[]
    for i in range(N):
        a=i*15-90; l+=[P(112,a-d),P(R_(i),a)]
    contorno(s,l,L)
    s.junta()
    for i in range(N): dente(s,i*15-90,d,104,112,R_(i),OUR,base=.05)
    s.solta()
    s.anel(114,118,L,'opacity=".5"')
    s.anel(110.5,115.5,s.claro(OUR))
    s.anel(100.5,110.5,s.lin([(0,'7a2f00'),(1,'c46a00')]))
    contas(s,105.5,40,4,OUR,'#6b2a00')
    s.anel(96,101,s.metal(OUR)); labio(s,OUR,L)
    s.arco(113,192,262,2.6,'#fffef0',1); s.arco(113,30,62,1.8,'#fff3a8',.9); s.arco(94,25,80,1.8,'#fffbd0',1)
    ramo(s,OUR,L)
    # laco de baixo: medalhao com estrela
    x,y=P(146,90)
    s.add(f'<circle cx="{x:.0f}" cy="{f(y)}" r="19" fill="{s.metal(OUR)}" stroke="{L}" stroke-width="4"/><circle cx="{x:.0f}" cy="{f(y)}" r="14" fill="#c94f00"/>')
    estrela(s,x,y-.5,10.5,OUR,'#7a2c00')
    estrela(s,200,46,29,OUR,L)
    s.brilho(*P(118,225),17,'fff0a0'); s.brilho(196,31,10,'fff0a0'); s.brilho(*P(150,336),11,'fff0a0')
    s.salvar('moldura-3-ouro.svg')

def cristal():
    s=Svg('c'); L='#262a78'
    halo(s,['8fd8ff', '5f9dff', '7a5cff'])
    for l in (-1,1): s.fita(l,('231a86','3a2fc4','6f78ff','c9e2ff'),linha='#17115a',fio=3.6)
    N=20; d=180/N
    R_=lambda i:141 if i%2==0 else 131
    l=[]
    for i in range(N):
        a=i*18-90; l+=[P(113,a-d),P(R_(i)-6,a-d*.45),P(R_(i),a),P(R_(i)-6,a+d*.45)]
    contorno(s,l,L)
    s.junta()
    for i in range(N):
        a=i*18-90; C=CRI if i%2==0 else LAV; r=R_(i)
        v1,v2,m1,m2,p,c,k=P(113,a-d),P(113,a+d),P(r-6,a-d*.45),P(r-6,a+d*.45),P(r,a),P(108,a),P(r-9,a)
        for q,n in (((P(108,a-d),v1,m1,k,c),-80),((m1,p,k),-30),((p,m2,k),30),((k,m2,v2,P(108,a+d),c),80)):
            s.path(pts(q),ramp(C,.08+luz(a+n)))
    s.solta()
    s.anel(113.5,117.5,L,'opacity=".5"')
    s.anel(110.5,115.5,s.claro(PRA))
    s.anel(97,110.5,s.lin([(0,'20206e'),(.6,'3b3fb8'),(1,'6a6ff0')]))
    # facetas do aro de cristal
    s.junta()
    for i in range(36):
        a=i*10-90; C=CRI if i%2 else LAV
        s.path(pts([P(110,a-5),P(110,a+5),P(97.5,a)]),ramp(C,.1+.8*luz(a+25))); s.path(pts([P(110,a+5),P(97.5,a),P(97.5,a+10)]),ramp(C,.3+.75*luz(a-120)))
    s.solta()
    s.anel(95.5,98.5,s.claro(PRA)); labio(s,PRA,L)
    s.arco(113,190,262,2.6,'#fff',1); s.arco(113,30,62,1.8,'#fff',.9); s.arco(94,25,80,1.8,'#fff',1)
    pr=s.claro(PRA)
    for i in range(12):
        if i in(0,6): continue
        a=i*30-90; s.gema(*P(104.5,a),6.6,6.6,AZU if i%2==0 else LIL,8,22.5,pr,L,w=1.4)
    m=len(s.b); ramo(s,CRI,L,True,LAV,r0=147,n=8,comp=40,larg=20,lados=(1,))
    s.d.append('<g id="cramo">'+''.join(s.b[m:])+'</g>'); del s.b[m:]
    s.add('<use href="#cramo"/><use href="#cramo" transform="matrix(-1 0 0 1 400 0)"/>')
    # crista: cinco lascas de cristal e pedra grande
    for a,k,w,C in ((-66,56,18,LAV),(66,56,18,LAV),(-34,60,20,CRI),(34,60,20,CRI),(0,65,23,LAV)):
        s.folha(200,76,a-90,k,w,C,L,True)
    s.gema(200,64,16,16,AZU,8,22.5,pr,L)
    s.gema(*P(145,90),17,17,LIL,8,22.5,pr,L)
    for x in (-1,1): s.gema(200+x*29,320,7.5,7.5,AZU,6,0,pr,L,w=1.5)
    s.brilho(*P(118,226),19,'bfe8ff'); s.brilho(216,30,11,'fff'*2); s.brilho(*P(152,338),13,'d9c6ff'); s.brilho(*P(150,152),11,'bfe8ff'); s.brilho(*P(112,48),10,'bfe8ff')
    s.salvar('moldura-4-cristal.svg')

def pena(s,lado,b,c,t,w,R,L,v,quilha=True):
    """pena curva: base b, controle c, ponta t, largura w"""
    m=lambda p:(p[0] if lado<0 else 400-p[0],p[1])
    dx,dy=t[0]-c[0],t[1]-c[1]; k=hypot(dx,dy); n=(-dy/k,dx/k)
    e=hypot(c[0]-b[0],c[1]-b[1]); o=(-(c[1]-b[1])/e,(c[0]-b[0])/e)
    q=lambda p:'%d %d'%tuple(map(round,m(p)))
    h=w/2; tb=(t[0]-dx/k*w*1.05,t[1]-dy/k*w*1.05)
    A1,A2=(b[0]+o[0]*h*.7,b[1]+o[1]*h*.7),(b[0]-o[0]*h*.7,b[1]-o[1]*h*.7)
    C1,C2=(c[0]+(n[0]+o[0])*h*.6,c[1]+(n[1]+o[1])*h*.6),(c[0]-(n[0]+o[0])*h*.6,c[1]-(n[1]+o[1])*h*.6)
    T1,T2=(tb[0]+n[0]*h,tb[1]+n[1]*h),(tb[0]-n[0]*h,tb[1]-n[1]*h)
    z=(t[0]-dx/k*w*.38,t[1]-dy/k*w*.38); K1,K2=(z[0]+n[0]*h*.95,z[1]+n[1]*h*.95),(z[0]-n[0]*h*.95,z[1]-n[1]*h*.95)
    u=f'M{q(A2)}Q{q(C2)} {q(T2)}Q{q(K2)} {q(t)}'
    s.path(u+f'Q{q(K1)} {q(T1)}Q{q(C1)} {q(A1)}z',ramp(R,v-.22),f'stroke="{L}" stroke-width="4.5" stroke-linejoin="round" paint-order="stroke"')
    # metade de cima (para a luz)
    s.path(u+f'Q{q(c)} {q(b)}z',ramp(R,v+.22))
def lendario():
    s=Svg('l'); L='#3a1206'; X='#22073f'
    halo(s,['ff9df0', 'c65cff', '7a2bff'])
    # asas: tres camadas de penas
    pri=[((64,244),(54,268)),((48,230),(30,250)),((34,212),(14,224)),((26,194),(11.6,193)),((24,174),(11.6,160)),((28,152),(13,124)),((36,128),(22,88)),((48,104),(38,50)),((68,86),(62,16))]
    sec=[((70,224),(62,242)),((58,206),(44,216)),((50,188),(34,188)),((48,168),(33,156)),((52,146),(38,122)),((62,120),(52,88)),((80,98),(76,54))]
    cob=[((66,180),(50,176)),((64,160),(50,146)),((72,138),(60,114)),((88,116),(82,82))]
    m=len(s.b)
    for i,(c,t) in enumerate(pri): pena(s,-1,(96,212-i*9),c,t,25,OUR,L,.3+.035*i)
    for i,(c,t) in enumerate(sec): pena(s,-1,(97,206-i*10),c,t,21,OUR,L,.52+.03*i)
    for i,(c,t) in enumerate(cob): pena(s,-1,(98,190-i*12),c,t,18,OUR,L,.74+.03*i)
    s.d.append('<g id="lasa">'+''.join(s.b[m:])+'</g>'); del s.b[m:]
    s.add('<use href="#lasa"/><use href="#lasa" transform="matrix(-1 0 0 1 400 0)"/>')
    for l in (-1,1):
        s.fita(l,('2c0a63','4a149c','7a35dc','ffc93a'),ang=38,x0=58,y0=272,L=112,W=40,linha=X,fio=3.4)
    for l in (-1,1): s.fita(l,('3d0f86','6a22cf','a75cff','ffd24a'),ang=17,x0=30,y0=288,L=97.5,W=48,linha=X,fio=4)
    # sol dourado + roseta roxa lapidada
    N=28; d=180/N; R_=lambda i:140 if i%2==0 else 133
    l=[]
    for i in range(N): a=i*360/N-90; l+=[P(118,a-d),P(R_(i),a)]
    contorno(s,l,L)
    s.junta()
    for i in range(N): dente(s,i*360/N-90,d,112,118,R_(i),OUR,base=.05)
    s.solta()
    M=16; d=180/M
    l=[]
    for i in range(M): a=i*360/M-90; l+=[P(112,a-d),P(130,a)]
    contorno(s,l,X,3.5)
    s.junta()
    for i in range(M): dente(s,i*360/M-90,d,104,112,130,ROX,base=.12)
    s.solta()
    s.anel(111,114.5,X,'opacity=".6"')
    s.anel(108.5,113,s.claro(OUR))
    s.anel(97,108.5,s.lin([(0,'24075a'),(.5,'5a1bb8'),(1,'9a4dff')]))
    contas(s,102.8,48,2.7,OUR,'#4a1a00',pula=lambda i:i%4==0)
    s.anel(95,98,s.claro(OUR)); labio(s,OUR,L)
    s.arco(110.8,192,250,2.2,'#fffef0',1); s.arco(110.8,30,62,1.8,'#fff3a8',.9); s.arco(94,25,80,1.8,'#fffbd0',1)
    au=s.claro(OUR)
    for i in range(12):
        if i in(0,6): continue
        s.gema(*P(103,i*30-90),7,7,(CIA,RSA,LIL)[i%3],8,22.5,au,L,w=1.4)
    # broche de baixo: volutas e pedra grande
    for l in (-1,1):
        for a,k in ((168,46),(196,40),(140,34)): 
            s.folha(200+l*8,318,a if l<0 else 180-a,k,17,OUR,L)
        s.gema(200+l*31,314,7,7,CIA,8,22.5,au,L,w=1.4)
    s.gema(200,319,18,20,RSA,8,22.5,au,L)
    # coroa
    g=s.lin([(0,OUR[3]),(.3,OUR[4]),(.55,OUR[2]),(1,OUR[1])],.05,.1,.95,.9)
    pc=[(166,74),(158,34),(179,50),(200,17),(221,50),(242,34),(234,74)]
    q='M166 76L158 34Q170 52 179 50Q192 44 200 18Q208 44 221 50Q230 52 242 34L234 76Q200 86 166 76z'
    s.path(q,g,f'stroke="{L}" stroke-width="6" stroke-linejoin="round" paint-order="stroke"')
    s.path('M200 18Q208 44 221 50Q230 52 242 34L234 76Q218 81 200 81z',OUR and '#c46a00','opacity=".32"')
    s.path('M165 66Q200 76 235 66L233.500 77Q200 87 166.500 77z',s.lin([(0,OUR[4]),(.5,OUR[2]),(1,OUR[1])],0,0,1,.3),f'stroke="{L}" stroke-width="2"')
    for x,y,t in ((158,31,5.6),(200,15,5.6),(242,31,5.6)): s.gema(x,y,t,t,CIA if x!=200 else RSA,8,22.5,None,L,w=2.4)
    s.gema(200,55,7.5,10,LIL,6,90,None,L,w=2.5)
    for x,y,C in ((181,75,RSA),(200,77,CIA),(219,75,RSA)): s.gema(x,y,5.6,5.6,C,8,22.5,None,L,w=2.4)
    for x,y,t in ((*P(117,222),19),(*P(119,318),12),(24,112,13),(371,83,16),(188,34,9),(352,205,11)): s.brilho(x,y,t,'ffc8ff')
    s.salvar('moldura-5-lendario.svg')

def numeros():
    s=Svg('n'); L='#1a1050'
    s.add(f'<circle cx="200" cy="185" r="94" fill="{s.rad([(0,"5f7bff"),(.45,"3a45d8"),(.8,"241f96"),(1,"140f5c")],200,165,100,True)}"/>')
    r=s.rad([(0,'a9c4ff',.55),(1,'6f8cff',0)],200,185,92,True)
    s.path(''.join(pts([(200,185),P(93,a-90-6),P(93,a-90+6)]) for a in range(0,360,24)),r)
    s.circ(86,1.5,'#8fa6ff','opacity=".45"')
    # sinais das operacoes, em relevo, nas quatro bordas do disco
    def sinal(d,x,y,cor):
        s.add(f'<g transform="translate({x} {y})" fill="none" stroke-linecap="round"><path d="{d}" stroke="#120b50" stroke-width="10"/><path d="{d}" stroke="#{cor}" stroke-width="5.5"/></g>')
    sinal('M-6 0H6M0 -6V6',200,111,'ffd54a'); sinal('M-4.500 -4.500L4.500 4.500M4.500 -4.500L-4.500 4.500',200,262.500,'ffd54a')
    # abaco
    x0,x1,y0,y1=134,266,129,243
    o='#4a1c00'; g=s.lin([(0,OUR[4]),(.25,OUR[3]),(.55,OUR[2]),(1,OUR[1])])
    s.add(f'<rect x="{x0-3}" y="{y0+5}" width="{x1-x0+6}" height="{y1-y0+3}" rx="13" fill="#0d0845" opacity=".55"/>')
    fr=lambda e,rx:f'M{x0+e+rx} {y0+e}H{x1-e-rx}q{rx} 0 {rx} {rx}V{y1-e-rx}q0 {rx} {-rx} {rx}H{x0+e+rx}q{-rx} 0 {-rx} {-rx}V{y0+e+rx}q0 {-rx} {rx} {-rx}z'
    s.path(fr(12,5),s.lin([(0,'1a1468'),(1,'3a3cc0')],0,0,0,1))
    haste=s.lin([(0,'fff6c8'),(.4,'e9a81a'),(1,'7a3a00')],0,0,0,1)
    cores=[('ff4f6d','ffc2cc','a30d38'),('22d8e8','d2fdff','04689a'),('ffd02e','fffbd0','c46a00'),('7ee04a','e6ffd0','23801c')]
    G=[s.rad([(0,c[1]),(.3,c[0]),(.7,c[0]),(1,c[2])],.35,.25,.8) for c in cores]
    linhas=[(155.500,(157,174.500,236),0),(186,(164,224,241.500),1),(216.500,(158,175.500,193,242),3)]
    for y,xs,c in linhas:
        s.add(f'<rect x="{x0+8}" y="{y-2.8}" width="{x1-x0-16}" height="5.6" fill="{haste}" stroke="{o}" stroke-width="1.5"/>')
        for x in xs:
            s.add(f'<rect x="{x-8.7}" y="{y-13.6}" width="17.4" height="27.200" rx="8.2" fill="{G[c]}" stroke="{L}" stroke-width="2.2"/><ellipse cx="{x-2.6}" cy="{y-7.2}" rx="3" ry="3.9" fill="#fff" opacity=".92"/>')
    s.path(fr(0,12)+fr(12,5),g,f'fill-rule="evenodd" stroke="{o}" stroke-width="3" stroke-linejoin="round"')
    s.add(f'<path d="{fr(3.5,9)}" fill="none" stroke="#fffbe0" stroke-width="1.8" opacity=".85"/><path d="{fr(10,6)}" fill="none" stroke="#a85c00" stroke-width="1.6" opacity=".7"/>')
    for x in (x0+7,x1-7):
        for y in (y0+7,y1-7): s.gema(x,y,5,5,RSA,8,22.5,None,o,w=2)
    # sombra que a moldura faz no disco (cima-esquerda)
    s.anel(84,94,s.lin([(0,'07042e',.75),(.45,'07042e',.25),(.7,'07042e',0)]))
    s.brilho(150,136,11,'fff6c0')
    s.salvar('centro-numeros.svg')
bronze();prata();ouro();cristal();lendario();numeros()
