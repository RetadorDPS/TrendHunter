# GÉNESIS 05 · Autonomía orbital

[Versión portátil](../Genesis-05.html) · [Código científico](orbitas.js) · [Verificador](verificar.js)

## Pregunta y protocolo

¿Puede un mismo equipo cubrir la demanda en órbita terrestre y lunar y recuperar toda la energía perdida en cada eclipse? La hipótesis se fija antes de calcular el control. El estudio falla si algún laboratorio tiene energía sin servir o no puede recuperar la carga por vuelta. Una reserva grande puede ocultar un déficit durante una ventana corta.

1. Kepler calcula el movimiento circular de cada laboratorio y el intervalo de sombra. Ambos comienzan con batería llena al entrar en sombra. Cada caso usa el mismo ángulo solar respecto a su propio plano. Son dos escenarios hipotéticos separados.
2. Faraday contabiliza la energía de las dos fases cada vuelta y comprueba la conservación. Se registran primer corte, tiempo sin cobertura completa, pérdidas y déficit agregado. El número de vueltas es común, las duraciones totales difieren.
3. Si el control falla, el motor cambia la capacidad o la potencia que quede corta. Si ambas limitan, ensaya además cada cambio por separado y la combinación. Redondea los mínimos hacia arriba a pasos de 10 Wh y 10 W. Para el diseño propuesto conserva por lo menos los valores iniciales.
4. Sócrates somete el primer diseño viable a una reducción de generación del 10 %, redondeada hacia abajo al vatio entero. Si falla, se aumenta la potencia nominal y se repiten la prueba nominal y la reducida. La nueva prueba comprueba una corrección sobre la misma condición conocida. No hay un conjunto de validación ciega.
5. Minerva conserva el informe. El protocolo termina tras 2–7 ensayos, sin red ni proceso de fondo. Son funciones deterministas. No se conectan modelos de lenguaje.

## Cálculo y unidades

Radio del cuerpo R y altura h en metros (la interfaz introduce h en km), r = R + h, parámetro gravitatorio μ en m³/s². T = 2π√(r³/μ) en segundos, velocidad = √(μ/r) en m/s, aceleración = μ/r² en m/s². Se usa μ directamente para no volver a estimarlo a partir de masas redondeadas.

Para rayos paralelos, la proyección perpendicular al eje de sombra tiene distancia r√(1 − cos²β cos²θ), donde θ se mide desde el eje antisolar proyectado sobre el plano de la órbita. Hay eclipse en la mitad opuesta al Sol si la distancia es menor que R. Si cos β ≤ √(1 − (R/r)²), el tiempo de sombra es cero. En los demás casos el semiarco es α = arccos(√(1 − (R/r)²) / cos β) y la sombra dura Tα/π. A β = 0 el semiarco se reduce a arcsen(R/r).

Se integran tramos de potencia constante hasta los cambios de luz, sin redondear a horas. Energía eléctrica en Wh, potencia en W, 1 Wh = 3600 J. Por cada tramo de Δt horas, la batería cambia en (generación − demanda) × Δt. Se multiplica el excedente por η al cargar y se divide el déficit por η al descargar. η es la eficiencia en cada sentido. La carga se limita al intervalo [0, capacidad]. El resto queda como vertido o demanda sin servir. Se comprueba que la carga inicial más la generación coincidan con carga final, energía servida, vertido y pérdidas.

Si D es la potencia constante demandada y S y L son los segundos en sombra y al sol, los umbrales de un ciclo con recarga completa son C = D S / (3600 η) y P = D (1 + S / (L η²)). Se exigen simultáneamente los mayores valores de las dos órbitas.

## Control reproducible

Altura 400 km, β = 0°, demanda 1000 W, paneles 2000 W al sol, batería 700 Wh al 100 %, rendimiento ideal y 12 vueltas por cuerpo.

| Magnitud | Tierra | Luna |
| --- | ---: | ---: |
| Periodo (min) | 92,41 | 147,79 |
| Sombra por vuelta (min) | 36,05 | 44,64 |
| Capacidad mínima ideal (Wh) | 600,76 | 744,08 |
| Déficit de las 12 vueltas (Wh) | 0 | 528,94 |

