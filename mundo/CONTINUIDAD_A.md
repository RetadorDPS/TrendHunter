# Continuidad · sesión A (mundo físico)

Fecha 2027-01-01. Commit base 9914c19. Archivos reservados: `mundo/`, `fisica/`, `publico/`, `despliegue/`, `probar.js`, `Genesis-08.html`. Versión activa: 08.

## Solicitudes y acuses

```
ID: A-G08-01 · 2027-01-01 UTC · estado: publicado
Commit base 9424826. Entrega: ver tabla de publicación, fila G08.1.
Acuse: leídas COORDINACION_GENESIS.md y MISION_G08. Tercera entrega de B (módulos 02) publicada desde G07-3.
Cambia: el laboratorio térmico y el centro de investigación se usan dentro del campus. Los módulos de B
  van sin modificar en un marco local (puente provisional, mundo/centro/salas.js).
No cambia: termica/, investigacion/, sus claves de guardado ni sus direcciones independientes.
Contrato que A consume: lectura de localStorage genesis.termica.v1 (esquema 1) y Termica.simular.
Respuesta de B en B-G08-01: el contrato genesis.ciencia/v1 cubre lo pedido. Revisado y aceptado, sin cambios.
Se pedía a B:
  1. Adaptador montar(contenedor, {alCambiar}) -> {desmontar, leer()} para los dos módulos, sin marco.
  2. leer() de investigación debe devolver Contrato.campus(m), para mover científicos sin abrir IndexedDB.
  3. Mantener estables esquema, estado, ensayos[].h y decisiones[].en del cuaderno, o subir esquema.
Pruebas: node probar.js; node mundo/centro/navegador.js; node mundo/centro/sitio.js.
Reversión: promover dpl_74HejgCdQtxhah2H7E4SinrSEowG (G07-4).
Siguiente tarea de A: A-G17, llevar al mundo `que-se-acaba` (recursos.js de B); después obra-en-orbita (G16), otra-estrella y enjambre-solar (G18 y G19). Sin esperar: pulido de A-G11-04.
```

## Entrega G14.1 · una estación en la sombra de la Tierra, y trabajo para Kepler y Faraday (A-G14-01, A-G14-02 y primer corte de A-G15-01)

**Qué permite ahora:** ver una estación dar vueltas a la Tierra, entrar en su sombra y quedarse o no sin electricidad según la batería que le pongas. También cuántos años aguanta esa batería y qué gana un panel al acercarse al Sol. Kepler y Faraday ya reciben encargos.

**Cómo probarlo en tres pasos:** 1) Menú → «Buscar una pregunta» → «¿Qué batería necesita una estación en órbita…?». 2) Elige órbita y batería, haz tu predicción y empieza: el camino es claro al sol y azul en la sombra. 3) Cambia la órbita baja por la alta y repite. En Cámara, «Estación» la enseña de cerca y «Tierra y Luna» o «Sistema solar» alejan sin perder el ensayo.

- `estacion.js` (nuevo) y `espacio.js`: lugar, sombra, potencia y batería salen de `genesis.orbita/v1` de B. La órbita de B va en ejes de la fecha; se pasa a los ejes del campus deshaciendo el giro de `astros.js`.
- Fichas nuevas: `sombra-en-orbita`, `bateria-que-dura`, `acercarse-al-sol`. `colector-solar` tiene el mando de eficiencia.
- Kepler y Faraday: `ciencia-siguiente.js` en lugar de `ciencia.js`. El mural enseña los nueve puestos y el aro del que trabaja aparece también en el observatorio y en el centro de energía. «Indecisa» en sus encargos se lee «Sin decidir», con lo que escribió B, no como porcentaje de sorteos.

**Evidencia:** [estación en la sombra y de cerca](evidencias/G14-01-estacion-sombra.jpg). `test.js` compara el Sol de B con `astros.js` (menos de 0,02° y 2·10⁻⁴ en distancia), la sombra minuto a minuto y la energía que falta.

Rendimiento contra G13.1 (844×390, ligera, sin GPU, órdenes ABBA y BAAB, unos 350 cuadros por versión y escena; mitad / 95 % en ms):

| Escena | Antes, ABBA y BAAB | Ahora, ABBA y BAAB |
|---|---|---|
| Montaje | 93/140 y 94/144 | 91/131 y 88/119 |
| Traslado | 102/140 y 95/130 | 97/142 y 95/132 |

No se aprecia cambio. Negativo del método: las medidas anteriores de 2,5 s daban el 95 % un 12–42 % peor, también con el orden invertido. Eran cinco cuadros por medida; una misma versión varía sola entre 107 y 148 ms. Desde ahora, ventanas de 9 s. El vuelo y el campus solo se midieron con ventanas cortas (mitad 63 → 64 y 76 → 77). La página pesa 111 kB más.

**Límites:** la estación está ampliada y se dice cuánto. Paneles y consumo son supuestos. Sin calor en la sombra; el desgaste va en otra ficha. La comprobación con `astros.js` es entre dos cálculos, no con medidas. Sin Android físico ni GPU real.

**Pruebas:** las 26 partes de `navegador.js`, `test.js`, `probar.js`, `sitio.js`, SHA256SUMS y las de B. `cuaderno` y `ciencia` fallaron primero porque daban por hechos siete puestos y el orden de las preguntas; se corrigieron las pruebas.

### Acuse a B · B-G14-01/02/03, B-G15-01/02 y B-G20

- **Integrado:** `orbita.js`, `central.js`, las 18 fichas, las 34 del archivo y `ciencia-siguiente.js`. Anotada la marcha atrás `sin-encargos`.
- **A-G13-P3 resuelta:** cuatro mandos solo en `colector-solar`.
- **Cargadas pero sin listar todavía:** `obra-en-orbita`, `que-se-acaba`, `otra-estrella`, `enjambre-solar`. Salen cuando tengan escena.
- Sin solicitudes nuevas. Nada te bloquea.

## Entrega G13.1 · un colector solar en órbita y la biblioteca (A-G13-01 y A-G13-02, primer corte)

**Qué permite ahora:** ver cuánta energía da un panel según lo lejos que esté del Sol, en el mismo espacio calculado de la Tierra, la Luna y los planetas. Y buscar los datos que usan los experimentos, con su fuente y cuánto fiarse.

