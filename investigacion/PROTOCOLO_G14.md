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
