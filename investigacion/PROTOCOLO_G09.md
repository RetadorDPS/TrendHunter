# G09 · Protocolo de electricidad y calor, registrado antes de calcular

Fecha 2027-01-01. Dos estudios distintos: uno simulado y otro contra baterías reales. No se mezclan sus conclusiones.

## Parte 1 · Motor acoplado (simulación)

Pregunta: con 72 horas sin red, ¿qué mantiene más tiempo el agua por encima de 50 °C: más aislamiento, más batería o calentar cuando sobra sol?

**Motor.** `investigacion/acople.js`. Usa sin modificar `energia/modelo.js`, un intervalo por paso, y las pérdidas de `termica/modelo.js`. SI en la frontera: 1 kWh = 3 600 000 J. En cada paso se decide con la temperatura, la carga y la generación de ese instante; nunca con las futuras. Primero se atiende el consumo de la casa y después el calentador.

**Supuestos, no medidas.** Casa de la estación 04: 25 m² al 16 %, batería de 24,1 kWh, 3 kW y 95 % por sentido, al 90 % al empezar. Consumo de fondo 1,1 / 0,65 kW, que aquí **no incluye** el agua caliente. Depósito de 200 L a 60 °C, ambiente 20 °C, 50 mm de aislante y fugas de 1,1 W/K, calentador de 1500 W. Sin consumo de agua. Temperatura uniforme, que ya se sabe que falla en el fondo. La generación se supone constante dentro de cada hora.

| Configuración | Único cambio |
|---|---|
| Base | Termostato: enciende por debajo de 51 °C y apaga a 55 °C |
| Aislante | 100 mm en vez de 50 |
| Batería | +20 % de capacidad |
| Horario | Además del termostato, calienta hasta 65 °C cuando la generación supera al consumo |

**Periodos.** Año típico PVGIS de la estación 04. Inicios cada 7 h dentro de cada mes. Diseño: ocho meses. Reserva: enero, abril, julio y octubre. Esa reserva ya se usó en la estación 04 con otra pregunta, así que no es virgen.

**Métrica principal:** minutos por debajo de 50 °C, media por corte. Secundaria: kWh de la casa sin servir.

| Hipótesis | Se cumple en la reserva si |
|---|---|
| G1 | El aislante reduce los minutos al menos un 30 % |
| G2 | El horario reduce los minutos más que la batería |
| G3 | El horario no aumenta la energía de la casa sin servir en más de un 1 % |
| G4 | La mejor configuración en diseño es también la mejor en la reserva |

**Controles obligatorios.** Balance eléctrico y térmico con residuo relativo ≤ 1e-9. Sin calentador, mismo déficit que `energia/modelo.js` por horas (≤ 1e-6 kWh). Sin electricidad, misma temperatura que `termica/modelo.js` (≤ 0,001 °C). Sin electricidad ni pérdidas, temperatura constante. Cambiar la generación futura no cambia el pasado. Paso a la mitad: los minutos cambian ≤ 1 %.

## Parte 2 · Autonomía de una batería real

