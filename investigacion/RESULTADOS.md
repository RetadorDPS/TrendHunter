# Resultados del programa térmico autónomo

Generado con `node investigacion/informe.js`. Predicciones del modelo, **sin validación externa**.

109 investigaciones: 3 de partida, 18 de generalización, 45 de búsqueda y 43 de incertidumbre. 879 ensayos. Reproducidas 109 de 109.

Parada: No quedan preguntas que estas reglas puedan resolver calculando. Lo siguiente es medir: puentes térmicos.

## ¿Se sostiene en depósitos distintos?

| Afirmación | Se cumple | Falla | Resiste al variar todos los supuestos | Dónde cambia |
|---|---|---|---|---|
| Añadir el aislamiento elegido a un depósito desnudo evita al menos el 80 % de la pérdida. | 6 | 1 | 1 de 6, peor caso 6 % | 200 L, de 60 °C con ambiente a 20 °C, 8 h, 20 mm: 76,2 % |
| Duplicar el espesor reduce la pérdida a la mitad. | 0 | 7 | — | — |
| Bajar 10 °C sin aislar pierde menos energía que aislar sin bajar la temperatura. | 0 | 7 | — | — |
| Bajar 10 °C ahorra al menos un 20 % de la energía perdida. | 6 | 1 | 6 de 6 | 200 L, de 60 °C con ambiente a 5 °C, 8 h, 50 mm: 18,2 % |
| Bajar 10 °C ahorra tanto como duplicar el aislamiento. | 1 | 6 | 1 de 1 | 200 L, de 60 °C con ambiente a 20 °C, 8 h, 50 mm, +1,1 W/K de fuga: 1,2 % |
| Un ambiente 10 °C más cálido ahorra al menos un 30 %. | 0 | 7 | — | — |
| Con el aislamiento elegido, el agua nunca baja del mínimo. | 7 | 0 | 3 de 7, peor caso 58,3 % | — |
| Sin aislamiento, el agua tampoco baja del mínimo. | 0 | 7 | — | — |
| Recibir solo la mitad de la potencia enfría menos de 1 °C adicional. | 5 | 2 | 5 de 5 | 50 L, de 60 °C con ambiente a 20 °C, 8 h, 60 W, 50 mm: -2 K<br>200 L, de 60 °C con ambiente a 20 °C, 24 h, 60 W, 50 mm: -2,5 K |

## Espesores acotados

- ¿Con qué espesor se cumpliría «reducción de energía perdida ≥ 50 %»? Entre 115,6 y 118,8 mm. 200 L, de 60 °C con ambiente a 20 °C, 8 h, 50 mm. Frágil.
- ¿Con qué espesor se cumpliría «reducción de energía perdida ≥ 30 %»? Entre 53,1 y 54,7 mm. 200 L, de 60 °C con ambiente a 20 °C, 8 h, 50 mm. Frágil.
- ¿Con qué espesor se cumpliría «reducción de energía perdida ≥ 50 %»? Entre 121,9 y 125 mm. 50 L, de 60 °C con ambiente a 20 °C, 8 h, 50 mm. Estable.
- ¿Con qué espesor se cumpliría «reducción de energía perdida ≥ 30 %»? Entre 53,1 y 54,7 mm. 50 L, de 60 °C con ambiente a 20 °C, 8 h, 50 mm. Frágil.
- ¿Con qué espesor se cumpliría «temperatura final ganada ≥ -1 K»? Entre 79,7 y 81,3 mm. 50 L, de 60 °C con ambiente a 20 °C, 8 h, 60 W, 50 mm. Frágil.
- ¿Con qué espesor se cumpliría «reducción de energía perdida ≥ 50 %»? Entre 109,4 y 112,5 mm. 1000 L, de 60 °C con ambiente a 20 °C, 8 h, 50 mm. Estable.
- ¿Con qué espesor se cumpliría «reducción de energía perdida ≥ 30 %»? Entre 53,1 y 54,7 mm. 1000 L, de 60 °C con ambiente a 20 °C, 8 h, 50 mm. Frágil.
- ¿Con qué espesor se cumpliría «reducción de energía perdida ≥ 50 %»? Entre 115,6 y 118,8 mm. 200 L, de 60 °C con ambiente a 5 °C, 8 h, 50 mm. Frágil.
- ¿Con qué espesor se cumpliría «reducción de energía perdida ≥ 20 %»? Entre 50 y 51,6 mm. 200 L, de 60 °C con ambiente a 5 °C, 8 h, 50 mm. Frágil.
- ¿Con qué espesor se cumpliría «reducción de energía perdida ≥ 50 %»? Entre 118,8 y 121,9 mm. 200 L, de 60 °C con ambiente a 20 °C, 24 h, 50 mm. Frágil.
- ¿Con qué espesor se cumpliría «reducción de energía perdida ≥ 30 %»? Entre 53,1 y 54,7 mm. 200 L, de 60 °C con ambiente a 20 °C, 24 h, 50 mm. Frágil.
- ¿Con qué espesor se cumpliría «temperatura final ganada ≥ -1 K»? Entre 71,9 y 73,4 mm. 200 L, de 60 °C con ambiente a 20 °C, 24 h, 60 W, 50 mm. Frágil.
- ¿Con qué espesor se cumpliría «reducción de energía perdida ≥ 80 %»? Entre 25 y 27,5 mm. 200 L, de 60 °C con ambiente a 20 °C, 8 h, 20 mm. Frágil.
- ¿Con qué espesor se cumpliría «reducción de energía perdida ≥ 30 %»? Entre 20 y 22,5 mm. 200 L, de 60 °C con ambiente a 20 °C, 8 h, 20 mm. Frágil.
- ¿Con qué espesor se cumpliría «reducción de energía perdida ≥ 30 %»? Entre 57,8 y 59,4 mm. 200 L, de 60 °C con ambiente a 20 °C, 8 h, 50 mm, +1,1 W/K de fuga. Frágil.

