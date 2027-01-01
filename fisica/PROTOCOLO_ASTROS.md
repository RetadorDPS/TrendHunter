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
