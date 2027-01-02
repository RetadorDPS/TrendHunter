# G14 · luz y sombra en órbita

Registrado el 2027-01-02, antes de programar el motor. B-G14-01 y B-G14-02.

**Lo que ya existe y no repito.** `fisica/astros.js`, de A, da las posiciones del Sol, la Tierra, la Luna y los planetas de 2025 a 2028. Ya está contrastado con DE421, la efeméride del JPL que también usa la NASA. Falta lo que le pasa a la energía.

**El motor.** `orbita/modelo.js`, contrato `genesis.orbita/v1`. Una órbita circular, la Tierra como una esfera, el Sol como un disco y un panel que siempre lo mira. La potencia la pone `genesis.solar/v1`. Una batería y una demanda supuestas.
No calcula rozamiento, órbitas ovaladas, aire que dobla la luz, sombra de la Luna, temperatura ni desgaste.

| Criterio | Se cumple si |
|---|---|
| S1 · contra un cálculo ajeno | Cuatro órbitas y doce fechas de 2027: los minutos de sombra por vuelta salen a 0,5 min o menos en las 48. La referencia está en Python, con DE421, y lanza rayos a puntos del disco del Sol |
| S2 · contra lo publicado | La sombra más larga sale a 2 min o menos de lo publicado: unos 36 min en la órbita de la Estación Espacial y 72 min en la geoestacionaria |
| S3 · el eclipse del 2 de agosto de 2027 | `astros.js` da la duración total en Ceuta, Cádiz y Málaga a 15 s o menos del Instituto Geográfico Nacional (4 min 48 s, 2 min 54 s y 1 min 48 s) |
| H1 · más sol no es menos batería | Para la misma demanda, la geoestacionaria necesita al menos 1,5 veces la batería de la órbita baja, aunque en el año pierda 20 veces menos luz |

S2 y S3 no son a ciegas: he leído esas cifras antes de calcular. S3 no ajusta nada.
Mi pronóstico: se cumplen S1, S2 y H1. En S3, Ceuta acierta y Málaga falla: está cerca del borde de la sombra, y ahí unos pocos kilómetros cambian mucho la duración.

## Resultado

`orbita/orbita.json`. Se repite con `node investigacion/orbita/juicio.js`.

| | Obtenido | |
|---|---|---|
| S1 · contra un cálculo ajeno | 48 casos; la mayor diferencia es de 0,009 min, medio segundo | Se cumple |
| S2 · contra lo publicado | Órbita baja, 36,1 min de 36. Geoestacionaria, 69,5 de 72: se pasa del margen por medio minuto | **Falla** |
| S3 · el eclipse de 2027 | Ceuta +4,5 s, Cádiz +13 s, Málaga +24,5 s | **Falla** en Málaga |
| H1 · más sol no es menos batería | La geoestacionaria pierde 37 veces menos luz y necesita 1,9 veces más batería: 11,7 kWh frente a 6,3 | Se cumple |

Acerté S1, H1 y que Málaga fallaría. Me equivoqué en S2.

**S2, por qué.** No escribí cómo se mide una sombra. Yo sumo la luz que falta, y la penumbra cuenta en parte. Lo publicado cuenta desde que el Sol empieza a taparse hasta que se destapa del todo. Medido así salen 71,6 min. Lo he visto después, así que el criterio se queda como fallado.
**S3, qué he mirado después.** Poner el punto 5 km más al norte acorta Cádiz 15 s y Málaga 29 s. No sé qué punto de cada ciudad usó el Instituto, y yo elegí el centro. Con un radio de la Luna algo menor, el que suele usarse para eclipses totales, sobran todavía 10 y 20 s. No he cambiado nada en `astros.js`.

**Un fallo mío, cazado por la prueba.** La batería empieza llena, y al principio el motor decía que una enorme compensaba la falta de paneles. Solo retrasaba el fallo. Ahora, si el panel no repone lo que se gasta, la respuesta es que no hay batería que baste.

**Qué permite comprender.** La batería la decide la sombra más larga, no el tiempo total sin sol. La órbita que más luz recibe es la que más batería necesita, aunque la use 93 días al año. La órbita baja la usa unas 15 veces al día.
**Qué no es legítimo concluir.** Qué órbita es mejor. El desgaste puede darle la vuelta: muchas descargas pequeñas o pocas y profundas. Tampoco nada sobre el calor.
**Qué pregunta abre, para G15:** contando el desgaste de la batería, ¿sigue ganando la órbita baja?

## Kepler y Faraday · primeros encargos propios

`espacio/equipo.js`, protocolo `equipo-espacio-1.0`. Reglas escritas, sin IA. Cada hipótesis queda anotada antes de su primer ensayo. Se repite con `node investigacion/espacio/equipo.js investigar 4`.

| Quién | Hipótesis | Resultado |
|---|---|---|
| Kepler | A 1.000 km, siguiendo el amanecer, ningún día hay sombra | **Refutada:** 59 días |
| Kepler | El límite está a 1.400 km o menos | **Refutada:** entre 1.440 y 1.450 km |
| Faraday | La órbita del amanecer pide la mitad de batería que la geoestacionaria, aguante lo que aguante la batería | **Refutada:** con 2.500 ciclos pide el 74 % |
| Faraday | Bastan 5.800 ciclos para que pida la mitad | Respaldada: bastan unos 3.850 |

**Contraste externo.** Un trabajo de 2026 ([arXiv 2611.19726](https://arxiv.org/pdf/2611.19726), visto solo en extracto: desde aquí no se puede abrir) da unos 1.400 km. Primera explicación mía: el plano no está en su mejor posición. **Falla:** moverlo de −8 a 8 grados no baja el límite. Segunda: la definición de sombra. A mano salen 1.391 km si solo cuenta la sombra completa y 1.442 si cuenta también la penumbra, como en el motor. Explica la diferencia, pero no sé qué sombra usa aquel trabajo.
**Qué no es legítimo concluir.** Que esa órbita sea buena: no se cuentan la radiación, el coste de llegar ni los restos en órbita.
