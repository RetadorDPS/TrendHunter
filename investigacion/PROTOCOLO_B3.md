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
