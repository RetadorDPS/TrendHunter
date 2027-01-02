# Protocolo G12 · hábitat virtual aislado

Los criterios se escriben antes de mirar los datos reservados. Los fallos se quedan. Lo anterior está en `PROTOCOLO_G09.md`.

# Parte 1 · B-G12-01: con energía limitada, ¿qué estrategia aguanta mejor 30 días?

Registrada el 2027-01-02. Del clima solo he leído la descripción: variables, unidades, celdas y fechas. Ningún valor.

**Es una investigación numérica.** El recinto no existe y no hay personas en él. No modela aire, humedad, agua ni calor corporal. No dice si alguien estaría seguro 30 días. 15 °C es una raya para contar horas, no un límite de salud.

**Motores:** electricidad de `energia/modelo.js` y calor de `termica/modelo.js`, sin tocarlos. `habitat/modelo.js` solo los une: todo lo que se consume dentro acaba en calor dentro.

| Dato | Valor | De dónde sale |
|---|---|---|
| Sol y temperatura | Hora a hora, 2001 a 2023 | NASA POWER v10, CC BY 4.0. Satélite y reanálisis, celdas de 1° y 0,5°. No es una estación en el suelo |
| Batería, 95 % por sentido | 30 kWh, 5 kW, empieza al 80 % | Supuesto. Las cuentas de carga acertaron con 1 punto de error en 110 cortes reales; el momento de vaciarse no está probado |
| Inversor | 29 W siempre | Medido: mediana de 768 modelos, parte 20 |
| Esencial | 250 W constantes | Supuesto |
| El resto | 250 W de media, el doble de día | Supuesto |
| Recinto | 40 m², pierde 50 W por °C | Supuesto |
| Inercia | 165 kJ/K por m², 6,6 MJ/K | Clase media de ISO 13790. Una sola masa: no contrastado con un edificio |
| Calefactor | 3 kW, resistencia | Supuesto |
| Placas | 60° hacia el ecuador, rendimiento 0,80 | Supuesto |

**Lugares:** desierto de Utah, Cantabria y Colonia. Elegidos por ser distintos, sin mirar sus datos.
**Años separados.** Con los inviernos 2001-02 a 2011-12 elijo dos cosas. El tamaño de las placas de cada lugar: 1,3 veces la demanda media. Y los umbrales, iguales para los tres: batería al 30, 50 o 70 % y techo de 22, 24 o 26 °C, los que den menos horas de fallo. Con 2012-13 a 2022-23 juzgo, una vez: 33 episodios de 30 días por lugar, desde el 1 de diciembre, enero y febrero.

**Estrategias.** Mismas máquinas, mismo clima. Deciden solo con la batería, la temperatura y el sol de ese instante.
- *Referencia:* todo encendido y 20 °C hasta que se acabe.
- *Reserva:* con la batería bajo el umbral, corta el resto y baja a 16 °C.
- *Calor:* gasta en calentar de más solo el sol que se iba a tirar.
- *Ambas.*

Si falta energía, en todas cae primero el resto, luego la calefacción y al final lo esencial.
**Hora de fallo:** falta algo de lo esencial o la sala baja de 15 °C.

| Predicción | Se cumple si |
|---|---|
| V1 · reservar ayuda mucho | Quita el 50 % de las horas de fallo o más en los tres lugares |
| V2 · guardar calor ayuda | Quita el 10 % o más en dos lugares o más |
| V3 · juntas suman | *Ambas* quita un 10 % más que *reserva* en dos lugares o más |
| V4 · resiste la incertidumbre | En 100 sorteos de los supuestos, *reserva* no empeora en el 95 % y la bajada mediana es del 30 % o más, en los tres |
| V5 · sale barato | *Reserva* deja sin servir el 15 % del resto o menos en los tres |
| V6 · mejor aislar que almacenar | Con la *referencia*, perder un 20 % menos de calor quita más horas que un 20 % más de batería, en los tres |

