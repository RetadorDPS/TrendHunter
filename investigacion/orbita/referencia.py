# Referencia ajena al motor: Sol de JPL DE421 leído con skyfield y rayos contra una esfera. Uso: python referencia.py > referencia.json
# Necesita skyfield y skyfield-data. No usa red.
import json,os,hashlib,warnings;warnings.filterwarnings('ignore')
import numpy as np,skyfield_data
from skyfield.api import load_file,load
f=os.path.join(skyfield_data.get_skyfield_data_path(),'de421.bsp');E=load_file(f);ts=load.timescale(builtin=True)
RT,RS,MU=6378.137,695700.0,398600.4418
ORB={'baja':(400,51.6),'alba':(800,98.6),'media':(20200,55.0),'geo':(35786,0.0)}
# 2000 puntos repartidos por igual en un disco (espiral de girasol)
k=np.arange(2000)+.5;rr=np.sqrt(k/2000);an=np.pi*(1+5**.5)*k;DX,DY=rr*np.cos(an),rr*np.sin(an)
def sombra(s,h,i,nodo,N=7200):
  a=RT+h;c,z=np.cos(np.radians(nodo)),np.sin(np.radians(nodo));ci,si=np.cos(np.radians(i)),np.sin(np.radians(i))
  P=np.array([c,z,0.]);Q=np.array([-z*ci,c*ci,si]);u=s/np.linalg.norm(s);v=np.cross(u,[0,0,1.]);v/=np.linalg.norm(v);w=np.cross(u,v)
  F=s+RS*(DX[:,None]*v+DY[:,None]*w);t=0.
  for f in 2*np.pi*(np.arange(N)+.5)/N:
    r=a*(np.cos(f)*P+np.sin(f)*Q)
    if r@u>0 or np.linalg.norm(r-(r@u)*u)>RT*1.02+300:continue
    d=F-r;d/=np.linalg.norm(d,axis=1)[:,None];b=d@r;t+=np.mean((b<0)&(a*a-b*b<RT*RT))
  return t/N*2*np.pi*np.sqrt(a**3/MU)/60
o=[]
for m in range(1,13):
  T=ts.utc(2027,m,20,12);ra,de,di=E['earth'].at(T).observe(E['sun']).apparent().radec('date');al,d=ra.radians,de.radians
  s=di.km*np.array([np.cos(d)*np.cos(al),np.cos(d)*np.sin(al),np.sin(d)])
  for n,(h,i) in ORB.items():
    nodo=(np.degrees(al)+270)%360 if n=='alba' else 30.*m%360
    o.append([n,'2027-%02d-20T12:00:00Z'%m,round(float(nodo),4),round(float(sombra(s,h,i,nodo)),3)])
print(json.dumps({'fuente':'JPL DE421 leída con skyfield; 2000 rayos al disco del Sol contra una Tierra esférica. Calculado, no observado.','de421_sha256':hashlib.sha256(open(f,'rb').read()).hexdigest(),'columnas':['orbita','instante','nodo_grados','sombra_min'],'filas':o},separators=(',',':')))
