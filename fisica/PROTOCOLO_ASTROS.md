# Tierra, Luna y Sol · criterios fijados antes de calcular

Fecha: 2027-01-01 UTC. Sesión A, misión A2 (G09.2).

## Modelo

- Ocho masas puntuales newtonianas: Sol, Mercurio, Venus, Tierra, Luna, Marte, Júpiter y Saturno.
- Estado inicial en 2027-01-01 00:00 TDB tomado de la efeméride DE421 de JPL, ejes ICRF, baricentro del sistema solar. Es el único instante que usa el modelo.
- Runge-Kutta de orden 4 con paso fijo de 1 h, desde 2025-01-01 hasta 2029-01-01.
- Se ignoran relatividad, achatamiento terrestre, mareas, asteroides, Urano y Neptuno.
- TDB − UTC = 69,184 s en todo el intervalo. Más allá de los anuncios oficiales es un supuesto.

## Datos reservados

Posiciones de DE421 cada 10 días en los cuatro años y los eclipses calculados con ellas en un programa aparte (Python). Segundo contraste con Astronomy Engine, que usa otras series.

## Criterios

| | Criterio | Límite |
|---|---|---|
| C1 | Variación relativa de energía y de momento angular total en los cuatro años | 1e-9 |
| C2 | Orden observado al dividir el paso | entre 3,5 y 4,5 |
| C3 | Dirección de la Luna desde la Tierra frente a DE421 | 0,1° |
| C4 | Distancia Tierra–Luna frente a DE421 | 100 km |
| C5 | Dirección del Sol desde la Tierra frente a DE421 | 0,01° |
| C6 | Mismos eclipses de Sol y de Luna entre 2025 y 2028, del mismo tipo | todos |
| C7 | Instante máximo de cada eclipse frente a DE421 | 10 min |
| C8 | Altura del Sol en el campus frente a `geo.js` | 0,05° |

Si uno falla, se anota y no se cambia el límite. No son observaciones: DE421 es una efeméride ajustada a observaciones.

## Resultado (2027-01-01)

`node fisica/astros.test.js` en Node. Los límites no han cambiado.

| | Medido | Límite | |
|---|---|---|---|
| C1 energía y momento | 2,2e-14 y 8,4e-15 | 1e-9 | cumple |
| C2 orden observado | 4,45 | 3,5 a 4,5 | cumple, cerca del límite |
| C3 dirección de la Luna | 0,0058° | 0,1° | cumple |
| C4 distancia a la Luna | 1,65 km | 100 km | cumple |
| C5 dirección del Sol | 0,00005° | 0,01° | cumple |
| C6 eclipses | 18 de 18, mismo tipo | todos | cumple |
| C7 instante máximo | 0,66 min | 10 min | cumple |
| C8 altura del Sol frente a `geo.js` | 0,010° | 0,05° | cumple |

Segundo contraste con Astronomy Engine 2.1.19: siete eclipses de Sol vistos desde tres lugares, con menos de 0,5 puntos en la parte tapada y menos de 90 s.

Un fallo propio, corregido antes de comparar el modelo: la primera referencia daba los eclipses de Luna 82 s tarde, porque medía la Luna desde donde estaba la Tierra 1,3 s después y no desde donde salió la sombra. Lo descubrió Astronomy Engine.

No se ha podido leer el catálogo de eclipses de la NASA desde este entorno y por eso no se cita.