Sorteos, uniformes: pérdida ±30 %, inercia de 110 a 260 kJ/K·m², batería del 70 al 100 %, eficiencia de 90 a 97 %, placas del 80 al 110 %, consumos ±20 %, inversor de 18 a 51 W, carga inicial del 50 al 100 %. Los mismos para las dos estrategias.
Si la *referencia* falla menos de 20 horas en algún lugar, sin veredicto: no hay nada que mejorar.

**La campaña solo vale si** pasan los ocho controles de `habitat/test.js`: sin sol da la cuenta a mano, se enfría como la solución exacta, conserva la energía, coincide con el motor de apagones, converge al afinar el paso, no conoce el futuro, responde al estado inicial y rechaza entradas absurdas. Y si pasar de 15 a 5 minutos cambia las horas de fallo un 5 % o menos.

Mi pronóstico: V1 dudosa, entre el 40 y el 70 %. V2 y V3 fallan: el calor se escapa antes de que llegue el siguiente temporal. V4 se cumple, V5 falla en Colonia y V6 se cumple.
Decisión: la ficha para el público enseñará la estrategia que gane y lo que cuesta. Si V4 falla, dirá que no se sabe cuál es mejor.


## Resultado de la parte 1

Programa en `3fa56fc`, enviado antes de leer un valor del clima. Comprobado antes de juzgar, solo con los años de diseño: totales creíbles, hora alineada, y placa inclinada a menos del 0,1 % de `pvlib` en total. El lector da lo mismo que `numcodecs` en los 130 trozos. Pasar a 5 minutos cambia las horas un 1,2 % como mucho. `habitat/resumen.json`.

Elegido con los años de diseño: umbral del 70 % y techo de 26 °C. Los dos están en el borde de lo que probé: quizá haya algo mejor más allá.
Horas de fallo, de 23.760 por lugar:

| | Utah, 8,3 kW | Cantabria, 8,4 kW | Colonia, 21 kW |
|---|---|---|---|
| Referencia | 4.305 | 1.787 | 4.853 |
| Reserva | 2.131 | 71 | 1.655 |
| Calor | 3.806 | 1.717 | 4.089 |
| Ambas | 1.857 | 71 | 1.437 |

| | Utah | Cantabria | Colonia | |
|---|---|---|---|---|
| V1 · reservar quita la mitad | 50,5 % | 96 % | 66 % | Se cumple, en Utah por los pelos |
| V2 · guardar calor, 10 % | 12 % | 4 % | 16 % | Se cumple |
| V3 · juntas, 10 % más | 13 % | 0 % | 13 % | Se cumple |
| V4 · resiste los supuestos | 44 % | 91 % | 57 % | Se cumple: nunca empeora en 100 sorteos |
| V5 · sale barato, 15 % | 52 % | 34 % | 57 % | **Falla** |
| V6 · aislar o almacenar | 55 y 11 % | 40 y 22 % | 60 y 11 % | Se cumple |

Me equivoqué en V2 y V3, que daba por perdidas.
Qué permite comprender: en este recinto manda el calor, no la batería. Perder un 20 % menos de calor ayuda entre 1,8 y 5,4 veces más que un 20 % más de batería.
Qué no es legítimo concluir: que alguien pudiera vivir ahí. Con la mejor estrategia, la sala llegó a 1,8 °C en Utah. Ninguna estrategia aguanta todos los meses. Y V1 no dice por qué gana la reserva: también gasta menos.
Qué pregunta abre: si gana por saber cuándo recortar, o solo por recortar. Es la parte 3.

---
# Parte 2 · dos semanas sin red en siete ciudades, con otra fuente

Registrada el 2027-01-02. PVGIS sigue sin dar datos y la parte 19 queda pendiente, sin cambiar. Esto es un estudio **distinto**, con NASA POWER: sus resultados no la sustituyen.

Casa, batería, consumo, cortes, inviernos y ciudades: los de la parte 19, con su mismo programa. Cambia el sol: placa a 35° al sur calculada con el directo y el difuso de NASA POWER y rendimiento 0,80. La celda es de 1°, unos 100 km: una ciudad costera mezcla mar y tierra.

