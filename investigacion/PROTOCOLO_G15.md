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

## Resultado

`central/central.json`. Se repite con `node investigacion/central/juicio.js`. **Sin contraste externo**: no tengo temperaturas ni baterías medidas en vuelo.

| | Obtenido | |
|---|---|---|
| T1 · la hipótesis de G13 | Pierde el 10 % entre 0,77 y 0,79 UA, según la emisividad de detrás | Se cumple |
| T2 · acercarse compensa | De 1 a 0,6 UA la potencia siempre sube: 2,1 veces. Con eficiencia fija habrían sido 2,8 | Se cumple |
| B1 · el desgaste da la vuelta | En diez años, 53 kWh la órbita baja y 12 la geoestacionaria. Con 2.500 ciclos, 124; con 9.000, 34 | Se cumple |

**Qué permite comprender.** Junto a la Tierra, la eficiencia fija de G13 vale: el panel se queda a unos 27 °C, casi como en la prueba de fábrica. A 0,7 UA ya está a 92 °C y pierde un 15 %. La respuesta a «¿dónde deja de valer?» es: por debajo de 0,8 UA.
El primer día, la órbita baja pide la mitad de batería. Pero pasa por ella 37 veces más energía al año. La ventaja se pierde entre el primer año y los tres y medio, según los ciclos.
**Qué no es legítimo concluir.** Nada por debajo de 0,6 UA ni por encima de 1,07: la ficha de la célula no llega. Por eso tampoco explica las naves lejanas de G13. Tampoco cuál es la mejor órbita, ni cuánto duraría una batería espacial: la edad también la gasta, y eso favorece a la órbita baja, no a la geoestacionaria.
**Un límite de la cuenta:** en órbita baja casi toda la batería de más es para no gastarla, no para dar luz.
**Qué pregunta abre, para B-G15-02:** ¿qué sale mejor en órbita baja, más batería o gastar menos durante la sombra?

# Segunda parte · B-G15-02: más batería o gastar cuando hay sol

Registrada el 2027-01-02, antes de programar. Órbita de 400 km, 10 kW de media y 10 años. Tres salidas para la sombra:

- **Doblar** la batería.
- **Mover**: hacer en las horas de sol la mitad de lo que se haría en la sombra. Se gasta la misma energía.
- **Renunciar**: no hacer esa mitad.

| Criterio | Se cumple si |
|---|---|
| E1 · mover equivale a doblar | Con la misma batería de partida, 10 kWh, mover la mitad dura lo mismo que doblarla, con un 2 % de margen |
| E2 · y no pide más panel | Mover necesita la misma superficie de panel que doblar, o menos |
| E3 · la cuenta corta vale | El desgaste y la batería mínima salen igual, a un 3 % o menos, sumando minuto a minuto el peor día |

E1 **no es a ciegas**: lo he visto en la fórmula antes de escribirlo. Lo que se juzga es si aguanta al calcularlo por minutos.
Qué no dice: qué tareas se pueden mover de hora. Eso es lo difícil y aquí no está.

## Resultado de la segunda parte

| Salida, con 10 kWh de partida | Dura | Batería gastada en 10 años | Panel | Energía servida |
|---|---|---|---|---|
| Como está | 1,9 años | 53 kWh | 16,7 kW | 100 % |
| Doblar la batería | 3,8 años | 53 kWh | 16,7 kW | 100 % |
| Mover la mitad al sol | 3,8 años | 27 kWh | 16,6 kW | 100 % |
| Renunciar a la mitad | 3,8 años | 27 kWh | 14,0 kW | 83 % |

E1 se cumple: la diferencia es del 0,02 %. E2 se cumple: un 1 % menos de panel. E3 se cumple: la fórmula corta se aparta un 0,5 % como mucho de la suma minuto a minuto.

**Un error mío, visto a tiempo.** E2 salió «cumplido» la primera vez porque la búsqueda del panel tocaba su tope en los dos casos. Ahora el programa se detiene si eso pasa.
**Qué permite comprender.** Comprar más batería no reduce la batería que se gasta: la reparte. En este modelo, 10 años gastan 53 kWh de celdas con una grande o con varias pequeñas. Solo baja si pasa menos energía por ella.
**Qué no es legítimo concluir.** Que se pueda mover la mitad del gasto: muchas cosas no esperan. Ni que dure eso de verdad: la edad no está contada.
