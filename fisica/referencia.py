# Genera referencia-geo.json con Astropy (ERFA) y PROJ, ajenos a geo.js. Uso: python referencia.py > referencia-geo.json
import json,warnings,random;warnings.filterwarnings('ignore')
import astropy,pyproj,astropy.units as u
from astropy.utils import iers;iers.conf.auto_download=False;iers.conf.iers_degraded_accuracy='ignore'
from astropy.time import Time,TimeDelta
from astropy.coordinates import EarthLocation,AltAz,get_sun
import numpy as np
sitios=[('Kourou',5.2,-52.8),('Madrid',40.4,-3.7),('Ecuador',0,0),('Sídney',-33.87,151.21),('Tromsø',69.65,18.96),('Polo Sur',-90,0)]
fechas=['2027-01-01','2027-03-20','2027-06-21','2027-09-23','2027-12-22','1990-08-15','2060-02-29']
loc={n:EarthLocation.from_geodetic(o*u.deg,a*u.deg,0*u.m) for n,a,o in sitios}
alt=lambda n,t:(lambda q:(q.alt.deg,q.az.deg))(get_sun(t).transform_to(AltAz(obstime=t,location=loc[n],pressure=0*u.hPa)))
pos=[];dias=[]
for n,la,lo in sitios:
  for d in fechas:
    t=Time(d+'T00:00:00',scale='utc')+TimeDelta(np.array([1.3,6.9,12.1,17.6])*3600,format='sec');a,z=alt(n,t)
    for i in range(4):pos.append([n,la,lo,int(round(t[i].unix*1000)),round(float(a[i]),5),round(float(z[i]),5)])
    if abs(la)<60:
      ini=Time(d+'T00:00:00',scale='utc')-TimeDelta(lo*240,format='sec');g=np.arange(0,86401,300.);h=alt(n,ini+TimeDelta(g,format='sec'))[0]+.833;r=[]
      for k in range(len(g)-1):
        if (h[k]>0)!=(h[k+1]>0):
          x=np.linspace(g[k],g[k+1],61);y=alt(n,ini+TimeDelta(x,format='sec'))[0]+.833;r.append(float(ini.unix+np.interp(0,y if y[-1]>y[0] else y[::-1],x if y[-1]>y[0] else x[::-1]))*1000)
      dias.append([n,la,lo,int(ini.unix*1000),round(r[0]),round(r[1])])
random.seed(7);T=pyproj.Transformer.from_crs('EPSG:4979','EPSG:4978',always_xy=True);e=[]
for la,lo,h in [(0,0,0),(90,0,0),(-90,0,100),(45,180,-50)]+[(random.uniform(-90,90),random.uniform(-180,180),random.uniform(-5000,800000)) for _ in range(40)]:e.append([la,lo,h,*T.transform(lo,la,h)])
print(json.dumps({'fuente':f'Astropy {astropy.__version__} y pyproj {pyproj.__version__}. Calculado, no observado. Altura geométrica sin refracción','sol':pos,'dias':dias,'ecef':e},separators=(',',':'),ensure_ascii=False))
