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

# Adenda 2 · temperatura por capas, antes de calcular

Registrada el 2027-01-01, sin haber ejecutado el modelo. **No es una predicción a ciegas**: las temperaturas de 1, 6 y 24 h ya se conocen por la adenda 1. Por eso no se ajusta ningún número y se escriben antes los criterios.

Motivo: el criterio D falló. Hasta 13,7 °C entre arriba y abajo.

Depósito: el de Fan y Furbo (2009). Pérdidas medidas de tapa, pared y fondo por separado, ecuaciones 1 a 3 del artículo, evaluadas con la temperatura de cada capa. Ambiente 23,2 °C. Diez capas iguales, como en el artículo.

| Hipótesis | Modelo |
|---|---|
| L0 | Temperatura uniforme con las mismas pérdidas. Referencia |
| L1 | Cada capa pierde su calor. Solo hay conducción en el agua y mezcla cuando queda agua fría sobre caliente |
| L2 | L1 y, además, el enfriamiento baja pegado a la pared con la fracción publicada `a = 0,25·Gr^−0,60` (ecuación 12), con Gr en K/m y a ≤ 1 |

**Aviso de dependencia:** la ecuación 12 se ajustó a simulaciones CFD de este mismo depósito. Que L2 acierte aquí es coherencia, no validación. Hace falta otro depósito.

| Criterio | Se cumple si |
|---|---|
| E1 · L1 basta | Arriba y abajo a 1, 6 y 24 h, los seis valores, con error ≤ 2,3 °C, el máximo que declara el CFD del artículo |
| E2 · L2 basta | Lo mismo con L2 |
| E3 · L2 mejora | El error máximo de L2 es menor que el de L0 y el de L1 |
| E4 · salto | L2 da a 24 h una diferencia arriba-abajo de 13,7 ± 3 °C |

Controles, que deben cumplirse para aceptar cualquier resultado: balance de energía con residuo relativo ≤ 1e-9; una sola capa igual a L0 (≤ 0,01 °C); paso de tiempo a la mitad cambia ≤ 0,02 °C; con ambiente igual al agua no cambia nada; L1 con 20 y 40 capas cambia ≤ 0,5 °C arriba.

Mi pronóstico: E1 falla abajo; E2 dudoso, porque la capa más baja mide 17 cm y el sensor está «en el fondo mismo».

Sensibilidades que se publicarán salga lo que salga: a ≤ 0,7; 20 y 40 capas con `a` repartida por capa (`a^(10/N)`); pared de acero de 3 mm, que es un supuesto porque el artículo no da el espesor; ambiente ±1,5 °C.

## Resultado de la adenda 2

Calculado el 2027-01-01 con `node termica/capas.contraste.js`, después de publicar los criterios en el commit `577f0ea`. Nada se ha ajustado.

| Modelo | 1 h, abajo / arriba | 6 h | 24 h | Error máximo |
|---|---|---|---|---|
| Medido | 74,5 / 79,3 °C | 65,6 / 76,5 °C | 52,7 / 66,4 °C | |
| L0 uniforme | 79,16 | 75,17 | 63,07 | 10,37 °C |
| L1 conducción y mezcla | 77,99 / 79,29 | 69,35 / 75,87 | 50,55 / 65,15 | 3,75 °C |
| L2 con ecuación 12 | 77,74 / 79,54 | 68,98 / 76,25 | 50,09 / 65,64 | 3,38 °C |

| Criterio | Veredicto |
|---|---|
| E1 · L1 basta | **Falla**: 3,75 °C, abajo a las 6 h |
| E2 · L2 basta | **Falla**: 3,38 °C, abajo a las 6 h |
| E3 · L2 mejora | Se cumple, pero sobre L1 solo gana 0,37 °C |
| E4 · salto de 13,7 ± 3 °C | Se cumple: 15,55 °C |
| Los cinco controles | Se cumplen |

Lectura:

- **Arriba acierta.** Error máximo de L2 0,76 °C, frente a 3,33 °C del modelo uniforme. Con las seis sensibilidades no pasa de 1,15 °C.
- **Abajo no se puede usar.** Con 10, 20 y 40 capas da 50,1, 45,8 y 43,6 °C a 24 h; medido, 52,7 °C. Repartir la ecuación 12 por capas no la hace independiente de la malla.
- Una pared de acero de 3 mm, supuesta, sube el fondo a 54,4 °C a 24 h y empeora las 6 h. El calor que baja por el metal importa y el artículo no da su espesor.
- La mezcla por sí sola explica casi toda la mejora. La ecuación 12 añade poco en este depósito.

