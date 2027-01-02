# G19 · ¿Qué frena primero a un enjambre de colectores solares?

Escrito el 2 de enero de 2027, antes de programar. Es un **ejercicio conceptual**: nadie sabe construir esto. El modelo suma colectores por superficie, no dibuja ni simula cada uno.

## Modelo

Cada año se fabrica lo que permita lo más escaso: el material que llega o la parte de la energía producida que se dedica a fabricar. Cada año se estropea una parte. Los colectores se tapan unos a otros: la luz captada es Sol·(1 − e^(−superficie/esfera)), y nunca llega al 100 %.

| Dato | Valor | Origen |
|---|---|---|
| Potencia y masa | 28 kW y 331 kg, cerca de la Tierra | Redwire, extracto |
| Material que llega al año | 2.171 toneladas | Todo lo lanzado en el mundo en 2024 ([BryceTech](https://brycetech.com/reports/report-documents/global-space-launch-activity-2024/Bryce_Global_Space_Launch_Activity_2024.pdf), extracto) |
| Pérdidas hasta el uso | 20 % | Supuesto |
| Energía para fabricar y subir | 100 kWh/kg | **Supuesto** |
| Duración media | 20 años | **Supuesto** |
| Energía dedicada a crecer | 50 % | Supuesto |
| Al empezar | 10 toneladas | Supuesto |

Meta de comparación: la potencia eléctrica media del mundo, 3,5 millones de megavatios.

## Criterios

- **N1 · Se queda corto.** Con todo lo que se lanza hoy, el enjambre no llega en 1.000 años ni al 1 % de la meta: deja de crecer cuando se rompe tanto como llega.
- **N2 · Frena el material, no la energía.** En 160 de 200 mundos o más, con cada supuesto entre la décima parte y diez veces, lo que limita a los 50 años es el material. La energía dedicada a crecer va del 5 al 95 %.
- **N3 · Fabricar con menos energía casi no ayuda.** Gastar la mitad o el doble por kilo cambia el tamaño a los 50 años menos de un 5 %.
- **N4 · La trampa de crecer sin límite.** Si sobrara material, el enjambre captaría el 1 % de la luz del Sol en menos de 100 años. Pediría más masa que la décima parte de la Luna (7,35·10²² kg).

N1 y la masa de N4 las he estimado a mano; N2 y N3 son pronósticos. Espero que se cumplan los cuatro. Si N4 se cumple, la conclusión no es que se pueda: es que el modelo sin material deja de servir.

Fuera del modelo: órbitas, choques, calor, tráfico, transmisión de la energía, residuos y quién lo decide.

## Resultado

`enjambre/enjambre.json`. Se repite con `node investigacion/enjambre/juicio.js`. Simulación conceptual, sin contraste posible.

| | Obtenido | |
|---|---|---|
| N1 · se queda corto | A los 1.000 años da el 0,08 % de la meta; todo lo que llega se va en reponer | Se cumple |
| N2 · frena el material | En 151 de 200 mundos; pedía 160 | **Falla** |
| N3 · fabricar con menos energía | Cambia el tamaño un 0,8 % | Se cumple |
| N4 · la trampa | Un 1 % del Sol en unos 15 años, con el 19 % de la masa de la Luna | Se cumple |

| Si se dobla… | Energía a los 50 años |
|---|---|
| El material que llega | × 2,0 |
| La potencia por kilo | × 2,0 |
| La duración | × 1,5 |
| El ahorro de energía al fabricar, o el conjunto inicial | sin cambio |

**Un error mío, visto por la prueba.** La primera versión avanzaba a pasos fijos y, sin límite de material, crecía un 15 % menos que la cuenta a mano. Corregido y repetido: los cuatro veredictos no cambian.

**Qué permite comprender.** Juntar material para la meta pediría 24.000 años de lanzamientos como los de 2024, y los colectores duran 20. El techo es material por año × duración. En 15 mundos de 200 los colectores ni siquiera devuelven la energía que costaron.
**Qué no es legítimo concluir.** Que N4 sea una posibilidad. Es lo contrario: un modelo que olvida de dónde sale la materia promete cualquier cosa.
**Qué sirve en la Tierra:** en un parque que ya no crece, todo lo que se fabrica va a reponer. Hacer que los equipos duren más vale tanto como fabricar más deprisa.
