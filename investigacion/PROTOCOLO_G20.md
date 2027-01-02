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