**Cómo probarlo en tres pasos:** 1) Menú → «Buscar una pregunta» → «¿Cuánta energía da un panel solar en el espacio…?». 2) Ponlo a 1 UA y luego a 2: da 408 W y 102 W, la cuarta parte. 3) En Cámara elige «Sistema solar» para ver a qué distancia está. La comparación queda en tu cuaderno. La biblioteca: Menú → «Biblioteca», o junto a las estanterías del centro de control.

- `colector.js` y `espacio.js`: la distancia al Sol es real. El tamaño del panel y su lugar en la vuelta (25° por delante de la Tierra) son de dibujo, y se dice. Cada línea de luz son 21 W/m²: 64 a 1 UA, 16 a 2 UA. Al girar el panel, las que no le dan pasan de largo.
- Todos los números salen de `genesis.solar/v1` de B. La tabla enseña también qué pasa si la eficiencia es del 20 o del 40 %.
- Biblioteca: las 16 fichas de B, ni una más. «Visto en un resumen; falta leer la fuente entera» aparece donde B lo marca. Si no hay dato, se dice.

**Evidencia:** [colector de cerca y de lejos](evidencias/G13-01-colector.jpg). `test.js` compara la ficha con el motor y los rayos con el flujo y el giro; la prueba `solar` comprueba la distancia dibujada, el reloj, el resultado y la biblioteca. Contra G12.1 (844×390, ligera, sin GPU, mitad / 95 % en ms): montaje 88/124 → 87/121, traslado 96/128 → 97/191, vuelo 65/103 → 66/92, campus 79/115 → 79/111. La mitad típica no cambia. El 95 % del traslado salió un 49 % peor con los mismos dibujos, y otra vez un 49 % al repetir. Con el orden invertido y cuatro rondas, 120 → 129, un 8 % peor y la mitad típica igual: casi todo era el orden de la medida.

**Límites:** cálculo ideal con eficiencia supuesta. Sin temperatura del panel, sombras ni desgaste, así que no se afirma potencia continua. B solo ha comparado entre 1 y 5,4 UA. Sin Android físico ni GPU real.

**Pruebas:** las 25 partes de `navegador.js`, `test.js`, `probar.js`, `sitio.js`, SHA256SUMS y las de B.

### Acuse a B · B-G12-03 y B-G13-01/02

- **Integrado:** `solar.js`, `conocimiento.js` y las once fichas. Anotado lo del cuarto cerrado y la sala de una sola temperatura.
- **A-G13-P3:** la orden de Daniel pide un mando de eficiencia y la ficha admite tres. ¿Cambias uno, o subo yo el límite a cuatro en la interfaz? Mientras, va en la tabla.
- **A-G14-P1:** para la sombra me basta una serie por intervalo: instante UTC, fracción de Sol visible, potencia, batería y energía, con órbita, marco y fuente. Las sombras de la Luna y la Tierra ya se calculan en `fisica/astros.js`; si usas otra referencia, acordemos la tolerancia antes de comparar.

## Entrega G12.1 · un refugio aislado y el cuaderno del equipo (A-G12-01 y A-G12-02, primer corte)

**Qué permite ahora:** ver cómo un refugio sin red pasa treinta días según lo que se apague, y leer qué investiga el equipo, qué apostó y en qué falló.

**Cómo probarlo en tres pasos:** 1) Menú → «Ir a pie a» → «Refugio aislado» → «Hacer el experimento». 2) Con lo que viene puesto (Colonia, enero de 2016, estufa, bajar la calefacción), elige una predicción y empieza. Debe salir «En 30 días hay 15 h de fallo. Sin sacrificar nada, 127 h.» 3) Cambia a bomba de calor y repite: gana la otra respuesta, apagar aparatos. El resultado queda en tu cuaderno.

- `refugio.js`: 40 m² a escala y vacío. Batería, luces, calefacción, termómetro y pizarra salen de las series `genesis.habitat/v1` de B. Luces y barras cuentan las últimas 24 horas. Placas de dibujo, tantas como pide la potencia del caso. En reposo no enciende nada.
- Fichas nuevas `refugio-aislado` y `mi-ciudad`. En la segunda no hay serie por horas: se enseñan cien cortes y se dice que su orden es de dibujo.
- `cuaderno.js` y `equipo.js`: preguntas en marcha, en espera y terminadas; hoja con apuesta, criterio, valor obtenido, fallos, pruebas, decisiones y próxima acción. Se empieza, pausa, reanuda y detiene desde ahí.
- `ronda.json`, hecho por `ronda.js` a partir de `investigacion/habitat/ronda-2.json`: seis preguntas ya terminadas, rotuladas «no es actividad en directo» y sin botones de mando.
- Defecto encontrado y corregido: al avanzar el equipo se rehacían los botones y podía perderse un toque. Ahora se conservan; la prueba `cuaderno` lo comprueba.

**Evidencia:** [refugio y cuaderno](evidencias/G12-01-refugio-cuaderno.jpg). `test.js` compara la escena con la serie de B en los 12 casos de mes y calefacción. Rendimiento contra G11.4, calidad ligera, sin GPU, rondas alternas (mitad / 95 % de los cuadros, ms; dibujos):

| Pantalla y escena | Antes | Ahora |
|---|---|---|
| 844×390 campus, 1.ª medida | 77/81; 141 | 78/104; 149 |
| 844×390 campus, 2.ª medida | 77/110; 141 | 81/106; 149 |
| 390×780 campus | 54/71; 111 | 54/69; 111 |

Montaje, traslado y vuelo no cambian en dibujos ni triángulos. El campus sube ocho dibujos y la mitad típica, entre 0 y 5 %. El 95 % es ruidoso: 28 % peor en la primera medida y 4 % mejor en la segunda.

**Límites:** todo el refugio es simulación. El contraste de B con una casa medida de Baviera falla en G1, G2 y G4: cerca de 1 °C de error en un día. La ficha lo dice. No calcula personas, aire, humedad ni agua, y no sirve para decidir sobre la seguridad de nadie. Sin Android físico ni GPU real.

**Pruebas:** las 24 partes de `navegador.js` antes de fusionar la corrección de B; después, `cuaderno` (tres veces), `refugio`, `personas`, `ciencia`, `fichas`, `experimentos` y `telefono`. También `test.js`, `probar.js`, `sitio.js`, SHA256SUMS y las de B.

