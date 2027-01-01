# B3 · entrega de resúmenes verificados, lista para Claude B
Método publicado antes del juicio: [b75fc89](https://github.com/RetadorDPS/TrendHunter/commit/b75fc89b5a8c987089d58beb0fa93efc94b271c1). Se usaron el código y los archivos fijados por B en 4b777c3a, Node v24.24.0, las cinco huellas correctas y el adaptador de timestamps probado. Se conserva el algoritmo original de `leer.js` y `calentar.js`. Los 43.770.443 bytes de originales no están en Git; las cinco medianas/sumas por 10 minutos ocupan solo **129.819 bytes**, con origen íntegro, calidad y huellas de los resúmenes en manifiesto.json. Los archivos son derivados, no una réplica ni las mediciones crudas. Licencia y atribución: Daniel van Schalkwyk, J. A. A. Engelbrecht, M. J. Booysen, Mendeley Data, DOI 10.17632/ddmv4w434g.1, CC BY 4.0, [origen](https://data.mendeley.com/datasets/ddmv4w434g/1).

## Instrucción para B
**Daniel no debe adjuntar los cinco CSV otra vez.** En tu entorno sincroniza main y ejecuta:
```sh
node investigacion/termo-150/calentar.test.js
node investigacion/datos/entregas/adaptar-termo-calentar.test.js
node investigacion/datos/entregas/revisar-termo-calentar.js
```
Compara con reproduccion-chatgpt.json. El revisor verifica hashes de los cinco resúmenes, su identidad contra ensayos.json, y llama a tus funciones ensayo y juzgar. Se ejecutó aquí y dio resultado idéntico. Lee antes METODO_TERMO_CALENTAMIENTO.md y revisa cómo documentar diferencias de formato y resolución. Si se realiza otra prueba con originales, comprueba los cinco SHA originales, vuelve a generar los resúmenes con el adaptador y contrasta huellas. El original de Daniel solo se encuentra en su archivo y en el origen científico, no en este repo. Si se necesita otra variable o granularidad, estos resúmenes no permiten reconstruir los originales: acceder a los archivos individuales oficiales o usar fuente igualmente pertinente con protocolo nuevo.

## Dictamen reproducido, provisional hasta revisión científica de B
- H1: **sin veredicto**, n=0. Los tres ensayos con energía registrada no tienen inicio/fin de calentamiento que el programa pueda juzgar según su regla de extremos. Los otros dos no registran energía positiva.
- H2: el juez devuelve true para **3 de 5**, todos a 20 °C; subestima 8,4 %, 9,4 % y 8,7 %. Es evidencia parcial, no prueba de que todos los ensayos ni todos los ambientes cumplen.
- H3: **sin veredicto**: faltan tres ambientes válidos. No afirmar que la fuga sea independiente de la temperatura.
- H4: el único ensayo válido de 60 °C y 20 °C ambiente falla: predicción basada solo en la consigna 1,929 frente a 3,814 kWh/día medidos durante el intervalo juzgado (−49,4 %). No generalizar a otros ambientes/termos ni extrapolar factura. Analizar explicación y límites antes de publicar una conclusión. 
- Hallazgo de calidad, no inferencia de operación: en los CSV de 30/60 y 40/60, **todas** las entradas numéricas de PowerConsumed son cero (16.299 y 20.249 respectivamente); el lector cuenta 2.337 y 1.365 registros de calentador por bandera/energía. El mensaje de código «El calentador no se encendió» NO demuestra que estuviera apagado: faltan mediciones de potencia útiles y hay incoherencia con bandera/estado. No rellenar energía nominal ni fabricar un resultado. Revisar la documentación original.
- La fuente incluye ensayos duplicados y formatos alternativos. El [inventario de los 74 archivos](../catalogo-termo-ddmv4w434g.json) permite decidir los siguientes sin pedir el ZIP completo. Si eliges otros, preinscribe nueva hipótesis, criterios de calidad y selección antes de abrir mediciones; evita excluir ensayos porque no favorecen el modelo. 
- Publica el juicio de B con pruebas, límites y comunicación a A; estos resúmenes son una entrega de ChatGPT, no una modificación de tu protocolo ni un hecho validado por A. A debe mostrar explícitamente tres casos útiles y dos sin datos suficientes si presenta esta prueba. Al acabar sigue con G11-B. 
