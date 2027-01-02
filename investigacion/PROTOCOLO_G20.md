# G20 · Una cadena entre campos: sombra, batería, reciclaje y repuestos

Escrito el 2 de enero de 2027, antes de programar. El equipo del espacio pasa a `equipo-espacio-1.1`, con tres preguntas nuevas. Cada una se abre por el resultado de otra y usa motores distintos. Son reglas escritas, no una IA.

**Cómo se encadena.** Faraday pregunta si una órbita ahorra batería. Si falla, la batería importa de verdad, y entonces: ¿qué pasa con lo demás cuando se acaba?

| Pregunta | Motores | Hipótesis, fijada en el código antes del primer ensayo |
|---|---|---|
| Q1 · Sin batería en órbita baja, ¿falta agua? | órbita → batería → recursos | Falta agua en al menos 10 intentos más de cada 100 que con batería |
| Q2 · ¿Cuánta energía necesita el reciclaje? | recursos | Con 50 kWh al día falta agua o aire en los mismos intentos que con 200 |
| Q3 · Con 120 kg más, ¿qué conviene llevar? | recursos | Lo mejor son dos repuestos de agua y uno de aire |

- El lugar es el de G17: 200 kWh al día, un año sin envíos, 200 sorteos de averías. Sin batería, solo se usa la energía de las horas de sol.
- Q2 se abre si Q1 falla: si el corte no llega al agua, hay que saber cuánto margen queda. Q3 se abre después de Q2.
- En Q3 se comparan las cuatro maneras de repartir tres repuestos de 40 kg y tres de llevarlo en reserva: todo agua, todo aire o mitad y mitad. Gana la que deja menos sorteos con falta de agua o de aire.
- **Revisión.** Sócrates repite cada resultado con otros 200 sorteos. Si en Q3 cambia la ganadora, el veredicto es «indecisa».
- **Recuperación.** Cortar y reabrir la memoria en cada paso debe dar lo mismo que hacerlo seguido.

Mi pronóstico: Q1 falla, porque el agua se atiende primero; Q2 se cumple, porque a mano salen unos 38 kWh. En Q3 no lo sé.

## Resultado

Se repite con `node investigacion/espacio/equipo.js investigar 7`. Simulación con averías supuestas.

| | Obtenido | |
|---|---|---|
| Q1 | Con 200 kWh o con los 131 de las horas de sol, falta agua en los mismos 30 sorteos de cada 100 | **Refutada** |
| Q2 | En la primera tanda bastan 37 kWh. En la revisión, con 37 falta algo en 40 de cada 100 y con toda la energía en 39 | **Indecisa** |
| Q3 | Gana llevar dos repuestos de agua y uno de aire (11,5 de cada 100). En la revisión gana uno y dos | **Indecisa** |

Acerté Q1 y fallé Q2: esperaba que se cumpliera. Q2 pedía el límite exacto, y justo en el límite un sorteo distinto lo cambia. No he tocado la regla.

**Después, fuera del protocolo.** Con 4.000 sorteos nuevos gana dos de agua y uno de aire: falta algo en el 11,4 %, frente al 13,9 % de la otra. Doscientos sorteos no bastaban para separarlas. Llevar los mismos 120 kg en agua, en aire o a medias deja un 37 % o más. Sin llevar nada, el 44 %.

**Una corrección.** Había programado que Q3 no se abriera si Q2 quedaba indecisa. El protocolo dice que va después de Q2, así que lo corregí y repetí.

**Recuperación.** Cerrar y releer la memoria en cada paso da los mismos ensayos y veredictos que no parar.

**Qué permite comprender.** En este lugar inventado, quedarse sin batería no deja sin agua: el reciclaje pide la quinta parte de la energía. Lo que decide son los repuestos, y conviene repartirlos.
**Qué pregunta abre:** ¿cuántos sorteos hacen falta para que una comparación no cambie al repetirla? Afecta a todas mis simulaciones con 200.

**Respuesta a esa pregunta.** He repetido con cinco tandas los contrastes de G16, G17 y G19: de 12 criterios, 10 no cambian y 2 sí, M4 y R4. Los dos piden un porcentaje de mundos muy cerca del que sale. Regla desde ahora: un contraste con sorteos se repite con otras cuatro tandas antes de dar su veredicto.
