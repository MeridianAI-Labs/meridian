"""A mentira passa de busto em busto, em gravura. Uso: python3 templo.py [saida.png]"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
OUT=sys.argv[1] if len(sys.argv)>1 else 'templo.png'
S=2; W,H=2400,1350; w,h=W*S,H*S
rng=np.random.default_rng(-427%9999)
SKY=np.array([186,209,225],np.float32); INK=np.array([18,28,44],np.float32); BONE=np.array([240,241,234],np.float32); RED=(226,67,30)
yy,xx=np.mgrid[0:h,0:w].astype(np.float32)/S
def blur(a,r):
    k=max(1,int(r*S))
    for ax in (0,1):
        for _ in range(3):
            p=np.pad(a,[(k+1,k) if i==ax else (0,0) for i in (0,1)],mode='edge').cumsum(ax,dtype=np.float64)
            a=((p[2*k+1:]-p[:-2*k-1]) if ax==0 else (p[:,2*k+1:]-p[:,:-2*k-1])).astype(np.float32)/(2*k+1)
    return a
smooth=lambda t:(lambda t:t*t*(3-2*t))(np.clip(t,0,1)); aa=lambda d:np.clip(.5-d*S,0,1)
def box(x0,y0,x1,y1): return np.maximum(np.maximum(x0-xx,xx-x1),np.maximum(y0-yy,yy-y1))
def spline(p,closed=False):
    p=np.array(p,float); q=np.vstack([p[-1],p,p[0],p[1]]) if closed else np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]); o=[]
    for i in range(1,len(q)-2):
        a,b,c,d=q[i-1:i+3]; t=np.linspace(0,1,12,endpoint=False)[:,None]
        o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t**2+(3*b-a-3*c+d)*t**3))
    return np.vstack(o)
def mask(pts,hh=h,ww=w,k=S):
    m=Image.new('L',(ww,hh)); ImageDraw.Draw(m).polygon([(x*k,y*k) for x,y in pts],fill=255); return np.asarray(m,np.float32)/255
HOR=905; TOP=1128                                   # horizonte; piso do templo
COL=[470,957,1443,1930]; CW=62; ENT=(322,432)       # colunas, entablamento
z=np.zeros((h,w),np.float32); solid=np.zeros((h,w),np.float32); extra=np.zeros((h,w),np.float32)
def put(d,hgt,bev):
    global z,solid
    m=d<0; z=np.where(m,hgt+bev*.9*smooth(-d/bev),z); solid=np.maximum(solid,aa(d))
# interior escuro
inner=box(COL[0],ENT[1]-4,COL[-1],TOP); solid=np.maximum(solid,aa(inner)); extra+=(inner<0)*.62
# degraus
for i in range(3): put(box(360-i*44,TOP+i*36,2040+i*44,TOP+36+i*36),3,9)
# entablamento e frontão
put(box(376,ENT[0]+44,2024,ENT[1]),4,8); put(box(352,ENT[0],2048,ENT[0]+40),12,9)
fr=(ENT[0]+44<yy)&(yy<ENT[1])&(xx>376)&(xx<2024)
u=((xx-376)%117.7); tri=fr&(u<54)&(yy<ENT[1]-14); z=np.where(tri,z+4+3.2*np.cos(u*2*np.pi/18),z)
ap=(1200,118); s=(ENT[0]-ap[1])/(1200-340); up=(ap[1]+np.abs(xx-1200)*s-yy)/np.sqrt(1+s*s); ped=np.maximum(up,yy-ENT[0])
put(ped,12,9); tym=np.maximum(up+44,yy-ENT[0]+14); z=np.where(tym<0,z-11*smooth(-tym/9),z); extra+=(tym<0)*.10
# colunas caneladas, com êntase
for c in COL:
    t=np.clip((yy-ENT[1])/(TOP-ENT[1]),0,1); r=CW*(.80+.20*t**1.6); d=np.maximum(np.abs(xx-c)-r,np.maximum(ENT[1]+46-yy,yy-TOP)); m=d<0
    v=np.clip((xx-c)/r,-1,1); th=np.arcsin(v); z=np.where(m,44*np.sqrt(np.clip(1-v*v,0,1))-4.5*np.abs(np.cos(th*8)),z); solid=np.maximum(solid,aa(d)); extra=np.where(m,0,extra)
    e=(yy-ENT[1]-18)/30; ech=np.maximum(np.abs(xx-c)-(CW*1.42-30*np.clip(e,0,1)**1.6),np.maximum(ENT[1]+18-yy,yy-ENT[1]-50)); extra=np.where(ech<0,0,extra); put(ech,16,16)
    ab=box(c-CW*1.5,ENT[1],c+CW*1.5,ENT[1]+20); extra=np.where(ab<0,0,extra); put(ab,18,6)
# busto: perfil clássico voltado para a direita
P=[(.10,1.0),(.17,.93),(.215,.84),(.19,.73),(.10,.61),(.035,.46),(.04,.29),(.13,.13),(.30,.03),(.49,.015),(.645,.075),(.725,.17),(.745,.26),(.752,.335),(.775,.40),(.812,.47),(.842,.522),(.822,.553),(.775,.562),(.768,.585),(.795,.612),(.788,.632),(.748,.643),(.782,.665),(.776,.69),(.752,.705),(.772,.74),(.752,.79),(.69,.815),(.60,.812),(.552,.85),(.555,.91),(.62,.965),(.70,1.0)]
E=440; bw,bh=int(400*S),int((E+20)*S); by,bx=np.mgrid[0:bh,0:bw].astype(np.float32)/S; U,V=bx/E,(by-10)/E
prof=spline(P); pm=mask([(x*E,y*E+10) for x,y in prof],bh,bw)
b=np.zeros((bh,bw),np.float32)
for r,a in ((46,60),(22,34),(8,16),(3,6)): b+=a*np.clip(blur(pm,r)*2-1,0,1)**.62
G=lambda cx,cy,a,c,rot=0:(lambda X,Y:np.exp(-(X/a)**2-(Y/c)**2))((U-cx)*np.cos(rot)+(V-cy)*np.sin(rot),-(U-cx)*np.sin(rot)+(V-cy)*np.cos(rot))
b+=-17*G(.695,.375,.042,.030)+10*G(.688,.385,.030,.016)+9*G(.70,.318,.07,.016,-.12)+11*G(.60,.52,.085,.06)-10*G(.655,.60,.018,.07,.35)+7*G(.725,.545,.024,.02)-13*G(.735,.643,.045,.008)-9*G(.50,.86,.05,.07)+9*G(.36,.86,.045,.12,-.35)+8*G(.55,.755,.13,.03,.22)
hl=spline([(.735,.20),(.66,.235),(.585,.30),(.545,.39),(.53,.46),(.47,.40),(.36,.39),(.28,.48),(.27,.62),(.235,.74),(.10,.72),(-.05,.5),(-.05,.1),(.3,-.08),(.7,-.05)],True)
hair=blur(mask([(x*E,y*E+10) for x,y in hl],bh,bw),2)*pm
# caracóis em fileiras, como nas estátuas arcaicas
cs=.066; gy_=np.round((V-.02)/(cs*.86)); ox=(gy_%2)*cs/2; gx_=np.round((U-ox)/cs); dd=np.hypot(U-ox-gx_*cs,V-.02-gy_*cs*.86)/(cs*.56)
b+=hair*(5+10*np.sqrt(np.clip(1-dd**2,0,1))-7*np.exp(-(dd/.26)**2))
def ear(cx,cy,eh):
    X,Y=(U-cx)/eh,(V-cy)/eh; e=np.zeros_like(U)
    hx=spline([(.25,.455),(.155,.36),(.15,.22),(.25,.085),(.43,.02),(.62,.05),(.765,.17),(.81,.34),(.775,.51),(.69,.655),(.60,.77),(.545,.88),(.45,.965),(.33,.965),(.245,.89),(.215,.79)]); st=spline([(.345,.765),(.44,.765),(.535,.68),(.60,.56),(.615,.43),(.57,.31),(.48,.225)])
    def D(c):
        r=np.full(U.shape,9.,np.float32)
        for px,py in c.astype(np.float32): np.minimum(r,(X-px)**2+(Y-py)**2,out=r)
        return np.sqrt(r)
    m=blur(mask([((x*eh+cx)*E,(y*eh+cy)*E+10) for x,y in hx],bh,bw),2)
    return m,18*np.exp(-(D(hx)/.075)**2)+11*np.exp(-(D(st)/.06)**2)+m*9-26*np.exp(-((X-.40)/.12)**2-((Y-.58)/.13)**2)
em,ez=ear(.235,.375,.295); b=b*(1-em)+(blur(b,10)*.9)*em+ez         # sem espelhar: hélice para trás seria o natural
b=blur(b,.8); EARP=(.352*E,.548*E+10); MOUTH=(.775*E,.643*E+10)
heads=[]
for a,c in zip(COL,COL[1:]):
    X0=int((a+c)/2-.455*E); Y0=572; heads.append((X0,Y0))
    ped_=box((a+c)/2-128,Y0+E+8,(a+c)/2+128,TOP); extra=np.where(ped_<0,0,extra); put(ped_,10,9)
    put(box((a+c)/2-144,Y0+E+4,(a+c)/2+144,Y0+E+30),18,8); extra=np.where(box((a+c)/2-144,Y0+E+4,(a+c)/2+144,Y0+E+30)<0,0,extra)
    sl=(slice(Y0*S,Y0*S+bh),slice(X0*S,X0*S+bw)); f=pm>.5
    z[sl]=np.where(f,b+20,z[sl]); solid[sl]=np.maximum(solid[sl],pm); extra[sl]=np.where(f,-.06,extra[sl])
# tribuna de quem fala
bema=box(196,1010,322,1236); put(bema,8,10); put(box(182,996,336,1022),14,8)
gy,gx=np.gradient(z); gx*=S; gy*=S; gx=np.clip(gx,-4,4); gy=np.clip(gy,-4,4)
L=np.array([-.55,-.62,.56]); lam=(-gx*L[0]-gy*L[1]+L[2])/np.sqrt(gx**2+gy**2+1)
LH=np.array([.60,-.50,.62]); lh=(-gx*LH[0]-gy*LH[1]+LH[2])/np.sqrt(gx**2+gy**2+1); hm=np.zeros((h,w),np.float32)
for X0,Y0 in heads: hm[Y0*S:Y0*S+bh,X0*S:X0*S+bw]=pm
lam=np.where(hm>.5,np.maximum(lh,.62*lam),lam)                 # os rostos recebem a luz do mar
tone=np.clip(.22+.80*(lam/.80),0,1.15)-extra
void=(inner<0)&(z==0)
lum=np.exp(-((yy-1000)/420)**2)*.10; tone=np.where(void,.05+lum,tone)
sh=lambda m,dx,dy:np.roll(np.roll(blur(m.astype(np.float32),5),int(dx*S),1),int(dy*S),0)
under=(yy>ENT[1])&(yy<ENT[1]+130)&(z>0); tone-=under*.30*np.clip(1-(yy-ENT[1])/130,0,1)
def lines(co,step,dark):
    f=np.abs((co/step)%1-.5)*step; half=np.clip(dark,0,1)*step*.56
    return np.clip((half-(step/2-f))*S*.9+.5,0,1)*(dark>.04)
dark=np.clip(1-tone,0,1); jit=1.1*np.sin(xx/83+yy/51)+.7*np.sin(xx/29-yy/67)
ink=np.maximum(lines(yy+z*.42+jit,4.6,dark*1.02),np.maximum(lines(xx*.80+yy*.60+z*.3,5.2,(dark-.42)*1.25),lines(xx*.78-yy*.62,5.2,(dark-.68)*1.6)))
edge=np.clip(np.hypot(*np.gradient(blur(solid,.5)))*S*1.6,0,1); ink=np.maximum(ink,edge)
grain=blur(rng.normal(0,1,(h,w)).astype(np.float32),.6); grain/=grain.std()
img=np.broadcast_to(SKY,(h,w,3)).copy(); gt=np.clip((yy-HOR)/(H-HOR),0,1); ground=yy>HOR
img-=ground[...,None]*np.array([10,8,5],np.float32)
persp=np.log(np.maximum(yy-HOR,.01)+16)*46; rid=np.floor(persp/3.1).astype(np.int32)%997
br=np.sin(xx/(60+90*gt)+rng.random(997)[rid]*40)+.7*np.sin(xx/173+rng.random(997)[rid]*60); gpx=(np.maximum(yy-HOR,.01)+16)/46
gi=np.clip((.75+.55*gt-np.abs((persp/3.1)%1-.5)*3.1*gpx)*S+.5,0,1)*ground*np.clip((br-.45+.6*np.exp(-gt*9))*14,0,1)
B0=TOP+108; k0=B0-yy; shd=(k0>=0)&(k0<150)&(xx>2040)&(xx<2128+k0*3.4); gi=np.maximum(gi,lines(yy+jit*.4,4.6,shd*.7))
gi=np.maximum(gi,np.clip((.9-np.abs(yy-HOR))*S,0,1)*(.75+.25*np.sin(xx/40)))
img+=(INK-img)*(gi*(1-solid))[...,None]; img+=(SKY+(BONE-SKY)*.85-img)*solid[...,None]; img+=(INK-img)*(ink*solid)[...,None]
img*=(1+grain*.018)[...,None]
im=Image.fromarray(np.clip(img,0,255).astype(np.uint8)); clean=im.copy(); d=ImageDraw.Draw(im); I=tuple(int(v) for v in INK); B=tuple(int(v) for v in BONE)
q=lambda *p:[(x*S,y*S) for x,y in p]
# navio, à direita, para onde vai a ordem
sx,sy=2236,934
d.polygon(q(*spline([(sx-92,sy-26),(sx-70,sy-6),(sx-20,sy),(sx+48,sy-1),(sx+92,sy-8),(sx+70,sy+13),(sx-52,sy+13),(sx-82,sy-2)],True)),fill=I)
d.line(q((sx-4,sy),(sx-4,sy-112)),fill=I,width=4*S); d.polygon(q(*spline([(sx-50,sy-104),(sx+42,sy-104),(sx+50,sy-62),(sx+38,sy-28),(sx-54,sy-28),(sx-44,sy-64)],True)),fill=I)
for i in range(9): d.line(q((sx-46+i*.0,sy-98+i*8),(sx+36-i*2,sy-98+i*8)),fill=B,width=int(2.2*S))
for i in range(13): d.line(q((sx-58+i*10,sy+6),(sx-68+i*10,sy+27)),fill=I,width=int(1.8*S))
# a mentira: da boca ao ouvido, sempre por trás das colunas
fx,fy=258,996; pts=[]; src=(fx+20,fy-171)
for X0,Y0 in heads: pts.append((src,(X0+EARP[0],Y0+EARP[1]))); src=(X0+MOUTH[0],Y0+MOUTH[1])
pts.append((src,(sx-60,sy-66)))
lay=Image.new('L',(w,h)); dl=ImageDraw.Draw(lay)
for a,c in pts: dl.polygon(q((a[0],a[1]-3.2),(c[0],c[1]-3.2),(c[0],c[1]+3.2),(a[0],a[1]+3.2)),fill=255)
hide=Image.new('L',(w,h)); dh=ImageDraw.Draw(hide)
for c in COL: dh.rectangle([*q((c-CW*.93,ENT[1]))[0],*q((c+CW*.93,TOP))[0]],fill=255)
linha=Image.composite(Image.new('L',(w,h)),lay,hide); d=ImageDraw.Draw(linha)
for X0,Y0 in heads: x,y=X0+EARP[0],Y0+EARP[1]; d.ellipse([*q((x-5,y-8))[0],*q((x+5,y+8))[0]],fill=255)
# quem fala
m=Image.new('L',(w,h)); dm=ImageDraw.Draw(m)
def poly(*p): dm.polygon(q(*[(fx+x,fy+y) for x,y in p]),fill=255)
def oval(*b): dm.ellipse([*q((fx+b[0],fy+b[1]))[0],*q((fx+b[2],fy+b[3]))[0]],fill=255)
poly((-17,-62),(-2,-62),(-5,-6),(6,-3),(8,1),(-18,1)); poly((3,-62),(19,-62),(16,-6),(27,-3),(29,1),(3,1))
poly((-27,-24),(-25,-90),(-22,-128),(-14,-146),(-3,-153),(9,-152),(18,-143),(21,-118),(20,-90),(30,-26),(4,-20))
poly((-4,-150),(-3,-168),(11,-166),(9,-148)); oval(-11,-197,17,-160); poly((13,-186),(18,-180),(23,-175),(18,-172),(17,-164),(6,-162)); oval(-13,-199,10,-172)
poly((6,-146),(16,-141),(38,-130),(60,-139),(63,-133),(39,-119),(14,-124)); poly((-14,-144),(-26,-118),(-38,-96),(-32,-91),(-18,-108),(-8,-130))
ring=m.filter(ImageFilter.GaussianBlur(2.6*S)).point(lambda v:255 if v>26 else 0); im.paste(B,(0,0),ring); im.paste(I,(0,0),m);
M=np.asarray(m)>127; d=ImageDraw.Draw(im)
for r in range(int((fy-196)*S),int((fy-2)*S),int(4.4*S)):
    c=np.flatnonzero(M[r])
    if len(c)<8: continue
    a0,sp=c[0]/S,min((c[-1]-c[0])/S,48); k=.38+.10*np.sin((r/S-fy)*.21)
    d.polygon(q((a0+1.6,r/S-1),(a0+sp*k,r/S-.15),(a0+sp*k,r/S+.15),(a0+1.6,r/S+1)),fill=B)
# céu extra no alto, onde corre a frase; a linha vermelha sai em camada própria, para a animação
CEU=260; g=blur(rng.normal(0,1,(CEU*S,w)).astype(np.float32),.6); g/=g.std()
ceu=Image.fromarray(np.clip(SKY*(1+g*.018)[...,None],0,255).astype(np.uint8))
def salvar(i,f,modo,cor):
    t=Image.new(modo,(w,h+CEU*S),cor); t.paste(i,(0,CEU*S)); 
    if modo=='RGB': t.paste(ceu,(0,0))
    t.resize((W,H+CEU),Image.LANCZOS).save(f)
salvar(im,OUT,'RGB',0)
camada=Image.new('RGBA',(w,h),RED+(0,)); camada.putalpha(linha); salvar(camada,OUT.replace('.png','-linha.png'),'RGBA',RED+(0,))