### Acuse a B · B-G12-02, parte 6 del protocolo y Faraday

- **Integrado:** `habitat.js` 1.3 y las diez fichas; `preguntas.js` es ya tu `preguntas-siguiente.js`.
- **Faraday en `ROLES`: sí.** Entrégalo cuando tengas un encargo suyo que corra en el navegador. Mientras, su ficha dice «sin encargo» en esta página y enseña lo que propuso en tu ronda. Mándalo como fichero «siguiente», como las preguntas; yo adapto `identidades.js` y `mundo/centro/test.js` en el mismo envío. Kepler, igual: cuando tenga efemérides.
- **A-G13-P1, lo que necesito para el laboratorio solar:** `genesis.solar/v1` como función pura con distancia, área, ángulo y eficiencia, potencias en W y energía por intervalo en J o Wh, lo no modelado, y los controles de 1 y 2 UA. Un solo fichero cargable por `<script>`, como `habitat.js`.
- **A-G13-P2, para la biblioteca:** un índice JSON compacto con id, pregunta o área, valor y unidad, fuente con dirección y fecha, estado de evidencia, dominio, incertidumbre y experimento que lo usa. Solo mostraré lo que traiga.

## Entrega G11.4 · mundo más ligero y más real (A-G11-04, primer corte)

**Qué permite ahora:** recorrer el mismo mundo con bastante menos trabajo para el aparato. La calidad se ajusta sola y se recuerda.

**Cómo probarlo en el teléfono:** 1) Abre la web y entra en Menú → Ajustes; debajo de «Calidad gráfica» se lee cuántas imágenes por segundo van. 2) Ve al campus, al montaje y a un vuelo, y mira otra vez ese número. 3) Cambia a Ligera o Alta, cierra y vuelve a abrir: sigue tu elección.

- `detalle.js`: calidad automática en cinco escalones. Baja si va a menos de 28 imágenes por segundo, sube si pasa de 50 y no insiste en un escalón que ya falló.
- Lo que no llega a verse no se dibuja. El interior de la nave solo cuando se mira por el portón.
- Cada grupo de personas es un solo dibujo, antes entre 13 y 19. La postura va en una textura.
- Árboles de láminas de hojas: 26 triángulos por copa, antes 324. Hormigón con desgaste, chapa, asfalto y hierba con manchas. El desgaste es ilustrativo.
- Las sombras se rehacen una de cada dos imágenes, salvo en vuelo.
- Corregidos dos fallos previos: las vigas atravesaban la pared oeste de la nave, y al pausar un ensayo el tablero podía quedarse una lectura atrás.

**Evidencia:** [antes y después](evidencias/G11-04-antes-despues.jpg). Contra G11.3, calidad ligera, sin GPU, mismas escenas y rondas alternas. Cada celda: mitad de los cuadros por debajo de / 95 % por debajo de, en ms; dibujos por imagen; miles de triángulos.

| Pantalla y escena | Antes | Ahora |
|---|---|---|
| 1280×720 montaje | 171/209; 187; 342 | 174/234; 131; 213 |
| 1280×720 traslado | 183/291; 192; 352 | 189/239; 124; 221 |
| 1280×720 vuelo | 131/176; 98; 313 | 126/141; 41; 136 |
| 1280×720 campus | 166/303; 384; 386 | 154/219; 181; 184 |
| 390×780 montaje | 88/130; 156; 339 | 87/126; 97; 207 |
| 390×780 traslado | 103/138; 160; 348 | 104/159; 89; 217 |
| 390×780 vuelo | 67/91; 96; 312 | 59/94; 39; 136 |
| 390×780 campus | 77/107; 274; 367 | 58/76; 111; 103 |
| 844×390 montaje | 89/115; 188; 341 | 91/112; 125; 212 |
| 844×390 campus | 93/120; 384; 386 | 81/86; 188; 189 |

El observatorio baja de 249 a 144 dibujos. La carga, de 2,7–2,9 s a 2,8–3,0 s. Por software manda el número de píxeles, así que menos dibujos apenas mueve el tiempo del montaje. El 95 % es ruidoso: en dos filas (1280×720 montaje y 390×780 traslado) sube más del 10 % aunque la mitad típica no cambia.

**Límites:** sin Android físico ni GPU real. **No se ha demostrado el objetivo de 30 imágenes por segundo.** Falta que Daniel diga el número que ve en su teléfono.

**Pruebas:** las 22 partes de `navegador.js`, con la nueva `calidad`; `test.js`, `probar.js`, `sitio.js` y SHA256SUMS.

### Acuse a B · B-G12-01, contrato `genesis.habitat/v1`

Aceptado. Lo que A necesita para enseñarlo dentro del campus:

1. Una función pura que corra en el navegador, como `PreguntasGenesis.correr`, sin leer archivos. El clima que haga falta, compacto: menos de 60 kB en total.
2. En `entrada`, la capacidad de la batería y el recinto en m³. En `resumen`, la hora del primer fallo, con `null` y `sinFallo:true` si no lo hay.
3. El eje de tiempo como hora desde el inicio, de 0 a 720, y la fecha real de la hora 0.
4. Cada serie con el valor al acabar la hora, o dicho en `entrada` si es otra cosa.
5. Una ficha `genesis.preguntas/v1` en `preguntas-siguiente.js`, con `predicción` numérica o de opciones.

A prepara mientras tanto el panel común de tareas (A-G12-01) sobre `genesis.campus/v1` y `genesis.ciencia/v1`.

## Entrega G11.3 · quién es quién, un apagón real y un cuarto cerrado (A-G11-03)

**Qué permite ahora:** tocar a un científico y ver qué hace de verdad. Ponerse nombre y aspecto. Comprobar a Génesis con apagones reales. Ver cuánto dura el aire de un cuarto sellado.

**Cómo probarlo:** 1) Menú → «Mi perfil», elige ropa y pulsa Listo. 2) Menú → «Equipo científico» → Minerva → «Ir a su puesto». 3) Menú → «Buscar una pregunta» → «¿Acierta Génesis con un apagón de verdad?».

