# Laboratorio térmico · G07 · B1

Abrir `Genesis-termica-02.html`: un solo archivo, sin conexión, sin dependencias y sin servicios de pago. Un depósito de agua se enfría; se escriben hipótesis, una campaña las pone a prueba y se conserva todo, también lo que falla.

```sh
node termica/compilar.js                 # genera el HTML desde las fuentes
node termica/test.js                     # pruebas sin dependencias
node termica/ejemplo.js                  # campaña inicial y su cadena autónoma en consola
node termica/ejemplo.js informe.json     # comprueba un informe exportado
node termica/navegador.js carpeta        # opcional, Chromium con playwright
```

## Resultados con las condiciones de partida

200 L, 60 °C, ambiente 20 °C, 8 h sin calefacción, λ = 0,035 W/(m·K), superficie 7,7 W/(m²·K), sin puentes térmicos. Predicciones del modelo, no mediciones.

| Aislamiento | Energía perdida | Temperatura final | UA | Biot |
|---|---|---|---|---|
| 0 mm | 3,888 kWh | 42,97 °C | 15,83 W/K | 1,151 |
| 25 mm | 0,783 kWh | 56,57 °C | 2,56 W/K | 0,186 |
| 50 mm | 0,450 kWh | 58,03 °C | 1,44 W/K | 0,105 |
| 100 mm | 0,255 kWh | 58,88 °C | 0,81 W/K | 0,059 |

- H1, añadir 50 mm evita al menos el 80 %: respaldada, 88,4 %. Entre 81,6 y 90,5 % al variar los supuestos.
- H2, duplicar el espesor reduce la pérdida a la mitad: **refutada**, 43,3 %. La superficie exterior crece y su resistencia no se duplica.
- H3, bajar 10 °C sin aislar pierde menos que aislar: **refutada**, pierde 6,5 veces más.
- La cadena autónoma busca después el espesor que sí alcanza el 50 %: entre 115,6 y 118,8 mm. La conclusión es frágil: +1 W/K de tuberías y soportes la invalida.

## Modelo

`C dT/dt = P_recibida − UA (T − Tamb)`, todo en SI. Cilindro con pared lateral y dos tapas, resistencias en serie del aislante y de la superficie exterior, más un término de puentes térmicos. `C = ρ(T inicial) · V · cp((T inicial + Tamb)/2)`, constante durante cada ensayo.

RK4 con paso de 60 s. En cada paso se compara con la solución exacta por tramos de potencia constante. Las pérdidas se integran con una cuadratura de la temperatura independiente del balance, de modo que el residuo es una comprobación y no una identidad.

Criterios fijados antes de calcular: error de temperatura ≤ 0,001 K, residuo relativo ≤ 1e-6 y réplica con medio paso ≤ 0,001 K. Si un control o la réplica falla, la campaña queda «inconclusa».

**Dónde deja de valer.** Supone temperatura uniforme. Se avisa con Bi = U·(V/A)/k_agua > 0,1, criterio habitual para sólidos y aquí solo orientativo: el caso sin aislar (1,15) y el de 50 mm (0,105) ya lo superan. No incluye estratificación, esquinas, chapa, consumo de agua, evaporación ni cambios del coeficiente de superficie con la temperatura. Solo agua líquida de 0 a 99 °C; fuera de ahí el ensayo falla y se conserva.

## Campaña

Hasta 12 ensayos y 3 hipótesis: 3 controles (sin pérdidas, equilibrio, ambiente más cálido), una comparación por hipótesis, una réplica y sensibilidad con lo que quede del presupuesto. «Estable» significa que ningún supuesto probado cambió el veredicto; «frágil», que alguno lo cambió. Con tres hipótesis se prueban cinco variaciones y quedan fuera las del ambiente ±5 °C. **Estable no significa robusta:** solo se cambia un supuesto cada vez. Al variarlos todos a la vez en `investigacion/`, H1 deja de sostenerse en la mayoría de los casos (ver `investigacion/RESULTADOS.md`).

Si una hipótesis falla y depende del espesor, se propone la campaña siguiente, que acota el valor que la cumpliría hasta 5 mm o hasta 500 mm de máximo. La pantalla encadena seis campañas como máximo. Los nombres (Atlas, Newton…) son reglas, no IA.

Cada informe lleva la huella SHA-256 de sus entradas. «Repetir y comprobar» recalcula todo y detecta cambios en entradas, resultados o veredictos.

## Contrato v1

`campana.exportar(c).telemetria[].intervalos[]`: `runId, stepIndex, tStart_s, dt_s, requested_J, delivered_J, state (full|partial|none), temperature_K, losses_J, modelVersion`, más `temperatureStart_K`. `temperature_K` es el final del intervalo. `losses_J` es positivo cuando el agua cede calor. `state` es `none` si no llega energía, también cuando no se pidió: distinguir con `requested_J`. Función pura: `require('./modelo').simular(parametros)`.

## Fuentes

| Dato | Fuente | Estado |
|---|---|---|
| ρ, cp y k del agua a 0,101325 MPa | IAPWS-95, calculado el 2027-01-01 con el paquete libre `iapws` de PyPI y cruzado con IAPWS-97 (diferencia < 0,06 % en cp) | Comprobado por cálculo |
| λ ≈ 0,033 W/(m·K) a 300 K, fibra de vidrio | [NIST SRM 1450d](https://tsapps.nist.gov/srmext/certificates/archives/1450d.pdf) | Certificado original leído: λ = 1,10489·10⁻⁴·T, 1,0 % (k = 2), de 280 a 340 K. Describe un material de referencia, no el aislante de un depósito |
| λ = 0,035 W/(m·K) usado por defecto | Valor ilustrativo | Supuesto |
| Superficie 7,7 W/(m²·K) = 1/0,13 | ISO 6946, anexo C, a través de una fuente secundaria | Supuesto, **norma sin leer** |
| Serie medida de un depósito de 150 L | [Mendeley Data pbgrmwf7k7](https://data.mendeley.com/datasets/pbgrmwf7k7/1), digitalizada de gráficas de Fan y Furbo según el resumen | **Sin descargar**: el sitio exige una comprobación anti-robots. Debe bajarla una persona |
| Pérdida y enfriamiento medidos de un depósito de 152 L | [Fan y Furbo, 2009](https://backend.orbit.dtu.dk/ws/files/4036196/260%20Fan%20J.pdf) | Original leído. Contraste parcial |

## Contraste con un depósito real

Con los valores de partida, el modelo calcula una fuga de 1,44 W/K; la medida fue de 2,55 W/K. **Se queda corto un 43 %.** Con la fuga medida, la temperatura calculada cae entre la de abajo y la de arriba a 1, 6 y 24 h. El agua llegó a diferir 13,7 °C entre arriba y abajo, así que la hipótesis de temperatura uniforme tampoco se cumple. Criterios, resultados y reservas en `../investigacion/PROTOCOLO_B3.md`; cálculo en `evidencia.js`.

Los valores de partida no se han cambiado para que encajen. Para acercarse a un depósito real, usar el botón «Usar la fuga de un depósito real» (+1,1 W/K). Procede de un solo depósito.

**Contraste parcial, no validación.** El importador de mediciones está listo (`tiempo_s,temperatura_C`): exige tolerancia y procedencia, y no ajusta el modelo.
