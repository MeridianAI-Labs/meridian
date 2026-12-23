"""Capa de Everything That Listens: a porta que escuta, em gravura.
Uso: python3 porta.py [saida.png] [fechada] [vazia] [larga]"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
OUT = sys.argv[1] if len(sys.argv)>1 else 'porta.png'
FECHADA = 'fechada' in sys.argv            # final: porta comum, sem orelha, sem luz
VAZIA = 'vazia' in sys.argv              # com orelha, sem pessoa, sem luz (figura interativa)
LARGA = 'larga' in sys.argv              # abertura da página
S=2; W,H=(3200 if LARGA else 2400),1350; w,h=W*S,H*S; X0=(W-2400)//2
rng=np.random.default_rng(1988)
SKY=np.array([186,209,225],np.float32); INK=np.array([18,28,44],np.float32)
BONE=np.array([240,241,234],np.float32); RED=np.array([226,67,30],np.float32)
yy,xx=np.mgrid[0:h,0:w].astype(np.float32)/S; xx-=X0
def blur(a,r): 
    # desfoque gaussiano em ponto flutuante, por três médias móveis
    k=max(1,int(r*S)); 
    for ax in (0,1):
        for _ in range(3):
            p=np.pad(a,[(k+1,k) if i==ax else (0,0) for i in (0,1)],mode='edge').cumsum(ax,dtype=np.float64)
            a=((p[2*k+1:]-p[:-2*k-1]) if ax==0 else (p[:,2*k+1:]-p[:,:-2*k-1])).astype(np.float32)/(2*k+1)
    return a
def box(x0,y0,x1,y1): return np.maximum(np.maximum(x0-xx,xx-x1),np.maximum(y0-yy,yy-y1))
aa=lambda d:np.clip(.5-d*S,0,1)
smooth=lambda t:(lambda t:t*t*(3-2*t))(np.clip(t,0,1))
HOR=905; FX0,FX1,FY0,BASE=880,1520,72,1180     # horizonte, batente
DX0,DX1,DY0=938,1462,130                       # folha da porta
frame=box(FX0,FY0,FX1,BASE); leaf=box(DX0,DY0,DX1,BASE)
# relevo
z=14*smooth(-frame/16)-5*smooth(-(frame+30)/8)
z=np.where(leaf<0,4.,z)
panels=[(990,185,1180,560),(1220,185,1410,560),(990,640,1180,1110),(1220,640,1410,1110)]
if not FECHADA: panels=[(990,185,1410,345),(990,960,1410,1110)]
for p in panels:
    d=box(*p); z=z+np.where(leaf<0,-9*smooth(-d/13)+10*smooth(-(d+26)/20),0)
ear=np.zeros((h,w),np.float32)
if FECHADA:
    d=np.hypot(xx-1437,yy-600)-13; z+=26*np.sqrt(np.clip(-d/13,0,1))
else:
    EH,EX,EY=520,1012,392
    helix=[(.35,.51),(.25,.455),(.155,.36),(.15,.22),(.25,.085),(.43,.02),(.62,.05),(.765,.17),(.81,.34),(.775,.51),(.69,.655),(.60,.77),(.545,.88),(.45,.965),(.33,.965),(.245,.89),(.215,.79)]
    stem=[(.345,.765),(.44,.765),(.535,.68),(.60,.56),(.615,.43),(.57,.31),(.48,.225),(.37,.185)]
    crus=[(.605,.42),(.52,.355),(.41,.325),(.30,.325)]; trag=[(.185,.53),(.235,.58),(.25,.635),(.21,.70)]
    def spline(p):
        p=np.array(p,float)*EH+(EX,EY); q=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]); o=[]
        for i in range(1,len(q)-2):
            a,b,c,d=q[i-1:i+3]; t=np.linspace(0,1,14,endpoint=False)[:,None]
            o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t**2+(3*b-a-3*c+d)*t**3))
        return np.vstack(o+[p[-1:]])
    y0,y1,x0,x1=[int(v*S) for v in (EY-60,EY+EH+60,X0+EX-20,X0+EX+EH*.9+40)]
    def dist(c):
        r=np.full((y1-y0,x1-x0),1e9,np.float32)
        for px,py in c.astype(np.float32): np.minimum(r,(xx[y0:y1,x0:x1]-px)**2+(yy[y0:y1,x0:x1]-py)**2,out=r)
        return np.sqrt(r)
    m=Image.new('L',(w,h)); ImageDraw.Draw(m).polygon([((p[0]+X0)*S,p[1]*S) for p in np.vstack([spline(helix[1:]),spline(trag)[::-1]])],fill=255)
    ins=np.asarray(m,np.float32)/255; core=blur(ins,9)[y0:y1,x0:x1]
    X,Y=(xx[y0:y1,x0:x1]-EX)/EH,(yy[y0:y1,x0:x1]-EY)/EH
    g=lambda cx,cy,a,b:np.exp(-((X-cx)/a)**2-((Y-cy)/b)**2)
    e=30*core
    for c,wd,a in ((helix,21,34),(stem,23,30),(crus,16,17),(trag,17,26)): e=np.maximum(e,0)+a*np.exp(-(dist(spline(c))/wd)**2)
    e+=16*g(.37,.88,.13,.085)-46*g(.40,.60,.105,.115)-26*g(.32,.61,.05,.06)
    ear[y0:y1,x0:x1]=e; ear=blur(ear,1.6); z=z+ear
    earmask=np.clip(ear/16,0,1)
gy,gx=np.gradient(z); gx*=S; gy*=S
L=np.array([-.55,-.62,.56]); n=np.sqrt(gx**2+gy**2+1)
lam=(-gx*L[0]-gy*L[1]+L[2])/n
tone=np.clip(.20+.80*(lam/.80),0,1.15)               # 1 = papel, 0 = tinta
door=aa(frame)
wood=np.sin((xx+7*np.sin(yy/140)+3*np.sin(yy/37+xx/60))*.33)*.5+.5
flat=np.clip(1-np.hypot(gx,gy)*3,0,1)
tone-=.15*flat*wood*(leaf<0)+.06*(leaf<0)
if not FECHADA:
    sh=np.roll(np.roll(blur((ear>9).astype(np.float32),7),int(20*S),1),int(24*S),0)
    tone-=.52*sh*(1-earmask)*(leaf<0); tone+=.24*earmask*np.clip(lam-.25,0,1)
    ccx,ccy=EX+.345*EH,EY+.61*EH
    tone-=.85*np.exp(-((xx-ccx)/22)**2-((yy-ccy)/29)**2)
slit=((leaf>0)&(leaf<4)&(yy>DY0-4)); tone=np.where(slit,0,tone)
# gravura: linhas que acompanham o relevo, mais grossas onde há sombra
def lines(coord,step,dark): 
    f=np.abs((coord/step)%1-.5)*step; half=np.clip(dark,0,1)*step*.56
    return np.clip((half-(step/2-f))*S*.9+.5,0,1)*(dark>.04)
dark=np.clip(1-tone,0,1)
jit=1.3*np.sin(xx/83+yy/51)+.8*np.sin(xx/29-yy/67)
c1=yy+z*.62+jit; c2=xx*.80+yy*.60+z*.4; c3=xx*.78-yy*.62
ink=np.maximum(lines(c1,5.2,dark*1.02),np.maximum(lines(c2,5.8,(dark-.42)*1.25),lines(c3,5.8,(dark-.68)*1.6)))
edge=np.clip((1.5-np.abs(frame))*S,0,1); edge=np.maximum(edge,np.clip((1.2-np.abs(leaf))*S,0,1)*(yy<BASE))
ink=np.maximum(ink,edge)
grain=blur(rng.normal(0,1,(h,w)).astype(np.float32),.6); grain/=grain.std()
img=np.broadcast_to(SKY,(h,w,3)).copy()
gt=np.clip((yy-HOR)/(H-HOR),0,1); ground=yy>HOR
img-=ground[...,None]*np.array([10,8,5],np.float32)
# chão: linhas horizontais em perspectiva, interrompidas
persp=np.log(np.maximum(yy-HOR,.01)+16)*46; rowid=np.floor(persp/3.1).astype(np.int32)%997
br=np.sin(xx/(60+90*gt)+rng.random(997)[rowid]*40)+.7*np.sin(xx/173+rng.random(997)[rowid]*60)
gpx=(np.maximum(yy-HOR,.01)+16)/46; off=np.abs((persp/3.1)%1-.5)*3.1*gpx
gi=np.clip((.75+.55*gt-(1.55*gpx-off)*0-off)*S+.5,0,1)*ground*np.clip((br-.45+.6*np.exp(-gt*9))*14,0,1)
# sombra da porta no chão: recua para a direita
k0=BASE-yy; shadow=(k0>=0)&(k0<165)&(xx>FX0+k0*4.6)&(xx<FX1+k0*4.6)&(xx>FX1)
fade=np.clip(1-(xx-FX1)/1000,0,1)
gi=np.maximum(gi,np.maximum(lines(yy+jit*.4,5.2,shadow*(.25+.5*fade)),lines(xx*.5+yy*.86,6.4,shadow*fade*.55)))
hor=np.clip((.9-np.abs(yy-HOR))*S,0,1)*(.75+.25*np.sin(xx/40))
gi=np.maximum(gi,hor)
img+=(INK-img)*(gi*(1-door))[...,None]
base=SKY+(BONE-SKY)*np.clip(.62+.5*earmask if not FECHADA else .62,0,1)[...,None] if not FECHADA else np.broadcast_to(SKY+(BONE-SKY)*.62,(h,w,3))
img+=(base-img)*door[...,None]; img+=(INK-img)*(ink*door)[...,None]
if not FECHADA and not VAZIA:   # a fresta: luz do outro lado
    gap=aa(box(DX1-13,DY0-1,DX1+4,BASE)); img+=(RED-img)*gap[...,None]
    k=(yy-BASE); a0=DX1-13+k*.34; a1=DX1+4+k*.92
    beam=np.clip((xx-a0)*S*.7+.5,0,1)*np.clip((a1-xx)*S*.7+.5,0,1)*(k>=0)
    img+=(RED-img)*(beam*(1-.0*gt))[...,None]
img*=(1+grain*.018)[...,None]
im=Image.fromarray(np.clip(img,0,255).astype(np.uint8))
if not FECHADA and not VAZIA:   # quem fala: escada e pessoa, à esquerda da orelha
    d=ImageDraw.Draw(im); q=lambda *p:[((x+X0)*S,y*S) for x,y in p]; I=tuple(int(v) for v in INK); B=tuple(int(v) for v in BONE)
    fx,fy=1062,858
    def ln(a,b,wd,c=I): d.line(q(a,b),fill=c,width=int(wd*S))
    for off,c in ((3,B),(0,I)):
        g=9 if c==B else 5
        ln((fx-34,fy-6),(fx-78,1240),g,c); ln((fx+30,fy-6),(fx+74,1240),g,c)
    for i in range(8):
        t=(i+.3)/8; y=fy+t*(1240-fy); a=fx-34-44*t; b=fx+30+44*t; ln((a,y),(b,y),8,B); ln((a,y),(b,y),4)
    def poly(p,c=I): d.polygon(q(*p),fill=c)
    m=Image.new('L',(w,h)); dm=ImageDraw.Draw(m)
    def poly(*p): dm.polygon(q(*[(fx+x,fy+y) for x,y in p]),fill=255)
    def oval(x0,y0,x1,y1): dm.ellipse([*q((fx+x0,fy+y0))[0],*q((fx+x1,fy+y1))[0]],fill=255)
    poly((-17,-62),(-2,-62),(-5,-6),(6,-3),(8,1),(-18,1)); poly((3,-62),(19,-62),(16,-6),(27,-3),(29,1),(3,1))
    poly((-27,-40),(-25,-90),(-22,-128),(-14,-146),(-3,-153),(9,-152),(18,-143),(21,-118),(20,-90),(28,-42),(4,-37))
    poly((-4,-150),(-3,-168),(11,-166),(9,-148)); oval(-11,-197,17,-160)
    poly((13,-186),(18,-180),(23,-175),(18,-172),(17,-164),(6,-162)); oval(-13,-199,10,-172)
    poly((6,-146),(17,-140),(34,-146),(43,-168),(48,-181),(42,-186),(36,-176),(28,-156),(16,-153))
    ring=m.filter(ImageFilter.GaussianBlur(2.6*S)).point(lambda v:255 if v>26 else 0).filter(ImageFilter.GaussianBlur(.8*S))
    im.paste(B,(0,0),ring); im.paste(I,(0,0),m)
    M=np.asarray(m)>127; px=im.load(); d=ImageDraw.Draw(im)
    for r in range(int((fy-196)*S),int((fy-2)*S),int(4.4*S)):      # linhas de luz, da esquerda para a direita
        c=np.flatnonzero(M[r])
        if len(c)<8: continue
        a0,span=c[0]/S-X0,(c[-1]-c[0])/S; v=r/S-fy
        if -186<v<-140: span=min(span,24)                          # o braço fica escuro
        k=.40+.10*np.sin(v*.21)+.05*rng.random()
        if -62<v: k*=.55
        d.polygon(q((a0+1.6,r/S-1.0),(a0+span*k,r/S-.15),(a0+span*k,r/S+.15),(a0+1.6,r/S+1.0)),fill=B)
    for x0,x1 in ((3,4),(11,15)): ln((fx+x0,fy-120),(fx+x1,fy-44),1.0,(126,148,168))
    for x in (0,4.2,8.4): ln((fx+37+x,fy-181+x*.6),(fx+40+x,fy-191+x*.9),2.6)   # dedos
im.resize((W,H),Image.LANCZOS).save(OUT)
