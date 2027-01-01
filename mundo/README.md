# GÉNESIS 06 · Autonomía doméstica

[Aplicación](../Genesis-06.html) · [Modelo](apagon.js) · [Pruebas](apagon.test.js) · [Controles](marcha.js)

## Ensayo reproducible

Se busca mantener la luz y el router durante un apagón sin recarga. El ventilador se usa desde el inicio durante un número entero de minutos. Las potencias medias son constantes. Para la prueba inicial se supone una batería de 500 Wh al 100 % con rendimiento de descarga del 90 %, una salida máxima de 300 W y cargas de 10 W, 10 W y 40 W. Son parámetros de un ejemplo. El modelo no recomienda un producto ni certifica una instalación.

- La energía útil a la salida en Wh es la capacidad en Wh por la fracción de carga inicial y el rendimiento. Un Wh equivale a 3600 J.
- Con P W de cargas fijas, F W de ventilador, H horas de apagón y m minutos de ventilador, se necesitan P × H + F × m / 60 Wh. La energía útil debe alcanzar para ese total. Además, la demanda simultánea no puede superar la potencia máxima de salida en ningún tramo. Si la supera, se indica que el suministro simultáneo es inviable y se deja el tiempo de corte sin estimar.
- Se parte de la hipótesis de que se mantienen todas las cargas. Si se refuta, se prueban solo las cargas fijas. Si estas caben, se busca por bisección el mayor m viable hasta H × 60. Luego se repite el horario con las potencias multiplicadas por 1,1 y se corrige si hace falta. Se conservan las pruebas fallidas. El caso perturbado es un análisis de sensibilidad, sin datos reservados.
- La búsqueda es monótona porque aumentar m nunca reduce la energía solicitada ni la potencia máxima. Las comparaciones usan productos enteros. Para H ≤ 72 h se necesitan como máximo 30 ensayos, incluidos controles. Las pruebas comparan 500 entradas con búsquedas exhaustivas al minuto y contrastan el control con el balance horario de energía 03 en los casos que respetan la potencia.
- La batería entrega 450 Wh. Con 60 W dura 7 h 30 min. Se necesitan 480 Wh para 8 h. Con luz y router durante 8 h se reservan 160 Wh y quedan 290 Wh para 7 h 15 min de ventilador. El saldo es exactamente 0 Wh. Al aumentar el consumo un 10 %, ese plan falla a las 6 h 49 min aproximadamente. Con esa perturbación el máximo pasa a 6 h 13 min. Quedan menos de 0,5 Wh. El margen para errores es muy pequeño.
- Las barras reflejan energía útil. Al alcanzar la meta, la mesa muestra qué funcionaba hasta ese instante. El color y el movimiento del ventilador indican si recibe energía. El caudal, el giro mecánico y la conexión a internet quedan fuera del modelo.

## Comparación y trazabilidad

El usuario puede declarar, después de calcular, cuánto tiempo duró la batería hasta agotarse con todos los aparatos del control y las mismas condiciones. La estimación usada para la comparación es la duración hasta agotar la batería incluso cuando supera el intervalo de estudio. Diferencia en minutos = predicción menos dato declarado. El porcentaje usa el dato declarado como denominador. Ninguna observación modifica los supuestos del modelo. No confundir la vuelta del suministro con el agotamiento de la batería.

El modelo omite arranques, carga variable, consumo en vacío, límites por temperatura, tensión y envejecimiento. La prueba real, las incertidumbres y la procedencia instrumental quedan pendientes. Para reproducir el informe exportado usa `node mundo/verificar.js ruta-al-informe.json`. La réplica no autentica el dato declarado. Los informes orbitales se conservan en su clave original y los domésticos en otra. La importación recalcula el contenido.

## Movimiento y reproducción

La dirección del mando se mide respecto a la vista al comienzo de cada gesto. Hay zona muerta, aceleración suave y giro limitado. El arrastre manual conserva la dirección de marcha. Las rutas de las entradas visibles se calculan sobre tramos transitables desde la plaza. Si el paso está bloqueado, se conserva el control manual. Los letreros usan la proyección y la visibilidad de la cámara. Las dos vistas de la mesa usan la misma malla y el mismo instante del ensayo.

Compilar y probar con los comandos del [README](../README.md). La 06 mantiene el visor orbital, los informes y el Centro 04. La documentación siguiente describe el módulo orbital de la 05. Para reconstruir el antiguo HTML desde fuentes, consultar el commit b02609c.

---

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
