# G18 · ¿Por qué es tan difícil ir lejos?

Escrito el 2 de enero de 2027, antes de programar. Son **límites inferiores**: lo mínimo que exige la física aunque todo fuera perfecto. No diseña motores, propelentes ni trayectorias.

## Lo que ya ha volado, visto en extracto

| | Qué | Cifra |
|---|---|---|
| Voyager 1 | Velocidad; impulso sobre todo de los planetas | 17 km/s; 722 kg sin combustible; pierde 4 W de electricidad al año ([NASA](https://science.nasa.gov/?p=432743), [Wikipedia](https://en.wikipedia.org/wiki/Voyager_1)) |
| Dawn | Cambio de velocidad con paneles y motor de iones | más de 11 km/s con unos 401 kg de xenón ([JPL](https://ntrs.nasa.gov/citations/20190002063)) |
| IKAROS | Vela empujada por la luz | 100 m/s en seis meses, 310 kg y 200 m² ([MDPI](https://mdpi.com/2226-4310/10/7/579)) |
| Parker | Récord de velocidad, cayendo hacia el Sol. No es velocidad de viaje | 192 km/s ([Guinness](https://www.guinnessworldrecords.com/world-records/66135-fastest-spacecraft-speed)) |
| Electricidad mundial | Demanda de 2024 | 30.856 TWh ([Ember](https://ember-energy.org/latest-insights/global-electricity-review-2025/2024-in-review/)) |
| Próxima Centauri | Distancia | 4,2465 años luz ([Wikipedia](https://www.wikipedia.org/wiki/Proxima_Centauri)) |

La electricidad de Voyager viene del calor del plutonio y alimenta los instrumentos: **no la empuja**. La fusión y los motores entre estrellas son investigación, no tecnología disponible.

## Cuentas y criterios

Las fórmulas las he esbozado a mano antes de escribir esto, así que **no son predicciones a ciegas**. Lo que puede fallar es el programa.

- **Control.** 1.000 toneladas al 1 % de la velocidad de la luz: 4,5·10¹⁸ J, 142 años de 1 GW y 425 años hasta Próxima. Error máximo, 1 %. Con velocidad cero, energía cero. La fórmula clásica y la relativista difieren menos del 0,01 % al 1 % de c, y se separan más al subir.
- **V1 · La electricidad del mundo no es el problema.** Llevar 722 kg a Próxima en 80 años, frenando al llegar y sin pérdidas, pide menos que la electricidad mundial de un año.
- **V2 · El problema es cargar con la central.** Una nave que fuera solo paneles como los de la Estación (28 kW y 331 kg), con toda la luz de la Tierra todo el camino y sin perder nada, tardaría 500 años o más. La fórmula, velocidad³ = 3·potencia por kilo·distancia, debe coincidir en un 1 % con una suma paso a paso hecha aparte.
- **V3 · Con paneles y el Sol alejándose, peor.** Saliendo de la distancia de la Tierra, sin contar la gravedad, la luz se acaba antes de llegar a 50 km/s. Misma exigencia del 1 %.
- **V4 · La duda no lo cambia.** Con paneles diez veces mejores, V2 sigue por encima de 300 años.

## Resultado

`viaje/viaje.json`. Se repite con `node investigacion/viaje/juicio.js`. Es cálculo, no simulación de un viaje.

| | Obtenido | |
|---|---|---|
| Control | 4,49·10¹⁸ J, 142,4 años de 1 GW, 424,6 años. A un 1 % de c, la relatividad añade un 0,0075 %; a un 50 %, un 24 % | Bien |
| V1 | 51 TWh: el 0,16 % de la electricidad mundial de un año | Se cumple |
| V2 | 881 años como mínimo, a 2.170 km/s. La suma paso a paso da lo mismo | Se cumple |
| V3 | Tiende a 33,6 km/s, el doble que Voyager: 37.900 años | Se cumple |
| V4 | Con paneles diez veces mejores, 409 años | Se cumple |

A las velocidades ya logradas, Próxima queda a 75.000 años con Voyager y a unos 116.000 con todo el impulso de Dawn.

**Qué permite comprender.** La energía total no es el obstáculo: cabe en medio día de electricidad del mundo. El obstáculo es llevarla encima. Para llegar en 100 años haría falta una fuente con 680 veces más potencia por kilo que un ala solar de hoy, y mejorar ocho veces solo reduce el tiempo a la mitad.
**Límites.** V2 supone una nave de masa fija, sin soltar piezas ni usar planetas. El 0,16 % supone que no se pierde nada: nadie sabe cuánto gastaría un motor real, porque no existe.
**Qué no es legítimo concluir.** Que sea cuestión de dinero o de voluntad. Tampoco que empujar desde casa funcione: dejar la central en tierra evita este límite, pero es investigación y aquí no se ha calculado.