El control lunar pierde suministro a los 2520 s durante unos 159 s en cada vuelta. La primera capacidad común viable en pasos de 10 Wh es 750 Wh. En el ensayo de solo batería se conservan los 2000 W y después se prueban 1800 W. La potencia mínima común nominal en pasos de 10 W es 1640 W. Repite con eficiencia de 92 % y paneles de 1500 W para ver dos cambios aislados insuficientes y una revisión tras la prueba de estrés.

## Alcance

Una Tierra esférica y una Luna esférica, cada una aislada. Sin arrastre, penumbra, terceros cuerpos, cambios de β, control de actitud, radiación, pérdidas térmicas, límites de corriente ni degradación. La potencia disponible al sol se prescribe en el bus. No estima el área de panel necesaria. Los márgenes ideales no son una especificación de vuelo. El contraste con registros reales sigue pendiente.

El campus de 48 × 48 m usa coordenadas locales, cámara a 1,65 m, recorte, profundidad por píxel y colisiones en planta. El relieve, los edificios y los personajes son ilustrativos. Las barras de las consolas reproducen la carga por décimas del último instante seleccionado, en rojo si no hay cobertura. Consultar a un especialista muestra el ensayo actual. Ir a otra sala es un acceso rápido. No se simula el viaje desde el campus hasta la órbita.

El visor separa las órbitas con un mismo factor de km por píxel. Solo el modo de distancia usa separación Tierra–Luna a escala. Sombras, textura, orientación de los astros y estaciones ampliadas se dibujan para visualizar conceptos. No son efemérides. El reloj se detiene por cuerpo al acabar sus propias vueltas. Cambiar la velocidad de reproducción no modifica el cálculo.

## Datos y atribución

Consultados el 31 de diciembre de 2026.

- JPL Solar System Dynamics, [radios planetarios](https://ssd.jpl.nasa.gov/planets/phys_par.html), [satélites](https://ssd.jpl.nasa.gov/sats/phys_par/) y [parámetros astronómicos DE440](https://ssd.jpl.nasa.gov/astro_par.html). Radio medio terrestre 6.371.008,4 m y lunar 1.737.400 m. Parámetros μ respectivos de 398600,435507 y 4902,800118 km³/s². Velocidad de la luz 299.792.458 m/s.
- NASA, [distancia media a la Luna](https://science.nasa.gov/moon/facts/), 384.400 km. NASA NTRS, [Thermal Design for Spaceflight](https://ntrs.nasa.gov/citations/20230003714), lámina 36, control de duración de eclipse central.
- Made with Natural Earth. [ne_110m_land 5.1.2](https://github.com/nvkelso/natural-earth-vector/blob/v5.1.2/geojson/ne_110m_land.geojson), [dominio público](https://www.naturalearthdata.com/about/terms-of-use/). Objeto de Git de origen 04811d72fff2701ec67587e30ad8942675b511e3. Para generar tierra.js se redondean los anillos a cuartos de grado, se guardan diferencias sucesivas desde (0,0), se quitan puntos consecutivos repetidos y anillos de menos de cuatro puntos. Su uso es visual.

## Integración y réplica

Desde la raíz, con Node 24, sin instalar dependencias.

```sh
node mundo/compilar.js
node resiliencia/probar.js
node estacion/servidor.js
```

Abre http://127.0.0.1:8787/mundo o descarga el HTML. Si se actualizan las fuentes 04, recompila primero con `node resiliencia/compilar.js`. Los controles anteriores y sus campañas SQLite siguen en /centro y /. Los informes 05 utilizan únicamente el almacenamiento local de ese navegador y origen. Se guardan los últimos 24. Si el navegador bloquea el almacenamiento o existe un registro incompatible, se avisa y las campañas nuevas permanecen en memoria.

En Cuaderno exporta el JSON. Repite el cálculo con «Reproducir JSON» o `node mundo/verificar.js ruta-al-informe.json`. Se comprueban entradas, versión, constantes, decisiones, resultados y estructura. Tolerancia numérica 10⁻⁸ × máx(1, |referencia|). Una réplica comprueba la consistencia interna, sin autenticar autoría ni validar con instrumentos.

Las pruebas incluyen 180 configuraciones deterministas, una segunda contabilidad subdividida, el cruce geométrico de sombra por muestreo, controles extremos, acceso a las salas, persistencia, navegación y reproducción del HTML con DOM simulado. Falta validar en dispositivos Android físicos.
