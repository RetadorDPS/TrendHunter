# Qué se ve esta noche · protocolo

Escrito el 2027-01-01 antes de programar `fisica/noche.js`.

**Pregunta.** ¿Qué planetas y qué Luna se ven esta noche desde un lugar, a qué hora y hacia dónde?

**Por qué vale.** Cualquiera puede refutarlo: salir a la hora indicada y mirar.

**Método.** Posiciones de `astros.js`, giradas al horizonte del lugar. La noche va de mediodía a mediodía solar. Un astro «se ve» con el Sol a 6° o más bajo el horizonte y el astro a 10° o más de altura. Salida y puesta con la convención habitual: borde superior y 34′ de refracción.

**No incluye.** Nubes, montañas, edificios, contaminación lumínica ni brillo. Mercurio puede cumplir la regla y costar mucho. Urano y Neptuno no están en el modelo.

## Criterios

Referencia: Astronomy Engine 2.1.19 (Don Cross, licencia MIT), que no usa este modelo. Tres lugares (Madrid, Kourou, Sídney), doce fechas de 2025 a 2028, siete astros.

- N1. Dirección sin refracción: separación menor de 0,05° en todos los casos.
- N2. Salida y puesta: las mismas, con menos de 90 s de diferencia.
- N3. Parte iluminada: diferencia menor de 0,005.
- N4. Inclinación de los anillos de Saturno: diferencia menor de 0,1°.