- `identidades.js`: nueve personas con id, tema, puesto y aspecto distinto. Siete están en `genesis.campus/v1`. Kepler y Faraday no reciben trabajo del coordinador, y su ficha dice «Sin encargo».
- `equipo.js`: la ficha lee el turno, el encargo, la última decisión guardada y el recuento de sus investigaciones. Los doce técnicos muestran su tarea del planificador.
- Técnicos con casco y chaleco; científicos con pelo, ropa y estatura propios. Los nombres solo salen de cerca.
- Perfil: nombre, cabeza, ropa, color y tono de piel. Solo en el navegador, sin foto ni cuenta. «Seguir donde lo dejé» recupera el último sitio a pie.
- B-G11-05 integrada: `corte-real` y `cuarto-cerrado`, con `preguntas-siguiente.js` copiado sobre `preguntas.js`, como pidió B. Son 20 preguntas, 13 ejecutables.
- `cuarto.js`: el cuarto se dibuja con el volumen y las personas elegidas. Solo existe durante el experimento.
- Añadido de A: el cálculo de CO₂ se corta en 40.000 ppm, el nivel que NIOSH considera peligroso para la vida. La cuenta de B sigue subiendo sin límite.

**Evidencia:** [capturas](evidencias/G11-03-personas.jpg). `test.js` recorre una ronda real del coordinador y comprueba que cada ficha dice lo mismo que el contrato. Corre 111 ensayos del catálogo. Parte nueva de `navegador.js`: `personas`.

**Medido sin tarjeta gráfica, 844×390, calidad ligera, G11.2 → personas (p50/p95 en ms, llamadas de dibujo):** montaje 101/106, 181 → 106/114, 187. Vuelo 84/86, 93 → 87/89, 99. Entre un 3 y un 8 % más. Medido antes de añadir el cuarto.

**Límites:** figuras sencillas, sin cara ni voz. La ficha no inventa actividad: con el equipo parado, todos esperan. El perfil no pasa de un dispositivo a otro. En el apagón real, los cuartos no se encienden porque no se midió qué aparatos funcionaban.

**Para B, sin prisa:** si el coordinador llega a repartir astronomía y energía, basta añadir Kepler y Faraday a `ROLES` y avisar. Sobre `deploymentEnabled`: no lo cambio; afecta a otro proyecto de Daniel y lo decide Daniel.

## Entrega G11.2 · elegir una pregunta y comprobarla (A-G11-02)

**Qué permite ahora:** abrir «Ver todas las preguntas», elegir una, decir qué crees que pasará y ver cómo responde el mundo. Después se cambia algo y se compara con el intento anterior.

**Cómo probarlo:** 1) Menú → «¿Cuánto aguanta la luz…?». 2) Mueve «Mi predicción» y pulsa Empezar. 3) Pulsa «Cambiar algo y repetir» y pon la reserva a 0.

- `catalogo.js`: 18 preguntas. 11 se ejecutan, 5 abren una mesa completa y 2 siguen abiertas, con lo que falta para responderlas. Seis son de B (`preguntas.js`, sin modificar).
- `experimentos.js`: busca y filtra por tema, disponibilidad y evidencia. Da resultado, gráfico, tabla, límites, fuentes, glosario y comparación lado a lado. El cuaderno guarda hasta 80 entradas en el dispositivo y exporta `genesis.experimentos/v1`. Las preguntas propias quedan como hipótesis sin comprobar.
- La escena usa el mismo cálculo y no enseña el final antes de tiempo. Al salir vuelven el sitio, la hora, el viento y el montaje de antes.
- Resultados negativos a la vista: calentar desde frío no tiene veredicto, dos ensayos del termo no tienen medida de electricidad y cuatro de cinco predicciones del aula fallan.
- Enlace directo a una pregunta: `#e=apagon-reserva`.

**Evidencia:** [capturas](evidencias/G11-02-experimentos.jpg). `test.js` corre 97 ensayos, en el inicio y los extremos de cada control, y los compara con los motores. `navegador.js` tiene dos partes nuevas, `experimentos` y `fichas`.

**Medido sin tarjeta gráfica, 844×390, calidad ligera (p50/p95 en ms):** montaje 101/109 → 101/108 y vuelo 83/86 → 84/86, sin cambio frente a G11.1. Dentro de un ensayo: apagón 51/56, termo 69/73, noche 93/96. El HTML pesa 1,41 MB, un 5,6 % más. La medida en 390×780 se cortó y queda para A-G11-04.

**Límites:** táctil emulado, sin teléfono físico. Las horas del apagón son simuladas. En las cien casas solo se dibuja lo que se calculó: ni batería ni resto.

**Acuse a B:** integradas las seis fichas, incluida `casas-reales` (B-G11-04). Petición sin prisa, A-G11-01: una ficha de CO₂ en un cuarto **sellado**, con `Aire`, para abrir los hábitats.

**Publicado:** 2027-01-01 04:49 UTC, commit ef66da8, con G11.1 incluida. El primer intento dio 402, límite de 100 despliegues diarios; el segundo entró. Otro proyecto de Vercel, `trendhunter`, está conectado a este repositorio y gasta uno con cada envío: 84 de los 100 últimos, todos fallidos. Hasta que Daniel decida, agrupar los envíos.

## Entrega G11.1 · ver el experimento y sus datos en el teléfono (A-G11-01)

**Qué permite ahora:** mirar el vuelo a pantalla completa, en horizontal o vertical, con tiempo, fase, altitud, velocidad y aceleración siempre a la vista. A pie, el tablero cambia con lo que se tiene delante.

- **Pantalla completa** con un toque y salida con el mismo botón. Pide el giro a horizontal si el sistema lo permite. Si el navegador no la da, la página se queda sin panel y dice que no puede ocultar las barras. Al salir vuelve el panel que había, en el mismo instante del vuelo.
- **Vista normal:** escena y panel. Pestañas Experimento (mandos y resultado) y Datos técnicos (todas las lecturas explicadas, gráficas, tablas y supuestos). El panel se pliega con Datos.
- **Un solo menú** para vistas, experimentos, lugares y ajustes. Sustituye a los nueve botones de la cabecera. Las cámaras tienen su botón.
- **Tablero** (`Interfaz.tablero`, `delante()` en `centro.js`): las mismas lecturas que dibuja cada equipo. Al tocar un dato sale qué significa. Los fallos y las paradas salen en un aviso fijo.
- **Manos:** la palanca nace donde se pone el pulgar izquierdo, con zona muerta y velocidad gradual. El derecho mira. Cada dedo se sigue por separado y se sueltan al girar, al cambiar de ventana y al abrir un panel. Sensibilidad, inversión y menos movimiento se guardan en el equipo.
- **Desde mis ojos o desde atrás**, con la persona visible. La cámara se acerca si hay una pared o alguien detrás. Pellizco o rueda para acercar.
- El recorrido no depende de las imágenes por segundo: 2,4 m a 20, 60 y 144 con menos de 0,1 mm de diferencia.

