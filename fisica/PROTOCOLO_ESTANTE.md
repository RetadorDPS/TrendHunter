# ¿Cuánto se hundirá un estante? · protocolo

Escrito el 2027-01-01 antes de programar `fisica/estante.js`.

**Pregunta.** Si se mide una vez cuánto se hunde una tabla con un peso conocido, ¿se puede prever cuánto se hundirá con otro peso, otro vano u otro grosor, sin saber de qué es?

**Por qué vale.** Evita estantes combados con una regla y una botella de agua. Cualquiera puede refutarlo: predecir, cargar y medir.

**Método.** Viga elástica. De la medida sale la rigidez `E`; con ella se predice el resto. Peso en el centro o repartido. El hundimiento es el **añadido por el peso**, sin contar el de la propia tabla.

La respuesta es un **intervalo**. Incluye el error de la regla, ±0,5 mm salvo que se diga otro; el del grosor, ±0,3 mm; el del vano, ±3 mm; y los apoyos. Una tabla posada gira libre en los extremos. Una atornillada gira menos, pero no se sabe cuánto: se recorren todos los casos, de libre a empotrada.

**No incluye.** Rotura, tornillos, tacos ni pared. Tampoco que la madera siga cediendo durante semanas: el hundimiento final puede ser bastante mayor. No sirve para decidir si algo es seguro.

## Criterios

Referencia: un cálculo por elementos finitos escrito aparte en la prueba. Incluye la deformación por cortante, que el modelo no tiene, con E/G = 16. Ese valor es un supuesto, alto a propósito.

- M1. Sin cortante, fórmula y elementos finitos coinciden: diferencia relativa menor de 1e-6, con apoyos libres, intermedios y empotrados.
- M2. Medir y predecir lo mismo devuelve lo medido: diferencia relativa menor de 1e-12.
- M3. Con cortante y vanos de 25 grosores o más, sin error de medida, la predicción central falla menos del 5 %.
- M4. En 500 estantes al azar, con cortante, apoyos desconocidos y errores de medida dentro de la tolerancia, el intervalo contiene el valor verdadero en al menos el 95 %.

Sin validación externa: falta contrastarlo con tablas medidas.

**Hipótesis.** M1, M2 y M3 se cumplen. M4 es la dudosa, porque el cortante no está en el intervalo.

## Resultado (2027-01-01)

`node fisica/estante.test.js`. Criterios sin cambios.

| | Resultado | Límite | |
|---|---|---|---|
| M1 fórmula y elementos finitos | 2,5e-12 | 1e-6 | cumple |
| M2 predecir lo medido | 2,2e-16 | 1e-12 | cumple |
| M3 cortante ignorado | 2,4 % | 5 % | cumple |
| M4 intervalos que aciertan | 500 de 500 | 95 % | cumple |

Mi duda sobre M4 era infundada. Acertar siempre tiene un precio: el intervalo es ancho, un 33 % del valor en la mediana. Para estrecharlo hay que medir mejor, con más peso o con una regla más fina.

Estos 500 estantes son simulados. **No hay todavía ninguna tabla real medida.** El panel permite registrar una predicción antes de cargar y comprobarla después.

Las propiedades de maderas del manual del USDA no se han consultado: su servidor no es accesible desde aquí. El método no las necesita.