| Predicción | Se cumple si |
|---|---|
| K0 · las fuentes concuerdan | En 45° N, 8° E, los mismos doce meses que el año típico de PVGIS dan un total anual a un 10 % o menos, y de diciembre a febrero a un 20 % o menos |
| K1 · Mediterráneo | Madrid, Sevilla y Barcelona, 3 kW: 95 % de los cortes o más en las tres |
| K2 · el norte de España | Bilbao, 3 kW: 90 % o más |
| K3 · más arriba no basta | París, Londres y Berlín, 3 kW: menos del 90 % en las tres |
| K4 · el año típico es optimista | En 45° N, 8° E, 18 inviernos dan menos del 97,8 % |
| K5 · hay inviernos malos | En Bilbao, el peor queda 15 puntos o más por debajo del mediano |

K1 a K5, sin el gasto del inversor. Aparte se dan con 18 y 29 W, lo medido en la parte 20.
Mi pronóstico: K0 se cumple. K2, 90 %, a cara o cruz.
Decisión: si K0 falla, no habrá ficha por ciudades con esta fuente.

## Resultado de la parte 2

`habitat/ciudades.json`. NASA POWER da menos sol que PVGIS en los mismos meses: 6 % menos al año y 9 % menos en invierno.

| | Obtenido | |
|---|---|---|
| K0 · las fuentes concuerdan | −6 % y −9 % | Se cumple |
| K1 · Mediterráneo | 100 % en las tres | Se cumple |
| K2 · Bilbao | 99,9 % | Se cumple |
| K3 · París, Londres y Berlín, menos del 90 % | 99, 96 y 75 % | **Falla**: solo Berlín |
| K4 · el año típico es optimista | 94 %, frente a 97,8 | Se cumple, **pero no lo demuestra**: esta fuente ya da menos sol |
| K5 · en Bilbao hay inviernos malos | El peor, 98 % | **Falla** |

Con el inversor típico, 29 W: Madrid, Sevilla y Barcelona 100 %, Bilbao 97, París 85, Londres 81 y Berlín 42.
Qué permite hacer: la ficha «¿y en mi ciudad?», que es la pregunta de una familia.
Qué no es legítimo concluir: que valga para tu tejado. Son celdas de 100 km, sin sombras, nieve ni niebla de valle. Consumo de 2 kWh al día: nevera, luz y router, sin calefacción.
Qué pregunta abre: por qué Berlín es tan distinta de Londres con casi el mismo sol al año.

---
# Parte 3 · B-G12-02: el equipo investiga solo

Registrada el 2027-01-02, con las partes 1 y 2 ya vistas. La primera ronda la hace el coordinador de siempre: memoria de solo añadir, cola y huellas. Nadie elige las pruebas. **Son reglas escritas, no una IA.**

`habitat/equipo.js`. Atlas registra la pregunta y el criterio antes del primer ensayo. Newton comprueba el motor contra la cuenta a mano. Faraday calibra y calcula. Euler hace los sorteos. Sócrates repite el resultado más ajustado con los años cambiados y un paso tres veces más fino. Minerva archiva. Máximo 12 ensayos por pregunta y 3 preguntas por ronda.

**Lugares nuevos:** Madrid, París y Berlín. El hábitat no se ha calculado nunca ahí. Calibra con 2001-02 a 2011-12 y juzga con 2012-13 a 2022-23.

**Pregunta 1, sale de la duda sobre V1.** Una versión *constante* gasta lo mismo que la reserva, pero sin mirar la batería: recorta siempre la misma parte del resto y mantiene siempre la misma temperatura, más baja. Hipótesis: decidir según la batería quita un 20 % de las horas de fallo o más frente a la constante, en los tres lugares y en la réplica. Si las dos gastan distinto en más de un 10 %, ese lugar no sirve.
**Pregunta 2, sale del fallo de V5.** Hipótesis: bajar solo la temperatura, sin cortar el resto, conserva el 70 % de la mejora o más en los tres y en la réplica.
**La tercera depende de la primera.** Si se cumple, Sócrates intenta tumbarla en el lugar más justo con sorteos de los supuestos: debe aguantar en el 80 %. Si falla, Faraday prueba umbrales del 50 y el 90 % donde falló.