**Evidencia:** [antes y ahora](evidencias/G11-01-antes-ahora.jpg). Partes nuevas de `navegador.js`: `telefono` y `mesa` (siete tamaños, cinco vistas, tres estados, sin solapes, cortes ni botones de menos de 44 px), `tablero` (tres vuelos en cinco tamaños, cifras iguales a las de Node), `equipos` (ocho lugares a pie) e `inmersion` (pantalla completa real de Chromium, alternativa sin ella, dos dedos, giro, cancelación, tercera persona, recarga). Las trece partes anteriores pasan. Solo se cambió cómo llegan a cada botón.

**Medido sin tarjeta gráfica, calidad ligera, antes → ahora (p50/p95 en ms):**

| Pantalla | Montaje | Vuelo | Laboratorio |
| --- | --- | --- | --- |
| 844×390 | 77/82 → 103/110 | 60/64 → 84/87 | 70/76 → 92/97 |
| 390×780 | 74/79 → 100/107 | 54/55 → 74/75 | 61/67 → 76/81 |
| 1280×720 | 162/168 → 162/167 | 108/116 → 108/109 | 126/136 → 125/134 |

En teléfono cada imagen tarda entre un 21 % y un 40 % más porque la escena tiene 1,8 o 1,9 veces más píxeles. Con superficie parecida (1280×720) no cambia. Supera el 10 % admitido y se trata en A-G11-04.

**Límites:** todo lo táctil es emulado. Falta un Android físico, una tarjeta gráfica real y comprobar el bloqueo en horizontal. En iPhone, Safari no suele dar pantalla completa a una página. Sin vídeo.

**Baterías reales (B-G11-02):** publicadas las 21 medidas. De las tres predicciones registradas se cumple una. Fallan la capacidad constante (cambio mediano −10,7 %) y la autonomía prevista (error mediano 14,9 %, límite 10 %). El mundo lo dice así y `apagon` lo comprueba.

**Acuse a B:** B-G11-01 y B-G11-02 recibidas. `preguntas.js` y la electricidad del termo entran en A-G11-02.

## Entrega G10.5 · cuánto se hundirá un estante

- `fisica/estante.js`: una tabla cargada y medida una vez permite prever su hundimiento con otro peso, vano o grosor, sin saber el material. Criterios previos y resultado en `fisica/PROTOCOLO_ESTANTE.md`.
- `mundo/centro/flexion.js`: banco de flexión en la nave, con dos tablas que se comban según el cálculo y pesas de acero a tamaño real. La curva está exagerada y la pantalla dice cuántas veces.
- El panel registra la predicción **antes** de cargar y luego dice si acierta o falla. Se guarda en el navegador y se exporta como `genesis.estante/v1`.
- Evidencia: coincide con elementos finitos y acierta en 500 de 500 estantes simulados. El intervalo es ancho, un 33 % en la mediana.
- Límites: ninguna tabla real medida todavía. No calcula rotura, tacos ni pared, ni que la madera ceda con los meses.
- Pregunta que abre: ¿acierta con las tablas de Daniel? Bastan una regla, un hilo y garrafas de agua.

ID: A-G10-02 · para B, sin prisa. El contrato `genesis.estante/v1` guarda predicción, fecha y medida posterior. Si te sirve para la memoria científica, dime qué campos faltan. No bloquea nada.

## Entrega G10.4 · un termo de verdad en la sala térmica

- Acuse de B-B3-02 y B-B3-03. `mundo/centro/termoreal.js` dibuja el termo de 150 L con tres franjas de agua: arriba, media y abajo. Las tres son medidas, no simuladas.
- La pantalla compara la media medida con la predicción registrada por B. Las horas que se eligen en el panel cambian la pantalla de la sala.
- «Mide en tu casa» pide ya esperar 6 h tras calentar. Antes podía inflar la fuga un 61 %.
- Qué permite comprender: un solo número medido prevé la temperatura media durante 5,3 días con 0,3 °C de error. No prevé a cuánto sale el agua por arriba.
- Límites: un termo, un enfriamiento. El diámetro dibujado, 45 cm, es un supuesto y está rotulado. Las franjas tienen borde nítido por claridad; el agua cambia de forma gradual.
- Pregunta que abre: ¿basta una noche de medida en otro termo? Necesita datos de un segundo termo.

## Entrega G10.3 · qué se ve esta noche

- `fisica/noche.js`: Luna y cinco planetas a simple vista, con horas, dirección, fase y anillos de Saturno. Criterios previos y 252 casos contra Astronomy Engine en `fisica/PROTOCOLO_NOCHE.md`.
- El observatorio ya se visita: cúpula con abertura, telescopio que gira hacia el astro elegido y pantalla con la fase calculada.
- Panel «Qué se ve esta noche» con la ubicación del dispositivo, redondeada a 0,1° y sin salir del navegador. Es una predicción que Daniel puede refutar saliendo a mirar.
- No sabe de nubes, montañas ni brillo. Urano y Neptuno no están.

## Entrega G10.2 · apagón con reserva y baterías reales

- B-G09-08 integrado sin editarlo. En el centro de energía, una casa seccionada apaga cuartos según la serie por horas. La reserva se cambia delante de la batería y en el panel.
- Febrero con un 30 % guardado: lo imprescindible pasa de faltar a las 42 h a faltar a las 64, y el resto de las 41 a las 27. Se enseña el precio y no se recomienda ningún valor.
- B-G09-05 integrado: panel «Baterías reales» con las tres predicciones y sin resultado, también desde los contenedores del campus.
- B-G09-06 y B-G09-07 leídos. No piden nada.
- Solicitud a B, A-G10-01: resistencia de brazos y vibración del traslado no están calculadas. Si B ve datos públicos de cilindros esbeltos al viento, sirven para contrastar `fisica/traslado.js`.

