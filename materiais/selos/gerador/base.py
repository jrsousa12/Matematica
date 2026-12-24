# Pecas comuns dos selos: luz, metal, pedras, folhas, fitas.
from math import *
CX,CY=200,185
def f(v):
    s=f'{v:.1f}'; s=s[:-2] if s.endswith('.0') else s
    return '0' if s=='-0' else s
def P(r,a,cx=CX,cy=CY): return (cx+r*cos(radians(a)),cy+r*sin(radians(a)))
def cola(ns):
    o=''
    for v in ns:
        t=f(v/10); t=t.replace('0.','.',1) if t.startswith(('0.','-0.')) else t
        o+=t if (not o or t[0]=='-') else ' '+t
    return o
def pts(l):
    q=[(round(x*10),round(y*10)) for x,y in l]; o='M'+cola(q[0]); d=[]
    for a,c in zip(q,q[1:]): d+=[c[0]-a[0],c[1]-a[1]]
    return o+'l'+cola(d)+'z'
def hx(c): return [int(c[i:i+2],16) for i in (0,2,4)]
def ramp(cs,t):
    t=round(max(0,min(.9999,t))*18)/18*(len(cs)-1)*.9999; i=int(t); k=t-i
    a,b=hx(cs[i]),hx(cs[i+1])
    return '#'+''.join(f'{round(a[j]+(b[j]-a[j])*k):02x}' for j in range(3))
