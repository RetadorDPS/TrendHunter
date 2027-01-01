# B3 · Protocolo de validación térmica, registrado antes de abrir los datos

Fecha 2027-01-01. Modelo `termica-1.0`. Serie prevista: Mendeley Data `pbgrmwf7k7`, cilindro de 150 L en reposo. **Nadie en esta sesión ha visto sus valores.** Solo se conoce un resumen de búsqueda: 150 L, pérdidas en reposo, puntos digitalizados de gráficas publicadas.

## Hipótesis

El modelo de temperatura uniforme predice la temperatura media del agua, sin ajustar nada, con error máximo ≤ 2 °C y error cuadrático medio ≤ 1 °C en todo el periodo.

## Reglas

1. **Parámetros:** volumen, medidas, aislamiento, ambiente y temperatura inicial salen solo de los metadatos o del artículo. Lo que falte se toma de `termica/modelo.js` y se declara.
2. **Magnitud:** media de los sensores ponderada por el volumen que representa cada uno. Con un solo sensor no se evalúa la media: se informa y se para.
3. **Exclusiones, decididas ya:** tramos con consumo o calefacción y puntos ilegibles. Ninguna exclusión por dar mal resultado.
4. **Comparación mínima:** el modelo debe superar a «la temperatura no cambia». Si no, no aporta nada.
5. **Si no hay fuga (UA) ni datos del aislamiento**, no es posible una validación a ciegas. Entonces se ajusta UA con la primera mitad del periodo y se evalúa en la segunda, con la etiqueta «calibrado, evaluado en reserva». Nunca «validado».
6. Si se ven diferencias de más de 5 °C entre arriba y abajo, se anota como incumplimiento de la hipótesis de temperatura uniforme, aunque la media acierte.
7. Una sola evaluación con estas reglas. Cualquier cambio posterior es un estudio nuevo y se conserva este resultado, acierte o falle.

Los puntos digitalizados llevan un error propio desconocido: el resultado será, como mucho, «compatible con esta serie».

---

# Adenda 1 · contraste con Fan y Furbo (2009), antes de calcular

Registrada el 2027-01-01. La hoja de datos de Mendeley exige una comprobación anti-robots y **no se ha descargado**: el protocolo anterior sigue pendiente. El artículo original, [ISES Solar World Congress 2009, pp. 341-350](https://backend.orbit.dtu.dk/ws/files/4036196/260%20Fan%20J.pdf), publica medidas suficientes para un contraste parcial.

**No es a ciegas:** los valores medidos se han leído antes de escribir estos criterios. Lo que no se ha hecho es calcular este depósito con el modelo. No se ajustará ningún parámetro.

Datos del artículo: diámetro 0,34 m, altura 1,68 m, 5 cm de lana mineral. Pérdida medida en régimen estable `K = 2,4 + 0,00198·t` W/K (tapa 0,24 + 0,00015·t; pared 1,75 + 0,00148·t; fondo 0,41 + 0,00034·t; t en °C). Enfriamiento desde 80 °C uniformes con ambiente a 23,2 °C: arriba / abajo 79,3 / 74,5 °C a 1 h, 76,5 / 65,6 °C a 6 h, 66,4 / 52,7 °C a 24 h.

| Prueba | Predicción | Se cumple si |
|---|---|---|
| A1 | UA con los valores por defecto (λ 0,035, superficie 7,7, puentes 0) | Está a ±20 % de la medida a 76 °C |
| A2 | Temperatura media con esa UA | Está entre la de abajo y la de arriba en los tres instantes |
| B | Temperatura media con la UA medida a 76 °C | Igual que A2 |
| C | Rango explorado por el laboratorio de incertidumbre | Contiene la UA medida |
| D | Temperatura uniforme | La diferencia arriba-abajo no supera 5 °C en ningún instante |

Reservas ya conocidas: los autores retocaron K dentro del error de medida para igualar la pérdida observada, así que B no es del todo independiente. La temperatura media no se publica; «entre abajo y arriba» es una prueba débil. Se ignora el acero.

## Resultado de la adenda 1

Calculado el 2027-01-01 con `termica/evidencia.js`, sin ajustar nada. Estos criterios se guardaron en un commit local anterior al cálculo, pero se subieron al repositorio después: la fecha no tiene un testigo externo.

| Prueba | Resultado | Veredicto |
|---|---|---|
| A1 | UA calculada 1,443 W/K, medida 2,550 W/K: −43,4 % | **Falla** |
| A2 | 79,53 / 77,21 / 69,65 °C. Por encima de la temperatura más alta medida en los tres instantes | **Falla** |
| B | 79,16 / 75,17 / 63,01 °C con la UA medida | Se cumple |
| C | Rango explorado 1,14 a 3,74 W/K | Se cumple |
| D | Diferencia arriba-abajo de hasta 13,7 °C | **Falla** |

Lectura: con la fuga conocida, el balance de energía es compatible con lo medido. El modelo ideal no predice esa fuga. Faltan 1,107 W/K, que aquí se atribuyen a tuberías, soportes y juntas sin haberlos medido por separado. Es el dato que el equipo autónomo ya había puesto el primero en su lista de mediciones, antes de este contraste.

Consecuencias: el equipo repite sus preguntas en un depósito con +1,1 W/K. Esa condición nace de un solo depósito; no es un valor típico demostrado. La temperatura uniforme exige un modelo por capas antes de afirmar nada sobre el agua caliente disponible arriba.