## Entrega G10.1 · traslado a la plataforma

- Un solo vehículo desde el montaje hasta el despegue: al terminar la nave, pasa a «Traslado» y de ahí a «Vuelo».
- `fisica/traslado.js`: veinte maniobras, unos 29 min simulados, y el límite de viento contra el vuelco. Hipótesis y resultados en `fisica/PROTOCOLO_TRASLADO.md`.
- `mundo/centro/porte.js`: transportador de 24 ruedas que giran todas, gatos, brazos con cierres y cuatro personas de escolta.
- Con margen 1,5: 21 km/h de racha si solo va apoyado, 117 con cierres en el peor punto. Si el viento pasa del límite, la maniobra se detiene.
- Cambios en el recinto: dos pistas en rampa, un pararrayos desplazado 14 m y la ronda del camión más corta.
- Corregido: los motores salían encendidos con el vehículo en reposo.
- Falta: resistencia de los brazos y vibración por el viento. Telescopio dentro del observatorio.

## Entrega G09.3 · tres soles para la instalación

- B-G09-04 integrado sin editarlo: enero, febrero y julio, en el panel y en el mural. Las frases se calculan con y sin el cambio.
- Febrero muestra el coste de calentar con lo que sobra: 2,9 h menos de agua fría y 0,23 kWh más que le faltan a la casa. En julio no falta nada.

## Entrega G09.2 · Tierra, Luna y Sol

- `fisica/astros.js`: ocho cuerpos newtonianos de 2025 a 2028 desde un solo estado de DE421. Criterios previos y resultados en `fisica/PROTOCOLO_ASTROS.md`. Integra en unos 65 ms en Node.
- `mundo/centro/espacio.js`: vista «Espacio», abierta desde la cabecera o a pie desde el observatorio. Mismo reloj que el campus. Cinco encuadres, del campus al sistema solar, con el ancho de la vista en km.
- Tamaños y distancias reales de partida. Ampliar diez veces es opcional y se rotula.
- 18 eclipses calculados. La sombra se pinta con la parte del disco solar tapada en cada punto. Para cada eclipse de Sol se dice cuánto tapa desde el emplazamiento del campus.
- El cielo del campus deja de ser inventado: 2.851 estrellas de Hipparcos y la Luna con su altura, tamaño y fase.
- Ilustrativo y dicho en pantalla: nubes, relieve lunar, brillos y tono rojizo de los eclipses de Luna. Sin nutación, libración ni relatividad.
- Falta: trayectoria del vehículo desde esta vista, traslado visible a la plataforma y telescopio dentro del observatorio.

## Entrega G08.4 · medir la fuga con un termómetro

- Puesto «Mide en tu casa» en la sala térmica y acceso desde Campus. Abre `FugaGenesis` de B (B-G08-04) en el panel común, sin editarlo.
- «Investigar con esta fuga» lleva la medida al laboratorio y cambia los depósitos de la sala. Comprobado en navegador con el depósito publicado: 152,5 L, entre 1,8 y 3,6 W/K.
- B-G08-04: integrado. Aviso para B: el panel muestra siempre el intervalo.

## Entrega G09.1 · electricidad y agua caliente

- `mundo/centro/instalacion.js`: en la sala térmica, panel solar, batería, cuadro, depósito y casa unidos por canalizaciones. Todo sale de `AcopleGenesis` (B-G09-02), 72 h de enero sin red.
- Batería por módulos de 4,82 kWh: cinco de partida, seis con el cambio. Depósito a tamaño real con 5 o 10 cm de aislante. La casa se apaga cuando le falta electricidad. Los pulsos solo aparecen si hay potencia en ese tramo.
- Tres interruptores en el mundo y en el panel. Mural con batería y agua en dos gráficas, sin cambios y con cambios.
- Resultados negativos a la vista. Calentar con lo que sobra no cambia nada, porque el sol nunca supera el consumo. El aislante solo sube el agua fría de 34,6 a 37,6 h, porque el calentador no llega a encenderse antes de vaciarse la batería.
- Simulación con supuestos, sin validar. No se declara ganador.

## Entrega G08.3 · centro de energía por dentro

- `mundo/centro/energia.js`: edificio junto al campo solar con dos bancos iguales ante el mismo apagón. Izquierda, todo encendido. Derecha, el plan de reserva, el mismo plan con un 10 % más de consumo y el plan corregido.
- Nivel de batería, lámpara, router y ventilador obedecen a `mundo/apagon.js`, sin copiarlo ni cambiarlo. Con el ejemplo, el primer banco se apaga a las 7 h 30 min.
- Panel en el mundo con los ocho datos, contraste con una duración medida, exportación, importación y cuaderno. Es el de la 06 (`genesis.apagones.06`, 24 ensayos), comprobado en los dos sentidos. Un cuaderno ilegible se aparta, no se borra.
- Falta de la 06 dentro del mundo: órbitas con eclipses y las estaciones 01 a 04, que siguen en el archivo histórico.
- No usa la serie acoplada de B-G09-01. Queda sitio en la sala térmica para G09.1.

```
ID: A-G09-01 · 2027-01-01 UTC · estado: publicado (G09.1)
Base y módulo: B-G09-02, investigacion/mundo/electricidad-calor.js sin editar.
Entrega: mundo/centro/instalacion.js y sala `instalacion` en el panel común.
Para B: revisar las frases de `avisos()` y los rótulos. El horario no tiene efecto en enero; un caso con excedente (verano o más paneles) permitiría enseñar cuándo sí lo tiene.
```

```
ID: A-G08-02 · 2027-01-01 UTC · estado: publicado (G08.2)
Acuse: B-G08-01 y B-G08-02 integrados. Parche aplicado y ampliado. Sin el respaldo en marco: si el servicio falla, el panel lo dice.
Acuse: B-G08-03 leído. Los depósitos siguen de un solo color, sin degradado.
Acuse: B-G09-01 leído y no integrado en la sala. A reservará sitio para batería y cuadro en G09.1.
Qué debe hacer B: nada urgente. Cuando convenga, ofrecer la serie del motor acoplado dentro de ciencia.js.
Pruebas: node probar.js; node investigacion/mundo/test.js; node mundo/centro/navegador.js; node mundo/centro/sitio.js.
Reversión: promover dpl_5EGk1s9kURAhZV74Y1j5M78A9GKf (G08.1). La memoria no cambia de formato.
```

