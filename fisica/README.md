# Física del centro aeroespacial · GÉNESIS 07

Módulos puros en SI, sin pantalla ni red. Ejecutar `node fisica/test.js`.

## ascenso.js

Vehículo civil **ficticio** de dos etapas como masa puntual en un plano. Parámetros ilustrativos elegidos para una demostración, sin relación con un vehículo real. No describe motores ni propelentes y no sirve para fabricar nada.

- Gravedad μ/r² con μ y radio medio terrestre de JPL (los mismos de `mundo/orbitas.js`). Tierra esférica **sin rotación**.
- Atmósfera: capas de la U.S. Standard Atmosphere 1976 hasta 86 km. Por encima, caída exponencial supuesta (altura de escala 6,5 km).
- Empuje interpolado entre nivel del mar y vacío según la presión. Arrastre con coeficiente constante 0,35.
- Guiado por reglas: ascenso vertical, inclinación de 2°, giro por gravedad y, en la segunda etapa, perfil vertical cuadrático hacia la altura pedida. Corte al alcanzar la velocidad circular local.
- Integración Runge-Kutta 4, paso de 0,1 s con motor y en aire denso, 1 s en vacío.
- Desenlaces calculados: `Órbita` (perigeo ≥ 140 km, criterio fijado), `Suborbital` (con caída hasta el mar) y `Sin despegue` (empuje ≤ peso). El fallo de la segunda etapa es una condición impuesta por el usuario y se etiqueta así.
- `referencia()` adapta el vuelo vertical ya existente de `motor.js` sin cambiar sus números.

No incluye rotación terrestre, viento, sustentación, calor de reentrada, límites estructurales ni actitud dinámica. **Sin validación con un vuelo real.** Los resultados son predicciones del modelo.

## Controles (tolerancias fijadas en `test.js`)

| Control | Resultado |
| --- | --- |
| Densidad frente a tabla 1976 en 0, 11, 20, 32, 47, 51 y 71 km geopotenciales | dentro de 0,1 a 0,4 % |
| Órbita circular y elíptica tras una vuelta | cierre < 1 m, energía y momento < 1e-9 |
| Tsiolkovsky sin gravedad ni aire | error relativo < 1e-8 |
| Cuatro desenlaces al reducir el paso a la mitad | mismo estado, altura máxima cambia 285, 263, 432 y 0 m |
| Balance de masa | < 1e-6 relativo |
| Interpolación usada por la escena, quitando la mitad de las muestras | error máximo 0,77 m |

Caso nominal (400 kg, objetivo 300 km): 290,9 × 309,1 km, periodo de 90,4 min. La bisección sitúa el límite entre 1147 y 1155 kg con estos parámetros.

## montaje.js

Planificador determinista. 36 tareas sin rechazos, con dependencias, máquinas exclusivas y doce técnicos por reglas. Las duraciones salen de recorridos, velocidades, uniones y puntos de control **supuestos**. Las desviaciones de inspección son azar con semilla visible. Un rechazo añade corrección y nueva inspección. Se comprueban dependencias y ausencia de solapes en 200 semillas. No hay datos de una fábrica real ni IA.

## Contrato

`Ascenso.exportar()` entrega `genesis.telemetria/v1`: tiempos en s, posiciones en m, marco y época explícitos, `stepIndex`, `tStart_s`, `dt_s` (nulo solo en la última muestra), versión del modelo y procedencia. Propuesta abierta a revisión de la sesión B.

## Coordenadas y Sol (`geo.js`)

`Geo.sitio(lat,lon,h)` en grados y metros. `Geo.sol(ms,sitio)` recibe milisegundos UTC y devuelve altura geométrica, azimut desde el norte y dirección este-norte-arriba. `Geo.dia(ms,sitio)` da orto, ocaso y horas de luz del día solar medio local. `Geo.irradiancia` y `Geo.enPanel` son estimaciones sin nubes. Ejemplo:

```bash
node -e "const G=require('./fisica/geo');console.log(G.sol(Date.UTC(2027,0,1,13),G.sitio(5.2,-52.8)))"
```

`node fisica/geo.test.js` contrasta 240 casos con Astropy y pyproj, con tolerancias escritas antes de comparar.