## Cuánto aguantan al variar los supuestos

- **Con 118,8 mm se alcanza el objetivo.** 200 L, de 60 °C con ambiente a 20 °C, 8 h, 50 mm. Se cumple en el 0 % de 150 combinaciones de supuestos. El 90 % central da entre 21,223 y 45,275 %. Lo que más pesa: puentes térmicos.
- **Con 54,7 mm se alcanza el objetivo.** 200 L, de 60 °C con ambiente a 20 °C, 8 h, 50 mm. Se cumple en el 10,7 % de 300 combinaciones de supuestos. El 90 % central da entre 26,241 y 30,715 %. Lo que más pesa: temperatura ambiente.
- **Añadir el aislamiento elegido a un depósito desnudo evita al menos el 80 % de la pérdida.** 50 L, de 60 °C con ambiente a 20 °C, 8 h, 50 mm. Se cumple en el 14,2 % de 450 combinaciones de supuestos. El 90 % central da entre 54,525 y 83,597 %. Lo que más pesa: puentes térmicos.
- **Con 125 mm se alcanza el objetivo.** 50 L, de 60 °C con ambiente a 20 °C, 8 h, 50 mm. Se cumple en el 0 % de 150 combinaciones de supuestos. El 90 % central da entre 9,877 y 47,013 %. Lo que más pesa: puentes térmicos.
- **Bajar 10 °C ahorra tanto como duplicar el aislamiento.** 50 L, de 60 °C con ambiente a 20 °C, 8 h, 50 mm. Se cumple en el 82,2 % de 450 combinaciones de supuestos. El 90 % central da entre -12,515 y 18,837 %. Lo que más pesa: puentes térmicos.
- **Con 54,7 mm se alcanza el objetivo.** 50 L, de 60 °C con ambiente a 20 °C, 8 h, 50 mm. Se cumple en el 2,7 % de 150 combinaciones de supuestos. El 90 % central da entre 24,966 y 29,733 %. Lo que más pesa: temperatura ambiente.
- **Con 81,3 mm se alcanza el objetivo.** 50 L, de 60 °C con ambiente a 20 °C, 8 h, 60 W, 50 mm. Se cumple en el 52 % de 600 combinaciones de supuestos. El 90 % central da entre -1,158 y -0,829 K. Lo que más pesa: conductividad del aislante.
- **Con 112,5 mm se alcanza el objetivo.** 1000 L, de 60 °C con ambiente a 20 °C, 8 h, 50 mm. Se cumple en el 2 % de 150 combinaciones de supuestos. El 90 % central da entre 33,984 y 49,272 %. Lo que más pesa: puentes térmicos.
- **Con 54,7 mm se alcanza el objetivo.** 1000 L, de 60 °C con ambiente a 20 °C, 8 h, 50 mm. Se cumple en el 37 % de 600 combinaciones de supuestos. El 90 % central da entre 27,678 y 31,336 %. Lo que más pesa: temperatura ambiente.
- **Con 118,8 mm se alcanza el objetivo.** 200 L, de 60 °C con ambiente a 5 °C, 8 h, 50 mm. Se cumple en el 2 % de 150 combinaciones de supuestos. El 90 % central da entre 20,659 y 49 %. Lo que más pesa: puentes térmicos.
- **Con 51,6 mm se alcanza el objetivo.** 200 L, de 60 °C con ambiente a 5 °C, 8 h, 50 mm. Se cumple en el 19,6 % de 450 combinaciones de supuestos. El 90 % central da entre 18,34 y 20,541 %. Lo que más pesa: temperatura ambiente.
- **Añadir el aislamiento elegido a un depósito desnudo evita al menos el 80 % de la pérdida.** 200 L, de 60 °C con ambiente a 20 °C, 24 h, 50 mm. Se cumple en el 6 % de 150 combinaciones de supuestos. El 90 % central da entre 63,942 y 80,555 %. Lo que más pesa: puentes térmicos.
- **Con 121,9 mm se alcanza el objetivo.** 200 L, de 60 °C con ambiente a 20 °C, 24 h, 50 mm. Se cumple en el 0 % de 150 combinaciones de supuestos. El 90 % central da entre 19,596 y 46,862 %. Lo que más pesa: puentes térmicos.
- **Bajar 10 °C ahorra tanto como duplicar el aislamiento.** 200 L, de 60 °C con ambiente a 20 °C, 24 h, 50 mm. Se cumple en el 60,5 % de 600 combinaciones de supuestos. El 90 % central da entre -22,419 y 11,445 %. Lo que más pesa: puentes térmicos.
- **Con 54,7 mm se alcanza el objetivo.** 200 L, de 60 °C con ambiente a 20 °C, 24 h, 50 mm. Se cumple en el 10,7 % de 300 combinaciones de supuestos. El 90 % central da entre 26,067 y 30,691 %. Lo que más pesa: temperatura ambiente.
- **Con 73,4 mm se alcanza el objetivo.** 200 L, de 60 °C con ambiente a 20 °C, 24 h, 60 W, 50 mm. Se cumple en el 52,2 % de 600 combinaciones de supuestos. El 90 % central da entre -1,235 y -0,758 K. Lo que más pesa: conductividad del aislante.
- **Añadir el aislamiento elegido a un depósito desnudo evita al menos el 80 % de la pérdida.** 200 L, de 60 °C con ambiente a 20 °C, 8 h, 20 mm. Se cumple en el 1,3 % de 150 combinaciones de supuestos. El 90 % central da entre 60,468 y 78,058 %. Lo que más pesa: puentes térmicos.
- **Con 27,5 mm se alcanza el objetivo.** 200 L, de 60 °C con ambiente a 20 °C, 8 h, 20 mm. Se cumple en el 17,8 % de 450 combinaciones de supuestos. El 90 % central da entre 66,141 y 82,74 %. Lo que más pesa: puentes térmicos.
- **Con 22,5 mm se alcanza el objetivo.** 200 L, de 60 °C con ambiente a 20 °C, 8 h, 20 mm. Se cumple en el 44 % de 600 combinaciones de supuestos. El 90 % central da entre 27,75 y 31,913 %. Lo que más pesa: temperatura ambiente.
- **Añadir el aislamiento elegido a un depósito desnudo evita al menos el 80 % de la pérdida.** 200 L, de 60 °C con ambiente a 20 °C, 8 h, 50 mm. Se cumple en el 64,8 % de 600 combinaciones de supuestos. El 90 % central da entre 73,107 y 88,272 %. Lo que más pesa: puentes térmicos.
- **Bajar 10 °C ahorra al menos un 20 % de la energía perdida.** 200 L, de 60 °C con ambiente a 20 °C, 8 h, 50 mm. Se cumple en el 100 % de 150 combinaciones de supuestos. El 90 % central da entre 23,363 y 26,896 %. Lo que más pesa: temperatura ambiente.
- **Con el aislamiento elegido, el agua nunca baja del mínimo.** 200 L, de 60 °C con ambiente a 20 °C, 8 h, 60 W, 50 mm. Se cumple en el 100 % de 150 combinaciones de supuestos. El 90 % central da entre 0 y 0 min. Lo que más pesa: intercambio de la superficie.
- **Recibir solo la mitad de la potencia enfría menos de 1 °C adicional.** 200 L, de 60 °C con ambiente a 20 °C, 8 h, 60 W, 50 mm. Se cumple en el 100 % de 150 combinaciones de supuestos. El 90 % central da entre -0,512 y -0,497 K. Lo que más pesa: puentes térmicos.
- **Bajar 10 °C ahorra al menos un 20 % de la energía perdida.** 50 L, de 60 °C con ambiente a 20 °C, 8 h, 50 mm. Se cumple en el 100 % de 150 combinaciones de supuestos. El 90 % central da entre 23,413 y 26,773 %. Lo que más pesa: temperatura ambiente.
- **Con el aislamiento elegido, el agua nunca baja del mínimo.** 50 L, de 60 °C con ambiente a 20 °C, 8 h, 60 W, 50 mm. Se cumple en el 58,3 % de 600 combinaciones de supuestos. El 90 % central da entre 0 y 229,66 min. Lo que más pesa: puentes térmicos.
- **Añadir el aislamiento elegido a un depósito desnudo evita al menos el 80 % de la pérdida.** 1000 L, de 60 °C con ambiente a 20 °C, 8 h, 50 mm. Se cumple en el 100 % de 150 combinaciones de supuestos. El 90 % central da entre 83,133 y 91,099 %. Lo que más pesa: intercambio de la superficie.
- **Bajar 10 °C ahorra al menos un 20 % de la energía perdida.** 1000 L, de 60 °C con ambiente a 20 °C, 8 h, 50 mm. Se cumple en el 100 % de 150 combinaciones de supuestos. El 90 % central da entre 23,474 y 26,866 %. Lo que más pesa: temperatura ambiente.
- **Con el aislamiento elegido, el agua nunca baja del mínimo.** 1000 L, de 60 °C con ambiente a 20 °C, 8 h, 60 W, 50 mm. Se cumple en el 100 % de 150 combinaciones de supuestos. El 90 % central da entre 0 y 0 min. Lo que más pesa: intercambio de la superficie.
- **Recibir solo la mitad de la potencia enfría menos de 1 °C adicional.** 1000 L, de 60 °C con ambiente a 20 °C, 8 h, 60 W, 50 mm. Se cumple en el 100 % de 150 combinaciones de supuestos. El 90 % central da entre -0,104 y -0,103 K. Lo que más pesa: puentes térmicos.
- **Añadir el aislamiento elegido a un depósito desnudo evita al menos el 80 % de la pérdida.** 200 L, de 60 °C con ambiente a 5 °C, 8 h, 50 mm. Se cumple en el 61,8 % de 600 combinaciones de supuestos. El 90 % central da entre 73,549 y 88,663 %. Lo que más pesa: puentes térmicos.
- **Con el aislamiento elegido, el agua nunca baja del mínimo.** 200 L, de 60 °C con ambiente a 5 °C, 8 h, 60 W, 50 mm. Se cumple en el 90 % de 300 combinaciones de supuestos. El 90 % central da entre 0 y 27,772 min. Lo que más pesa: puentes térmicos.
- **Recibir solo la mitad de la potencia enfría menos de 1 °C adicional.** 200 L, de 60 °C con ambiente a 5 °C, 8 h, 60 W, 50 mm. Se cumple en el 100 % de 150 combinaciones de supuestos. El 90 % central da entre -0,512 y -0,495 K. Lo que más pesa: puentes térmicos.
- **Bajar 10 °C ahorra al menos un 20 % de la energía perdida.** 200 L, de 60 °C con ambiente a 20 °C, 24 h, 50 mm. Se cumple en el 100 % de 150 combinaciones de supuestos. El 90 % central da entre 23,353 y 26,649 %. Lo que más pesa: temperatura ambiente.
- **Con el aislamiento elegido, el agua nunca baja del mínimo.** 200 L, de 60 °C con ambiente a 20 °C, 24 h, 60 W, 50 mm. Se cumple en el 60,2 % de 600 combinaciones de supuestos. El 90 % central da entre 0 y 610,32 min. Lo que más pesa: puentes térmicos.
- **Bajar 10 °C ahorra al menos un 20 % de la energía perdida.** 200 L, de 60 °C con ambiente a 20 °C, 8 h, 20 mm. Se cumple en el 100 % de 150 combinaciones de supuestos. El 90 % central da entre 23,313 y 26,682 %. Lo que más pesa: temperatura ambiente.
- **Con el aislamiento elegido, el agua nunca baja del mínimo.** 200 L, de 60 °C con ambiente a 20 °C, 8 h, 60 W, 20 mm. Se cumple en el 78,2 % de 450 combinaciones de supuestos. El 90 % central da entre 0 y 80,027 min. Lo que más pesa: puentes térmicos.
- **Recibir solo la mitad de la potencia enfría menos de 1 °C adicional.** 200 L, de 60 °C con ambiente a 20 °C, 8 h, 60 W, 20 mm. Se cumple en el 100 % de 150 combinaciones de supuestos. El 90 % central da entre -0,5 y -0,481 K. Lo que más pesa: puentes térmicos.
- **Añadir el aislamiento elegido a un depósito desnudo evita al menos el 80 % de la pérdida.** 200 L, de 60 °C con ambiente a 20 °C, 8 h, 50 mm, +1,1 W/K de fuga. Se cumple en el 14 % de 450 combinaciones de supuestos. El 90 % central da entre 67,53 y 81,612 %. Lo que más pesa: puentes térmicos.
- **Bajar 10 °C ahorra tanto como duplicar el aislamiento.** 200 L, de 60 °C con ambiente a 20 °C, 8 h, 50 mm, +1,1 W/K de fuga. Se cumple en el 100 % de 150 combinaciones de supuestos. El 90 % central da entre 1,679 y 14,482 %. Lo que más pesa: puentes térmicos.
- **Con 59,4 mm se alcanza el objetivo.** 200 L, de 60 °C con ambiente a 20 °C, 8 h, 50 mm, +1,1 W/K de fuga. Se cumple en el 20,4 % de 450 combinaciones de supuestos. El 90 % central da entre 26,957 y 31,001 %. Lo que más pesa: temperatura ambiente.
- **Bajar 10 °C ahorra al menos un 20 % de la energía perdida.** 200 L, de 60 °C con ambiente a 20 °C, 8 h, 50 mm, +1,1 W/K de fuga. Se cumple en el 100 % de 150 combinaciones de supuestos. El 90 % central da entre 23,562 y 26,811 %. Lo que más pesa: temperatura ambiente.
- **Con el aislamiento elegido, el agua nunca baja del mínimo.** 200 L, de 60 °C con ambiente a 20 °C, 8 h, 60 W, 50 mm, +1,1 W/K de fuga. Se cumple en el 97,3 % de 150 combinaciones de supuestos. El 90 % central da entre 0 y 0 min. Lo que más pesa: puentes térmicos.
- **Recibir solo la mitad de la potencia enfría menos de 1 °C adicional.** 200 L, de 60 °C con ambiente a 20 °C, 8 h, 60 W, 50 mm, +1,1 W/K de fuga. Se cumple en el 100 % de 150 combinaciones de supuestos. El 90 % central da entre -0,503 y -0,487 K. Lo que más pesa: puentes térmicos.

## Lo que habría que medir

- Puentes térmicos: pesa más en 12 conclusiones indecisas. Medir el enfriamiento del depósito cerrado durante una noche, con el termómetro registrando cada pocos minutos.
- Temperatura ambiente: pesa más en 6 conclusiones indecisas. Medir la temperatura junto al depósito durante todo el ensayo.
- Conductividad del aislante: pesa más en 2 conclusiones indecisas. Medir el flujo de calor a través del aislante, o consultar el ensayo certificado del fabricante.