Mi pronóstico: la 1 falla en algún lugar; la 2 se cumple.
Ya probado con un clima inventado, rotulado en la versión del protocolo: tres cortes de verdad en mitad de la ronda dan el mismo resultado que sin cortes.
Cierre: los errores se archivan igual que los aciertos. Cerrar el programa detiene el cálculo.


## Resultado de la parte 3 · ronda 1

16 ensayos, 24 eventos encadenados, 3 de 3 investigaciones reproducidas. Ningún ensayo lo eligió una persona. `habitat/ronda-1.json`.

**1 · Saber cuándo: refutada, por un punto.** Gastando lo mismo (como mucho un 6 % de diferencia), decidir según la batería quita el 71 % de las horas de fallo en Madrid, el 54 % en París y el 30 % en Berlín. Pero la réplica de Sócrates en Berlín, con los años cambiados, dio el 19 %, y pedía 20.
Saber cuándo ayuda en todos los casos probados, y cada vez menos cuanto más dura es la escasez: 503 horas de fallo en Madrid, 6.277 en esa réplica.
**2 · Otro umbral: «respaldada», pero no responde.** Error mío en la regla: probó el 50 y el 90 % en los años en que el 70 % ya pasaba, no donde falló. El veredicto se queda archivado y no se usa.
**3 · Bajar solo la temperatura: respaldada.** Conserva el 86 % de la mejora en Madrid, el 88 en París y el 95 en Berlín. En la réplica, el 87.

**Lo que no buscaba.** Cortar solo los aparatos no sirvió: de 2.757 a 2.717 horas en Madrid, y en Berlín fue un poco peor. Lo explica el propio modelo: dentro de un recinto con calefacción por resistencia, lo que gasta un aparato acaba en calor. Al apagarlo, el calefactor lo repone.
Qué no es legítimo concluir: que apagar aparatos no sirva en una casa. Con gas, con bomba de calor o sin calefacción encendida, la cuenta es otra.

# Parte 4 · ronda 2, con lo que falló

Registrada el 2027-01-02, con la ronda 1 vista. El motor pasa a `habitat-1.2`: el calefactor puede dar más calor que la electricidad que gasta. Con resistencia da lo mismo que antes, comprobado con la parte 1 entera.

| Pregunta | De dónde sale | Se cumple si |
|---|---|---|
| ¿Con otro umbral pasa la réplica que falló? | Del error de la regla | En Berlín, años cambiados y paso de 5 minutos, el 50 o el 90 % quita el 20 % de las horas o más |
| ¿Sale barato bajar solo la temperatura? | Del fallo de V5 | En Utah, Cantabria, Colonia y la réplica se sirve el 85 % del resto o más |
| ¿Y con una bomba de calor? | De la sorpresa | Con 3 kWh de calor por kWh eléctrico, cortar solo el resto consigue el 20 % de la mejora o más en Madrid, París, Berlín y la réplica. Con resistencia fue entre el −1 y el 2 % |

La bomba da siempre 3, sin perder con el frío: es un supuesto favorable. Las placas se recalculan con la misma regla.
Mi pronóstico: la primera falla, la segunda falla en Utah y la tercera se cumple.

## Resultado de la parte 4 · ronda 2

Criterios en `71965ff`, antes de ejecutar. 13 ensayos. La memoria completa, con las dos rondas, en `habitat/ronda-2.json`.

| Pregunta | Obtenido | |
|---|---|---|
| ¿Con otro umbral pasa la réplica? | 18 % con umbral del 50, 17 % con el 90 | **Refutada** |
| ¿Sale barato bajar solo la temperatura? | Se sirve el 92 % del resto en Utah, 96 en Cantabria y 93 en Colonia; réplica, 94 | Respaldada |
| ¿Y con una bomba de calor? | Cortar solo el resto consigue el 82 % en Madrid, 84 en París y 74 en Berlín; réplica, 70 | Respaldada |

