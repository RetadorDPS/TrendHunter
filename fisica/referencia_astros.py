# Genera referencia-astros.json con la efeméride DE421 de JPL, ajena a astros.js. Uso: python referencia_astros.py > referencia-astros.json
# Necesita skyfield y skyfield-data (trae de421.bsp). No usa red.
import json,os,warnings;warnings.filterwarnings('ignore')
import numpy as np,skyfield,skyfield_data
from jplephem.spk import SPK
from skyfield.data.gravitational_parameters import GM_dict as GM
k=SPK.open(os.path.join(skyfield_data.get_skyfield_data_path(),'de421.bsp'))
E0=2461406.5 # 2027-01-01 00:00 TDB
C=299792.458;RT=6378.137;RL=1737.4;RS=695700.0
def pv(n,d):
  r=lambda a,b:k[a,b].compute_and_differentiate(E0,d)
  if n=='sol':return r(0,10)
  if n in('tierra','luna'):
    a=r(0,3);b=r(3,399 if n=='tierra' else 301);return a[0]+b[0],a[1]+b[1]
  return r(0,{'mercurio':1,'venus':2,'marte':4,'jupiter':5,'saturno':6}[n])
p=lambda n,d:pv(n,d)[0]
ids={'sol':10,'mercurio':199,'venus':299,'tierra':399,'luna':301,'marte':4,'jupiter':5,'saturno':6}
cuerpos={n:[GM.get(i) or GM.get(i//100)]+[float(x) for x in pv(n,0.)[0]]+[float(x)/86400 for x in pv(n,0.)[1]] for n,i in ids.items()}
ini=2460676.5-E0;fin=2462137.5-E0 # 2025-01-01 a 2029-01-01
control=[[int(d)]+[round(float(x),3) for x in p('luna',float(d))-p('tierra',float(d))]+[round(float(x),1) for x in p('sol',float(d))-p('tierra',float(d))] for d in np.arange(ini,fin+.1,10)]
def luz(n,d): # posición con la luz que llega a la Tierra en d
  t=p('tierra',d);s=0
  for _ in range(4):s=np.linalg.norm(p(n,d-s)-t)/C/86400
  return p(n,d-s)-t
def separa(d,modo):
  if modo=='sol':m=luz('luna',d);s=luz('sol',d);e=m-s;e/=np.linalg.norm(e);q=m-e*(m@e);return np.linalg.norm(q),q,e,m,s
  # Eclipse de Luna en d: la sombra sale de donde estaba la Tierra cuando la luz pasó por ella, 1,3 s antes.
  t=d-np.linalg.norm(p('luna',d)-p('tierra',d))/C/86400;m=p('luna',d)-p('tierra',t);s=luz('sol',t);e=-s/np.linalg.norm(s);q=m-e*(m@e);return np.linalg.norm(q),q,e,m,s
def minimo(a,b,modo):
  g=(5**.5-1)/2
  while b-a>1e-7:
    x=b-g*(b-a);y=a+g*(b-a)
    if separa(x,modo)[0]<separa(y,modo)[0]:b=y
    else:a=x
  return (a+b)/2
ecl=[]
for modo in('sol','luna'):
  def f(d):
    m=p('luna',d)-p('tierra',d);s=p('sol',d)-p('tierra',d);z=np.array([0,-.3977771559319137,.9174820620691818]) # polo de la eclíptica J2000
    v=np.arctan2(np.cross(s,m)@z,s@m-(s@z)*(m@z));return v if modo=='sol' else np.arctan2(-np.sin(v),-np.cos(v))
  g=np.arange(ini,fin+.1,1.);v=[f(d) for d in g]
  for i in range(len(g)-1):
    if v[i]<0<=v[i+1] and v[i+1]-v[i]<1:
      d=minimo(g[i]-.6,g[i+1]+.6,modo);x,q,e,m,s=separa(d,modo);gam=x/RT
      if modo=='sol':
        L=np.linalg.norm(m-s);z=-(m@e) # distancia de la Luna al plano que pasa por el centro de la Tierra
        pen=RL+z*(RS+RL)/L
        if x>RT+pen:continue
        if x<RT*.9972:
          h=(RT**2-x**2)**.5;um=RL-(z-h)*(RS-RL)/L;clase='total' if um>0 else 'anular'
          if um>0 and RL-z*(RS-RL)/L<0 and um<30:clase='total' # híbridos: se anota por el punto máximo
        else:clase='parcial'
      else:
        D=np.linalg.norm(s);z=m@e;um=(RT-z*(RS-RT)/D)*1.01;pe=(RT+z*(RS+RT)/D)*1.01
        if x>pe+RL:continue
        clase='total' if x<um-RL else 'parcial' if x<um+RL else 'penumbral'
      ecl.append([modo,round(d,6),clase,round(float(gam),5)])
ecl.sort(key=lambda x:x[1])
print(json.dumps({'fuente':'JPL DE421, leída con jplephem. GM de gm_de431 de JPL (skyfield %s). Ejes ICRF, tiempo TDB, km y km/s. Calculado, no observado.'%skyfield.__version__,'epoca_jd_tdb':E0,'cuerpos':cuerpos,'control':control,'eclipses':ecl},separators=(',',':'),ensure_ascii=False))