Uso permitido: explorar cuánto dura caliente el agua de arriba. No sustituye a `termica/modelo.js` ni entra en los veredictos del equipo. Falta contrastarlo en un depósito distinto, con espesor de pared conocido.

# Adenda 3 · medir la fuga con un termómetro, antes de programarlo

Registrada el 2027-01-01. Objetivo: estimar la fuga real (W/K) de un depósito con dos lecturas de temperatura, sin calefacción ni consumo de agua entre ellas. Es el dato que más cambia las conclusiones y solo se obtiene midiendo.

Método: la sonda suele estar arriba. Se busca la fuga con la que el modelo por capas L2 da la lectura final de la capa superior. El reparto entre tapa, pared y fondo no se conoce, así que se prueban tres: por superficie, con un 40 % por arriba y con un 40 % por abajo. El resultado es un **intervalo**, no un número solo.

Contraste con Fan y Furbo (2009): se dan al método solo el volumen, las medidas, el ambiente y las lecturas de arriba, 80 → 76,5 °C a 6 h y 80 → 66,4 °C a 24 h. No se le da la pérdida medida ni su reparto.

| Criterio | Se cumple si |
|---|---|
| M1 | La fuga estimada con el reparto por superficie se desvía ≤ 10 % de la medida, a 6 y a 24 h |
| M2 | El intervalo contiene la medida en los dos casos |
| M3 | A 24 h el método mejora al de temperatura uniforme |

Referencia: `K = 2,4 + 0,00198·t` a la temperatura media de arriba en el periodo. Incertidumbres de entrada: termómetro ±0,5 °C por lectura, ambiente ±1 °C, volumen ±5 %, combinadas en cuadratura.
**No es a ciegas:** ya se sabe que L2 acierta arriba a 0,8 °C en este mismo depósito. Es una prueba de que el método invierte bien, no de que funcione en otros depósitos.
Reglas de uso: se rechaza si el agua baja menos de 2 °C, si acaba por debajo del ambiente o si pasan más de 7 días. Nunca se llama «validado».

## Resultado de la adenda 3

Calculado después de publicar los criterios en `5ca2a09`. Código en `termica/fuga.js`; nada se ajustó al ver el resultado.

| Lecturas de arriba | Medida | Estimada, por superficie | Intervalo | Temperatura uniforme |
|---|---:|---:|---|---:|
| 80 → 76,5 °C en 6 h | 2,555 W/K | 2,232 (−12,7 %) | 1,49 a 3,96 | 1,83 (−28,6 %) |
| 80 → 66,4 °C en 24 h | 2,545 W/K | 2,177 (−14,5 %) | 1,83 a 3,60 | 1,96 (−22,8 %) |

| Criterio | Veredicto |
|---|---|
| M1 · desviación ≤ 10 % | **Falla** en los dos casos |
| M2 · el intervalo contiene la medida | Se cumple |
| M3 · mejora al método uniforme | Se cumple |

Lectura: se queda corto porque ese depósito pierde más por el fondo de lo que le toca por superficie. Una sonda arriba no lo ve. Por eso el panel da el **intervalo** como respuesta y el valor central en segundo lugar. Aun así basta para descartar el depósito ideal del laboratorio, 1,44 W/K, que queda fuera de ambos intervalos. Falta probarlo en otro depósito.

---
# Adenda 4 · termo de 150 L con 66 sondas, predicción antes de abrir

