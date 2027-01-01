# Traslado de pie a la plataforma · protocolo

Escrito el 2027-01-01 antes de programar `fisica/traslado.js`.

**Pregunta.** ¿Con cuánto viento puede viajar de pie el vehículo vacío, y cuánto cambia al sujetarlo con brazos?

**Modelo.** Equilibrio estático de momentos, cuerpo rígido.

- Viento en la peor dirección. Racha a 10 m dada por quien prueba; con la altura crece como (z/10)^0,14, campo abierto.
- Empuje ½·ρ·Cd·D·v² por metro de altura, con ρ = 1,2 kg/m³. El vehículo se trata como un cilindro recto de 2,4 m, también en la cofia. Es prudente: la cofia real se estrecha.
- Se suma una frenada de emergencia y una inclinación residual, las dos en contra.
- **Sin brazos**: el vehículo solo se apoya en cuatro puntos de un aro de 1,25 m de radio y vuelca sobre el borde más cercano, a 0,884 m.
- **Con brazos**: vehículo y transportador vuelcan juntos sobre la línea de ruedas.
- Margen = momento que sujeta / momento que vuelca. Regla para salir: margen de 1,5 o más.

**Supuestos sin fuente, ilustrativos.** Cd 0,8 · transportador de 30 t con el centro de masas a 1 m · frenada de emergencia 0,3 m/s² · inclinación 0,5° · margen exigido 1,5 · velocidades y tiempos de maniobra. Las masas del vehículo son las del montaje, también ilustrativas.

**No incluye.** Vibración por desprendimiento de remolinos, flexión del vehículo, resistencia de los brazos, suspensión ni fatiga. Sirve para comparar, no para autorizar un traslado real.

## Hipótesis previas

Hechas con una cuenta a mano aproximada.

- H1. Sin brazos, el límite con margen 1,5 queda por debajo de 50 km/h.
- H2. Con brazos, queda por encima de 80 km/h.
- H3. Bajar el vehículo para viajar (base de 3,0 a 1,4 m) sube el límite con brazos menos del 10 %.

## Criterios del cálculo

- T1. El momento del viento en forma cerrada coincide con la integral numérica: diferencia relativa menor de 1e-6.
- T2. Poner la racha límite devuelve el margen pedido: diferencia menor de 1e-9.
- T3. Comprobación independiente con el movimiento de un bloque que pivota, integrado en el tiempo: con un 2 % más de momento que el límite vuelca, con un 2 % menos no se levanta.
- T4. El recorrido es continuo, no supera las velocidades fijadas y su longitud es la suma de los tramos.
- T5. El transportador nunca se acerca a menos de 0,2 m de un obstáculo del campus, fuera del soporte y de la mesa que abraza.

## Resultado (2027-01-01)

`node fisica/traslado.test.js` y `node mundo/centro/test.js`. Hipótesis y supuestos sin cambios.

| Racha límite a 10 m, margen 1,5 | Base a 1,4 m | Base a 3,0 m | En lo alto de la rampa |
|---|---|---|---|
| Solo apoyado | 21,5 km/h | 21,2 km/h | 21 km/h |
| Con cierres en los brazos | 128,4 km/h | 119,4 km/h | 117,1 km/h |

- H1 se cumple: 21,5 km/h, menos de 50.
- H2 se cumple: 117 km/h en el peor punto, más de 80.
- H3 se cumple: bajar el vehículo sube el límite un 7,5 %, menos del 10 %. Sujetar importa mucho más que bajar.
- Sensibilidad al coeficiente Cd, entre 0,5 y 1,2, con la base a 1,4 m: de 162 a 105 km/h con cierres y de 27 a 18 km/h sin ellos. La conclusión no cambia.
- T1 a T5 se cumplen.

**Cómo leerlo.** 128 km/h es solo el límite de vuelco con estos supuestos. Un traslado real se pararía mucho antes: los brazos, la estructura y la vibración no están calculados. Lo que sí muestra es el orden de las causas.