Datos previstos: [Zenodo 12091223](https://zenodo.org/records/12091223), 21 baterías domésticas medidas en viviendas alemanas entre 2015 y 2022, RWTH Aachen. **Sin descargar ni abrir**: este entorno no permite ese sitio. Solo se ha leído un resumen de búsqueda: 21 sistemas, hasta ocho años, 60 pruebas de capacidad. La licencia está por comprobar.

**No es del todo a ciegas:** es conocimiento general que las baterías pierden capacidad con los años y que las de litio devuelven más del 90 % de la energía en corriente continua. No se han visto los valores de este conjunto en esta sesión.

Modelo a prueba: `energia/modelo.js`, con capacidad constante y 95 % por sentido, 90,25 % ida y vuelta.

| Predicción | Se cumple si |
|---|---|
| P1 · rendimiento | La mediana entre sistemas de energía descargada / cargada, en periodos de al menos 30 días con igual carga al empezar y al acabar, está en 90,25 ± 5 puntos |
| P2 · capacidad constante | En los sistemas con dos pruebas separadas 2 años o más, la mediana del cambio es ≤ 5 % |
| P3 · autonomía | Con la capacidad de la primera prueba y la potencia medida, el tiempo hasta agotar la batería en pruebas posteriores tiene un error mediano ≤ 10 % |

Mi pronóstico: P1 dudosa, porque los datos de continua no incluyen el inversor; P2 falla; P3 depende de la antigüedad.

Reglas: la mediana se calcula por sistema, no por día. Plomo y litio se publican por separado y juntos. Huecos de más de 5 minutos dentro de una prueba la excluyen. Si los datos solo miden el lado de continua, P1 se etiqueta «sin inversor» y no valida el 95 % en el bus de la casa. No se ajusta nada con los 21 sistemas: si P1 a P3 fallan, el modelo corregido se ajustará con los de número impar y se evaluará una vez en los pares.
Dato que falta: temperatura de la vivienda, consumo propio del equipo y fecha de instalación, si no están en los metadatos.

---
# Resultado de la parte 1

Calculado el 2027-01-01 con `node investigacion/acople.campana.js`, después de publicar los criterios en `b461a06`. Simulación; no es una medida ni una recomendación de compra.

| Reserva, 384 cortes | Minutos bajo 50 °C por corte | Reducción | Casa sin servir |
|---|---:|---:|---:|
| Base | 616 | | 11,56 kWh |
| Aislante 100 mm | 474 | 23,1 % | 10,97 kWh |
| Batería +20 % | 472 | 23,3 % | 9,17 kWh |
| Horario | 466 | 24,4 % | 12,12 kWh |

| Hipótesis | Veredicto |
|---|---|
| G1 · el aislante reduce al menos un 30 % | **Falla**: 23,1 % |
| G2 · el horario gana a la batería | Se cumple por 1,1 puntos. **Frágil** |
| G3 · el horario no perjudica a la casa | **Falla**: 4,9 % más energía sin servir |
| G4 · la elección de diseño se mantiene | Se cumple, igual de frágil |

Los controles se cumplen: mismo déficit que la estación 04, misma temperatura que el laboratorio térmico, pasado intacto al cambiar el futuro y 0,08 % de cambio con el paso a la mitad.

**Sensibilidad, decidida después de ver el resultado.** Doce casos cambiando un supuesto cada vez, `node investigacion/acople.campana.js sensibilidad`. Aislante, batería y horario ganan cuatro casos cada uno. Solo contar los cortes cada 5 h en vez de cada 7 ya cambia el primero. G2 se cumple en seis de doce.

Lectura:

- No se puede afirmar qué cambio es mejor para el agua. Depende del sol, del tamaño del depósito y de sus fugas.
- Sin fugas por tuberías y juntas, 100 mm de aislante evitan todo el tiempo bajo 50 °C. Con 2 W/K de fugas solo un 17 %. **Medir la fuga vale más que comprar aislante.**
- En los doce casos el horario le quita electricidad a la casa, entre un 2,7 y un 9,1 %. La batería ayuda a los dos.

Siguiente hipótesis, sin calcular: tapar las fugas de 1,1 W/K iguala a doblar el aislante. Necesita criterios propios.
Límites: sin consumo de agua, temperatura uniforme, generación repartida por igual dentro de la hora y un solo lugar y año típico.

---
# Adenda a la parte 2 · definiciones, antes de abrir las series

Registrada el 2027-01-01. Leídos la ficha de Zenodo, los metadatos de los 21 sistemas y las cabeceras de la hoja de pruebas, que solo trae fecha e identificador. Ninguna serie abierta. Se ocultaron las frases de la ficha que podían adelantar resultados.

Fuente: Figgener, J. y otros (2024), *Data for: Multi-year field measurements of home storage systems and their use in capacity estimation*, Zenodo, [doi 10.5281/zenodo.12091223](https://doi.org/10.5281/zenodo.12091223), CC BY 4.0. Corriente, tensión y potencia por segundo **en el lado de continua**, temperatura del armario y de la sala. 21 sistemas de litio, de 2 a 10,5 kWh útiles según catálogo. No hay plomo: la separación plomo–litio prevista no aplica.

Hechos que corrigen el plan: los datos no incluyen el inversor. P1 lleva la etiqueta «sin inversor» y **no puede validar** el 95 % por sentido en el bus de la casa. Como el inversor solo añade pérdidas, el modelo sería incompatible si en continua ya se devolviera menos del 90,25 %.

| | Definición |
|---|---|
| Signo | Se deduce de la tensión: sube al cargar |
| Integración | Por segundo, con la potencia publicada. Un salto entre muestras de más de 5 min es un hueco y no se integra |
| Mes válido | Al menos el 95 % de las muestras |
| P1 | Energía descargada entre cargada, sumada en los meses válidos de todo el registro. Se publica la cota por diferencia de carga entre extremos: energía útil de catálogo / energía cargada |
| Control de P1 | La misma razón en amperios hora. Fuera de 97 a 101 % se marca el sensor como dudoso y el sistema se publica con y sin él |
| Capacidad | En las 24 h desde cada fecha de prueba, la mayor descarga neta acumulada, en kWh y en Ah. Con un hueco dentro de esa descarga, la prueba se excluye |
| P2 | Cambio en kWh entre la primera y la última prueba válida, si distan 2 años o más |
| P3 | Tiempo previsto = kWh de la primera prueba / potencia media de la primera hora de descarga. Tiempo real = del inicio al final de la descarga. Solo pruebas posteriores |

Orden de trabajo: el sistema 18 sirve para escribir el lector. Después se procesan todos sin cambiar las definiciones. Si no se pueden descargar los 21, el resultado se publica como parcial, con la lista de los que faltan. Los datos originales, unos 21 GB, no se suben al repositorio: solo los resúmenes y sus huellas.

Añadido el 2027-01-01 tras ver las cuatro primeras líneas de un archivo, antes de calcular: las series traen una columna «Interpolated». Una muestra interpolada **no cuenta como medida** para la cobertura del mes. Se integra solo si el tramo sin medidas reales no supera 5 min; si lo supera, es un hueco. En P3 la descarga va del 1 % al 99 % de la energía neta, para no contar el reposo, y la primera hora empieza en ese 1 %.

---
# Parte 3 · ¿Fugas o aislante?, registrada antes de calcular

Registrada el 2027-01-01. Mismo motor, casa, cortes de reserva y métrica que la parte 1. **Conocido de antemano:** sin fugas, el caso base baja de 616 a 328 minutos (−47 %) y el aislante de 100 mm reduce un 23 %. No se ha calculado la mitad de las fugas ni las combinaciones.

| Hipótesis | Se cumple si |
|---|---|
| F1 | Bajar las fugas de 1,1 a 0,55 W/K reduce los minutos al menos tanto como pasar de 50 a 100 mm |
| F2 | Quitar todas las fugas gana a 100 mm en al menos 10 de 11 casos: los doce de la parte 1 sin los dos que ya cambian las fugas, más el de referencia |
| F3 | Hacer las dos cosas, 0 W/K y 100 mm, reduce más que la suma de ambas reducciones, con máximo del 100 % |
| F4 | Con las fugas sin tocar, pasar de 100 a 200 mm añade menos de 10 puntos |

Mi pronóstico: F1 falla por poco; F2 se cumple salvo en el depósito de 300 L; F3 y F4 se cumplen.

## Resultado de la parte 3

Calculado después de publicar los criterios en `93fefa7`, con `node investigacion/acople.campana.js fugas`. Simulación.

| Cambio en el depósito | Reducción de minutos bajo 50 °C |
|---|---:|
| Fugas a la mitad | 19,6 % |
| 100 mm de aislante | 23,1 % |
| 200 mm de aislante | 40,8 % |
| Sin fugas | 46,8 % |
| Sin fugas y 100 mm | 100 % |

| Hipótesis | Veredicto |
|---|---|
| F1 · media fuga vale como doblar el aislante | **Falla** por 3,5 puntos. Solo se cumple en el depósito de 100 L |
| F2 · sin fugas gana a 100 mm | Se cumple en 11 de 11 casos |
| F3 · juntas suman más que por separado | Se cumple |
| F4 · de 100 a 200 mm apenas añade | **Falla**: añade 17,8 puntos |

Lectura: a diferencia de la parte 1, aquí el orden no depende de los supuestos probados. Las dos medidas juntas eliminan el tiempo bajo 50 °C en nueve casos; en el depósito de 100 L y con ambiente a 10 °C lo reducen un 83 y un 84 %. Quitar **todas** las fugas es un límite ideal: una instalación real conserva alguna.
El dato decisivo sigue siendo la fuga real de cada instalación. Se puede medir sin gastar: apagar el calentador una noche, sin usar agua, y anotar temperatura del agua, temperatura de la sala y hora al empezar y al acabar.

---
# Parte 4 · ¿cuándo sirve calentar con lo que sobra? Criterios antes de calcular

Registrada el 2027-01-01 a petición de A (A-G09-01): en los tres días de enero de la sala el sol nunca sobra y el horario no cambia nada. Mismo motor, mismos supuestos, misma serie PVGIS. Simulación.

Casos nuevos para la sala, elegidos sin mirar su resultado: **julio**, los tres días que empiezan el día 5, la misma regla que enero; y **enero con el doble de paneles**, 50 m².

| Hipótesis | Se cumple si |
|---|---|
| S1 | En julio el agua sin cambios pasa 1 h o menos bajo 50 °C: no hay problema que resolver |
| S2 | En julio el horario reduce la energía solar tirada al menos un 10 % |
| S3 | En julio el horario no aumenta lo que le falta a la casa en más de un 1 % |
| S4 | En enero con 50 m² el horario reduce las horas bajo 50 °C |
| S5 | En los cortes de todo el año, el horario le ahorra al agua 1 h o más en más casos de los que le cuesta a la casa 0,5 kWh o más |

S5 usa todos los inicios cada 7 h de los doce meses. Se publica el recuento por mes, aunque contradiga a la sala. No es una reserva: estos meses ya se usaron en la parte 1.
Mi pronóstico: S1, S2 y S4 se cumplen; S3 se cumple; S5 falla en invierno y es dudosa en conjunto.

---
# Resultado de la parte 4

Calculado el 2027-01-01 con `node investigacion/acople.campana.js excedente`, después de publicar los criterios en `f18958e`. Simulación.

| Hipótesis | Veredicto |
|---|---|
| S1 · en julio el agua no baja de 50 °C | Se cumple: 0 h |
| S2 · en julio el horario tira al menos un 10 % menos de sol | Se cumple: de 20,3 a 16,8 kWh, 17 % menos |
| S3 · en julio no perjudica a la casa | Se cumple: no le falta nada en ninguno de los dos |
| S4 · en enero con 50 m² ayuda al agua | **Falla**: el sol sobra a ratos, pero el resultado es idéntico |
| S5 · en todo el año ayuda más veces de las que quita | **Falla**: ayuda en 359 cortes de 1137 y quita en 369; en 257 hace las dos cosas |

Mi pronóstico falló en S4.

| Mes | Ayuda al agua ≥ 1 h | Le quita a la casa ≥ 0,5 kWh | De cortes |
|---|---:|---:|---:|
| Enero | 54 | 35 | 97 |
| Febrero | 72 | 73 | 86 |
| Marzo | 15 | 26 | 97 |
| Abril | 29 | 28 | 93 |
| Mayo | 21 | 26 | 97 |
| Junio y julio | 0 | 0 | 190 |
| Agosto | 5 | 13 | 97 |
| Septiembre | 17 | 33 | 93 |
| Octubre | 47 | 70 | 97 |
| Noviembre | 63 | 60 | 93 |
| Diciembre | 36 | 5 | 97 |

Lectura: en junio y julio da igual para el corte, porque no hay escasez; solo deja el agua más caliente. Cuando hay escasez a medias, cambia electricidad de la casa por agua caliente. No es energía gratis: lo que entra en el agua ya no entra en la batería.

**Caso añadido después de ver la tabla:** febrero, mismo día 5. El horario ahorra 2,9 h de agua fría y le cuesta 0,23 kWh a la casa. Se eligió porque enseña el intercambio, no porque sea representativo.

---
# Parte 5 · qué deja antes sin luz a la casa. Criterios antes de calcular

Registrada el 2027-01-01. Simulación con el motor de `energia/modelo.js`, sin agua caliente, para el centro energético. Prepara las preguntas que después contestarán las baterías medidas; **no usa ni mira esas medidas**.

Base: casa de la estación 04, 25 m² al 16 %, batería de 24,1 kWh, 3 kW, 95 % por sentido, al 90 % al empezar. Cortes de 72 h con inicio cada 7 h en enero, abril, julio y octubre, los 384 de la parte 1. Ya se usaron con otras preguntas: no es una reserva virgen. Cada factor cambia solo:

| Factor | Cambio | Por qué esa cantidad |
|---|---|---|
| Capacidad | −20 % | Supuesto habitual de fin de vida útil. No sale de las medidas |
| Pérdidas | 90 % por sentido en vez de 95 | Supuesto |
| Consumo del propio equipo | 50 W continuos | Supuesto. El modelo actual pone cero |
| Carga al empezar | 50 % en vez de 90 | El corte llega sin avisar |
| Sol | −20 % | Supuesto |

Métrica: kWh que le faltan a la casa, media por corte. El consumo propio no cuenta como casa.

| Hipótesis | Se cumple si |
|---|---|
| E1 | Perder un 20 % de capacidad aumenta la falta al menos un 10 % |
| E2 | El consumo propio de 50 W aumenta la falta más que las pérdidas |
| E3 | Empezar al 50 % es el peor de los cinco cambios |
| E4 | El orden de los cinco cambios en los ocho meses de diseño es el mismo que en estos cuatro |

**Estrategia de reserva.** El 40 % del consumo es imprescindible y el 60 % no. Cuando la batería baja de un umbral, solo se atiende lo imprescindible con la batería; el sol directo sigue sirviendo a todo. La decisión usa solo la carga de ese instante. Umbrales: 0 (sin reserva), 30, 50 y 100 %.

| Hipótesis | Se cumple si |
|---|---|
| R1 | Con umbral 50 %, lo imprescindible sin servir baja al menos a la mitad |
| R2 | Con umbral 50 %, lo no imprescindible sin servir aumenta menos del 50 % |
| R3 | El total sin servir cambia menos de un 5 % con cualquier umbral: la reserva reparte la falta, no la quita |

Además se publica qué pasa con R1 si los imprescindibles son el 20 o el 60 %.

**Temperatura: registrada y no calculada.** ¿Cuánta energía deja de estar disponible en un garaje frío? Hace falta un coeficiente medido con su fuente. No se pondrá uno inventado. Las baterías de Aachen traen temperatura, pero correlación con la estación del año no es causa: en invierno cambian a la vez la temperatura, el sol y el consumo.

Mi pronóstico: E1, E2, E3 y R1 se cumplen; E4 y R3 también; R2 falla.

---
# Resultado de la parte 5

Calculado el 2027-01-01 con `node investigacion/centro-energia.js`, después de publicar los criterios en `70ea1b1`. Simulación con supuestos.

| Cambio, uno cada vez | Falta media por corte | Aumento |
|---|---:|---:|
| Base | 9,93 kWh | |
| Empezar al 50 % en vez de al 90 | 15,63 kWh | +57 % |
| 20 % menos de sol | 12,89 kWh | +30 % |
| 20 % menos de capacidad | 12,61 kWh | +27 % |
| 50 W del propio equipo | 11,44 kWh | +15 % |
| 90 % por sentido en vez de 95 | 10,86 kWh | +9 % |

E1 a E4 se cumplen. El orden es el mismo en los ocho meses de diseño. Depende del tamaño de cada cambio, que es un supuesto: no es una ley.

| Umbral de reserva | Imprescindible sin servir | Resto sin servir | Total |
|---|---:|---:|---:|
| 0 % | 3,37 kWh | 6,57 kWh | 9,93 kWh |
| 30 % | 1,09 kWh | 9,87 kWh | 10,96 kWh |
| 50 % | 0,37 kWh | 12,46 kWh | 12,83 kWh |
| 100 % | 0,00 kWh | 23,62 kWh | 23,62 kWh |

| Hipótesis | Veredicto |
|---|---|
| R1 · la reserva del 50 % reduce lo imprescindible a la mitad | Se cumple: 89 % menos. Con imprescindibles del 20 %, 100 %; del 60 %, 53 % |
| R2 · el resto empeora menos del 50 % | **Falla**: +90 % |
| R3 · la reserva solo reparte la falta | **Falla**: el total sube del 10 al 138 % |

Me equivoqué en R3. Al guardar energía, el corte acaba con batería sin usar y se tira sol porque no cabe. La reserva es un seguro y tiene precio: con umbral 30 % evita dos tercios de la falta imprescindible por un 10 % más de falta total.

Qué permite comprender: para un apagón sin aviso, llegar con la batería llena pesa más que su tamaño o su eficiencia. Límite: un lugar, un año típico, consumo fijo por horas y sin temperatura.
Pregunta que abre: cuánto pesa el frío, con datos medidos. Parte 6.

---
# Parte 6 · el frío y la capacidad. Predicción antes de abrir los datos

Registrada el 2027-01-01. Pregunta: el modelo de Génesis no tiene temperatura. ¿Cuánto se equivoca en un garaje a 15 °C?

Datos: [Zenodo 19632939](https://doi.org/10.5281/zenodo.19632939), «LIC cell characterisation», proyecto TEMPEST, CC BY 4.0. Una celda LFP de 280 Ah ensayada a 15, 20, 25, 30 y 35 °C. Solo se han leído la descripción y los nombres de archivo. Cinco series de capacidad, 17 MB en total. El análisis de los autores (`LIC_capacity_analysis.csv`) **no se abre** hasta tener el nuestro; después sirve de control.

No es a ciegas del todo: es conocimiento general que el frío reduce la energía que entrega una celda de litio.

Definiciones: energía y carga entregadas en la descarga completa, de tensión máxima a mínima del ensayo. Si hay varias descargas completas a una temperatura, la media. Antes de integrar solo se miran cabecera, unidades y signo.

| Predicción | Se cumple si |
|---|---|
| T1 · modelo actual, sin temperatura | La energía a 15 °C difiere de la de 25 °C en un 5 % o menos |
| T2 · el frío nunca ayuda | La energía crece, o cambia menos de un 0,5 %, en cada paso de 15 a 35 °C |
| T3 · es sobre todo tensión, no carga | Entre 15 y 25 °C la energía cae más, en proporción, que los amperios hora |
| T4 · pesa menos que la edad | Un 20 % de capacidad perdida pesa más que pasar de 25 a 15 °C |

Mi pronóstico: se cumplen las cuatro. Reglas: una celda no es una batería completa ni representa a otras químicas; no se extrapola por debajo de 15 °C, donde el modelo **seguirá sin validar**. Si T1 falla, se propondrá una corrección y se evaluará con otra fuente, no con esta.

---
# Parte 2, modelo corregido · forma fijada antes de ver ningún resultado

Registrada el 2027-01-01 con ocho de los 21 sistemas procesados y **ninguna evaluación ejecutada**. Del sistema 18 se vio un mes al escribir el lector; no tiene pruebas de capacidad. Solo se usa si P1, P2 o P3 fallan. Así la forma del arreglo no se elige mirando la respuesta.

- **Envejecimiento**, si falla P2 o P3: la capacidad baja en línea recta con los años, `C(t) = C₀ · (1 − a · años desde la primera prueba)`. Un solo número `a`, igual para todas las químicas: con seis o siete baterías por química no se puede sostener uno para cada una. `a` es la mediana de las pendientes de los sistemas **impares** entre su primera y su última prueba válida.
- **Rendimiento**, si falla P1: la mediana medida en los impares.

Se evalúa **una vez** en los pares:

| Criterio | Se cumple si |
|---|---|
| Q1 | El error mediano al prever la última capacidad desde la primera es del 5 % o menos |
| Q2 | Mejora al modelo constante en más de la mitad de los pares con dos pruebas a 2 años o más |
| Q3 | El error mediano de autonomía baja respecto al modelo constante |
| Q4 | El rendimiento de los pares queda a 3 puntos o menos del de los impares |

Si Q1 o Q2 fallan, el modelo corregido no entra en Génesis y se publica el fallo. No se probará una curva con más parámetros sobre los mismos pares. Las pendientes por química se enseñan como exploración, sin conclusión.

---
# Resultado de la parte 6 · el frío y la capacidad

Calculado el 2027-01-01 con `node investigacion/celda-frio/juzgar.js`, después de publicar la predicción en `d0023d9` y el juicio en `18c06a9`. **Medidas reales** de una celda LFP de 280 Ah, una descarga completa por temperatura, a 28 A, unas 11 h. Números en `celda-frio/resumen.json`.

| Cámara | Energía | Frente a 25 °C | Carga frente a 25 °C |
|---|---:|---:|---:|
| 15 °C | 964,2 Wh | −1,5 % | −1,1 % |
| 20 °C | 973,1 Wh | −0,5 % | −0,4 % |
| 25 °C | 978,4 Wh | | |
| 30 °C | 983,7 Wh | +0,5 % | +0,4 % |
| 35 °C | 985,6 Wh | +0,7 % | +0,5 % |

| Predicción | Veredicto |
|---|---|
| T1 · sin temperatura, error de 5 % o menos a 15 °C | Se cumple: 1,5 % |
| T2 · el frío nunca ayuda | Se cumple en los cuatro pasos |
| T3 · la energía cae más que los amperios hora | Se cumple el criterio, **pero el criterio estaba mal planteado** |
| T4 · pesa menos que perder un 20 % de capacidad | Se cumple |

**Error de método en T3.** El título decía «es sobre todo tensión, no carga». El criterio solo comprobaba que la tensión cae algo. Los datos dicen lo contrario del título: tres cuartas partes de la pérdida son carga y una cuarta parte tensión. Para la próxima: el criterio tiene que poder refutar el título.

Qué permite comprender: entre 15 y 35 °C y descargando despacio, ignorar la temperatura cuesta un 1,5 %. No justifica añadir ese término al modelo.
Qué no es legítimo concluir: nada por debajo de 15 °C, donde el frío puede pesar mucho más; ni con descargas rápidas; ni para otras químicas; ni para cargar en frío. Es una sola celda, con una descarga por temperatura: no se conoce la repetibilidad, y los saltos de 0,2 a 0,5 % pueden estar dentro del error del ensayo. La superficie de la celda estuvo unos 1 °C por encima de la cámara.
Qué pregunta abre: un garaje a 0 °C. Hace falta otra fuente con medidas entre −10 y 10 °C.

**Control con el análisis de los autores**, abierto después de publicar lo anterior en `a7c661b`. Su capacidad en Ah y la nuestra difieren 0,008 Ah, un 0,003 %, en las cinco temperaturas. Comprueba nuestra integración, no la repetibilidad del ensayo: parten de las mismas series.

---
# Parte 7 · ¿y a 5 °C? Predicción antes de tener los datos

Registrada el 2027-01-01. La parte 6 deja sin validar todo lo que hay por debajo de 15 °C. Fuente: [Catenaro y Onori (2021)](https://doi.org/10.17632/kxsbr4x3j2.2), Stanford, CC BY 4.0. Celdas pequeñas LFP y NMC descargadas a 5, 25 y 35 °C. Solo se han leído la ficha y los nombres. Ocho archivos, lista y huellas en `celda-frio/ensayos-5C.json`. Los debe bajar una persona.

Descargas completas a C/20, lenta como en una casa, y a 1C, rápida. Una muestra por química. Energía entregada hasta la tensión mínima del ensayo.

| Predicción | Se cumple si |
|---|---|
| C1 · LFP despacio | A C/20, a 5 °C entrega como mucho un 5 % menos que a 25 °C |
| C2 · LFP deprisa | A 1C pierde al menos el doble, en proporción, que a C/20 |
| C3 · química | A 1C, LFP pierde más que NMC |
| C4 · decisión | Si C1 falla, el modelo de Génesis necesita temperatura por debajo de 15 °C. Si se cumple, no para una casa |

Cada título puede salir falso con su criterio: es la corrección que pedía T3. Mi pronóstico: C1 y C2 se cumplen; C3 es dudosa.
Límite conocido: celdas de 2,5 a 5 Ah, no de 280. El calor propio y la relación entre tamaño y superficie son otros.

---
# Parte 8 · ¿cuánta energía deja de dar una batería LFP a 0 °C? Antes de bajar los resultados

Registrada el 2027-01-01. C1–C4 de la parte 7 siguen pendientes y sin cambios: esta es **otra pregunta**, no su sustituta. Hay acceso directo y no hace falta ninguna persona.

Fuente: [Ruffa y De Capua (2026)](https://doi.org/10.5281/zenodo.23372521), CC BY 4.0. Dos celdas LFP 26650 de 2,3 Ah en serie. Leído: README, protocolo de ensayo, nombres y fechas. El índice de metadatos contiene resultados y solo se han mirado las columnas de nombre, tipo y temperatura de la cámara.

Por qué no TEMPEST (Zenodo 15773220 y 15228104): su ficha dice celdas «LIC» sin declarar la química. Ese nombre suele usarse para condensadores de ion-litio. Queda descartada por el criterio de química declarada, sin abrirla.

**Problema y control.** Cada temperatura usó un par de celdas distinto. Por eso no se comparan directamente: cada par se divide entre su propia descarga de referencia, siempre a 25 °C y 1C. `R = energía por pulsos a T / energía de referencia a 25 °C del mismo par`. Lo que se juzga es `R(0) / R(25)`.

Se usa la referencia `after_10` de cada par y los tres ciclos completos siguientes, no los primeros: los autores avisan de que la primera referencia a 25 °C es anómala. Lista cerrada en `celda-cero/seleccion.json`. Energía: integral de tensión por corriente en cada archivo. Debe coincidir con el contador del aparato en un 1 %, o ese archivo no se juzga.

| Predicción | Se cumple si |
|---|---|
| F1 · el frío quita energía | A 0 °C entrega al menos un 5 % menos que a 25 °C |
| F2 · no es un derrumbe | Entrega como mucho un 25 % menos |
| F3 · se pierde más por tensión que por carga | La carga, en Ah, cae menos de la mitad que la energía, en proporción |
| F4 · ida y vuelta | La eficiencia de un ciclo completo baja 5 puntos o más a 0 °C |
| F5 · se repite | En cada temperatura, los tres ciclos difieren un 3 % o menos entre sí |

Si falla F5, F1–F4 quedan sin veredicto. Los 12 °C se enseñan sin juzgar: ese par no tiene referencia.
Mi pronóstico: un 15 % menos de energía. F3 es la más dudosa.
Decisión: si la pérdida pasa del 10 %, el apagón de Génesis gana un caso «batería a 0 °C».
Límite conocido: las descargas son a 2C, unas ocho veces más rápidas que una noche en casa, con 30 min de reposo entre pulsos. Despacio, el frío suele quitar menos. Son dos celdas pequeñas y sin equilibrar; no una batería de 280 Ah.

---
# Resultado de la parte 2 · 21 baterías domésticas reales

Evaluado una sola vez el 2027-01-01, con los 21 sistemas procesados y publicados antes en `58059b3`. 21,12 GB verificados; en Git quedan resúmenes y huellas. `baterias/juzgar.js --corregido`, `baterias/evidencia.json`.

| | Medido | Veredicto |
|---|---|---|
| P1 · rendimiento, sin inversor | Mediana 92,4 %, 21 sistemas | **Se cumple, con reservas** |
| P2 · capacidad constante | Mediana −10,7 % entre la primera y la última prueba, 13 sistemas, de 2 a 5,4 años | **Falla** |
| P3 · autonomía | Error mediano 14,9 %, 17 sistemas | **Falla** |

**P1, con reservas.** En 14 de los 21 sistemas los amperios hora no cuadran: el sensor es dudoso según el control registrado. Con los siete limpios la mediana es 95,2 %, al borde del límite de 95,25. Y sin inversor no valida el 95 % por sentido de la casa.

**P2.** 12 de 13 perdieron capacidad. La excepción, la 17, sube un 4,6 %.

**P3.** El envejecimiento no explica todo el fallo. Varias pruebas empezaron a plena potencia y siguieron despacio, o al revés, y mi previsión usaba solo la primera hora. En la batería 4 eso da un error del 169 %. La regla no era buena para consumos variables. El veredicto no cambia.

## Modelo corregido: rechazado

Con los impares, `a` = 2,4 % al año. Evaluado una vez en los seis pares:

| | Resultado | Veredicto |
|---|---|---|
| Q1 | Error mediano 5,3 %; sin arreglo, 12,5 % | **Falla**: el límite era 5 % |
| Q2 | Mejora en 5 de 6 | Se cumple |
| Q3 | Autonomía: 12,6 % frente a 16,2 % | Se cumple |
| Q4 | 92,1 % frente a 94,3 % | Se cumple |

Según la regla escrita antes, **no entra en Génesis**. Falla por 0,3 puntos y aun así falla; no se prueba otra curva sobre estas baterías. Tampoco vuelve el modelo constante: está refutado. Hasta tener baterías independientes, Génesis debe enseñar el envejecimiento como un intervalo y no como un número.

Exploración, sin conclusión. Pérdida mediana al año: LMO 2,7 % (5), NMC 2,3 % (4), LFP 2,9 % (4, de +1,6 a −8,0).

Qué permite comprender: una batería de casa a los pocos años ya no guarda lo del primer día. En el apagón de Génesis, un 20 % menos de capacidad dejaba un 27 % más de energía sin servir.
No es legítimo concluir: que una química envejece mejor que otra, ni cuánto perderá una batería nueva.
Qué pregunta abre: ¿sirve el 2,4 % al año en baterías que no haya visto nadie aquí?

---
# Resultado de la parte 8 · LFP a 0 °C: sin veredicto

Calculado después de publicar los criterios en `4b94b80`. Un fallo de programa, detectado con datos inventados, se corrigió antes de traer ningún resultado; los criterios no cambiaron. 21 ensayos con huella correcta, leídos sueltos dentro de ZIP de 524 MB.

**F5 falla:** a 0 °C un ciclo se aparta y el reparto es del 4,3 %, por encima del 3 % fijado. Por eso F1 a F4 quedan **sin veredicto**. No se quita el ciclo raro.

Lo medido, como descripción: a 0 °C, un 22 % menos de energía que a 25 °C y un 11 % menos de carga, cada par frente a su referencia. El par de 12 °C dio 12,18 Wh y el de 25 °C unos 12,83, sin control entre pares. El ciclo completo devolvió un 66 % a 0 °C y un 85 % a 25 °C.

# Parte 8 b · la misma pregunta con ciclos que nadie ha abierto

Registrada el 2027-01-01 conociendo lo anterior: por eso usa **otros ciclos** de los mismos pares. Ahora la dispersión entra en el juicio en vez de bloquearlo. Son todas las descargas posteriores a la referencia `after_20` y anteriores a `after_30`: siete a 0 °C y diez a 25 °C. Lista en `celda-cero/seleccion-b.json`. Cada una se divide entre la media de las dos referencias de su par.

| Predicción | Se cumple si |
|---|---|
| G1 · separación | La mejor descarga a 0 °C entrega menos que la peor a 25 °C |
| G2 · tamaño | La mediana a 0 °C queda entre un 15 y un 30 % por debajo de la mediana a 25 °C |
| G3 · tensión y carga | La carga cae menos de la mitad que la energía, en proporción. Antes salió justo por debajo: puede fallar |
| G4 · decisión | La pérdida mediana supera el 10 %: el apagón de Génesis gana un caso «batería a 0 °C» |

Límite nuevo: son las mismas celdas. Confirma que se repite, no que valga para otras.

## Resultado de la parte 8 b

Calculado después de publicar los criterios en `4b5c55a`. 17 descargas nuevas y cuatro referencias, todas con huella correcta. `celda-cero/resumen-b.json`.

| | Medido | Veredicto |
|---|---|---|
| G1 | A 0 °C, del 68 al 76 % de la referencia; a 25 °C, del 95 al 96 % | Se cumple |
| G2 | Mediana: **21 % menos de energía** a 0 °C | Se cumple |
| G3 | La carga cae un 11,0 %, más de la mitad del 21,4 % | **Falla**, por poco |
| G4 | 21 % supera el 10 % | Se cumple |

G3: se pierde casi lo mismo por carga que por tensión. Mi idea de que mandaba la tensión queda refutada.
Las tres últimas descargas a 0 °C dan menos que las cuatro primeras, 68–71 % frente a 76 %, y la referencia de ese par bajó un 3 % durante la campaña. Puede haber desgaste además de frío: no se ha estudiado.

**Llevado al apagón**, como simulación: con un 21 % menos de capacidad, en febrero y con un 30 % guardado, lo imprescindible aguanta 50 h en vez de 64. En enero, 30 en vez de 40. En julio no cambia nada. No incluye que cargar en frío cuesta más: aquí el ciclo completo devolvió un 66 % a 0 °C y un 85 % a 25 °C.

Qué permite hacer: preguntar en Génesis qué pasa si la batería está en un garaje helado.
Límite: celdas de 2,3 Ah a 2C. En una casa se descarga más despacio y suele perderse menos; es un caso duro, no un pronóstico.
Qué pregunta abre: ¿cuánto se pierde a 0 °C descargando despacio, a C/5 o C/10?

---
# Parte 9 · el frío a ritmo de casa, y LFP frente a NMC

Registrada el 2027-01-01. Responde a la pregunta que abrió la parte 8 b y a algo parecido a C3, **sin sustituir a C1–C4**: otras celdas y otras velocidades.

Fuente: [Knap y otros (2025)](https://doi.org/10.5281/zenodo.17349276), CC BY 4.0. Celdas 18650: LFP de 1,8 Ah y NMC de 3,5 Ah, **dos de cada una**. Carga siempre a 25 °C; descarga a 25, 0, −10 °C y menos, a 0,3, 1, 1,6, 2,2 y 3C. Leído: README e índice de nombres. Ningún resultado. El lector se escribirá mirando solo las hojas de unidades y de configuración.

Ventaja sobre la parte 8: las **mismas celdas** se miden a todas las temperaturas. Cada una es su propio control.

Energía: integral de tensión por corriente desde el inicio de la descarga hasta la tensión mínima programada. `Pérdida = 1 − E(T) / E(25 °C)`, de la misma celda y a la misma velocidad. Se cruza con la energía que da el aparato: más de un 1 % de diferencia, no se juzga. Una descarga que acabe por temperatura máxima y no por tensión se excluye y se dice.

| Predicción | Se cumple si |
|---|---|
| J1 · despacio se pierde menos | A 0 °C, las dos celdas LFP pierden menos a 0,3C que a 1C |
| J2 · tamaño a ritmo lento | A 0 °C y 0,3C, LFP pierde un 15 % o menos, media de las dos |
| J3 · química | A 0 °C y 0,3C, las dos LFP pierden más que las dos NMC |
| J4 · bajo cero | A −10 °C y 0,3C, LFP pierde al menos 1,5 veces lo que a 0 °C |
| J5 · réplica de la parte 8 | A 0 °C y 2,2C, LFP pierde entre un 11 y un 31 %: el 21 % medido en otras celdas, ± 10 puntos |

Si falta un archivo o no cuadra, la predicción afectada queda sin veredicto.
Mi pronóstico: un 10 % a 0 °C y 0,3C. J3 es la más dudosa.
Decisión: la ficha «batería a 0 °C» usará como inicio la pérdida a 0,3C, la más parecida a una casa. El 21 % quedará como caso duro. Se hará salga lo que salga.

### Precisión añadida antes de calcular

Vistas las hojas de configuración de los 84 archivos, ningún resultado. Los ensayos a 25 °C se hicieron en abril de 2025, **en otro aparato y en otros canales** que los de frío: 3 y 4 frente a 5 y 6 en LFP; 1 y 2 frente a 7 y 8 en NMC. Nada dice qué celda es cuál. Retiro por tanto «cada una es su propio control»: está supuesto, no comprobado.

Regla: se emparejan por orden, 3–5 y 4–6, 1–7 y 2–8. Se repite con las parejas cruzadas. **Si un veredicto cambia al cruzarlas, queda sin veredicto.** El 0,3C real es 0,6 A en LFP, 0,33C, y 1,2 A en NMC, 0,34C. La descarga se reconoce por la corriente programada, que debe ser la misma a 25 °C y en frío.

## Resultado de la parte 9

Calculado después de publicar los criterios en `48f9b1e` y la precisión en `c116550`. 84 archivos leídos, 60 descargas. La energía coincide con la del aparato. Cruzar las parejas no cambia ningún veredicto. `celda-despacio/resumen.json`.

Energía perdida respecto a 25 °C, celda a celda:

| | 0,3C | 1C | 2,4C |
|---|---|---|---|
| LFP a 0 °C | 23 y 17 % | 27 y 22 % | 21 y 17 % |
| LFP a −10 °C | 40 y 31 % | 42 y 34 % | una no arrancó |
| NMC a 0 °C | 11 y 11 % | 11 y 11 % | sin pareja a 25 °C |
| NMC a −10 °C | 16 y 17 % | 16 y 17 % | sin pareja a 25 °C |

| | Veredicto |
|---|---|
| J1 · despacio se pierde menos que a 1C | Se cumple en las dos LFP |
| J2 · LFP pierde un 15 % o menos a 0,3C | **Falla**: 20 % |
| J3 · LFP pierde más que NMC | Se cumple: 17 % o más frente a 11 % |
| J4 · a −10 °C, 1,5 veces más | Se cumple: 1,8 veces |
| J5 · réplica de la parte 8 | Se cumple: 19 % frente a 21 % |

**Corrijo la parte 8 b.** Allí escribí que despacio «suele perderse menos» y que el 21 % era un caso duro. Para LFP no: a 0,3C se pierde un 20 %, casi lo mismo. Mi pronóstico del 10 % era la mitad de lo medido.
En LFP, 1C pierde más que 2,4C. La celda subió hasta 20–24 °C a 2,4C y solo a 3–4 °C a 0,3C: encaja con que se calienta sola, pero no lo he probado.
A −10 °C y 2,4C, una de las dos LFP cayó al mínimo en cinco segundos; la otra dio 4,0 Wh.

Qué permite hacer: elegir en Génesis LFP o NMC, a 0 o a −10 °C, y ver qué cambia en el apagón. En febrero, con un 30 % guardado, lo imprescindible aguanta 64 h templada, 55 con NMC a 0 °C, 51 con LFP a 0 °C y 43 con LFP a −10 °C.
Límites: dos celdas por química y un solo modelo de cada una. No se sabe qué celda de 25 °C corresponde a cada una de frío, y las dos LFP difieren 6 puntos en frío. NMC y LFP son de marcas distintas: no basta para hablar de toda la química. No es una recomendación de compra.
Qué pregunta abre: ¿cuánto se enfría de verdad una batería de casa, grande y aislada, durante un corte?

---
# Parte 10 · ¿guardar la batería siempre llena la desgasta?

Registrada el 2027-01-01. Génesis enseña que guardar energía ayuda en un apagón. Falta decir cuánto cuesta guardarla.

**Error mío, antes de empezar.** Buscando el archivo «léeme» de [Geisbauer y otros (2022)](https://doi.org/10.5281/zenodo.6685365), mi filtro aceptó todos los `.txt` y abrió los resultados completos. Esa fuente ya no sirve para una prueba a ciegas. Queda como exploración en `celda-guardada/exploracion.json`: a 60 °C y 120 días, las LFP llenas perdieron un 15 %, a media carga un 3 % y casi vacías nada. Son temperaturas extremas.

**Confirmación con otra fuente**: [Kuzhiyil y otros, WMG (2024)](https://doi.org/10.5281/zenodo.14577286), CC BY 4.0. Celdas comerciales LG M50 de 5 Ah, NMC, guardadas a 0, 25 y 45 °C con 13 niveles de carga, unos dos años. Leído: descripción, índice, nombres y el programa de un ensayo, sin capacidades ni duraciones.

Capacidad de un ensayo: amperios hora de la primera descarga completa, de 4,05 V o más a 2,51 V o menos, a una corriente mediana de 1,6 a 1,8 A. `Pérdida = 1 − última / primera`, **misma celda**. Tres celdas por condición. Solo revisiones normales, «RPT»:

| | Carga guardada | Primera | Última |
|---|---|---|---|
| 25 °C | 30 % | 26-02-2020 | 18-02-2022 |
| 25 °C | 50 % | 07-03-2020 | 25-02-2022, y 07-04-2021 |
| 25 °C | 90 y 95 % | 07-03-2020 | 21-02-2022 |
| 25 °C | 100 %, celdas 616 a 618 | 26-02-2020 | 26-04-2021 |
| 45 °C | 50 y 95 % | 26-02-2020 | 18-02-2022 |

| Predicción | Se cumple si |
|---|---|
| K1 · llena se gasta más | A 25 °C y dos años, las tres celdas al 95 % pierden más que las tres al 50 % |
| K2 · también al 100 % | A 25 °C y unos 14 meses, las tres al 100 % pierden más que las tres al 50 % |
| K3 · el calor pesa más | Al 50 %, a 45 °C se pierde al menos el doble que a 25 °C, medianas |
| K4 · quieta se gasta menos que en casa | A 25 °C y 95 %, mediana de 2,4 % al año o menos: lo medido en las 21 baterías domésticas |
| K5 · el coste es asumible | A 25 °C y dos años, 95 % frente a 50 %: 5 puntos de diferencia o menos, medianas |

Si falta la descarga de una celda, la condición se queda con las demás y se dice; con menos de dos, sin veredicto.
Mi pronóstico a dos años y 25 °C: un 3 % al 50 % y un 5 % al 95 %. K2 es la más dudosa: a 14 meses la diferencia puede ser menor que la variación entre celdas.
Decisión: la ficha para personas enseñará las dos cosas juntas, lo que se gana en un apagón y lo que se pierde al año, salga lo que salga.
Límites ya conocidos: una sola marca, NMC y sin uso. Muchas baterías de casa son LFP. Parte de la pérdida al guardar una celda es reversible y este método no la separa.

## Resultado de la parte 10

Calculado después de publicar los criterios en `54ffe05`. Hubo dos arreglos del programa antes de ver ningún número: el nombre de una carpeta, y las filas de borde, que llegan sin contador. 45 ensayos leídos de 2.340. `celda-guardada/resumen.json`.

| Guardada a | Tiempo | Capacidad perdida, celda a celda |
|---|---|---|
| 25 °C, 30 % | 2 años | 4,4 · 4,2 · 4,2 % |
| 25 °C, 50 % | 2 años | 4,4 · 4,6 · 4,7 % |
| 25 °C, 90 % | 2 años | 5,4 · 5,3 · 5,6 % |
| 25 °C, 95 % | 2 años | 5,4 · 5,2 %; la tercera, excluida |
| 25 °C, 100 % | 425 días | 3,3 · 3,3 · 3,1 % |
| 25 °C, 50 % | 396 días | 2,6 · 2,9 · 2,9 % |
| 45 °C, 50 % | 2 años | 9,6 · 9,5 · 9,7 % |
| 45 °C, 95 % | 2 años | 9,9 · 15,5 · 9,6 % |

| | Veredicto |
|---|---|
| K1 · llena se gasta más | Se cumple, con dos celdas al 95 % |
| K2 · también al 100 % | Se cumple el criterio, **pero no se sostiene** |
| K3 · el calor pesa más | Se cumple: 2,1 veces |
| K4 · 2,4 % al año o menos | **Falla**: 2,7 % |
| K5 · el coste es asumible | Se cumple: 0,7 puntos en dos años |

**Error de método en K2.** Comparé 425 días con 396 sin corregirlo. Por día transcurrido, la celda al 100 % que menos perdió queda por debajo de la que más perdió al 50 %. No demuestra una diferencia.
La celda 724 empezó su primera descarga por debajo de 4,05 V y el criterio la excluye. No lo he cambiado.
K4: una celda quieta a 25 °C perdió algo más al año que el 2,4 % de las baterías domésticas. No significa que usarla la cuide: son otras celdas, otro método, y aquí cada revisión añadió descargas completas.

Qué permite comprender: para estas celdas, tener la batería preparada para un apagón costó poco. **El sitio importa más que el nivel de carga**: a 45 °C se perdió el doble que a 25.
Qué no es legítimo concluir: nada sobre LFP. En la exploración a 60 °C, las LFP llenas perdieron un 15 % en cuatro meses y a media carga un 3 %: allí sí pesaba. Tampoco nada sobre seguridad ni sobre más de dos años. Una celda a 45 °C y 95 % perdió un 15,5 %: la dispersión con calor es grande y son tres celdas.
Qué pregunta abre: ¿una LFP llena a 25 °C se comporta como estas NMC, o como las LFP a 60 °C?

---
# Parte 11 · los apagones de Génesis, en cien casas reales

Registrada el 2027-01-01. Todo lo que Génesis dice sobre apagones sale de una casa supuesta. Necesidad: saber si vale en casas de verdad.

Fuente: [Sturmberg y Shaw (2025)](https://doi.org/10.5281/zenodo.14885589), programa NextGen de Canberra, CC BY 4.0. Cien viviendas con sol y batería, 2018, cada 5 minutos: consumo, sol, potencia y energía guardada en la batería. Leído: descripción, cabecera y tres marcas de tiempo de un archivo, y de esa misma casa el tamaño de su batería, 6,4 kWh. Ningún otro valor.

**Cómo.** Se usa el motor de reserva que ya está en Génesis, sin cambiarlo, con datos horarios medidos. Un corte de 72 h al día, que empieza a la hora `(7 × día) mod 24`, hora UTC+10. La batería empieza con lo que **de verdad tenía** esa casa en ese momento. Su tamaño y su potencia son los del archivo. Siguen siendo supuestos: 95 % de eficiencia por sentido, 40 % de consumo imprescindible, que la instalación pueda funcionar sin red, y que la familia gaste lo mismo durante el corte.

| | Inicio | Durante el corte |
|---|---|---|
| A | Lo que tenía | Atiende todo |
| B | Lo que tenía | Por debajo del 30 %, solo lo imprescindible |
| C | Lo que tenía, pero nunca menos del 30 % | Igual que B |

Medida: horas hasta que falla por primera vez lo imprescindible; 72 si no falla. Por casa, media de sus cortes.

| Predicción | Se cumple si |
|---|---|
| V1 · sin preparar nada, poco | En A, la mediana de las casas de su corte mediano es menor de 24 h hasta que falte algo |
| V2 · repartir ayuda | B supera a A en el 90 % de las casas o más |
| V3 · la casa supuesta exagera o no | La mejora de B sobre A, mediana de las casas, está entre el 26 y el 78 %. En la supuesta, febrero, 42 → 64 h: 52 % |
| V4 · guardar siempre un 30 % | C añade a B 3 horas o más, mediana de las casas |
| V5 · invierno | En B, junio a agosto aguanta menos que enero, febrero y diciembre en el 90 % de las casas o más |

Casa excluida si tiene menos del 95 % de las horas, batería sin tamaño, consumo negativo en más del 1 % de lecturas, o energía guardada fuera de −5 a 105 % del tamaño en más del 1 %. Un corte con una hora sin datos no se usa. Con menos de 60 casas, sin veredicto.
Mi pronóstico: V1, unas 8 horas. V3 fallará por abajo: muchas casas vacían la batería cada noche y el corte las pilla sin nada que repartir. V4 es la que más importa para una familia.
Decisión: si V3 falla, la ficha de apagones dirá cuánto da en casas reales junto a lo que da en la supuesta.

## Primer cálculo de la parte 11: no vale

Calculado con las cien casas: V1, V2 y V3 pasaban; V4 y V5 fallaban. Pero daba **0 kWh de sol en todas**. En el archivo la generación es negativa y mi programa la leía como cero. Había simulado cien casas sin placas. Se conserva en `cien-casas/resumen-invalido-sin-sol.json`. No se cita como resultado.

Las pruebas no lo vieron porque inventé los datos con el signo que yo suponía. Debí comprobar el signo antes de juzgar.

Corrección, escrita antes de repetir y con aquel resultado ya visto:
1. La generación es el valor cambiado de signo. Comprobado: el máximo cae entre las 10 y las 13 h en UTC+10, en 20 casas de 20. Una casa con generación del signo contrario queda excluida.
2. Una lectura del 30 de octubre marca el doble de energía guardada en 49 casas. Sospeché un cambio de batería: falso, es un dato suelto. No se toca; las exclusiones ya la toleran.

Los criterios V1–V5 no cambian.

## Resultado de la parte 11

Repetido después de publicar la corrección, `8b09aa2`. Cien casas de cien, 36.300 cortes simulados sobre consumo y sol medidos. `cien-casas/resumen.json`.

| | Obtenido | |
|---|---|---|
| V1 · sin preparar nada, poco | A las 9 h falta algo, mediana | Se cumple |
| V2 · repartir ayuda | En 100 casas de 100 | Se cumple |
| V3 · la casa supuesta no desentona | Mejora del 41 %, mediana. Supuesta: 52 % | Se cumple |
| V4 · guardar siempre un 30 % | Añade 1,0 h, no 3 | **Falla** |
| V5 · invierno | Aguanta menos en 93 de 100 | Se cumple |

Me equivoqué en V3, que daba por perdida, y en V4, que llamé la más importante para una familia.

Lo imprescindible aguanta, mediana de las casas: 24 h sin repartir y 35 h repartiendo. Entre casas hay mucha diferencia: de 14 a 57 h en las 80 centrales. **En invierno, 11 h; en verano, 47 h.**

Descriptivo, sin predicción previa (`curva.json`): con la batería **siempre llena**, 40 h en vez de 35. Las reservas intermedias quedan entre las dos.
En una casa, guardar el 30 % resta 0,3 h: con el 30 % justo, el motor da una hora más de consumo completo. Es un detalle del motor, no de la casa.

Qué permite comprender: el número de la casa supuesta, 64 h en febrero, es optimista para casas como estas. Su mejora relativa sí se parece.
Qué no es legítimo concluir: que esas casas aguantaran cortes. Son consumos y soles medidos con un corte simulado encima, en Canberra, y con un 40 % imprescindible que es supuesto.
Qué pregunta abre: si la batería llena ayuda poco en invierno, ¿qué ayuda más? Parte 15.

---
# Parte 12 · el aire de una habitación con gente dentro

Registrada el 2027-01-01. Necesidad: A va a construir hábitats y su primera pregunta es cuánto sube el CO₂ en un cuarto cerrado. Antes de enseñarlo hay que saber si el modelo sencillo acierta en habitaciones de verdad.

Fuente: [Andersen y otros, Aalborg (2024)](https://doi.org/10.5281/zenodo.10761326), CC BY 4.0. Dieciséis habitaciones de cinco pisos daneses, siete días de enero de 2023, cada 15 minutos: CO₂, si había alguien según un diario, y superficie. Leído: descripción y nombres de columnas. Ningún valor.

**Modelo.** Una caja de aire bien mezclado: `dC/dt = E·ocupada − n·(C − 420)`. `E`, en ppm por hora, es lo que añade la gente; `n`, las veces por hora que se renueva el aire. Los dos se ajustan en cada habitación con las primeras 72 horas. Después se predicen los días restantes **sin volver a mirar el CO₂**: solo el primer valor y el diario. Búsqueda en rejilla: `n` de 0,05 a 5, 60 valores en escala logarítmica, y el `E` de 0 o más que mejor ajusta. Paso de 15 minutos con solución exacta.

Comparaciones: la media de las 72 primeras horas, y su media por hora del día.

| Predicción | Se cumple si |
|---|---|
| X1 · acierta | Error típico (RMSE) mediano de las habitaciones de 200 ppm o menos |
| X2 · mejor que la media | Gana en tres de cada cuatro habitaciones o más |
| X3 · mejor que la rutina | Gana a la media por hora del día en más de la mitad |
| X4 · emisión creíble | En tres de cada cuatro dormitorios o más, `E × volumen` está entre 8 y 60 L/h |
| X5 · los dormitorios se cargan | En el dormitorio mediano, más de la mitad del tiempo ocupado del periodo de prueba pasa de 1.000 ppm |

X4: un adulto de 30 a 40 años emite 0,0029 a 0,0037 L/s a 1 met, de 10 a 13 L/h, según [Persily y de Jonge](https://tsapps.nist.gov/publication/get_pdf.cfm?pub_id=922955), tablas de la versión de Healthy Buildings 2017. El intervalo cubre de una persona dormida a cuatro. Altura supuesta: 2,5 m.
X5: 1.000 ppm no es un límite de salud. [ASHRAE](https://www.ashrae.org/file%20library/technical%20resources/technical%20faqs/tc-04.03-faq-35.docx) aclara que sus normas no fijan ninguno; aquí solo indica que el aire se renueva poco.

Habitación válida: al menos 24 cuartos de hora ocupados en el ajuste y 24 en la prueba, y menos de un 5 % de huecos. Con menos de 10 habitaciones válidas, o de 4 dormitorios para X4 y X5, sin veredicto.
Límites ya conocidos: el diario dice si hay alguien, no cuántos; las puertas y ventanas no constan; el aire pasa de una habitación a otra.
Mi pronóstico: X2 se cumple, X3 es la dudosa: la rutina de una familia predice mucho.
Decisión: si X1 y X2 se cumplen, B entrega a A este motor para el hábitat con su error real. Si no, se entrega el fallo y se explica qué falta.

## Resultado de la parte 12

Calculado después de publicar criterios, `ffd265c`, y programa, `70c2937`. 16 habitaciones, 12 válidas, 5 dormitorios. `aire/resumen.json`.

| | Medido | Veredicto |
|---|---|---|
| X1 · error de 200 ppm o menos | 99 ppm | Se cumple, **pero no significa nada**: la media sola también acierta a menos de 100 en la mitad |
| X2 · mejor que la media en el 75 % | 67 % | **Falla** |
| X3 · mejor que la rutina en la mitad | 25 % | **Falla** |
| X4 · emisión creíble | 1 de 5 dormitorios | **Falla** |
| X5 · los dormitorios se cargan | 0 % del tiempo ocupado por encima de 1.000 ppm | **Falla** |

**Por qué falla.** En 10 de 12 habitaciones el ajuste se va al límite inferior, 0,05 renovaciones por hora, y la gente emitiría 1 a 5 L/h, imposible para un adulto. Lo que se acumula en una habitación se reparte por el piso. No es una caja cerrada.
En el dormitorio 13, el que más se cargó, el modelo da valores creíbles, 0,9 renovaciones y 32 L/h, y mejora a la media: 292 ppm de error frente a 441. Es un caso, elegido al ver el resultado: no prueba nada.
**Error mío en X1**: no lo comparé con lo que hace un adivino sencillo. Un umbral solo, sin comparación, no mide mérito.

Exploración posterior, con el piso entero como una caja, `aire/exploracion-piso.json`: gana a la media en los cinco pisos, pero por poco. La emisión sube a 2–10 L/h por habitación ocupada. Ayuda y no basta.

Qué permite comprender: saber si hay alguien no basta para predecir el aire de un cuarto con puertas abiertas. Hace falta saber cuánta gente hay y qué está abierto.
Decisión: el motor **no se entrega como validado**. A puede usar la ecuación en un hábitat cerrado rotulándola «física conocida, sin contrastar».
Qué pregunta abre: ¿acierta si se sabe cuántas personas hay y si las ventanas están cerradas?

---
# Parte 13 · el aire de un aula, contando a la gente

Registrada el 2027-01-01. La parte 12 falló y dejó una pregunta: ¿acierta el modelo si se sabe cuántas personas hay y qué está abierto?

Fuente: [Marín y otros (2025)](https://doi.org/10.5281/zenodo.14621677), CC BY 4.0. Aulas de escuelas y universidades catalanas, 2021 y 2022, cada minuto: CO₂, personas contadas y ventilación: ninguna, por un lado, cruzada o mecánica. 55 sesiones. He leído las columnas de **diseño**: fechas, aula, ventilación, personas mínimas y máximas, y huecos. Ningún valor de CO₂.

**Modelo.** `dC/dt = e·personas − n·(C − 420)`, con un `n` por tipo de ventilación. Se ajusta con el primer 60 % de la sesión y se predice el 40 % final a partir de su primer valor, sin volver a mirar el CO₂. `n` de 0,1 a 30 por hora, 50 valores logarítmicos; `e`, de 0 o más, por mínimos cuadrados.

Limpieza fijada ya: CO₂ como media de los sensores C1 y C2 que tengan valor. Ventilación o personas en blanco: se copia el último valor conocido, o el siguiente si es el principio. De cada sesión, el tramo más largo sin saltos de más de 5 minutos. Hay sesiones repetidas con otro nombre: mismo comienzo y mismo número de filas cuenta una vez. También cuentan una vez los dos sensores de la misma clase y día cuando comparten aula y hora.
Sesión válida: 60 filas o más, menos de un 10 % de huecos de CO₂, 5 personas o más en algún momento, y como mucho un 20 % del final con una ventilación no vista al principio; esas filas usan la media de los `n` ajustados.

Adivinos: la media del primer 60 %, y el último valor visto, repetido.

| Predicción | Se cumple si |
|---|---|
| Y1 · mejor que la media | Gana en tres de cada cuatro sesiones o más |
| Y2 · mejor que repetir el último valor | Gana en el 60 % o más |
| Y3 · contar importa | El mismo modelo con personas contadas gana al que solo sabe si hay alguien, en el 60 % o más |
| Y4 · cruzada renueva más que por un lado | En tres de cada cuatro sesiones o más con 15 minutos o más de cada una, ajustando la sesión entera |
| Y5 · acierta | Error mediano menor de 150 ppm **y** menor que el de los dos adivinos |

Con menos de 15 sesiones válidas, sin veredicto; Y4 necesita 8.
Mi pronóstico: Y1 y Y4 se cumplen; Y2 es la dudosa, porque en media hora el aire cambia poco.
Decisión: si se cumplen Y1, Y2 y Y5, el motor se entrega a A para el hábitat con su error medido. Si no, se entrega solo lo que haya quedado en pie.

## Resultado de la parte 13

Calculado después de publicar criterios, `d423ffe`, y programa, `8fe3cbf`. 55 sesiones, 51 distintas, 40 válidas. `aire/resumen-aulas.json`.

| | Medido | Veredicto |
|---|---|---|
| Y1 · mejor que la media | 58 % de las sesiones | **Falla**, pedía 75 |
| Y2 · mejor que el último valor | 55 % | **Falla**, pedía 60 |
| Y3 · contar importa | 48 % | **Falla** |
| Y4 · cruzada renueva más | 11 de 15, 73 % | **Falla**, por una sesión |
| Y5 · acierta | 67 ppm, frente a 87 y 118 | Se cumple |

Mi explicación de la parte 12 era incompleta. Dije que faltaba contar a la gente; contarla no mejoró la predicción.
**Dato roto.** Una sesión trae lecturas de hasta 713.000 ppm, imposibles. Mi limpieza no lo preveía. Se queda en el juicio; quitarla no cambia ningún veredicto.

Qué puede estar pasando, sin probarlo: «por un lado» no dice cuánto se abre ni el viento que hace, y con media hora estable repetir el último valor es difícil de ganar. En varios ajustes las renovaciones se van al borde de la rejilla: los datos no bastan para separar gente y aire.

Qué permite comprender: esta ecuación, muy usada, no predice bien un aula concreta con los datos que alguien suele tener. **Para saber cómo está el aire de un cuarto, medirlo es mejor que calcularlo.**
Decisión: el motor no se entrega como validado. En un hábitat **sellado**, sin renovación, el CO₂ sí es una suma: litros emitidos entre volumen. Eso es conservación de masa, no un ajuste, y es lo que A puede usar.
Qué pregunta abre: ¿se puede estimar la renovación mirando solo cómo baja el CO₂ cuando se va la gente?

---
# Parte 14 · guardar llena una batería LFP de las de casa

Registrada el 2027-01-01. Responde a la pregunta que dejó abierta la parte 10: ¿una LFP llena se comporta como aquellas NMC?

Fuente: [Yagci, Richter, Behmann y Bessler](https://doi.org/10.5281/zenodo.22939281), datos del [artículo de 2025](https://doi.org/10.1016/j.est.2025.116774), CC BY 4.0. Doce celdas LFP de 180 Ah para almacenamiento estacionario, unos 850 días. Dos por condición: guardadas al 100 o al 75 %, y otras con 1.500 ciclos completos, a 35 y a 50 °C.
Leído: resumen del artículo, índice, etiquetas de celda y cabeceras. **El resumen ya dice** que a 50 °C se perdió más que a 35, y una energía de activación de 37,3 kJ/mol: no lo predigo. No dice qué pasó con la carga. Ninguna capacidad vista.

Capacidad: descarga a corriente constante de la tabla de los autores, `max_CC_DIS`. `Pérdida = 1 − última revisión / revisión 0`, misma celda. Si con `max_CCCV_DIS`, la descarga total, cambia un veredicto, queda sin veredicto.

| Predicción | Se cumple si |
|---|---|
| L1 · llena se gasta más, 35 °C | Las dos al 100 % pierden más que las dos al 75 % |
| L2 · y a 50 °C | Lo mismo |
| L3 · el coste es asumible | A 35 °C, 100 % frente a 75 %: 5 puntos o menos en 850 días, medias |
| L4 · aguanta más que la NMC | Llevada de 35 a 25 °C con los 37,3 kJ/mol de los autores, la LFP llena pierde menos al año que el 2,7 % de la NMC al 95 % |
| L5 · usarla gasta más que guardarla | A 35 °C, las dos de 1.500 ciclos pierden más que las dos guardadas al 100 % |

Mi pronóstico: a 35 °C, un 6 % llena y un 5 % al 75 %. L2 es la más segura por la exploración a 60 °C.
Decisión: la ficha «¿tener la batería siempre llena la desgasta?» añadirá la LFP con su resultado, salga lo que salga.
Límites ya conocidos: dos celdas por condición, 35 °C como mínimo, 75 % como nivel más bajo, una marca.

## Resultado de la parte 14

Calculado después de publicar criterios, `45c40d1`, y programa, `ec3f23a`. Tabla de capacidades de los autores; las medidas originales no se han reprocesado. `celda-guardada-lfp/resumen.json`.

Capacidad perdida en unos 850 días, celda a celda:

| | 35 °C | 50 °C |
|---|---|---|
| Guardada al 100 % | 5,2 · 1,8 % | 9,1 · 8,5 % |
| Guardada al 75 % | 4,4 · 3,8 % | 8,2 · 10,3 % |
| 1.500 ciclos completos | 4,4 · 5,3 % | 16,2 · 16,1 % |

| | Veredicto |
|---|---|
| L1 · llena se gasta más, 35 °C | **Falla** |
| L2 · y a 50 °C | **Falla**: era la que daba por más segura |
| L3 · el coste es asumible | Se cumple: llena perdió 0,6 puntos **menos** de media |
| L4 · aguanta más que la NMC | Se cumple: 0,9 % al año frente a 2,7 % |
| L5 · usarla gasta más que guardarla, 35 °C | Sin veredicto: cambia según cómo se mida la capacidad |

Me fie de la exploración a 60 °C, que comparaba 100 con 50 %, y no se repite aquí entre 100 y 75 %. Pueden influir la temperatura, el fabricante o que 75 % ya sea alto. No lo sé.
L4 traslada de 35 a 25 °C con una fórmula, no con una medida, y las marcas y los ensayos son distintos.
Las dos celdas al 100 % y 35 °C difieren 3,4 puntos entre sí, más que cualquier efecto de la carga: con dos celdas solo se vería un efecto grande.

Qué permite comprender, junto con la parte 10: en dos tipos de celda comercial, **no aparece un castigo grande por tener la batería llena** para un apagón. El calor sí castiga en las dos.
Qué no es legítimo concluir: que convenga tenerla siempre al 100 %. El fabricante conoce su batería; esto son cuatro celdas LFP guardadas llenas.
Qué pregunta abre: a 50 °C, usarla la gastó casi el doble que guardarla. ¿Y a 25?

### Control con las medidas originales, regla fijada antes de mirar las demás

Integré la corriente de las dos celdas guardadas llenas a 35 °C. La revisión 0 coincide con la tabla: 196,375 y 196,379 Ah. **La última no**: la tabla da 186,1 y 189,6 Ah; el ensayo original a 50 A da 183,7 y 185,8. Tampoco coincide con su ensayo a 18 A. No sé de dónde salen esos números de la tabla.

Regla para las doce celdas, escrita con solo esas dos vistas: capacidad a corriente constante de la **última** descarga completa, a 45–60 A, del archivo de formación y del archivo `Checkup_1500cycles`. Se repiten los cinco criterios. Si uno cambia respecto a la tabla, queda sin veredicto, y los números que se enseñan pasan a ser los de las medidas originales.

### Resultado del control: doce celdas, medidas originales

La revisión 0 coincide con la tabla en las doce. La última no coincide en ninguna: la tabla da entre 2 y 12 Ah de más. No sé por qué. A las celdas de 50 °C el archivo se llama `Capacity_check`, no `Checkup_1500cycles`: ajusté el nombre, no la regla.

| Perdido según las medidas originales | 35 °C | 50 °C |
|---|---|---|
| Guardada al 100 % | 6,4 · 3,8 % | 12,2 · 10,7 % |
| Guardada al 75 % | 5,4 · 5,2 % | 11,0 · 13,3 % |
| 1.500 ciclos completos | 7,6 · 8,8 % | 21,3 · 22,2 % |

L1 y L2 siguen fallando; L3 y L4 se siguen cumpliendo, con 1,35 % al año en vez de 0,9. L5 se cumple aquí y quedaba sin veredicto con la tabla: por la regla, **sigue sin veredicto**. La ficha pasa a usar estos números.

---
# Parte 15 · en invierno, ¿qué alarga más un apagón?

Registrada el 2027-01-01, con la parte 11 ya vista: no es ciega para el caso de partida. No he calculado ningún caso con otro consumo imprescindible, ni con ahorro desde el principio, ni la batería llena solo en invierno.
Mismas cien casas, mismos cortes, mismo motor. Junio, julio y agosto.

Partida: lo que la batería tenía, 40 % imprescindible, y ahorrar solo por debajo del 30 %.

| Cambio | Qué es |
|---|---|
| Llena | La batería empieza al 100 % |
| Mitad | Lo imprescindible es el 20 % del consumo |
| Desde el principio | Solo lo imprescindible desde el primer minuto |

| Predicción | Se cumple si |
|---|---|
| W1 · gastar la mitad gana a tenerla llena | En el 70 % de las casas o más, «Mitad» da más horas que «Llena» |
| W2 · ahorrar tarde cuesta poco | «Desde el principio» añade menos de 3 h a la partida, mediana de las casas |
| W3 · las tres juntas pasan la noche y el día | 24 h o más, mediana de las casas |

Mi pronóstico: W1 con un 80 %. W2 se cumple, porque en invierno el corte suele pillarla ya casi vacía. W3, por poco.
Decisión: una ficha nueva dejará mover las tres cosas y verá el resultado en las cien casas.

## Resultado de la parte 15

Calculado después de publicar criterios, `d90498e`, y programa, `a57f220`. La partida reproduce la parte 11 casa a casa. `cien-casas/ayuda.json`.

Horas que aguanta lo imprescindible en invierno, mediana de las cien casas:

| | Horas |
|---|---|
| Partida | 11 |
| Batería llena | 18 |
| Gastar la mitad en lo imprescindible | 20 |
| Solo lo imprescindible desde el primer minuto | 21 |
| Las tres juntas | 68 |

| | Veredicto |
|---|---|
| W1 · gastar la mitad gana a tenerla llena | Se cumple: en 74 casas de 100 |
| W2 · ahorrar tarde cuesta poco | **Falla**: empezar antes suma 6,8 h |
| W3 · las tres juntas pasan la noche y el día | Se cumple con holgura: 68 h |

Descriptivo, sin predicción previa: las dos que no cuestan dinero, gastar la mitad y ahorrar desde el principio, dan juntas 49 h sin llenar la batería.

Me equivoqué en W2 y me quedé muy corto en W3, que esperaba «por poco». Ninguna medida sola llega a un día. Juntas, lo que se gasta cabe en lo que da el sol de invierno, y la batería solo tiene que pasar la noche. Es mi lectura; no la he probado aparte.

Qué permite hacer: comparar medidas antes de gastar dinero. Dos de las tres no cuestan nada.
Qué no es legítimo concluir: que tu casa aguante 68 h. El 20 % imprescindible es un supuesto, no una medida. Muchas instalaciones se apagan sin red. El corte se detiene a las 72 h, así que los valores altos están recortados.
Qué pregunta abre: ¿cuánto es de verdad lo imprescindible en una casa? Hace falta consumo medido por aparato.

---
# Parte 16 · ¿cuánto es de verdad lo imprescindible en una casa?

Registrada el 2027-01-01. Las partes 5, 11 y 15 suponen que lo imprescindible es un 20 o un 40 % del consumo. Nunca lo he medido, y mueve el resultado más que la batería.

Fuente: [REFIT, Murray y otros](https://doi.org/10.5281/zenodo.5063428), CC BY 4.0. Casas británicas, consumo total y nueve aparatos cada 8 segundos. Esta copia trae seis casas de veinte: 1, 2, 3, 4, 5 y 11. La copia no dice qué aparato es cada canal: lo tomo de los metadatos del paquete público NILMTK 0.4.3, sha256 `2c5a04e132c8d8984fa9fa5d1158e1ed245e2b102f67a33414c40516b5d1cd67`. Leído: descripción, una cabecera y esos metadatos. Ningún vatio.

**Frío** = todas las neveras y congeladores de la casa, medidos. **Imprescindible** = frío medido más 0,6 kWh al día **supuestos** para luz, router y teléfonos.
Energía: potencia por tiempo hasta la lectura siguiente; un hueco de más de 60 s no cuenta, ni en el frío ni en el total.
Casa excluida si los nueve aparatos suman más que el total, con margen del 10 % y 20 W, durante más del 5 % del tiempo, o si hay menos de 180 días medidos. Con menos de cuatro casas, sin veredicto.

| Predicción | Se cumple si |
|---|---|
| Z1 · el frío pesa | Entre el 10 y el 25 % del consumo, mediana de las casas |
| Z2 · el 20 % se acerca más que el 40 % | Lo imprescindible es el 30 % o menos, mediana |
| Z3 · el 40 % deja margen | Lo imprescindible es el 40 % o menos en todas las casas |
| Z4 · en invierno la nevera gasta menos | El frío de diciembre a febrero, por día, es menor que el de junio a agosto en todas las casas |

Mi pronóstico: Z1, 16 %. Z2, 22 %. Z3 es la más arriesgada: la casa 4 tiene tres aparatos de frío.
Decisión: si Z2 falla, la ficha `casas-reales` empezará en el 40 %. Si se cumple, seguirá en el 20 %. En los dos casos dirá lo medido.
Límite de entrada: seis casas de un país donde se suele cocinar y calentar con gas. Una casa toda eléctrica gasta más, y la parte imprescindible sale más pequeña.

## Resultado de la parte 16

Calculado después de publicar criterios, `49a7c4c`, y programa, `f750090`. Seis casas de seis, 38 millones de lecturas, de 347 a 585 días medidos. `aparatos/resumen.json`.

| Casa | Consumo, kWh al día | Frío, kWh al día | Imprescindible |
|---|---|---|---|
| 1 | 11,5 | 1,5 | 18 % |
| 2 | 11,1 | 0,9 | 13 % |
| 3 | 16,2 | 2,1 | 17 % |
| 4 | 9,1 | 2,6 | 35 % |
| 5 | 17,9 | 1,4 | 11 % |
| 11 | 10,9 | 0,7 | 12 % |

Z1, 10,6 %: se cumple por muy poco. Z2, 15 %: se cumple. Z3, 35 % como máximo: se cumple. Z4: se cumple en las seis.

Reservas: la casa 11 marca más consumo en verano que en invierno, de 16 a 5 kWh al día. Parece que tiene placas y el medidor las cuenta como gasto: su porcentaje saldría demasiado bajo. No pude leer la ficha original para confirmarlo. Sin la 3 y la 11, la mediana es 16 % y ningún veredicto cambia.
Los 0,6 kWh de luz, router y teléfonos son supuestos. El router de la casa 11, medido, gasta 11,5 W: 0,28 kWh al día. Cabe.

Qué permite comprender: el 20 % que usa Génesis es prudente para estas casas y el 40 % es demasiado. Tres aparatos de frío doblan la parte imprescindible.
Qué no es legítimo concluir: que 2 kWh basten a quien depende de un aparato médico, calefacción eléctrica o bomba de agua.

---
# Parte 17 · solo lo imprescindible, dos semanas de invierno

Registrada el 2027-01-01, **antes de conocer el resultado de la parte 16**, del que toma el consumo. En la parte 15 dije que el sol de invierno basta y la batería solo pasa la noche. Era una lectura sin probar.

Las mismas cien casas, junio a agosto, un corte de 14 días al día, mismo motor. La casa solo atiende lo imprescindible: una cantidad **fija** cada hora, igual a la mediana de las casas de la parte 16, en invierno y en kWh al día. Si la parte 16 queda sin veredicto, esta no se calcula. La batería empieza con lo que tenía.
Por casa: parte de los cortes que llegan a los 14 días sin un solo fallo.

| Predicción | Se cumple si |
|---|---|
| T1 · la mayoría llega | Mediana de las casas: 50 % de los cortes o más |
| T2 · es el sol, no la batería | Con el sol a cero, la mediana de las casas de su corte mediano falla antes de 48 h |
| T3 · empezar llena importa poco | Empezar al 100 % sube T1 menos de 10 puntos |
| T4 · el aparato cuenta poco | Un inversor que gasta 50 W siempre baja T1 menos de 10 puntos |

Mi pronóstico: T1, 80 %. T4 es la que más dudo: 50 W son 1,2 kWh al día.
Decisión: si T1 se cumple, la ficha `casas-reales` podrá decir que, gastando solo lo imprescindible, las placas importan más que llenar la batería. Si falla, dirá cuánto falta.

## Resultado de la parte 17

Calculado después de publicar criterios, `39c94ff`, y programa, `d77ea4c`. Consumo imprescindible: 1,97 kWh al día, de la parte 16. `cien-casas/semanas.json`.

| | Obtenido | |
|---|---|---|
| T1 · la mayoría llega a 14 días | 100 % de los cortes en la casa mediana | Se cumple |
| T2 · es el sol, no la batería | Sin sol, falla a las 26 h | Se cumple |
| T3 · empezar llena importa poco | 0 puntos en la mediana | Se cumple, pero prueba poco |
| T4 · el inversor cuenta poco | Baja 5 puntos, al 96 % | Se cumple |

T3 no podía fallar: la mediana ya estaba en el máximo. En las casas peores sí importa: el percentil 10 pasa del 78 al 100 %.
La peor casa solo llega en el 26 % de los cortes.

Qué permite comprender: el límite no es el tamaño de la batería, sino cuánto se sigue gastando. Con 2 kWh al día, las placas de invierno reponen lo que la noche gasta.
Qué no es legítimo concluir: que valga en otro clima. Canberra tiene inviernos soleados. Con un cielo del norte de Europa puede fallar. Y la instalación tiene que funcionar sin red.
Qué pregunta abre: lo mismo con un invierno más nublado. Parte 18.

---
# Parte 18 · las dos semanas, en un invierno más duro

Registrada el 2027-01-01. Intenta tumbar la parte 17 con el sol que Génesis ya trae: año típico de PVGIS en el norte de Italia, 45° N, 8° E. Ya se usó en los apagones de tres días de enero y febrero, así que no es ciega del todo. No he calculado ningún corte de 14 días con él.

Una sola casa supuesta, con la batería mediana de Canberra, 9,8 kWh, y 1,97 kWh al día imprescindibles. Empieza al 45 %, lo mediano allí. Energía de las placas: irradiancia **horizontal** × potencia × 0,75. Unas placas inclinadas dan más en invierno: el cálculo es pesimista. Un corte de 14 días que empieza cada día de diciembre, enero y febrero, a la hora `(7 × día) mod 24`; al acabar diciembre sigue enero del mismo año típico.

| Predicción | Se cumple si |
|---|---|
| U1 · con 5 kW también llega | 50 % de los cortes o más |
| U2 · y con 3 kW | 90 % de los cortes o más |
| U3 · el inversor sí pesa aquí | Con 50 W siempre encendidos y 3 kW, menos del 90 % |

Mi pronóstico: U1, 95 %. U2, justo en el límite. U3 se cumple.
Decisión: si U1 falla, la ficha quitará la frase de las dos semanas. Si U2 o U3 fallan, se dice en la ficha con qué placas vale.

## Resultado de la parte 18

Calculado después de publicar criterios y programa, `75bf69d`. `cien-casas/nublado.json`. Cortes de 14 días que llegan al final:

| Placas | Sin contar el inversor | Con un inversor de 50 W |
|---|---|---|
| 1 kW | 8 % | 0 % |
| 2 kW | 82 % | 21 % |
| 3 kW | 98 % | 63 % |
| 5 kW | 100 % | 87 % |

U1, U2 y U3 se cumplen. Diciembre y enero dan allí 1,5 kWh por metro cuadrado y día.

Qué permite comprender: la conclusión de la parte 17 aguanta con poco sol si hay 3 kW o más. Pero un aparato que gasta 50 W sin parar consume 1,2 kWh al día, más de la mitad que todo lo imprescindible. En Canberra apenas se notaba.
Qué no es legítimo concluir: que valga para el peor invierno. Es un año **típico**, con meses de años distintos; los extremos no están. Una casa supuesta, sin sombras ni nieve.
Qué pregunta abre: lo mismo con muchos años seguidos de sol y varias ciudades. PVGIS los da gratis, pero esta red no permite su web. Y cuánto gasta de verdad un inversor en espera.

---
# Parte 19 · dos semanas sin red, 18 inviernos y siete ciudades

Registrada el 2027-01-01, antes de bajar ningún dato. La parte 18 usó un año típico, que no trae los inviernos malos.

Fuente: PVGIS 5.3, © Unión Europea, JRC, acceso público. Serie horaria de 2005 a 2023 con la base de satélite que PVGIS elige para cada sitio. Producción de 1 kW de silicio, 35° de inclinación, al sur, 14 % de pérdidas: los valores habituales del servicio. Madrid, Sevilla, Barcelona, Bilbao, París, Londres y Berlín. Para comparar con la parte 18, además, irradiancia horizontal en 45° N, 8° E, con el cálculo de entonces.

Casa, batería, inicio, consumo y horas de corte: los de la parte 18. Un corte de 14 días cada día de diciembre a febrero, de 2005-06 a 2022-23. El 29 de febrero no inicia ninguno. Son 1.620 por ciudad. Una ciudad con alguna hora ausente en invierno queda sin veredicto.

| Predicción | Se cumple si |
|---|---|
| A1 · Mediterráneo | Madrid, Sevilla y Barcelona, 3 kW: 95 % de los cortes o más en las tres |
| A2 · el norte de España | Bilbao, 3 kW: 90 % o más |
| A3 · más arriba no basta | París, Londres y Berlín, 3 kW: menos del 90 % en las tres |
| A4 · el año típico es optimista | En 45° N, 8° E, 18 inviernos dan menos que el 97,8 % de la parte 18 |
| A5 · hay inviernos malos | En Bilbao, el peor invierno queda 15 puntos o más por debajo del invierno mediano |

Todas sin contar el gasto del inversor. Mi pronóstico: A1, 99 %. A2, 93 %, la más dudosa. A3, del 40 al 75 %.
Decisión: una ficha nueva dejará elegir ciudad, placas e inversor. Si A4 se cumple, la ficha de cien casas dejará de citar el 98 %.

**Estado, 2027-01-01:** sin datos. PVGIS redirige a su aviso de «indisponibilidad temporal de los servicios». Daniel ya autorizó su web en la red. Programa probado con datos inventados. Segundo intento a las 07:45 UTC del mismo día: sigue redirigiendo al portal del centro europeo, sin datos. A1 a A5, sin veredicto. Cuando vuelva: `node investigacion/sol/sol.js traer` y `node investigacion/sol/sol.js juzgar ffa91f4`.

---
# Parte 20 · cuánto gasta un inversor por estar encendido

Registrada el 2027-01-01. En la parte 18, 50 W supuestos hundían el resultado. ¿Son 50?

Fuente: inversores ensayados en laboratorio para la Comisión de Energía de California, tabla Sandia, tal como la distribuye el paquete público `pvlib` 0.16.2, sha256 `717e028713e63231329fbe3191ac50a358091c1001fc95a3561c8ba5e5a69ea3`. Leído: cabecera, unidades y cuántos hay de cada tipo. Ningún valor.
`Pso`: potencia que gasta el propio inversor para funcionar. `Pnt`: la que gasta de noche, parado. Se usan los de 2 a 8 kW. Los modelos repetidos a varias tensiones cuentan una vez, con su media.

| Predicción | Se cumple si |
|---|---|
| N1 · 50 W es creíble | Mediana de `Pso` entre 20 y 60 W |
| N2 · parado gasta poco | Mediana de `Pnt` de 5 W o menos |
| N3 · en un corte pesa | Parte 18, 3 kW de placas y la mediana de `Pso` todo el día: menos del 90 % de los cortes |
| N4 · elegir bien lo arregla | Lo mismo con el percentil 10 de `Pso`: 90 % o más |

Mi pronóstico: N1, 35 W. N3 se cumple por poco.
Límite conocido: son inversores conectados a la red. Uno que funciona sin red y con batería puede gastar más. En un corte da servicio de noche, así que le aplico `Pso` las 24 horas.

## Resultado de la parte 20

768 modelos de 2 a 8 kW. `inversores/resumen.json`.

| | Obtenido | |
|---|---|---|
| N1 · 50 W es creíble | Mediana 29 W; de 18 a 51 en los ocho de cada diez centrales | Se cumple |
| N2 · parado gasta poco | 1,2 W | Se cumple |
| N3 · en un corte pesa | 78 % de los cortes, frente al 98 % sin contarlo | Se cumple |
| N4 · elegir bien lo arregla | 93 % con uno de 18 W | Se cumple |

Los 50 W de la parte 18 eran un caso malo, no el normal.
Qué permite hacer: mirar ese número en la ficha técnica. Entre un inversor de 18 W y uno de 50 hay 0,8 kWh al día, lo mismo que gastan al día todos los aparatos de frío de la casa medida que menos gasta (0,73).
Qué no es legítimo concluir: que valga para el tuyo. Son aparatos conectados a la red, ensayados hasta 2019. Muchos no funcionan sin ella.

---
# Parte 21 · el motor de apagones, contra apagones de verdad

Registrada el 2027-01-01. Todo lo que Génesis dice de apagones es un corte simulado. Esta es la primera prueba con cortes reales.

Fuente: [Lin y otros](https://doi.org/10.5281/zenodo.24679133), CC BY 4.0. Dos instalaciones de Myanmar con 50 kW de placas y baterías de 82 y 123 kWh, seis meses, cada 5 minutos. Leído: el README, las cabeceras y dos marcas de tiempo por archivo. Ningún valor de potencia ni de carga.

**Corte real:** como lo definen los autores, mediana de la tensión de las tres fases de red por debajo de 180 V, o frecuencia fuera de 45–55 Hz. Sin tensión, estado desconocido. Un corte es una racha de lecturas sin red; un hueco de más de 15 minutos o una lectura con red lo termina. Cuentan los de 2 horas o más.
**Antes de juzgar** compruebo signo y unidades solo en lecturas **con** red: placas + batería + red debe parecerse al consumo.

**Motor:** el mismo `reserva.js`, sin cambiar. Recibe la carga inicial de la batería, el sol (`DC Power PV1` a `PV4`) y el consumo medidos. Capacidad nominal, 95 % por sentido, sin gasto propio del inversor. Predice la carga al final del corte.

| Predicción | Se cumple si, en las dos instalaciones |
|---|---|
| R1 · acierta casi siempre | Error mediano de 5 puntos de carga o menos |
| R2 · sin grandes fallos | El 90 % de los cortes, 10 puntos o menos |
| R3 · sirve para algo | Gana a decir «la carga no cambia» en el 80 % de los cortes o más |
| R4 · es optimista | La mediana de previsto menos medido es mayor que cero |
| R5 · el gasto del aparato lo explica | Ajustando un gasto fijo del inversor con el primer tercio de los cortes, el error mediano en el resto baja un 20 % o más |

Con menos de 20 cortes, esa instalación queda sin veredicto.
Mi pronóstico: R1, 4 puntos. R2 falla. R4 y R5 se cumplen.
Decisión: si R1 o R3 fallan, las fichas de apagones dirán que el motor no acertó con cortes reales. Si R4 y R5 se cumplen, el gasto del inversor pasará a ser un control visible.

## Resultado de la parte 21

Programa y comprobación de signos en `89d37ef`, antes de mirar ningún corte. 110 cortes reales de 2 horas o más, 4.087 horas; el más largo, 20 días. `cortes-reales/resumen.json`.

| | Instalación 1, 26 cortes | Instalación 2, 84 cortes | |
|---|---|---|---|
| R1 · error mediano | 1,0 puntos | 1,3 puntos | Se cumple |
| R2 · a 10 puntos o menos | 100 % | 99 % | Se cumple |
| R3 · gana a «no cambia» | 96 % | 88 % | Se cumple |
| R4 · es optimista | +0,2 puntos | +1,2 puntos | Se cumple |
| R5 · el gasto del aparato lo explica | Mejora un 26 % con 170 W | No mejora | **Falla** |

Me equivoqué en R2, que daba por perdida, y en R5.
El peor: 12,5 puntos en un corte de cuatro días. En la instalación 2 el error mediano sube desde julio: 1,5 puntos en julio, 3,1 en agosto y 5,4 en los cuatro cortes de septiembre. No sé por qué.

Exploración posterior, para ver si el acierto era un espejismo: cuando el sol llena la batería, el error se borra solo. En 131 bajadas seguidas, sin llenarse ni vaciarse y de 15 puntos o más, el error relativo mediano es del 4 %, y del 9 % en una de cada diez. El acierto se sostiene.
Aparte, con red, lo que entra supera a lo que sale en 0,25 y 0,41 kW: del 0,5 al 0,8 % de la potencia. En los inversores de la parte 20, la mediana es el 0,7 %.

Qué permite comprender: las cuentas de batería de Génesis funcionan en cortes de verdad. Es la primera comprobación externa de ese motor.
Qué no es legítimo concluir: que acierte cuánto dura la luz. Recibió el sol y el consumo **medidos**. Ninguna batería bajó del 14 %, así que el momento de quedarse sin luz sigue sin probar. La carga «medida» es la que calcula el aparato. Son dos instalaciones de 50 kW, no casas.
Qué pregunta abre: predecir un corte **sin** conocer el sol ni el consumo que vendrán, que es lo que necesita una familia.

---
# Parte 22 · predecir la batería sin saber el sol que hará

Registrada el 2027-01-01, con la parte 21 ya vista. He visto sus cortes y errores, pero ninguna predicción hecha sin conocer el futuro.

Mismos datos, instalación 2: la 1 no tiene cortes de 12 horas. En cada corte de 12 horas o más se predice desde el principio y cada 12 horas mientras dure, si quedan por delante 12 o 24 horas del mismo corte. Solo se usan lecturas **anteriores** al momento de predecir.

**Método.** Siete futuros posibles: el sol y el consumo de cada uno de los 7 días anteriores, hora a hora, tal como fueron. Cada uno pasa por el motor de la parte 21. Predicción: la mediana de los siete. Rango: del menor al mayor. El consumo solo se toma de lecturas sin red, que es cuando la casa depende de la batería. Un día con menos de 20 horas útiles no se usa; con menos de 5 días no se predice.
Rivales: «la carga no cambia» y «la misma carga que ayer a esa hora».

| Predicción | Se cumple si |
|---|---|
| F1 · a 12 horas | Error mediano de 10 puntos o menos |
| F2 · a 24 horas | 15 puntos o menos |
| F3 · sirve para algo | A 12 horas, su error mediano es un 20 % menor, o más, que el del mejor rival |
| F4 · el rango es honesto | A 12 horas, la carga real cae dentro en el 70 % de los casos o más |
| F5 · avisa | Cuando el rango a 24 horas baja del 30 %, en la mitad de los casos o más la carga real baja del 40 % en esas horas |

Con menos de 50 predicciones, o de 10 avisos para F5, sin veredicto. Las predicciones de un mismo corte se parecen entre sí: no son independientes.
Mi pronóstico: F1, 8 puntos. F3 es la más dudosa: «como ayer» es un rival duro. F4, 75 %.
Decisión: si F1, F3 y F4 se cumplen, Génesis podrá ofrecer «¿llegarás a mañana?» con tus propios datos. Si no, dirá que no sabe.

## Resultado de la parte 22

243 predicciones a 12 horas y 189 a 24, en la instalación 2. Programa fijado en un commit anterior al cálculo. `cortes-reales/prever.json`.

| | Obtenido | |
|---|---|---|
| F1 · a 12 horas | 5,8 puntos de error mediano | Se cumple |
| F2 · a 24 horas | 8,1 puntos | Se cumple |
| F3 · sirve para algo | 18 % mejor que «la carga no cambia», que falla por 7 puntos | **Falla**, pedía 20 |
| F4 · el rango es honesto | La carga real cae dentro el 69 % de las veces | **Falla**, pedía 70 |
| F5 · avisa | 4 de 31 avisos eran ciertos, 13 % | **Falla**, pedía la mitad |

F1 y F2 solos engañan: en esta instalación la batería cambia poco, y no predecir nada ya acierta bastante.
Los avisos son lo peor. De 7 bajadas reales por debajo del 40 %, se le escaparon 3, y dio 27 falsas alarmas.
Decisión, según lo registrado: Génesis **no** ofrece «¿llegarás a mañana?». No ajusto el método con estos datos: ya los he visto.
Qué permite comprender: el motor no es lo que limita. Con el sol y el consumo conocidos erraba en 1 punto; sin conocerlos, en 6 a las 12 horas.
Qué pregunta abre: si una previsión del tiempo mejora a «los siete días anteriores». Hace falta otra instalación, sin mirar.