Registrada el 2027-01-01. Fuente: [Mendeley Data ddmv4w434g](https://data.mendeley.com/datasets/ddmv4w434g/1), van Schalkwyk, Engelbrecht y Booysen, CC BY 4.0. Solo leídos la ficha y los nombres de archivo. Son medidas originales, con ambiente controlado: **vale más que la serie de 150 L digitalizada** que estaba pendiente.

**Bloqueo:** la descarga pide una comprobación anti-robots. No se elude. Una persona puede bajar cuatro archivos, unos 57 MB: `Dataset descriptions.xlsx`, `Sensor references.png`, `Exp3_2-CoolDown_Init50_Amb20.csv` y `CoolDownData.csv`. Huellas esperadas en `fuentes.json`.

El termo es horizontal y la geometría de `termica/modelo.js` es vertical: no se predice la fuga desde las dimensiones. Se prueba lo que no depende de la forma, que un solo número de fuga basta para todo el enfriamiento. La fuga se mide en el **primer tercio** de la serie, sin calentador ni consumo, y se predice el resto sin tocar nada.

| Predicción | Se cumple si |
|---|---|
| W1 · temperatura media | Error máximo de 1,5 °C en los dos tercios finales |
| W2 · un solo número de fuga | La fuga medida en el último tercio difiere menos del 10 % de la del primero |
| W3 · temperatura uniforme | La diferencia entre la sonda más alta y la más baja no pasa de 3 °C en ningún momento |
| W4 · medir con un termómetro | `termica/fuga.js`, con una sola sonda alta y las lecturas del primer tercio, da un intervalo que contiene la fuga media de las 66 |

La media se hace por volumen de agua a cada altura, no contando sondas. Mi pronóstico: W1 y W4 se cumplen; W2 es dudosa, porque la pérdida crece con la temperatura; W3 falla.

---
# Adenda 5 · concreción de la adenda 4, con los archivos abiertos solo en su estructura

Registrada el 2027-01-01, antes de ver ninguna temperatura del agua. Recibidos los cuatro archivos; huellas correctas. Solo se han mirado descripciones, plano de sondas, cabeceras, fechas, estados y validez de las lecturas. **W1 a W4 no cambian.** Lo que los archivos obligan a decidir:

1. **Un solo experimento, no dos.** `CoolDownData.csv` es la primera mitad de `Exp3_2-CoolDown_Init50_Amb20.csv`: 1.194.501 lecturas iguales y 10 distintas en las mismas filas. Se juzga con `Exp3_2`, que es el completo: 68.981 filas, 191,6 h. El otro no cuenta como réplica.
2. **No hay 66 sondas útiles.** Los buses 2 a 6 no dieron lectura. El bus 1 muere en la fila 35.301. Quedan el bus 0 vertical, nueve alturas, y el bus 7, ocho sondas a una misma altura. La media usa **solo el bus 0**, para que no cambie al morir el 1. Buses 1 y 7 sirven para comprobar si un extremo representa a todo el termo.
3. **Peso por altura.** Cilindro horizontal: cada sonda del bus 0 representa una franja de un noveno del diámetro, con el área de su segmento circular. Las alturas exactas no se publican: se supone el reparto uniforme. Sensibilidad: sondas extremas pegadas a la pared.
4. **Lecturas.** Válida si es un número bien escrito entre −50 y 85 °C. −127, vacíos y textos como `-127.000127.000` se descartan y se cuentan. Nada se rellena. Mediana cada 10 min; un tramo sin las nueve alturas no se juzga. Falta casi todo entre las filas 35.500 y 35.762, unos 44 min.
5. **Tiempo.** `Exp3_2` trae minutos y cuatro saltos de un día de ida y vuelta en una sola fila: se corrigen con la fila vecina.
6. **Ambiente.** Media de las dos sondas de la cámara, variable en el tiempo. En los huecos, recta entre vecinos.
7. **Fuga.** `k = (T inicial − T final) / ∫(T − ambiente) dt` en el primer tercio. El resto se predice con `dT/dt = −k (T − ambiente)` desde la temperatura media al acabar ese tercio. En W/K se multiplica por la capacidad de 150 L de agua, sin contar el acero.
8. **W3.** Sonda 0 menos sonda 8 del bus 0, en valor absoluto, en cada tramo de 10 min.
9. **W4.** «La fuga media de las 66» pasa a ser la del bus 0 ponderado. Entradas que daría una persona: sonda 0 al empezar y al acabar el tercio, ambiente medio, 150 L y diámetro de 45 cm, **supuesto** porque no está publicado. Se enseña también con 40 y 50 cm.

Control añadido, sin veredicto: prever con una recta, alargando el ritmo del primer tercio. Si la ley de enfriamiento no mejora a la recta, acertar W1 no probaría nada.

Limitación conocida: 59 registros de caudal de pocos mL con la válvula cerrada, todos en la segunda mitad. Se suman y se publican; no se corrige nada.

## Resultado de las adendas 4 y 5 · termo real de 150 L

Calculado una vez el 2027-01-01, después de publicar el método en `823fa70`. `node investigacion/termo-150/juzgar.js archivo.csv`. Números en `termo-150/resumen.json`.

Un termo horizontal de 150 L, sin calentador ni consumo, se enfría de 49,4 a 23,4 °C durante 191,6 h en una cámara a 20 °C. **Medidas reales.** La fuga se saca de las primeras 63,9 h: 2,01 W/K. El resto se predice.

| Predicción | Resultado | Veredicto |
|---|---|---|
| W1 · error máximo de 1,5 °C en los dos tercios finales | 0,32 °C, a las 98,6 h; 0,19 °C al final | Se cumple |
| W2 · la fuga del último tercio difiere menos del 10 % | −2,3 %: 1,96 frente a 2,01 W/K | Se cumple |
| W3 · menos de 3 °C entre arriba y abajo | 5,6 °C al empezar; 0,5 °C al final | **Falla** |
| W4 · el intervalo de un solo termómetro contiene la fuga | 1,92 a 3,49 W/K contiene 2,01 | Se cumple, **cerca del borde** |

Cambiar el reparto de pesos por altura no cambia ningún veredicto. Con diámetros de 40 y 50 cm tampoco.

Lo que limita este resultado:

- Un termo y un enfriamiento. `CoolDownData.csv` es copia de la primera mitad, no una réplica.
- La media sale de una sola columna de nueve sondas, cerca de un extremo. La columna vecina marca 0,42 °C más de media. Una hilera de ocho sondas a la misma altura difiere hasta 1,1 °C.
- La fuga en W/K supone 150 L exactos y no cuenta el acero. W1 y W2 no dependen de eso.
- El control con una recta era demasiado fácil de ganar: yerra 20 °C porque baja del ambiente. No añade apoyo.
- El caudalímetro marcó 1,05 L en total con la válvula cerrada. No se corrigió.
- El valor central de W4 se pasa un 13 %. En el depósito vertical de 2009 se quedaba corto un 13–15 %. El error cambia de signo: el valor central no es fiable, el intervalo sí ha contenido lo medido las tres veces.

Qué permite comprender: para saber cuánta energía pierde un termo en reposo basta **un número medido**, y con él se prevé su temperatura media durante días. Para saber a qué temperatura sale el agua por arriba, no basta: al principio hay capas.
Qué no es legítimo concluir: que valga con consumo de agua, con el calentador encendido o en cualquier termo.
Qué pregunta abre: ¿basta una noche con un termómetro de cocina? Adenda 6.

---
# Adenda 6 · ¿cuánto hay que esperar para medir la fuga en casa? Antes de calcular

Registrada el 2027-01-01. Misma serie, **ya vista**: es exploración con criterios, no una prueba independiente. Solo se conocen los números de arriba; no se ha calculado ninguna ventana.

Se aplica `termica/fuga.js` sin cambios, con la sonda 0 del bus 0, 150 L y 45 cm, a ventanas que empiezan cada 6 h y duran 8, 12 o 24 h, dentro de las primeras 120 h. La verdad es la fuga del primer tercio, 2,01 W/K.

| Criterio | Se cumple si |
|---|---|
| N1 | Con 12 h, el intervalo contiene la fuga en al menos el 90 % de las ventanas que el método acepta |
| N2 | Con 12 h, el error mediano del valor central es del 15 % o menos |
| N3 | Con 24 h el error mediano es menor que con 8 h |
| N4 | Empezar en las primeras 12 h da una fuga más alta que empezar después, con ventanas de 12 h |

Mi pronóstico: N1, N3 y N4 se cumplen; N2 es dudosa. Si N4 se cumple, el panel debe decir que se espere unas horas tras calentar.

## Resultado de la adenda 6

Calculado el 2027-01-01, después de publicar los criterios en `075455e`. `node investigacion/termo-150/noches.js archivo.csv`; las 55 ventanas, en `termo-150/noches.json`.

| Duración | Aceptadas | El intervalo contiene 2,01 W/K | Error mediano del valor central |
|---|---:|---:|---:|
| 8 h | 5 de 19 | 4 de 5 | 22 % |
| 12 h | 10 de 19 | 9 de 10 | 14 % |
| 24 h | 17 de 17 | 16 de 17 | 6 % |

N1 a N4 se cumplen; **N1 y N2 por muy poco**: 90 % justo y 14,4 % frente al límite de 15.

Las tres ventanas que fallan son las que empiezan al apagar el calentador. A 12 h, esa da 3,23 W/K, un 61 % de más. Comprobado después, como exploración: en esas horas la media del agua pierde a ritmo casi normal, de 2,0 a 2,3 W/K, mientras la diferencia entre arriba y abajo baja de 5,6 a 2,8 °C en 6 h. **No pierde más: la sonda alta baja porque se mezclan las capas.** El método supone que el agua empieza uniforme, y recién calentada no lo está.

Qué permite hacer: el panel «Mide en tu casa» pide ahora esperar unas 6 h. Con 24 h el error baja a menos de la mitad que con 12.
Límites: las ventanas se solapan, no son pruebas independientes; es un solo termo y las 6 h dependen de él. Las ventanas de 8 h casi nunca sirven: el agua baja menos de 2 °C.
Qué pregunta abre: si corregir el reparto inicial de temperaturas basta para que el modelo por capas acierte desde la primera hora. Adenda 7.

---
# Adenda 7 · ¿predice la factura de un termo? Antes de tener los datos

Registrada el 2027-01-01. Otros cinco ensayos del mismo termo, con calentador y termostato. **Nadie en esta sesión los ha visto**: solo sus nombres, que dicen ambiente y consigna. Lista y huellas en `termo-150/ensayos.json`.

Es una prueba independiente de verdad: la fuga, 2,009 W/K, y la capacidad, 619,6 kJ/K, salen del **enfriamiento** y no se tocan. Con ellas se predice la **electricidad** al calentar y al mantener.

`E = C · (T final − T inicial) + fuga · ∫(T − ambiente) dt`. T es la media de las nueve sondas del bus 0, con los pesos de la adenda 5. Calentar va del primer al último tramo de 10 min seguido con gasto. Mantener va desde ahí hasta el final del último encendido, para contar ciclos enteros: hacen falta 3 encendidos y 6 h como mínimo.

| Predicción | Se cumple si |
|---|---|
| H1 · calentar | La electricidad prevista se desvía 5 % o menos de la medida en cada ensayo |
| H2 · mantener | La potencia media prevista se desvía 10 % o menos en cada ensayo |
| H3 · el ambiente no cambia la fuga | La fuga deducida a 20, 30 y 40 °C varía menos del 10 % entre la mayor y la menor |
| H4 · solo con la consigna | Mantener 60 °C a 20 °C de ambiente gasta 1,93 kWh al día ± 15 %. A 30 °C, 1,45. A 40 °C, 0,96 |

H4 no usa ninguna sonda: es lo que Génesis diría a alguien que solo conoce su fuga y su termostato.

Mi pronóstico: H1 se queda corta un 2–5 %, porque no cuento el acero ni el aislante; H2 y H3 se cumplen; H4 es dudosa: la consigna no es la temperatura media del agua. Un ensayo sin las nueve sondas o sin ciclos suficientes no se juzga y se dice. No se ajusta la fuga ni la capacidad con estos ensayos, ni aunque fallen.

## Resultado de la adenda 7

Juzgado el 2027-01-01 por B sobre los cinco resúmenes que entregó ChatGPT (`datos/entregas/termo-calentar/`). Cinco huellas comprobadas. Mi ejecución coincide con la suya número a número. Método de transporte revisado y aceptado: solo cambia cómo se leen las fechas, se fijó antes de calcular y no toca las medidas. No he tenido los CSV: que los resúmenes salen de ellos lo certifica esa entrega, no yo.

| | Veredicto | Detalle |
|---|---|---|
| H1 · calentar | **Sin veredicto** | El calentador ya está encendido en la primera lectura. Mi regla pedía un tramo apagado antes |
| H2 · mantener | **Se cumple en 3 de 3 juzgables, solo a 20 °C** | Se queda corta un 8,4, 9,4 y 8,7 %. El límite era 10 |
| H3 · ambiente | **Sin veredicto** | A 30 y 40 °C la columna de potencia es cero en todas las filas, mientras el agua se calienta de 17 a 55 °C. Falta la medida; no es que no gastara |
| H4 · solo consigna | **Falla** | Un ensayo juzgable: 1,93 kWh/día previstos y 3,81 medidos, un 49 % menos |

Lo predicho: H2 cumple, como esperaba, pero los tres errores tienen el mismo signo. No es ruido: **al modelo le falta pérdida**. H4 falla mucho más de lo que dudaba.

### Por qué. Exploración posterior, `termo-150/exploracion-calentar.json`. No es una prueba

1. **H4 estaba mal planteada, y además el modelo se queda corto.** En ese ensayo el primer encendido deja el agua a 64 °C arriba y 24 °C en el fondo. Lo que llamé «mantener» incluía terminar de calentar el fondo: el 43 % de esa electricidad se quedó en el agua. Los 3,81 kWh/día **no son** el gasto diario de mantener 60 °C. El veredicto no se cambia.
2. **En régimen estable**, después de 15 h y contando ciclos enteros, mantener gasta 1,03 kWh/día con consigna de 40 °C y 1,59 con 50 °C. La consigna sola daba 0,96 y 1,45: corta un 6 y un 9 %. A 60 °C no hay ciclos suficientes.
3. **Calentar**, contando la mitad del primer tramo: el modelo se queda corto un 2–4 % en los tres. El contador y la capacidad cuadran; el error de H2 no viene de ahí.
4. **La fuga sube con la temperatura del agua.** Entre encendidos solo hacen falta temperaturas, así que sirven los cinco:

| Sala | Agua, media aprox. | Fuga entre encendidos |
|---|---|---|
| 20 °C | 40 °C | 2,07 W/K |
| 20 °C | 49 °C | 2,20 |
| 20 °C | 58 °C | 2,29 |
| 30 °C | 59 °C | 2,26 |
| 40 °C | 59 °C | 2,25 |

Con el agua igual de caliente, cambiar la sala de 20 a 40 °C la mueve un 2 %. Con la sala igual, pasar el agua de 40 a 58 °C la sube un 11 %. Así, 2,01 W/K, medido mientras el agua bajaba de 49 a 34 °C, no vale a 60 °C.

Qué permite comprender: un solo número basta para un enfriamiento, no para prever la factura a cualquier temperatura. Y nada más calentar, el contador engaña: parte del gasto sigue entrando en el agua fría del fondo.
No es legítimo concluir: cuánto gastará otro termo, ni que la causa sea el aislante. Tampoco es consejo para bajar la consigna: por debajo de 60 °C entra en juego la legionela, que aquí no se estudia.

---
# Adenda 8 · ¿manda la temperatura del agua o la de la sala?

Registrada el 2027-01-01, **antes de abrir** los dos ensayos que la juzgan. Ajuste hecho con los cinco anteriores: `fuga = 2,07 + 0,0115 · (agua − 40)` W/K, con el agua en °C. La sala no entra.

Ensayos: `Exp2_9-HeatingRegulating_Amb40_Init20_Set60.csv` y `Exp2_8-HeatingRegulating_Amb40_Init15_Set50.mat`. Este segundo es el que decide: sala a 40 °C y agua a 50 °C no estaba en el ajuste.

Cálculo: el de `explorar-calentar.js`, punto 4, sin cambios. Caídas de 3 h o más, después de 15 h.

| Predicción | Se cumple si |
|---|---|
| K1 | Con 60 °C y sala a 40 °C, la fuga queda a 5 % o menos de la fórmula |
| K2 | Con 50 °C y sala a 40 °C, también |
| K3 · contra el número único | En los dos, la fórmula se acerca más que 2,01 W/K |
| K4 · contra «manda la sala» | La fuga con agua a 50 °C es menor que con agua a 60 °C, las dos con la sala a 40 °C |

Si falla K2 o K4, la fórmula no sirve fuera de la sala a 20 °C y se retira. Los dos archivos están en el ZIP que Daniel ya entregó a ChatGPT: **Daniel no tiene que descargar nada**. Petición exacta en `datos/entregas/PETICION_ADENDA_8.md`. Mientras tanto no bloquea nada.