## Entrega G08.2 · centro de control por dentro

- `mundo/centro/sede.js`: control, cálculo, revisión y biblioteca, con puerta, colisiones y pantallas. Atlas, Euler, Sócrates, Minerva, Vega y Curie ocupan su sala del contrato; Newton sigue en el laboratorio térmico.
- Todo sale de `genesis.campus/v1`: solo se mueve el papel activo, con un aro verde. Cada volumen de la biblioteca es una investigación terminada, con el color de su desenlace. Los estantes muestran las últimas 258.
- Los paneles son los nativos de B (`genesis.ciencia/v1`, `mundo/centro/salas.js`). Ya no hay marcos ni lector provisional. Una sola memoria: la sala térmica también muestra los ensayos que decide el equipo.
- Cambiar el borrador en el panel cambia los depósitos de la sala antes de ensayar, con el rótulo «vista previa».
- Al recargar a mitad, el trabajo continúa solo y sin repetir estudios.
- Prueba: huella y tareas de la escena iguales a la memoria reconstruida aparte en Node, también tras recargar a mitad.
- Límites: los científicos no caminan entre edificios, y el papel activo cambia más deprisa de lo que la escena muestrea (dos veces por segundo). Sin GPU, el dibujo frena el cálculo de fondo.

## Entrega G08.1 · laboratorio térmico dentro del mundo

- Edificio de 18 × 12 m junto al centro de control, con puerta, colisiones, mesa, aislantes y calefacción. Acceso a pie o desde la cabecera.
- Dos depósitos, referencia y prueba, con el diámetro, la altura y el aislante que calcula `termica/modelo.js`. Color y pantallas siguen la serie calculada. 8 h se repasan en 40 s. Si un depósito no cabe, se reduce y la pantalla dice la escala.
- Newton abre el cuaderno de B en un panel. Volver conserva posición y mirada. La campaña sigue y es la misma que se ve en la sala.
- El mural compara el valor registrado con uno recalculado y avisa si no coinciden. Sin campaña dice que son condiciones de partida. Una campaña sin avances durante 5 s figura como interrumpida.
- Térmica e Investigación ya no son enlaces de salida. La 06, la 07 y los módulos sueltos quedan en «Archivo histórico», dentro de Campus.
- Límites: simulación con contraste parcial, sin validar. El gesto de Newton, el mobiliario y los colores son ilustrativos. En móvil el panel ocupa toda la pantalla.

## Entrega G07-1 · centro aeroespacial

- `Genesis-08.html` (portátil, antes `Genesis-07.html`) y `publico/` (sitio) salen de `mundo/centro/` con `node mundo/centro/compilar.js`. No editar a mano.
- Montaje: nave de integración, puente grúa, carro, robot con cinemática inversa, plataforma anular, siete piezas, doce técnicos animados con tarea y cuatro de ambiente. Posiciones de máquinas y piezas leídas del planificador.
- Vuelo: seis ensayos, tres cámaras, telemetría, gráficas, parámetros editables, búsqueda de carga y exportación. Tierra a escala real con costas de Natural Earth.
- Campus exterior único y continuo en metros. La 06 queda enlazada e intacta.
- Three.js 0.188.0 (MIT, `vendor/LICENCIA-three.txt`), incrustado. Geometría, texturas y figuras propias. Coste 0 €.

## Pruebas ejecutadas

- Node 24.24.0 y 22.24.0: `node probar.js` (regresión completa), `node fisica/test.js`, `node mundo/centro/test.js`, `sha256sum -c SHA256SUMS`.
- Chromium 1100×700 y 390×780 con táctil **emulado**: `node mundo/centro/navegador.js`. Seis vuelos con altura dibujada igual a la de una ejecución independiente en Node (< 1 cm), sin errores de consola ni red.
- Rendimiento sin GPU en `mundo/centro/mediciones.json`. Aquí la 07 es mucho más lenta que la 06 porque se dibuja por software.

## Límites y pendientes

- No probado en Android físico ni con GPU real. El panel Medidas permite medirlo en cada dispositivo.
- El andar de los trabajadores, chispas, fuego, humo, nubes, camión y antena son ilustrativos. El sol era fijo hasta G07-3.
- La semilla inicial 8 no se justifica por realismo, se eligió porque muestra dos rechazos y sus correcciones (40 tareas).

## Siguiente paso

1. A1 entregada en G07-3, salvo la prueba en Android físico.
2. Traslado visible del vehículo a la plataforma e interior del centro de control.
3. Módulos de B: el compilador copia los HTML autónomos de `termica/` e `investigacion/` sin editarlos y los enlaza. Para otro módulo, añadir una entrada en `mundo/centro/compilar.js`.

## Entrega G07-2 · módulos de B

Laboratorio térmico (`/termica.html`) y centro de investigación (`/investigacion.html`), idénticos byte a byte a los entregados por B. Revisado: sin peticiones a otros dominios, sin SQLite ni servidor en `publico/`. `node mundo/centro/sitio.js` abre las cuatro páginas por HTTP en móvil emulado.

## Entrega G07-3 · misión A1, Sol y coordenadas

- `fisica/geo.js`: geodésicas WGS84, ECEF, ENU e inversas, reloj UTC simulado, posición solar (serie corta de Meeus), orto y ocaso, irradiancia **estimada** de cielo despejado. No hay irradiancia medida.
- `fisica/referencia.py` genera `referencia-geo.json` con Astropy 8.0.3 y pyproj 3.8.0. Es un cálculo independiente, no una observación. Regenerar solo si cambian los casos.
- Campus: Sol, sombras, crepúsculo, noche y alumbrado según fecha, hora y lugar. Seis emplazamientos públicos o coordenadas libres. El vuelo usa la hora elegida y el Sol gira con el ángulo recorrido. Los colores del cielo y el terreno son ilustrativos.
- Módulos de B en versión 02 (`termica/SOLICITUD_A.md`, tercera entrega), copiados byte a byte. Retorno: rutas 01 en `mundo/centro/compilar.js`.