**Lo que se aprende: qué sacrificar depende de cómo se calienta el refugio.** Con estufa eléctrica, apagar aparatos consiguió entre el −1 y el 2 % de la mejora en esas tres ciudades. Con bomba de calor, entre el 74 y el 84 %.
**Aviso que el veredicto no recoge:** en Cantabria, bajar solo la temperatura conservó el 43 % de la mejora, no el 86 o más de las otras ciudades. Con frío suave, los aparatos gastan más que la calefacción. «Basta con bajar la temperatura» no vale en todas partes.
Qué no es legítimo concluir: consejos para una casa o para personas. Es un modelo de una sola masa, sin contrastar con un edificio.
Qué pregunta abre, y es la que más importa: si la temperatura que calcula se parece a la de un edificio real cuando se le corta la calefacción. Los [datos medidos de las casas gemelas de Holzkirchen](https://doi.org/10.24406/fordatis/76.2) podrían decirlo. Su web no está en la red permitida de esta sesión.


# Parte 5 · ¿se enfría una habitación real como la del modelo?

Registrada el 2027-01-02. **Sin ningún valor leído:** solo el README del conjunto. Zenodo ha limitado la descarga por ir yo demasiado rápido con las búsquedas.

Datos: [RICO](https://doi.org/10.60609/tw79-4k72), de SINTEF, CC BY 4.0. Una celda de ensayo en Trondheim, minuto a minuto, con radiador de agua, ventilación, sol en la fachada y clima medidos. No hay nadie viviendo dentro.

El modelo es la misma ecuación del hábitat: una sola masa. Calor del radiador, medido con el caudal y la caída de temperatura del agua. Se ajustan la inercia, la pérdida, la ventilación y el sol **solo con la fase 4**, de finales de enero. Se juzga con la **fase 3**, de otra semana. La temperatura es la media de los sensores a 60 y 110 cm.
Cada bloque de 12 horas empieza con la temperatura medida y sigue sin volver a mirarla.

| Criterio | Se cumple si |
|---|---|
| T1 · una masa basta | Error mediano de 1 °C o menos, y la mitad o menos que suponer que no cambia nada |
| T2 · una masa esconde la caída rápida | En la hora siguiente a cortar la mitad del calor o más, la habitación cae al menos 1,5 veces lo que dice el modelo, en mediana |
| T3 · dos masas, aire y paredes, mejoran | Quitan el 30 % del error o más en la fase 3 |
| T4 · lo aprendido aguanta | Con dos masas en la proporción de la celda y la misma inercia total, bajar solo la temperatura conserva el 70 % de la mejora o más en Madrid, París y Berlín |

No se juzga si falta el caudal del radiador, si quedan menos de 3 días válidos en una fase, o si hay menos de 5 cortes de calor para T2.
T4 compara un modelo con otro: no valida el hábitat. Una celda de laboratorio no es una casa.
Mi pronóstico: se cumplen T2, T3 y T4. T1 falla por el sol o por la ventilación.

# Parte 6 · ¿se comporta el modelo como una casa de verdad?

Registrada el 2027-01-02. He leído la especificación y los nombres de las columnas. **Ningún valor medido.**

Datos: [casas gemelas de Holzkirchen](https://fordatis.fraunhofer.de/handle/fordatis/161.2), Fraunhofer IBP, CC BY-SA 4.0. Uso la casa N2: calefacción eléctrica, invierno de 2018-19, hora a hora. Están medidos el calor de cada habitación, el sol en cada fachada, el caudal y la temperatura de la ventilación y el aire de fuera. Nadie vive dentro: los ocupantes son estufas con horario. Cada noche, de 23:00 a 6:00, la consigna baja de 21 a 17 °C.

**Modelo 1**, el del hábitat: una masa. Se ajustan tres números: inercia, pérdida y sol (fachadas sur y este; las persianas del oeste están cerradas).
**Modelo 2:** aire y paredes por separado, cinco números.
El calor y la ventilación entran tal como se midieron. La temperatura de la casa es la media de las habitaciones según su volumen.

Ajuste: del 21 de diciembre al 14 de enero. Juicio: del 15 de enero al 1 de febrero, mismo régimen, y del 3 al 28 de febrero, con puertas y una ventana que se abren. Cada bloque empieza a las 23:00 con la temperatura medida y sigue sin volver a mirarla. El modelo 2 arranca con las paredes que dan las 48 horas anteriores.

| Criterio | Se cumple si |
|---|---|
| G1 · sirve para un día | Error típico mediano de 1 °C o menos en bloques de 24 h, y la mitad o menos que suponer que no cambia nada |
| G2 · esconde la caída rápida | De 23:00 a 6:00 la casa cae al menos 1,25 veces lo que dice el modelo 1, en mediana |
| G3 · dos masas mejoran | Quitan el 30 % del error del modelo 1 o más en bloques de 24 h |
| G4 · la pérdida es la de la casa | La del modelo 1 queda a un 15 % o menos de 107 W/K, medida aparte por la Universidad de Salford |
| G5 · sirve para varios días | Error típico mediano de 1,5 °C o menos en bloques de 5 días |
| G6 · lo aprendido aguanta | El hábitat con dos masas, en la proporción de esta casa y con la misma inercia total, conserva el 70 % de la mejora o más bajando solo la temperatura, en Madrid, París y Berlín |

Una noche cuenta para G2 si el calor medio cae a la mitad o menos de la tarde anterior. Hacen falta 10.
Las horas con huecos anulan su bloque. Si quedan menos de 20 bloques de un día, no se juzga.
Mi pronóstico: se cumplen G1, G2, G3, G5 y G6. G4 falla: un ajuste corto suele dar una pérdida menor.
G6 compara modelos, no valida el hábitat. Una casa de Baviera no es un refugio.

## Resultado de la parte 6

42 días y 22 noches juzgados. `habitat/casa.json` y `habitat/paredes.json`.

**Un fallo mío, corregido después de ver el resultado.** El primer programa estimaba la temperatura de las 23:00 y de las 6:00 con la media de las dos horas vecinas. Ahí la casa cambia de golpe y el inicio salía medio grado bajo. Ahora usa la lectura de 10 minutos de ese instante, que es lo que pedía el protocolo. Los dos resultados se conservan; el primero, en `habitat/casa-primera.json`. **Un criterio cambia: G5.**

| | Primero | Corregido | |
|---|---|---|---|
| G1 · sirve para un día | 1,02 °C | 0,96 °C; quedarse quieto, 0,74 | **Falla** |
| G2 · esconde la caída rápida | 0,64 | 1,20 veces; pedía 1,25 | **Falla**, por poco |
| G3 · dos masas mejoran | 47 % | 43 %: de 0,96 a 0,55 °C | Se cumple |
| G4 · la pérdida es la de la casa | 125 W/K | 126 W/K, un 18 % más que 107 | **Falla** |
| G5 · sirve para varios días | 1,51 °C | 1,44 °C; pedía 1,5 | Se cumple, **en duda** |
| G6 · lo aprendido aguanta | | 78 % como mínimo | Se cumple |

**Qué permite comprender.** Una sola masa no describe bien una casa. Tiene que inventarse una inercia intermedia: 38 MJ por grado, cuando aire y paredes juntos dan 203. De noche, la casa bajó 2,6 °C y el modelo dijo 2,0. Con aire y paredes acierta la caída: 1,02 veces.
En enero, el modelo ganó a quedarse quieto. En febrero perdió: la calefacción mantiene la temperatura, y «no cambia nada» ya acierta.
**Para el hábitat:** las horas de fallo de las partes 1 a 4 dependen de un recinto muy ligero, 165 kJ por grado y m². Esta casa da unas siete veces más. La comparación entre estrategias aguanta con paredes: bajar solo la temperatura conserva entre el 78 y el 97 % de la mejora. Los números absolutos no aguantan: en Madrid, las horas de fallo de la referencia pasan de 2.768 a entre 1.943 y 2.531.
Qué no es legítimo concluir: que el hábitat esté validado. Es una casa, un invierno y datos ajustados en ella misma. G4 falla hacia el lado contrario al que dije: pierde más, no menos. No sé por qué; aquella medida se hizo con la ventilación apagada y el desván abierto, y estos días no.
Qué pregunta abre: si dos masas ajustadas en una casa sirven en otra.
La parte 5, con la celda de Noruega, sigue registrada y sin datos: Zenodo mantiene el límite.

# Parte 7 · B-G12-03: el aire y el agua, en la misma casa

Registrada el 2027-01-02. He leído la especificación, los nombres de las columnas y los **mandos**: ventana, trampilla, caudales y avisos de inyección. Ninguna concentración ni humedad.

La casa O5, de marzo a junio de 2019, tuvo un gas trazador (SF₆), y vapor de agua añadido por la ventilación del salón. Su gemela N2 pasó lo mismo sin vapor: es el control. Nadie vive dentro.

**Aire, una sola caja y nada que ajustar.** El ritmo al que baja el gas debería ser el caudal medido entre el volumen de la tabla 12, más 0,04 por hora de filtración, medida aparte con la ventilación apagada. Con la trampilla abierta, la caja es la casa entera; cerrada, solo la planta baja. Cada bajada se mide desde 3 horas después del máximo hasta la siguiente subida, con 5 horas o más.

| Criterio | Se cumple si |
|---|---|
| A1 · la caja acierta | Con la ventana cerrada, lo medido entre lo calculado da de 0,85 a 1,15 en mediana, y el 80 % de las bajadas queda a un 25 % o menos |
| A2 · se nota la ventana | Con ella abierta, el gas baja al menos 1,3 veces más deprisa, en mediana |
| A3 · la caja esconde habitaciones | Una hora después del máximo, la habitación con más gas tiene al menos el doble que la que menos, en mediana |

**Agua.** Entra el vapor medido en el aire de la ventilación y sale con el caudal medido. Solo con la ventana cerrada, del 26 de abril al 17 de junio.

| Criterio | Se cumple si |
|---|---|
| W1 · el balance cierra | La humedad media de cada semana sale a un 10 % o menos, en mediana, sin ajustar nada |
| W2 · las paredes beben | Contando solo el aire, los altibajos de cada día salen al menos 1,5 veces mayores que los medidos |
| W3 · contarlas mejora | Con un depósito en las paredes, dos números ajustados hasta el 13 de mayo, el error desde el 14 baja un 30 % o más |
| W4 · el vapor añadido aparece | La diferencia media entre las dos casas sale a un 15 % o menos de la calculada |

Hacen falta 20 bajadas con la ventana cerrada, 8 abierta y 5 semanas de humedad. Si no, no se juzga.
Mi pronóstico: se cumplen A1, A3, W1, W2 y W3. A2 también. W4 falla por diferencias entre las casas.
No dice si el aire sería bueno para alguien, ni cuánta agua necesita una persona.

## Resultado de la parte 7

`habitat/aire-agua.json`. 23 bajadas de gas con la ventana cerrada, 53 días de humedad.

**Dos fallos míos, corregidos después de ver el primer resultado**, que se conserva en `habitat/aire-agua-primera.json`:
- El aparato nunca baja de 0,04 o 0,05 ppm. Tomé su ruido por inyecciones y su fondo por gas. Ahora una inyección es una subida de 1 ppm o más, y se resta el fondo de las 6 horas anteriores.
- N2 no tiene sensor de humedad en el recibidor. Ahora uso las mismas habitaciones en las dos casas.

A1 falla antes y después. La humedad no llegó a juzgarse la primera vez.

| | Obtenido | |
|---|---|---|
| A1 · la caja acierta | El gas se va a 0,77 veces el ritmo calculado; el 57 % de las bajadas está cerca | **Falla** |
| A2 · se nota la ventana | Solo 2 bajadas con ella abierta | Sin juzgar |
| A3 · la caja esconde habitaciones | 2,8 veces más gas en una habitación que en otra; con la trampilla cerrada, entre 10 y 23 | Se cumple |
| W1 · el balance de agua cierra | 9 % de error semanal, siempre por encima | Se cumple |
| W2 · las paredes beben | Altibajos 1,52 veces mayores sin ellas; pedía 1,5 | Se cumple, **por poco** |
| W3 · contarlas mejora | 23 %; pedía 30 | **Falla** |
| W4 · el vapor añadido aparece | 1,74 g/kg medidos y 1,69 calculados | Se cumple |

Me equivoqué en A1, W3 y W4.
**Qué permite comprender.** El agua y el aire no se portan igual. El vapor que se añadió aparece casi entero: un 3 % de diferencia entre las dos casas. Pero un gas soltado en una habitación tarda más en irse de lo que dice el caudal del ventilador, y mientras tanto se reparte muy mal. Es el segundo lugar donde la caja única del aire falla con datos medidos, después de las aulas.
**Para el hábitat:** el balance de agua puede construirse sobre esto. El del aire, no: hacen falta varias habitaciones conectadas.
Qué no es legítimo concluir: nada sobre respirar ahí. Tampoco por qué el gas va más despacio. El dormitorio cerrado puede guardar gas, y el aire que entraba llevaba algo de él; no lo he separado.
Qué pregunta abre: si dos cajas unidas por el caudal de la trampilla predicen el reparto sin ajustar nada.

# Parte 8 · ¿por qué se va el gas más despacio?

Registrada el 2027-01-02, con la parte 7 vista. **No es a ciegas:** conozco el ritmo de cada bajada y he visto las horas de una, la del 15 de mayo. No he calculado nada de lo que sigue.

**Explicación 1, sin ajustar nada.** El aire que entraba por la ventilación llevaba algo de gas, y está medido. La misma caja, con ese gas dentro de la cuenta.
**Explicación 2, con un número ajustado.** Dos cajas, planta baja y desván, que se cambian aire por la trampilla. Ese caudal no se midió: lo ajusto con las bajadas hasta el 9 de mayo y lo juzgo con las posteriores al 26, todas con la trampilla y la ventana como antes. Cada curva empieza una hora después del máximo, con lo medido en cada planta, y sigue 6 horas sola.

| Criterio | Se cumple si |
|---|---|
| D1 · el gas que vuelve lo explica | Lo medido entre lo calculado da de 0,85 a 1,15 en mediana, y el 80 % de las bajadas queda a un 25 % o menos |
| D2 · dos cajas aciertan el reparto | Su error en las dos plantas es al menos un 30 % menor que el de una sola caja, en mediana |

Hacen falta 20 bajadas para D1, y 4 de ajuste y 6 de juicio para D2.
Un aviso sobre D1: el mismo aparato mide todos los puntos por turnos. Si arrastra restos de una muestra a otra, vería gas en la entrada sin haberlo. Con estos datos no puedo separar las dos cosas.
Mi pronóstico: se cumplen los dos.

## Resultado de la parte 8

`habitat/dos-cajas.json`. 22 bajadas; 6 para ajustar la trampilla y 9 para juzgarla. Una se pierde porque falta el gas de la entrada.

| | Obtenido | |
|---|---|---|
| D1 · el gas que vuelve lo explica | El ritmo medido pasa de 0,77 a 0,88 veces el calculado; el 95 % de las bajadas queda cerca, antes el 57 % | Se cumple |
| D2 · dos cajas aciertan el reparto | El error no baja: sube un 4 %. Una caja se equivoca en un 7,4 % y dos en un 6,8 % en mediana, pero caso a caso gana la sencilla en 6 de 9 | **Falla** |

Acerté D1 y me equivoqué en D2. El caudal de la trampilla sale de 117 m³/h.
**Qué permite comprender.** La caja única no fallaba tanto por ser única como porque le faltaba una entrada: el aire «nuevo» llevaba en mediana un 16 % del gas de la casa. Con la trampilla abierta, separar las dos plantas no aporta nada una hora después de soltar el gas. Más piezas no es mejor modelo.
**Para el hábitat:** una sola caja de aire sirve si las puertas están abiertas y se cuenta lo que entra. Sigue sin servir la primera hora ni con puertas cerradas.
Qué no es legítimo concluir: que el aire recirculase de verdad. El aparato puede arrastrar restos de una muestra a otra, como avisé. Y todavía queda un 12 % sin explicar.
Qué pregunta abre: si ese 12 % es el dormitorio cerrado. Aquí no había sensor de gas, así que estos datos no pueden decirlo.
