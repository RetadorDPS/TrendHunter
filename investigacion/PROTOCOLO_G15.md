# G15 · de la potencia en bruto a la energía útil

Registrado el 2027-01-02, antes de programar. B-G15-01 y B-G15-02, primera parte.

## El panel se calienta

Un panel plano, de frente al Sol, que radia por las dos caras hasta equilibrarse. Lo que convierte en electricidad no lo calienta.

| Dato | Valor | De dónde |
|---|---|---|
| Eficiencia a 28 °C | 30,7 % | Ficha Spectrolab XTJ Prime del 16-07-2018, leída |
| Cambio de tensión | −6,3 mV/°C sobre 2,406 V | La misma |
| Cambio de corriente | +5,0 µA/cm²/°C sobre 17,5 mA/cm² | La misma |
| Dónde valen esos cambios | De 15 a 125 °C | La misma |
| Luz que absorbe y calor que emite por delante | 0,88 y 0,85 | Ficha de 2016 del mismo modelo, leída |
| Calor que emite por detrás | 0,85; pruebo de 0,80 a 0,90 | **Supuesto**, sin fuente |

Fuera de 15 a 125 °C el motor no da potencia: dice que no lo sabe.

| Criterio | Se cumple si |
|---|---|
| T1 · la hipótesis de G13 | El panel pierde más del 10 % frente a una eficiencia fija antes de bajar de 0,7 UA, con las tres emisividades de detrás |
| T2 · acercarse compensa | Dentro de lo que el motor sabe, la potencia nunca baja al acercarse al Sol |

T1 se escribió en `PROTOCOLO_G13.md` sin conocer estas fuentes. T2 es nuevo.

## La batería se gasta

Estudio de Sandia, Preger y otros, 2020, leído. Celdas comerciales de litio-ferrofosfato a 25 °C. Su figura 3d enseña que la capacidad baja casi igual con descargas del 20, el 60 o el 100 %: lo que cuenta es la energía total que pasa. Leo en esa figura, a ojo, un 90 % de capacidad tras unos 2.800 ciclos completos. Son unos 5.800 hasta el 80 %. El texto da de 2.500 a 9.000 según las condiciones.

| Criterio | Se cumple si |
|---|---|
| B1 · el desgaste da la vuelta | Para 10 kW durante 10 años sin bajar del 80 %, la órbita de 400 km necesita más batería que la geoestacionaria, con 2.500, 5.800 y 9.000 ciclos |

B1 **no es a ciegas**: ya he hecho la cuenta a mano y me sale que sí.
Mi pronóstico: se cumplen los tres.
No cuenta el envejecimiento por el simple paso del tiempo, ni vacío, radiación o frío. Son celdas de tierra: no son una previsión de una batería espacial.
