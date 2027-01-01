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

## Resultado (2027-01-01)

`node fisica/noche.test.js`, 252 casos. Límites sin cambios.

| | Peor caso | Límite | |
|---|---|---|---|
| N1 dirección | 0,011° | 0,05° | cumple |
| N2 salida y puesta | 5,7 s | 90 s | cumple |
| N3 parte iluminada | 0,0002 | 0,005 | cumple |
| N4 anillos de Saturno | 0,02° | 0,1° | cumple, con una aclaración |

**Aclaración de N4.** La primera comparación falló por 36,9°: los valores eran iguales con el signo cambiado. Se comprobó con una tercera fórmula (Meeus, capítulo 45), que da el mismo signo que este módulo: positivo si se ve la cara norte. Astronomy Engine usa el contrario. La prueba compara ya con ese cambio de signo; el límite no se ha tocado.