LUZ=232  # angulo de onde vem a luz (cima-esquerda)
def luz(a): return .5+.5*cos(radians(a-LUZ))
BRO=['4f1c0c','93401c','cf7031','f4a05a','ffdcb0']
PRA=['3d4c74','7488b0','aebfdb','dfe9f7','ffffff']
OUR=['8a3f00','d08309','fab81c','ffdf55','fffbd0']
CRI=['2f55c8','4f9bf2','8fd4ff','d6f4ff','ffffff']
LAV=['5a35c4','9168f0','bfa0ff','e6d9ff','ffffff']
ROX=['2b0a63','5419ad','8238e6','b072ff','e6c6ff']
AZU=['0b2a9c','1c5cf0','3f9bff','9bd8ff','ffffff']
CIA=['045a8f','08a5d8','2fe0f5','a8fbff','ffffff']
RSA=['8a0b5c','e0228f','ff5fb5','ffb3dd','ffffff']
LIL=['4a1fae','8447ee','b583ff','dfc6ff','ffffff']
class Svg:
    def __init__(s,p): s.p=p; s.lote=None; s.g={}; s.d=[]; s.b=[]; s.n=0
    def add(s,x): s.b.append(x)
    def lin(s,stops,x1=.15,y1=.08,x2=.85,y2=.92,user=False):
        s.n+=1; i=f'{s.p}{s.n}'
        u=' gradientUnits="userSpaceOnUse"' if user else ''
        s.d.append(f'<linearGradient id="{i}" x1="{f(x1) if user else x1}" y1="{f(y1) if user else y1}" x2="{f(x2) if user else x2}" y2="{f(y2) if user else y2}"{u}>'+s._st(stops)+'</linearGradient>'); return f'url(#{i})'
    def rad(s,stops,cx=.5,cy=.5,r=.5,user=False):
        s.n+=1; i=f'{s.p}{s.n}'; u=' gradientUnits="userSpaceOnUse"' if user else ''
        s.d.append(f'<radialGradient id="{i}" cx="{cx}" cy="{cy}" r="{r}"{u}>'+s._st(stops)+'</radialGradient>'); return f'url(#{i})'
    def _st(s,st):
        o=''
        for x in st:
            op=f' stop-opacity="{x[2]}"' if len(x)>2 else ''
            o+=f'<stop offset="{x[0]}" stop-color="#{x[1]}"{op}/>'
        return o
    def junta(s): s.lote={}
    def solta(s):
        l,s.lote=s.lote,None
        for c,d in l.items(): s.path(''.join(d),c)
    def path(s,d,fill,extra=''):
        if s.lote is not None and not extra: s.lote.setdefault(fill,[]).append(d); return
        s.add(f'<path d="{d}" fill="{fill}"{" "+extra if extra else ""}/>')
    def circ(s,r,w,c,extra=''): s.add(f'<circle cx="{CX}" cy="{CY}" r="{f(r)}" fill="none" stroke="{c}" stroke-width="{f(w)}"{" "+extra if extra else ""}/>')
    def anel(s,a,b,c,extra=''): s.circ((a+b)/2,b-a,c,extra)
    def arco(s,r,a1,a2,w,c='#fff',op=1,cap='round'):
        x,y=P(r,a1); X,Y=P(r,a2)
        s.add(f'<path d="M{f(x)} {f(y)}A{r} {r} 0 {int(abs(a2-a1)>180)} {int(a2>a1)} {f(X)} {f(Y)}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="{cap}" opacity="{op}"/>')
    def cunha(s,r1,r2,a1,a2,c='#fff',op=.5,inc=5):
        x=[P(r1,a1),P(r2,a1+inc),P(r2,a2+inc),P(r1,a2)]
        q=[f'{f(p[0])} {f(p[1])}' for p in x]
        s.add(f'<path d="M{q[0]}L{q[1]}A{r2} {r2} 0 0 1 {q[2]}L{q[3]}A{r1} {r1} 0 0 0 {q[0]}z" fill="{c}" opacity="{op}"/>')
    def salvar(s,nome):
        t=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><defs>{"".join(s.d)}</defs>{"".join(s.b)}</svg>'
        t=t.replace(' stroke-linejoin="round"','').replace('400 400">','400 400" stroke-linejoin="round">',1)
        open(nome,'w').write(t); print(nome,len(t))
    # --- pecas ---
    def metal(s,R): # faixa com reflexos de metal polido
        c=[x for x in R]
        return s.lin([(0,c[4]),(.2,c[3]),(.38,c[2]),(.5,c[3]),(.58,c[4]),(.66,c[2]),(.85,c[1]),(1,c[2])])
    def claro(s,R): return s.lin([(0,R[4]),(.4,R[3]),(.7,R[1]),(1,R[0])])
    def escuro(s,R): return s.lin([(0,R[0]),(.35,R[1]),(.7,R[3]),(1,R[4])])
    def brilho(s,x,y,t,cor='ffffff',halo=True):
        if halo:
            if not hasattr(s,'h'): s.h=s.rad([(0,'ffffff',.85),(.35,cor,.35),(1,cor,0)])
            s.add(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(t*.9)}" fill="{s.h}"/>')
        k=t*.1
        s.path(f'M{f(x)} {f(y-t)}Q{f(x+k)} {f(y-k)} {f(x+t)} {f(y)}Q{f(x+k)} {f(y+k)} {f(x)} {f(y+t)}Q{f(x-k)} {f(y+k)} {f(x-t)} {f(y)}Q{f(x-k)} {f(y-k)} {f(x)} {f(y-t)}z','#fff')
    def gema(s,cx,cy,rx,ry,R,n=8,rot=22.5,aro=None,linha='#1b1140',forma=None,w=2,mesa=.55):
        k=(rx,ry,R[1],n,rot,aro,w,mesa)
        if k not in s.g:
            s.g[k]=f'{s.p}g{len(s.g)}'; m=len(s.b); s._gema(0,0,rx,ry,R,n,rot,aro,linha,forma,w,mesa)
            s.d.append(f'<g id="{s.g[k]}">'+''.join(s.b[m:])+'</g>'); del s.b[m:]
        s.add(f'<use href="#{s.g[k]}" x="{f(cx)}" y="{f(cy)}"/>')
    def _gema(s,cx,cy,rx,ry,R,n,rot,aro,linha,forma,w,mesa):
        F=forma or [(cos(radians(rot+i*360/n)),sin(radians(rot+i*360/n))) for i in range(n)]
        n=len(F)
        g=[(cx+x*rx,cy+y*ry) for x,y in F]; t=[(cx+x*rx*mesa,cy+y*ry*mesa) for x,y in F]
        if aro:
            s.path(pts(g),linha,f'stroke="{linha}" stroke-width="{f(w*2+5)}" stroke-linejoin="round"')
            s.path(pts(g),aro,f'stroke="{aro}" stroke-width="{f(w+3)}" stroke-linejoin="round"')
        s.path(pts(g),linha,f'stroke="{linha}" stroke-width="{f(w)}" stroke-linejoin="round"')
        for i in range(n):
            j=(i+1)%n; a=degrees(atan2(F[i][1]+F[j][1],F[i][0]+F[j][0]))
            # pedra: canto oposto a luz tambem acende (luz que atravessa)
            v=luz(a); v=v*.85 if v>.35 else .55-v
            s.path(pts([g[i],g[j],t[j],t[i]]),ramp(R,v+(.08 if i%2 else 0)))
        k='m'+R[1]
        if not hasattr(s,k): setattr(s,k,s.lin([(0,R[4]),(.3,R[3]),(.55,R[2]),(1,R[1])]))
        s.path(pts(t),getattr(s,k))
        m=.5*mesa
        s.add(f'<ellipse cx="{f(cx-rx*m)}" cy="{f(cy-ry*m*1.1)}" rx="{f(rx*.2)}" ry="{f(ry*.13)}" fill="#fff" transform="rotate(-35 {f(cx-rx*m)} {f(cy-ry*m)})"/>')
    def folha(s,x,y,a,L,W,R,linha,lapidada=False,op=None):
        """folha com raiz em (x,y), apontando para o angulo a"""
        c,sn=cos(radians(a)),sin(radians(a))
        T=lambda u,v:(x+u*c-v*sn,y+u*sn+v*c)
        q=lambda p:f'{f(p[0])} {f(p[1])}'
        A,B=T(0,0),T(L,0); la=luz(a-90); lb=luz(a+90)
        if lapidada:
            m1,m2=T(L*.38,-W/2),T(L*.38,W/2); c0=T(L*.45,0)
            s.path(pts([A,m1,B,m2]),linha,f'stroke="{linha}" stroke-width="4.5" stroke-linejoin="round"')
            s.junta()
            for p,v in (((A,m1,c0),.35+la*.45),((m1,B,c0),.45+la*.6),((m2,B,c0),.12+lb*.6),((A,m2,c0),lb*.5)):
                s.path(pts(p),ramp(R,v))
            s.solta()
        else:
            c1,c2=T(L*.12,-W*.62),T(L*.68,-W*.62); d1,d2=T(L*.12,W*.62),T(L*.68,W*.62)
            s.path(f'M{q(A)}C{q(c1)} {q(c2)} {q(B)}C{q(d2)} {q(d1)} {q(A)}z',ramp(R,.2+lb*.55),f'stroke="{linha}" stroke-width="4" stroke-linejoin="round" paint-order="stroke"')
            s.path(f'M{q(A)}C{q(c1)} {q(c2)} {q(B)}z',ramp(R,.4+la*.6))
    def fita(s,lado,cores,ang=20,x0=36,y0=286,L=101,W=50,fio=None,linha='#000'):
        """ponta de fita; cores = escuro, medio, claro, borda"""
        a=90+lado*-ang if lado>0 else 90+ang
        ox=CX+lado*x0; c,sn=cos(radians(a)),sin(radians(a))
        T=lambda u,v:(ox+u*c-v*sn,y0+u*sn+v*c)
        q=lambda u,v:'%s %s'%tuple(map(f,T(u,v)))
        h=W/2
        def corpo(h1,l=L,n=17): return f'M{q(0,-h1)}C{q(l*.35,-h1-3)} {q(l*.6,-h1+3)} {q(l,-h1)}L{q(l-n,0)}L{q(l,h1)}C{q(l*.6,h1+3)} {q(l*.35,h1-3)} {q(0,h1)}z'
        k=f'ft{cores[0]}'
        A,B=T(0,0),T(L,0)
        g=s.lin([(0,cores[0]),(.3,cores[0]),(.55,cores[2]),(.75,cores[1]),(1,cores[0])],A[0],A[1],B[0],B[1],True)
        s.path(corpo(h),g,f'stroke="{linha}" stroke-width="6" stroke-linejoin="round" paint-order="stroke"')
        # listras de borda
        for v in (-1,1):
            e=v*(h-6)
            s.add(f'<path d="M{q(0,e)}C{q(L*.35,e-3)} {q(L*.6,e+3)} {q(L-4.5,e)}" fill="none" stroke="#{cores[3]}" stroke-width="{fio or 3}"/>')
        # vinco de luz e sombra
        s.path(f'M{q(L*.42,-h)}L{q(L*.6,-h)}L{q(L*.75,h)}L{q(L*.57,h)}z','#fff','opacity=".16"')
        s.path(f'M{q(0,-h)}L{q(L*.38,-h)}L{q(L*.3,h)}L{q(0,h)}z','#000','opacity=".28"')
def dente(s,a,d,ri,rv,rp,R,k=70,amp=1,base=0,larg=0):
    """dente piramidal de 2 faces, centrado no angulo a"""
    v1,v2,p,c=P(rv,a-d),P(rv,a+d),P(rp,a),P(ri,a)
    s.path(pts([P(ri,a-d),v1,p,c]),ramp(R,base+amp*luz(a-k))); s.path(pts([P(ri,a+d),v2,p,c]),ramp(R,base+amp*luz(a+k)))
def silhueta(lista,ri):
    """contorno de estrela + furo (evenodd)"""
    return pts(lista)+f'M{CX-ri} {CY}a{ri} {ri} 0 1 0 {2*ri} 0a{ri} {ri} 0 1 0 {-2*ri} 0z'