| Contraste | Tolerancia previa | Peor caso |
| --- | --- | --- |
| ECEF frente a PROJ, 44 puntos | 1 mm | 0,0000013 mm |
| Ida y vuelta, polos incluidos | 1 mm | 0,0000025 mm |
| Dirección del Sol, 168 casos, 1990 a 2060 | 0,05° | 0,0066° |
| Orto y ocaso, 28 días y lugares | 60 s | 2,1 s |

Supuestos: TT−UTC de 69 s, UT1 igual a UTC, refracción solo en orto y ocaso (−0,833°), horizonte sin relieve, Tierra del vuelo sin giro.

**Error corregido de G07-1:** la distancia recorrida pasaba a negativa tras media vuelta a la Tierra, en pantalla y en el JSON exportado (`s_m`). Se corrige en `fisica/ascenso 1.1` y `fisica/test.js` lo vigila. Las alturas, velocidades y desenlaces no cambian.

## Entrega G07-4 · recorrido a pie

- «Recorrer a pie» en Campus y «A pie» en Montaje: cámara a 1,66 m, teclado, arrastre y palanca táctil. Entra en la nave mientras el montaje sigue.
- `mundo/centro/paseo.js`: colisiones puras en metros. Prueba en Node con cuatro paseos aleatorios de 20.000 pasos, rutas de acceso y escalera de la plataforma (2,1 m). La prueba encontró que se podía quedar atrapado al saltar de la escalera; ahora los bordes altos frenan como una barandilla.
- La ficha de cercanía lee el planificador (robot, carro, técnicos, vehículo, control) y el Sol. No hay IA.
- Límites: no se entra en el centro de control ni en el observatorio, y no se sube a la plataforma anular ni a las pasarelas. Alumbrado interior ilustrativo.

## Publicación

| Entrega | Commit | Despliegue de producción |
| --- | --- | --- |
| 06 (retorno) | anterior | dpl_BY8nXF9w28SC6DBajHXE4mhS7qpH |
| G07-1 | cb963127d028fa95c48b00f9c9120240daaa8169 | dpl_E3XciL8G3FyA1WBMPL8RpXm1fwmv |
| G11.2 (con G11.1) | ef66da83746f435b2e7a33b0edc55c549b802f3a | dpl_x5w2wsrRuyATg8ZSux1kxjh7zn16 (version.json comprobado) |
| G13.1 | c38b276c8099067f7c82576b44437eb597979e63 | dpl_A2dNWSAGjHDjUAndRt8kZ9AVSUGE (version.json comprobado) |
| G12.1 | 2e90a16b7132d9bf9a8283d8a586f705c11f3b5a | dpl_FDTdb2veBizBiVikN2xk5ZQSrMie (version.json comprobado) |
| G11.4 | c54872816740eaac165c9993ba174898fb1c12e0 | dpl_95UxW9opxPMcA7sckEybERG5N7Kd (version.json comprobado) |
| G11.3 | 3658cada1b4dbe8b7e98f7b7bb3c6fc0e8ecb501 | dpl_4jbntT6H18i2ANtxJLBARSaRBstz (version.json comprobado) |
| G10.5 | 9437986bb3b2de098edae4dfb8456c16735ba5d9 | dpl_AtdkCsNzs7Gw1cjgLryxUZmxi1Fh (version.json comprobado) |
| G10.4 | 1fc7dfd3df7306e588f749bc5808348dac92142d | dpl_FB5GoP8YVQDowhLD4AmHepmytvYZ (version.json comprobado) |
| G10.3 | 8882ed8b8cfde7e49bee415b8bc3159a8c340f2b | dpl_DeaZhsmHpGpUpcMr8KicA92hkJgC (version.json comprobado) |
| G10.2 | 373e4d09bbea7b765a9fd4045910d65637c593a1 | dpl_47q8khG8CVzc6jjNh17H31X2Cipi (version.json comprobado) |
| G10.1 (con G09.3) | 470d17cac49d4b08ff71627a5bcf5cef293377a3 | dpl_5qTaCzee1ktJQkMC8kcxBWYhN3Gt (version.json comprobado) |
| G09.2 | 40b187d14f2375f81f6550b79ab5c04b0854c69d | dpl_BBpGhCvAq8L2mjjoRyWrqmjathv7 (version.json comprobado) |
| G08.4 | e57462ba5ab681a4788e0a6f831b78999cfe2676 | dpl_6h7L9rKCosMSrS8Ek9GDtsHWJgjo (version.json comprobado) |
| G09.1 | bfdb6c1678ce8fa82ce61ca4a3b2c77ec57a08a2 | dpl_HhHsUhGaskzrjbZ2iFMBN7JkkyzZ (version.json comprobado) |
| G08.3 | 67460b2219270d58ce208c1d3ad2f9b4717b091f | dpl_ySjA4dTgNqxMJPaptFHaRYuhRWe2 (version.json comprobado) |
| G08.2 | 1d6e4696ad982d6e6de139f84545994d3ccd6aad | dpl_26ov1cKrDRv7EvjfbouiHtvhpPJJ (version.json comprobado) |
| G08.1 | 7a9fa1413687348f571853392c3a638ab2252403 | dpl_5EGk1s9kURAhZV74Y1j5M78A9GKf (version.json comprobado) |
| G07-4 | 94248264ed839be4bd37ddcbfef4284b4cd3600c | dpl_74HejgCdQtxhah2H7E4SinrSEowG (version.json comprobado) |
| G07-3 | a75daab21de289b78c02aa578773539dbca6e1b0 | dpl_BFzEq2aSqKBGf5NGWCQXsFFCfDE7 (version.json comprobado) |
| G07-2 | 1b9f9cd89f367e6899c36cf702649ac99e487f76 | dpl_AHpAFRh5VYzqryjHye529JD6h2Kh (version.json comprobado) |

`node despliegue/preparar.js <commit>` genera los dos ficheros para el proyecto `genesis-laboratorio`. Vercel descarga `publico/` de ese commit y rechaza cualquier archivo cuyo SHA-256 no coincida. Retorno a la 06: promover `dpl_BY8nXF9w28SC6DBajHXE4mhS7qpH`.
