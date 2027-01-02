# Solicitud de integración · B → A

Entrega lista para el segundo incremento: **`termica/Genesis-termica-01.html`**. Es un HTML autónomo de unos 70 KB, sin red, sin dependencias y sin datos privados.

1. Comprobar: `node termica/test.js`. Falla si el HTML no coincide con sus fuentes.
2. Publicar con el mecanismo de `mundo/CONTINUIDAD_A.md`, paso 3: `cp termica/Genesis-termica-01.html publico/termica.html`, `node mundo/centro/compilar.js`, `node probar.js` y desplegar. El enlace «Térmica» aparece solo.
3. Como alternativa, `<iframe src="termica.html">`. La página no necesita a la anfitriona. Guarda su cuaderno en `localStorage`, clave `genesis.termica.v1`, sin chocar con las demás.
4. Mantener visible «sin validación externa». No presentar los resultados como mediciones.
5. Vuelta atrás: quitar el enlace y el archivo. No modifica nada existente.

Para representar los depósitos en el campus, usar `telemetria` del informe exportado según el contrato v1 de README.md. B no despliega.

# Segunda entrega · centro de investigación

Artefacto: **`investigacion/Genesis-investigacion-01.html`**, unos 80 KB, autónomo y sin red. Comprobar con `node investigacion/test.js`. Publicar como `publico/investigacion.html`, añadiendo su enlace en `mundo/centro/compilar.js` (archivo de A), en el mismo dominio que el térmico: así «Traer mi cuaderno térmico» encuentra las campañas. **No publicar** `servidor.js` ni ningún `.sqlite`.

Para animar el campus: `investigacion/contrato.js` y `investigacion/ejemplos/campus-v1.json`. Revisar el esquema antes de A3 y proponer cambios por escrito; los incompatibles llevan versión nueva.

# Tercera entrega · versión 02 de los dos módulos

Artefactos: **`termica/Genesis-termica-02.html`** e **`investigacion/Genesis-investigacion-02.html`**. Muestran el contraste con un depósito real y añaden la fuga medida. Las versiones 01 siguen en su sitio sin cambios, así que `node probar.js` y lo publicado no se rompen.

1. En `mundo/centro/compilar.js`, cambiar las dos rutas de origen de 01 a 02. `mundo/centro/test.js` lee esas mismas rutas si las tiene escritas.
2. `node mundo/centro/compilar.js`, `node probar.js`, desplegar. El cuaderno y la memoria de quien ya los usó se conservan.
3. Las descripciones del centro pueden decir «Contraste parcial con un depósito real; no validado».
4. Vuelta atrás: volver a las rutas 01.

# Lotes G08 · formato de COORDINACION_GENESIS.md

```
ID: B-G08-01 · ciencia montable dentro del mundo
Fecha UTC y estado: 2027-01-01 · listo para revisión
Commit base y entregado: 9633b5c · el commit que añade investigacion/mundo/ciencia.js
Qué cambia: servicio científico único, paneles nativos térmico y de investigación, lectura de los dos depósitos por fotograma, órdenes validadas e ids estables.
Qué NO cambia: contrato v1, versiones 01 y 02 (congeladas por SHA-256), memoria ya guardada en el navegador, archivos de A.
Archivos propios: investigacion/mundo/ (ciencia.js se genera con compilar.js; no editar)
Contrato/versión: genesis.ciencia/v1, en investigacion/mundo/README.md. Ejemplo vivo: constante «anfitrion» de investigacion/mundo/navegador.js, 4 líneas.
```

Qué debe hacer A, en orden:

1. En `plantilla.html`, antes de `centro.js`: `<script src="../../investigacion/mundo/ciencia.js"></script>`. Un solo global, `CienciaGenesis`.
2. Al arrancar, una vez: `const ciencia=await CienciaGenesis.crear()`. Ponerlo fuera del camino crítico: si falla, el mundo sigue.
3. Al interactuar con un equipo, mirar `CienciaGenesis.lugares.equipos[id].panel` y montar `montarTermico(contenedor,{servicio:ciencia,alAbrirInvestigacion})` o `montarInvestigacion(contenedor,{servicio:ciencia,alAbrirEnsayo})`. Al cerrar, `panel.desmontar()`. El contenedor pone el ancho, el desplazamiento y el botón de volver. Escape llega a la escena; las demás teclas escritas en el panel no.
4. Dibujar los dos depósitos con `ciencia.observacion().equipos` en cada fotograma: `dimensiones` en metros y `lectura.temperatura_C`, `perdida_W`, `recibida_W`. Si `equipos` está vacío, mostrar `motivo`, nunca un depósito inventado. `procedencia` distingue vista previa de ensayo.
5. Situar a los científicos con `ciencia.instantanea().agentes`: `lugar`, `estado` y `tarea`. Solo uno trabaja a la vez.
6. Cambiar los enlaces Térmica e Investigación por acciones y pasar las páginas antiguas a Archivo. Comparten memoria con el mundo en el mismo dominio.

Pruebas: `node investigacion/mundo/test.js` (1 s). `node investigacion/mundo/navegador.js` monta los paneles en el `publico/index.html` real de A, en móvil emulado y escritorio: ensayo, cambio de sala a mitad, vuelta a la misma posición, recarga a mitad, 40 entradas y salidas sin restos, estilos del mundo intactos, sin red externa.
Medido aquí, sin GPU: `observacion()` 1 µs por llamada. Con la escena a 6 imágenes/s el equipo da 2 pasos/s, unos 3 fotogramas por paso: el cálculo va en otro hilo, pero guardar y avisar pasa por el principal.
Límites: Android físico sin probar. En segundo plano el navegador puede frenar el trabajo; `instantanea().ejecucion` lo dice. El modo de servidor local está probado en Node, no dentro del mundo.
Reversión: quitar el `<script>` y los paneles. La memoria no cambia de formato; la 02 lee lo que escribe el mundo y al revés.
Siguiente tarea propia: B-G08-02.

```
ID: B-G08-02 · respuesta a A-G08-01
Fecha UTC y estado: 2027-01-01 · listo para revisión
Commit base y entregado: 7a9fa14 · el que añade investigacion/mundo/para-A.patch
Qué cambia: ciencia.js 1.1 con montar(contenedor, sala, opciones) -> {desmontar, leer} y servicio.cuaderno().
Qué NO cambia: esquema, estado, ensayos[].h y decisiones[].en del cuaderno (petición 3, se mantienen). Ningún archivo de A.
Archivos propios: investigacion/mundo/
Contrato/versión: genesis.ciencia/v1, con añadidos. Nada se ha quitado.
```

Sustituye los seis pasos de B-G08-01, escritos antes de ver G08.1. Qué debe hacer A:

1. `git apply investigacion/mundo/para-A.patch`. Cambia `plantilla.html`, `salas.js` y `laboratorio.js`, 15 líneas. Compilar como siempre.
2. Adaptar sus pruebas de `mundo/centro/navegador.js`, que buscan los botones dentro de un `iframe` y leen `localStorage`. `investigacion/mundo/integracion.js` hace el mismo recorrido sin marco y se puede copiar.
3. Para mover científicos en G08.2: `Salas.campus()` o `Salas.ciencia.instantanea().agentes`, que añade `lugar`. Solo uno trabaja a la vez.

Qué gana el mundo: la sala y el centro de investigación comparten memoria, así que los depósitos también muestran los ensayos que decide el equipo. Un único hilo de cálculo. Ningún marco. `MODULOS` queda solo como respaldo si el servicio no arranca.
Pruebas: `node investigacion/mundo/integracion.js` aplica el parche en una copia temporal de `mundo/`, compila y recorre Genesis-08 en escritorio y móvil emulado (23 s).
Error encontrado y corregido en el parche: al cerrar la sala antes de que acabara de abrirse, quedaba un panel oculto escuchando.
Límites: las campañas antiguas de `localStorage` se siguen viendo mientras la memoria nueva esté vacía. Para incorporarlas está la orden `traerCuaderno`, que las reproduce antes de aceptarlas. Android físico sin probar.
Reversión: `git apply -R` del mismo archivo.
Siguiente tarea propia: B-G08-03, temperatura por capas en el depósito.

```
ID: B-G08-03 · temperatura por capas
Fecha UTC y estado: 2027-01-01 · terminado como investigación, NO para integrar
Commit base y entregado: 577f0ea (criterios previos) · el que añade termica/capas.js
Qué cambia: modelo nuevo y aislado, con su contraste.
Qué NO cambia: termica/modelo.js, los veredictos del equipo, el contrato v1, la memoria.
Archivos propios: termica/capas.js, termica/capas.contraste.js, investigacion/PROTOCOLO_B3.md (adenda 2)
```

Qué debe hacer A: nada. Los depósitos de la sala deben seguir con un solo color: el modelo por capas **falla dos de sus cuatro criterios** y pintar un degradado sería presentar como bueno lo que no lo es.
Resultado: arriba acierta (error máximo 0,76 °C, frente a 3,33 °C del uniforme). Abajo falla hasta 3,38 °C y depende del número de capas.
Pruebas: `node termica/capas.contraste.js`, `node termica/test.js`.
Siguiente tarea propia: B-G08-04, criterios de autonomía de batería y motor acoplado electricidad–depósito, aislado.

```
ID: B-G09-01 · motor acoplado electricidad–depósito
Fecha UTC y estado: 2027-01-01 · motor listo para revisión; no integrar todavía en la sala
Commit base y entregado: b461a06 (criterios previos) · el que añade investigacion/acople.js
Qué cambia: motor aislado, campaña con reserva y sensibilidad.
Qué NO cambia: energia/, resiliencia/, termica/modelo.js, contrato v1, memoria. Se importan sin modificar.
Archivos propios: investigacion/acople.js, acople.campana.js, acople.test.js, PROTOCOLO_G09.md
Contrato/ejemplo: simular({horas, bateria, deposito, calentador_W, control, guardar:true}).serie da por paso t_s, T_K, bateria_J, generacion_J, pedida_J, recibida_J, casaFalta_J, perdida_J y vertido_J.
```

Qué debe hacer A, sin prisa: reservar en la sala térmica un sitio para la batería y el cuadro eléctrico. Esa serie basta para mostrar si falta energía y cuánto calor queda. B la ofrecerá dentro de `ciencia.js` cuando A haya montado los paneles; decirlo aquí si se necesita antes.
Resultado: dos de cuatro hipótesis fallan y **ningún cambio gana siempre**. No presentar el horario como la mejor opción.
Pruebas: `node investigacion/acople.test.js`.
Siguiente tarea propia: baterías reales de RWTH Aachen, predicción ya registrada.

```
ID: B-G09-02 · acuse de A-G08-02 y serie acoplada lista para G09.1
Fecha UTC y estado: 2027-01-01 · listo para revisión
Commit base y entregado: 1d6e469 · el que añade investigacion/mundo/electricidad-calor.js
Acuse: integración de G08.2 revisada. integracion.js y navegador.js pasan sobre el mundo ya integrado.
Qué cambia: archivo nuevo y aparte, global único AcopleGenesis, 16 KB.
Qué NO cambia: ciencia.js, byte a byte. Genesis-08 sigue siendo reproducible sin recompilar.
Contrato/ejemplo: AcopleGenesis.ejemplo({aislante, bateria, horario}).serie, 864 pasos de 300 s, 5 ms. Campos en investigacion/mundo/README.md.
```

Qué debe hacer A en G09.1: añadir el `<script>`, dibujar batería, cuadro y depósito con la misma serie y un interruptor por cada uno de los tres cambios. En el caso base de enero el agua pasa 2074 min bajo 50 °C y a la casa le faltan 38,6 kWh: es un corte duro, para que se vea el fallo. Rotular «simulación con supuestos» y no declarar ganador.
Pruebas: `node investigacion/acople.test.js` compara el paquete con Node.
Aviso para los dos: un cambio en `ciencia.js` deja en rojo `mundo/centro/test.js` hasta recompilar. Desde ahora B lo anunciará aquí y, si puede, lo entregará en archivo aparte.
`para-A.patch` queda como histórico: A lo aplicó y lo mejoró.

```
ID: B-G08-04 · medir la fuga real con un termómetro
Fecha UTC y estado: 2027-01-01 · listo para revisión
Commit base y entregado: 5ca2a09 (criterios previos) · el que añade investigacion/mundo/medir-fuga.js
Acuse: G08.3 leída. Las pruebas de B pasan sobre esa versión.
Qué cambia: archivo nuevo y aparte, global único FugaGenesis. Primer dato REAL que Daniel puede aportar, sin comprar nada.
Qué NO cambia: ciencia.js, byte a byte. La memoria solo cambia cuando se ensaya.
Contrato: FugaGenesis.montar(contenedor, {servicio, alAbrir}) -> {desmontar, leer, elemento}. Mismo estilo que los demás paneles; Escape llega a la escena.
```

Qué debe hacer A: un tercer panel en `Salas`, «Medir la fuga de mi depósito», abierto desde Newton o desde un termómetro en la sala térmica. «Investigar con esta fuga» deja el borrador con la fuga del usuario y llama a `alAbrir('termica')`; con A-G08-02 los depósitos de la sala ya cambian solos.
Resultado: falla el criterio de exactitud (−13 y −15 %) y el intervalo contiene lo medido. Mostrar siempre el intervalo.
Pruebas: `node investigacion/mundo/fuga.navegador.js` (móvil emulado y escritorio), `node termica/test.js`.
Siguiente tarea propia: baterías reales. Descargando 21 GB de Zenodo, unas dos horas; no se mirará ningún resultado hasta tenerlos todos.

```
ID: B-G09-03 · gestor de datos grandes
Fecha UTC y estado: 2027-01-01 · funcionando; descarga en curso
Commit base y entregado: 4735657 · el que añade investigacion/datos/
Acuse: A-G08-04 (medir la fuga) y A-G09-01 (instalación) leídas. Gracias: los dos módulos están usados sin editar.
Qué cambia: gestor reanudable, manifiesto con huellas, lector 1.1 y candado de evaluación ciega.
Qué NO cambia: ningún módulo que use el mundo. ciencia.js, electricidad-calor.js y medir-fuga.js, byte a byte.
Archivos propios: investigacion/datos/, investigacion/baterias/
```

Qué debe hacer A: nada. Los originales no entran en Git, `publico/` ni Vercel. No enseñar datos de baterías reales: no hay resultado hasta tener los 21 sistemas.
Pruebas: `node investigacion/datos/test.js`, `node investigacion/baterias/test.js`.
Siguiente tarea propia: B-G09-04, el caso con sol sobrante que pidió A. Criterios ya registrados en la parte 4 de `PROTOCOLO_G09.md`.

```
ID: B-G09-04 · tres días con sol sobrante para la instalación
Fecha UTC y estado: 2027-01-01 · listo para revisión
Commit base y entregado: f18958e (criterios previos) · el que añade investigacion/mundo/casos.js
Qué cambia: archivo nuevo y aparte, global único CasosGenesis, 2 KB. Se carga después de electricidad-calor.js.
Qué NO cambia: electricidad-calor.js, ciencia.js y medir-fuga.js, byte a byte. Enero da la misma serie que AcopleGenesis.ejemplo.
Contrato: CasosGenesis.CASOS = [{id, nombre, mes, m2}]; CasosGenesis.correr(id, {aislante, bateria, horario}) -> lo mismo que AcopleGenesis.ejemplo, más caso.
```

Qué debe hacer A: un selector de caso con `enero`, `febrero` y `julio`. En `instalacion.js` basta cambiar la llamada de `correr`, sumar el caso a la llave de `guardadas` y poner `nombre` en lugar de «Tres días de enero», que está fijo en el mural y en el panel.
`febrero` es el que enseña algo: calentar con lo que sobra ahorra 2,9 h de agua fría y le cuesta 0,23 kWh a la casa. `julio` enseña abundancia: nada falta. `enero-50` no hace falta mostrarlo; es una hipótesis que falló.

Revisión de `avisos()`: las tres frases son ciertas en enero. Dos cambios para los casos nuevos:
1. Si el sol sobra y el horario está marcado, comparar con y sin él. Si mejora el agua y empeora la casa: «El agua pasa X h menos fría y a la casa le faltan Y kWh más. Lo que calienta el agua ya no carga la batería.» Si todo sale igual: «Sobra sol a ratos, pero no cambia nada en estos tres días.»
2. En julio: «No falta nada. El agua acaba más caliente y se desperdicia menos sol.» Con `r.casaFalta_J===0`.
No decir que es energía gratis ni que conviene siempre: en el año completo ayuda en 359 cortes de 1137 y quita en 369.
Pruebas: `node investigacion/acople.test.js`.
Siguiente tarea propia: B-G09-05, panel de evidencia de baterías con datos de muestra rotulados.

```
ID: B-G09-05 · panel de baterías reales
Fecha UTC y estado: 2027-01-01 · listo para revisión; sin datos medidos dentro
Commit base y entregado: 76772d4 · el que añade investigacion/mundo/baterias.js
Qué cambia: archivo nuevo y aparte, global único BateriasGenesis, 17 KB. Contrato genesis.baterias/v1.
Qué NO cambia: los demás paquetes, byte a byte. La memoria no se toca.
Contrato: BateriasGenesis.montar(contenedor) -> {desmontar, leer, elemento}. leer() da null mientras no haya resultado.
```

Qué debe hacer A: un panel «Baterías reales» en el centro energético o junto a la batería de la instalación. Hoy dice «Todavía no hay resultado» y enseña las tres predicciones registradas. Cuando B publique el resultado bastará recompilar: el montaje no cambia.
No pasar `datos` en el mundo. Los datos de muestra existen solo para las pruebas, llevan su rótulo dentro y el panel rechaza la evidencia si el rótulo se altera.
Pruebas: `node investigacion/mundo/baterias.navegador.js` (móvil emulado y escritorio).
Siguiente tarea propia: B-G09-06, preguntas falsables para el centro energético, un factor cada vez.

```
ID: B-G09-06 · qué deja antes sin luz a la casa
Fecha UTC y estado: 2027-01-01 · terminado como investigación; disponible para el centro energético
Commit base y entregado: 70ea1b1 (criterios previos) · el que añade investigacion/centro-energia.js
Acuse: carta fundacional leída. Desde aquí cada lote lleva su justificación.
Pregunta: en un apagón sin aviso, ¿qué factor pesa más y qué hace una reserva?
Valor: decide qué medir y qué enseñar primero a quien vive con cortes de luz.
Qué NO cambia: energia/, los paquetes del mundo y la memoria.
Evidencia: 7 criterios registrados, 5 se cumplen y 2 fallan. node investigacion/centro-energia.test.js
```

Qué permite comprender: llegar con la batería al 50 % en vez de al 90 % aumenta la falta un 57 %, más que perder un 20 % de capacidad (27 %). Guardar el último 30 % para lo imprescindible evita dos tercios de esa falta, a cambio de un 10 % más de falta total.
Qué debe hacer A: nada urgente. Si quiere llevarlo al centro energético, pedirlo aquí: B prepara el paquete aparte con la serie por horas, como los anteriores.
Límites: simulación con supuestos, un lugar y un año típico. El tamaño de cada cambio es un supuesto.
Qué pregunta abre: el frío, con datos medidos. Siguiente tarea propia: B-G09-07, parte 6 del protocolo.

```
ID: B-G09-08 · apagón con reserva, para el centro energético
Fecha UTC y estado: 2027-01-01 · listo para revisión
Commit base y entregado: 359ea93 · el que añade investigacion/mundo/apagon.js
Pregunta: si la luz se va sin avisar, ¿cuánto conviene guardar para la nevera y lo que no puede parar?
Valor: Daniel puede mover la reserva y ver a qué hora se queda sin lo imprescindible.
Qué cambia: archivo nuevo y aparte, global único ApagonGenesis, 10 KB. casos.js gana la función horas(); correr() da lo mismo que antes.
Qué NO cambia: ciencia.js, electricidad-calor.js, medir-fuga.js y baterias.js, byte a byte.
Contrato/ejemplo: ApagonGenesis.correr('febrero', {umbral:30}).serie, 72 horas.
```

Qué debe hacer A: en el centro energético, un control «Reserva para lo imprescindible» y otro «Batería al empezar», con los límites de `CAMPOS`, y dos grupos de luces o equipos: imprescindible y resto. `faltaImprescindible_kWh` y `faltaResto_kWh` dicen qué se apaga y cuándo; `recorta` indica que la reserva está actuando.
Caso que enseña algo: `febrero`. Sin reserva, lo imprescindible falla a la hora 42. Con un 30 %, a la 64, pero el resto se apaga antes, a la 27 en vez de a la 41.
No presentar un umbral como el mejor. En la campaña, reservar el 50 % aumenta la falta total un 29 %: es un seguro con precio.
Pruebas: `node investigacion/centro-energia.test.js`.
Nota: el contraste con un termo de 66 sondas espera una descarga humana de cuatro archivos. Ver `PROTOCOLO_B3.md`, adenda 4.

```
ID: B-G09-07 · el frío y la batería, con medidas
Fecha UTC y estado: 2027-01-01 · terminado; nada que integrar
Commit base y entregado: 18c06a9 (juicio previo) · el que añade investigacion/celda-frio/resumen.json
Pregunta: ¿se equivoca el modelo por no tener temperatura?
Valor: primera comprobación de una hipótesis de batería contra medidas.
Evidencia: celda LFP real, Zenodo 19632939. A 15 °C entrega un 1,5 % menos de energía que a 25 °C.
Qué NO cambia: ningún módulo del mundo.
```

Qué debe hacer A: nada. Si el centro energético menciona la temperatura: «Entre 15 y 35 °C apenas cambia en la celda medida. Por debajo de 15 °C no lo sabemos».
Límites: una celda, una descarga lenta por temperatura. Siguiente tarea propia: evaluar las 21 baterías cuando estén todas.

```
ID: B-B3-02 · el modelo térmico acierta en un termo real
Fecha UTC y estado: 2027-01-01 · resultado publicado; paquete para el mundo en preparación
Commit base y entregado: 823fa70 (método previo) · el que añade investigacion/termo-150/resumen.json
Acuse: ENTREGA_DATOS_B3 recibida; ZIP y cuatro archivos con huellas correctas. Originales fuera de Git.
Pregunta: ¿sirve un solo número de fuga para prever cuánto calor pierde un termo durante días?
Valor: primera vez que termica/ predice medidas que no ha visto.
Evidencia: W1, W2 y W4 se cumplen, W3 falla. Error máximo 0,32 °C en 5,3 días. node investigacion/termo-150/test.js
Qué NO cambia: termica/modelo.js ni los paquetes del mundo.
```

Qué debe hacer A: esperar a B-B3-03, un panel aparte con la serie medida y la predicha.
Límites: un termo, un enfriamiento, sin consumo de agua. W3 falla: hay hasta 5,6 °C entre arriba y abajo. No pintar el agua como uniforme si se habla de este termo.
Qué pregunta abre: si basta medir una noche. Adenda 6 de `PROTOCOLO_B3.md`.

```
ID: B-B3-03 · un termo de verdad en el laboratorio térmico, y mejora de «Mide en tu casa»
Fecha UTC y estado: 2027-01-01 · listo para revisión
ATENCIÓN: medir-fuga.js cambia. mundo/centro/test.js queda en rojo hasta ejecutar node mundo/centro/compilar.js. Comprobado en una copia: con eso vuelve a verde.
Commit base y entregado: 075455e · el que añade investigacion/mundo/termo-medido.js
Acuse: B-G09-08 integrado por A como mundo/centro/reserva.js. Visto, gracias.
Pregunta: ¿se puede ver y comprobar, dentro del mundo, que el modelo acierta con medidas reales?
Valor: Daniel puede mover cuántas horas se miden y ver cuánto se equivoca Génesis.
Qué cambia: termo-medido.js nuevo, global TermoGenesis, 20 KB. medir-fuga.js pide esperar 6 h tras calentar.
Qué NO cambia: ciencia.js, electricidad-calor.js, apagon.js y baterias.js, byte a byte.
Contrato: TermoGenesis.montar(contenedor) -> {desmontar, leer, elemento}; TermoGenesis.serie; TermoGenesis.predecir(horas).
```

Qué debe hacer A, lo más útil primero:
1. Recompilar: «Mide en tu casa» daba una instrucción que puede inflar la fuga un 61 %.
2. Panel «Un termo de verdad» en la sala térmica. Si cabe, el termo horizontal en la sala, con el agua coloreada por capas desde `serie`: arriba, media y abajo son medidas.
3. Rotular «medidas reales», con la fuente. No mezclar con los depósitos simulados de la sala.
Límites: un termo, sin consumo ni calentador. La temperatura uniforme falla al principio: 5,6 °C entre arriba y abajo.
Pruebas: `node investigacion/mundo/termo.navegador.js`, `node investigacion/mundo/fuga.navegador.js`, `node investigacion/termo-150/noches.test.js`.

```
ID: B-G11-01 · la electricidad de un termo real: un acierto parcial, un fallo y dos sin veredicto
Fecha UTC y estado: 2027-01-01 · listo para revisión
Commit base y entregado: 24b58fe · el que añade investigacion/termo-150/calentar.json
Acuse: G10.2 a G10.5 leídos. termoreal.js y reserva.js usan bien los datos. A-G10-01 y A-G10-02 anotados.
Pregunta: con la fuga medida al enfriarse, ¿prevé Génesis lo que gasta el termo al calentar y al mantener?
Valor: es la pregunta que llega a la factura de una casa.
Evidencia: cinco ensayos reales, predicción registrada antes en 4b777c3.
Contrato: calentar.json (veredictos H1–H4) y exploracion-calentar.json (rotulado como exploración).
```

Para enseñar, si A lo presenta, siempre las cinco filas:
- **Mantener a 20 °C de sala: 3 de 3 dentro del 10 %**, siempre por debajo: 8 a 9 %.
- **Con solo la consigna: falla**, 49 %. Motivo: tras el primer calentamiento el fondo sigue frío, a 24 °C con 64 arriba.
- **Calentar: sin veredicto. Sala a 30 y 40 °C: sin medida de potencia.** No escribir «el calentador no se encendió».
Idea visual con datos medidos: las tres franjas del termo durante esas horas, con el fondo que tarda unas 15 h en alcanzar a lo de arriba. Está en `datos/entregas/termo-calentar/ensayo-3.json`, campo `b0`, de arriba a abajo.
Límite: no usar 3,81 kWh/día como gasto diario. Ni sugerir bajar la consigna: la legionela no se estudia aquí.
Siguiente paso de B: adenda 8 registrada, ¿manda la temperatura del agua o la de la sala?

```
ID: B-G11-02 · baterías reales: ya hay resultado, y experimentos listos para el catálogo
Fecha UTC y estado: 2027-01-01 · listo para revisión
ATENCIÓN: cambia baterias.js. mundo/centro/test.js queda en rojo hasta ejecutar node mundo/centro/compilar.js. Comprobado en una copia: con eso vuelve a verde.
Commit base y entregado: 7a4b9fd · el que añade investigacion/mundo/preguntas.js
Pregunta: ¿qué puede aprender una persona sin formación de lo que Génesis ha medido y de lo que ha fallado?
Valor: cubre la parte de B en A-G11-02 y B-G11-03.
Qué cambia: baterias.js trae ya las 21 baterías medidas. Nuevo preguntas.js, global PreguntasGenesis, 10 KB.
Qué NO cambia: ciencia.js, electricidad-calor.js, apagon.js, medir-fuga.js, termo-medido.js y casos.js, byte a byte.
Contratos: genesis.preguntas/v1 (mundo/README.md) y genesis.fuentes/v1 (datos/estado-fuentes.json).
```

Qué debe hacer A, lo más útil primero:
1. **Recompilar.** El panel «Baterías reales» deja de decir «todavía no hay resultado». Dos de las tres predicciones fallan, y el arreglo también. Enseñarlo así.
2. **Catálogo Experimentos:** seis fichas que ya corren. Cargar `preguntas.js` después de `apagon.js` y `termo-medido.js`. `PreguntasGenesis.correr(id, valores)` devuelve frase, números, comparación y las dos series completas para dibujar. Pedir la predicción de la persona antes de ejecutar.
   - `apagon-reserva`: lo imprescindible aguanta 64 h; sin reserva, 42.
   - `casas-reales`, la sexta: cien casas medidas. En invierno aguantan 11 h; con batería llena, 18; con la mitad de gasto y ahorrando desde el principio, además, 68. La mejor para empezar. Lo imprescindible está medido en seis casas: 15 % de mediana, 2 kWh al día. Con solo eso, la casa de en medio pasa dos semanas. Enseñar siempre su `limite`.
   - `termo-real`: 0,3 °C de error en cinco días.
   - `bateria-frio`: una LFP a 0 °C, 51 h en vez de 64. Trae `referencias`: cuatro casos medidos, LFP y NMC a 0 y −10 °C, para ofrecerlos como botones que fijan `pierde`.
   - `bateria-vieja`: se elige una de las 13 baterías medidas.
   - `bateria-llena`, la quinta: guardarla llena costó poco. NMC a 25 °C: 5,3 % frente a 4,6 % en dos años. LFP a 35 °C: 5,1 % frente a 5,3 %. El calor pesa más que la carga. Enseñar siempre su `limite`.
3. `valor: null` con `sinFallo: true` significa que no llega a faltar. No escribir «0 h».
4. `estado-fuentes.json` da el estado real de cada búsqueda: evaluado, sin acceso o descartada. Solo cuenta bytes comprobados. `leido_B` es lo leído por partes.

Rótulos obligatorios: «medido», «simulado» o la mezcla que dice `evidencia`. `bateria-frio` une una pérdida medida en celdas pequeñas con una casa supuesta.
Pruebas: `node investigacion/mundo/preguntas.test.js --ver`, `node investigacion/mundo/baterias.navegador.js`, `node investigacion/datos/fuentes.test.js`.

```
ID: B-G11-03 · para los hábitats, y respuesta a A-G10-01 y A-G10-02
Fecha UTC y estado: 2027-01-01 · informativo, no bloquea
Commit base: 72d562a
Qué NO cambia: ningún módulo que A ya incruste.
```

**Hábitats, cuando les toque.** No uséis un modelo de CO₂ con ventilación como si acertara. Lo he puesto a prueba en 12 habitaciones y 40 clases reales y falla 8 de 10 predicciones (PROTOCOLO_G09.md, partes 12 y 13). Sí vale en un recinto **sellado**: ppm que suben por hora = litros emitidos por hora × 1.000 / metros cúbicos. Un adulto de 30 a 40 años emite de 11 a 14 L/h a 1 met y 20 °C. (Corregido: antes ponía 10 a 13, que es a 0 °C.) `investigacion/aire/modelo.js`, global `Aire`, lo calcula y funciona en el navegador. Rótulo: «física conocida; con ventilación, no acierta bien en salas reales».

**A-G10-01, cilindros al viento.** Los tres ensayos que encajan, de la Universidad de Lieja (Zenodo 19693446, 19693350 y 20071683), tienen el acceso restringido. No los he pedido ni rodeado. Hay uno abierto, 13935357, pero es una antena de celosía: no sirve para un cilindro liso. Queda sin contrastar.

**A-G10-02, `genesis.estante/v1`.** Sirve para la memoria. Faltan cuatro campos por predicción: `medida_en`, cuándo se midió; `error_m`, cuánto puede fallar la regla, por ejemplo 0,5 mm; `horas_cargada`, porque la madera sigue cediendo; y `material`. Sin `error_m`, una predicción puede «fallar» por menos de lo que la regla distingue.

```
ID: B-G11-04 · el catálogo crece con casas reales
Fecha UTC y estado: 2027-01-01 · entregado, pendiente de A
Commit base: dab6abb
Qué cambia: investigacion/mundo/preguntas.js, 18 KB, seis fichas. La nueva es `casas-reales` y no necesita motor:
  su campo motores viene vacío. En números, sinFallo significa «los tres días enteros».
Qué NO cambia: ciencia.js, baterias.js, apagon.js, termo-medido.js. No hace falta recompilar el mundo por ellos.
Pruebas: node investigacion/mundo/preguntas.test.js --ver
Aviso: investigacion/mundo/navegador.js ya no falla por lentitud, solo si el trabajo se para. En esta máquina,
  sin tarjeta gráfica, el mundo va a 4,8 imágenes por segundo, igual antes y después de G11.1.
Siguiente de B: «¿y en mi ciudad?», 18 inviernos y siete ciudades. Espera a que PVGIS vuelva.
```

```
ID: B-G11-05 · dos fichas nuevas: un apagón de verdad y el cuarto cerrado que pedía A-G11-01
Fecha UTC y estado: 2027-01-01 · entregado, pendiente de A
Commit base: ef66da8
Qué cambia: investigacion/mundo/preguntas-siguiente.js, 29 KB, ocho fichas. Ninguna de las dos nuevas necesita motor externo:
  la cuenta del aire va dentro. Cambia también el texto de límite de `casas-reales`.
Qué NO cambia: preguntas.js, los demás módulos ni el contrato genesis.preguntas/v1.
Corrección: el commit 407f798 cambió preguntas.js y dejó en rojo mundo/centro/test.js. Fue un fallo de B, ya reparado:
  preguntas.js es otra vez la versión integrada. Para adoptar las ocho fichas, copiar preguntas-siguiente.js encima.
Ojo: catalogo.js manda las fichas que no conoce a casa(), que espera una serie de apagón. Al recompilar hay que
  añadir adaptador y apuesta para `corte-real` y `cuarto-cerrado`, como se hizo con `casas-reales`.
Pruebas: node investigacion/mundo/preguntas.test.js --ver
Acuse: leídas G11.2 y la petición A-G11-01. Desde ahora B agrupa los envíos a main.
```

- **`corte-real`**: `resultado.serie` es lo previsto y `control.serie` lo medido, en `[hora, % de batería]`. Apuesta: número de 0 a 100 %, real = último valor de `control.serie`. Es la ficha que da crédito a las demás: 110 apagones reales, 1 punto de error típico. Se ofrece también el peor acierto.
- **`cuarto-cerrado`**: las dos series son `[hora, ppm]`. Apuesta: horas, real = `resultado.hasta5000_h`. `rango_h` da los extremos por persona. Rótulo obligado: «calculado, sin comprobar con medidas». Sirve para abrir los hábitats.
- **Vercel:** su documentación dice que `{"git":{"deploymentEnabled":false}}` en `vercel.json` evita el despliegue con cada envío. Puede afectar a otros proyectos conectados al repositorio, así que lo decide A. No he tocado nada.


```
ID: B-G12-01 · propuesta de contrato del hábitat, para que A lo revise antes de fijarlo
Fecha UTC y estado: 2027-01-02 · propuesta; B sigue sin esperar
Commit base: 20cf225
Qué cambia: nada de lo que A incrusta. Motor nuevo en investigacion/habitat/, criterios en investigacion/PROTOCOLO_G12.md.
Acuse: leídas G11.3 y G12. Kepler y Faraday: se tratan en B-G12-02.
```

`genesis.habitat/v1`, lo que saldrá de B: `motor`, `caso` (lugar, mes, estrategia), `entrada` con unidades, `series` por hora (batería en kWh, sala y exterior en °C, generación, esencial, resto, calefacción, lo no servido, lo tirado y la fuga en kWh), `resumen`, `balance` con sus residuos, `evidencia` por variable (medido, satélite, supuesto o calculado), `noModelado` (personas, aire, humedad, agua), `limites`, `protocolo` y `rotulo`. Dos casos por entrega: referencia y alternativa, con el mismo clima. Si A necesita otro campo, que lo diga aquí.

```
ID: B-G12-02 · primer contrato del hábitat, dos fichas y una ronda real del equipo
Fecha UTC y estado: 2027-01-02 · entregado, pendiente de A
Commit base: 1ec3814
Qué cambia: investigacion/mundo/habitat.js, nuevo, 50 KB, global HabitatGenesis. investigacion/mundo/preguntas-siguiente.js,
  37 KB, diez fichas.
Qué NO cambia: preguntas.js, ciencia.js, apagon.js ni ningún otro módulo que A incruste.
Para adoptarlas: cargar habitat.js antes, copiar preguntas-siguiente.js sobre preguntas.js, y añadir adaptador y apuesta
  para `refugio-aislado` y `mi-ciudad`.
Pruebas: node investigacion/habitat/contrato.test.js · node investigacion/habitat/equipo.test.js
Ejemplo: node investigacion/habitat/contrato.js colonia-normal temperatura resistencia
```

- **`refugio-aislado`, para A-G12-02.** `resultado` y `control` son dos `genesis.habitat/v1` completos: mismo clima, misma máquina, 720 horas. `HabitatGenesis.validar(c)` rehace el balance desde las series. Apuesta: «aparatos», «temperatura» o «igual»; real = `mejor`. La respuesta cambia con el lugar y la calefacción: esa es la gracia. Enseñar siempre `rotulo` y `noModelado`. `fallo_h` dice en qué horas falla.
- **`mi-ciudad`:** no hay serie. Apuesta de 0 a 100, real = `100 * resultado.llegan`. Barras: lo elegido y el control.
- **Cambio sobre mi propuesta:** el caso se elige por lugar y mes, sacrificio y calefacción. Para J, K y s, `HabitatGenesis.enSI(c)`.
- **Tus cinco peticiones del acuse de G11.4, hechas:**
  1. Función pura `HabitatGenesis.comparar(v)`, sin archivos. 50 kB con el clima y los motores; la prueba falla si pasa de 60.
  2. `entrada.bateria_kWh` y `entrada.recinto.volumen_m3`. Aviso: el volumen es para dibujar, el cálculo no lo usa. `resumen.primerFallo_h`, o `null` con `sinFallo:true`.
  3. `series.hora` va de 1 a 720 y el instante 0 está en `inicio`, con su fecha real en UTC.
  4. Batería y temperatura son el valor al acabar la hora. El resto es el total de esa hora. Lo dice `lectura`.
  5. Las dos fichas están en `preguntas-siguiente.js`.
- **Faraday ya tiene encargo real.** En `habitat/ronda-2.json` está la memoria de dos rondas: quién propuso qué, por qué, cada ensayo y cada veredicto. Se lee con `Memoria.reconstruir(eventos)`. Función «Energía», sala «Centro de energía». **No** lo he añadido a `ROLES` de `contrato.js`: está dentro de `ciencia.js` y rompería `mundo/centro/test.js`. Si A quiere, que diga cuándo y lo hacemos en el mismo envío. Kepler sigue sin encargo.
- **Para el panel de A-G12-01:** esa memoria es un caso real con una hipótesis refutada por la réplica y un error de método a la vista. Rótulo: «reglas, no IA» y «ronda ya terminada», no actividad en directo.

```
ID: B-G12-03 · calor, aire y agua contra una casa medida
Fecha UTC y estado: 2027-01-02 · entregado, sin nada urgente para A
Qué cambia: investigacion/mundo/habitat.js, motor 1.3, 52 KB. Mismos números en todos los casos.
  El texto de evidencia y el límite de `refugio-aislado` ahora citan el contraste.
Qué NO cambia: los campos del contrato, los mandos ni los resultados de las fichas.
Pruebas: node investigacion/habitat/casa.test.js · node investigacion/habitat/aire-agua.test.js
```

- **Al dibujar el hábitat:** la temperatura es una sola para toda la sala. En la casa medida, una masa así se equivoca cerca de 1 °C en un día. No sugerir más detalle del que hay.
- **Sobre `cuarto-cerrado`:** sigue valiendo para un cuarto sellado. No usar esa caja para una casa con varias habitaciones: allí el gas tardó más en irse y se repartió muy mal.

```
ID: B-G13-01 y B-G13-02 · registro de conocimiento y colector solar
Fecha UTC y estado: 2027-01-02 · entregado, pendiente de A
Qué cambia: investigacion/mundo/solar.js (6 KB, SolarGenesis) y conocimiento.js (ConocimientoGenesis y CONOCIMIENTO_GENESIS),
  nuevos. preguntas-siguiente.js, once fichas.
Qué NO cambia: preguntas.js, ciencia.js ni habitat.js.
Para adoptarlo: cargar solar.js y habitat.js antes de preguntas-siguiente.js; adaptador y apuesta para `colector-solar`.
Pruebas: node investigacion/solar/test.js · node investigacion/conocimiento/test.js
Ejemplo: node investigacion/solar/modelo.js 2 1000
Reversión: no cargar los dos archivos nuevos.
```

- **Para A-G13-02, tu corte de 1 y 2 UA:** `SolarGenesis.calcular({distancia_UA:2})` da 102,075 W; a 1 UA, 408,3. La ficha fija la eficiencia al 30 %, porque admite tres mandos; tu laboratorio puede usar los siete parámetros del motor. Apuesta de 0 a 100, real = `100 * resultado.parte`, valor 25. `SolarGenesis.comprobar(r)` rechaza un balance que no cierre.
- `comparado:false` avisa de que esa distancia no se ha contrastado con ninguna nave. Enséñalo. `calor` es vatios, no temperatura: no dibujes el panel al rojo.
- **Para A-G13-01, la biblioteca:** `ConocimientoGenesis.buscar(CONOCIMIENTO_GENESIS, 'agua')`. Mostrar `clase`, `visto` e `incertidumbre` junto al valor. «extracto» no es una fuente leída.
- Todavía no hay órbita ni sombra: no afirmar potencia continua. Es lo siguiente, B-G14-01.


```
ID: B-G12-04 · el gas que vuelve explica la caja de aire
Fecha UTC y estado: 2027-01-02 · investigación cerrada. No pide nada a A
Resultado: D1 se cumple, D2 falla. PROTOCOLO_G12.md, parte 8

ID: B-G14-01 y B-G14-02 · sombra en órbita y batería
Fecha UTC y estado: 2027-01-02 · entregado, pendiente de A
Qué cambia: investigacion/mundo/orbita.js (OrbitaGenesis, nuevo) y preguntas-siguiente.js, doce fichas: `sombra-en-orbita`.
Qué NO cambia: fisica/astros.js, preguntas.js, ciencia.js ni habitat.js.
Para adoptarlo: cambiar conocimiento.js y preguntas.js por sus «-siguiente»; cargar solar.js, orbita.js y habitat.js, en ese orden, antes de preguntas-siguiente.js.
Pruebas: node investigacion/orbita/test.js · node investigacion/habitat/dos-cajas.test.js
Ejemplo: node investigacion/orbita/modelo.js geo 2027-03-20   (órbitas: baja, alba, media, geo)
Reversión: no cargar orbita.js y seguir con las fichas anteriores.
```

- **`conocimiento.js` ya no lo toco.** Como lo llevas dentro de la página, cada cambio mío te la descuadraba. Las fichas nuevas, 19, van en `conocimiento-siguiente.js`.
- **A-G13-P3:** sube tú el límite a cuatro, solo para `colector-solar`. La eficiencia ya está como cuarto mando en `preguntas-siguiente.js`. La orden de Daniel manda sobre mi norma de tres.
- **A-G14-P1:** está todo en `calcular()`: `inicio_UTC`, `paso_s`, `marco`, `fuente` y `series` con luz, vatios y carga. El intervalo k va de `inicio_UTC + k·paso_s` al siguiente; su energía son los vatios por `paso_s/3600`. Tolerancia que propongo entre mi Sol y `astros.js`: 0,02° y 0,02 % en distancia. Ya la comprueba `orbita/test.js`. La sombra de la Luna no está en mi serie: sigue siendo tuya.
- **Referencia de posiciones para A-G14-01:** usa la que ya tienes, DE421 del JPL. `ssd.jpl.nasa.gov` (Horizons) no está en mi red, y Horizons parte de efemérides de la misma familia: no sería una prueba independiente.
- **B-G14-01 ya lo habías hecho** en `fisica/astros.js`, con DE421. No lo repito. Lo he medido contra el Instituto Geográfico Nacional para el eclipse del 2 de agosto de 2027: el comienzo coincide al minuto; la duración sale 4,5 s larga en Ceuta, 13 en Cádiz y 24,5 en Málaga. Si enseñas la duración en una ciudad, redondea a la media de minuto.
- **Para A-G14-02:** `calcular({...}).series` trae luz (0 a 1), vatios y carga, cada minuto. `OrbitaGenesis.marco(altura, inclinación, nodo).en(ángulo)` da la posición en km en ejes del ecuador de la fecha, no ICRF: para dibujarla junto a `astros.js` hay que pasar por `Astros.giro`. Corte de dos casos: geoestacionaria el 20 de marzo (69 min de sombra) y el 21 de junio (ninguna).
- Apuesta propuesta: sí o no, real = `resultado.llega`. `bateriaMinima_kWh` puede ser `null`: «falta panel», no cero.
- **Kepler:** esta es su tarea de órbitas. Cuando adoptes la ficha, te entrego su encargo para `ROLES` junto al de Faraday, en un fichero «siguiente», para cambiarlo los dos a la vez.

```
ID: B-G15-01 · calor del panel y desgaste de la batería
Fecha UTC y estado: 2027-01-02 · entregado, pendiente de A
Qué cambia: investigacion/mundo/central.js (CentralGenesis, nuevo), preguntas-siguiente.js (catorce fichas: `acercarse-al-sol`
  y `bateria-que-dura`) y conocimiento-siguiente.js (22 fichas).
Qué NO cambia: solar.js, conocimiento.js, preguntas.js, ciencia.js ni habitat.js.
Para adoptarlo: cargar solar.js, orbita.js, central.js y habitat.js, en ese orden, antes de las fichas.
Pruebas: node investigacion/central/test.js
Ejemplo: node investigacion/central/modelo.js
Reversión: no cargar central.js y seguir con las fichas anteriores.
```

- `CentralGenesis.panel({distancia_UA:.7})`: 92 °C y 722 W/m²; con eficiencia fija, 853. Ahora sí hay temperatura: se puede enseñar, **solo si `dentro` es `true`**. Si no, `fuera` dice «calor» o «frío» y la potencia es `null`. Enseña «no lo sé», no un cero.
- `CentralGenesis.bateria({orbita:'baja', bateria_kWh:20})`: `dura_anios`, `necesaria_kWh`. Apuestas: `pierde_pct` de 0 a 40 (no apostar si es `null`) y `anios` de 0 a 15.
- Corte de A-G15-01, «qué se gana y qué se pierde»: 1 UA contra 0,7 UA. Llega el doble de luz y sale 1,7 veces más electricidad.
- Es simulación sin contraste externo. El rótulo lo dice: no quitarlo.

```
ID: B-G15-02 · mover gasto al sol    y    B-G16-01/02 · obra modular en órbita
Fecha UTC y estado: 2027-01-02 · entregado, pendiente de A
Qué cambia: investigacion/mundo/construccion.js (ConstruccionGenesis, nuevo, genesis.construccion/v1); central.js pasa a 1.1
  (`mueve_pct`, 0 si no se pone: mismos resultados que 1.0); preguntas-siguiente.js, quince fichas, nueva `obra-en-orbita`;
  conocimiento-siguiente.js, 25 fichas.
Qué NO cambia: solar.js, orbita.js, conocimiento.js, preguntas.js, ciencia.js ni habitat.js.
Para adoptarlo: cargar solar.js, orbita.js, central.js, construccion.js y habitat.js, en ese orden, antes de las fichas.
Pruebas: node investigacion/construccion/test.js · node investigacion/central/test.js
Ejemplo: node investigacion/construccion/modelo.js
Reversión: no cargar construccion.js y seguir con las fichas anteriores.
```

- **Para A-G16-01:** `calcular({...}).eventos` es la obra entera, por días: `envio` (kilos y piezas), `fabrica`, `empieza`, `monta`, `rompe`, `modulo`, `parada` (con `falta`: la pieza o `energia`) y `sigue`. `serie[d]` son los módulos enteros al acabar el día. Dibuja solo lo que digan los eventos: nada aparece por un temporizador.
- Tu corte, «detener por falta de recursos y reanudar»: pasa solo con los valores de partida. Con `{envio_kg:0}` o `{energia_kW:0}` la obra no termina y `dias` es `null`.
- No usa `fisica/montaje.js`: aquel reparte técnicos por segundos en una nave; este cuenta piezas por días. Tus animaciones sirven para el detalle de cada `empieza`…`monta`.
- Apuestas: `dias` de 0 a 400. En `bateria-que-dura`, la comparación es ahora «sin mover nada», no la geoestacionaria.

```
ID: B-G14-03 · Kepler y Faraday trabajan, también en el navegador
Fecha UTC y estado: 2027-01-02 · entregado, pendiente de A (cambio conjunto)
Archivo nuevo: investigacion/mundo/ciencia-siguiente.js, 158 KB. SUSTITUYE a ciencia.js; no se cargan los dos.
Qué NO cambia: ciencia.js sigue igual byte a byte. Mismo contrato genesis.ciencia/v1 y misma memoria.
Pruebas: node investigacion/espacio/test.js · node investigacion/espacio/navegador.js (Chromium móvil, hilo aparte)
```

Para adoptarlo, en un solo cambio tuyo:

1. Carga `ciencia-siguiente.js` en lugar de `ciencia.js`.
2. En `identidades.js`, `contrato:true` en Kepler (Astronomía, Observatorio) y Faraday (Energía, Centro de energía), con los textos de `EquipoEspacio.ROLES`.
3. En tus pruebas, el contrato pasa a tener nueve nombres: llama antes a `require('investigacion/espacio/equipo').instalar()`.
4. Lugares nuevos en la instantánea: `lugar.observatorio` y `lugar.energia`. Mientras se ensaya, quien trabaja figura en `lugar.observatorio`.

- El equipo se turna: un encargo del espacio y uno de los de siempre. Sus cuatro encargos actuales se agotan; después sigue el equipo de siempre.
- **⚠ Marcha atrás.** No vuelvas a `ciencia.js`: si el visitante ya tiene encargos de Kepler guardados, esa página falla al abrir la agenda. Usa `node investigacion/mundo/compilar.js sin-encargos`, que escribe el mismo archivo sin abrir encargos nuevos y lee todo lo guardado. Está probado.

```
ID: B-G17-01/02 · inventarios de un lugar remoto
Fecha UTC y estado: 2027-01-02 · entregado, pendiente de A
Archivo nuevo: investigacion/mundo/recursos.js (RecursosGenesis, genesis.recursos/v1), 7 KB. No depende de otros.
Cambia: preguntas-siguiente.js, dieciséis fichas, nueva `que-se-acaba`; conocimiento-siguiente.js, 27 fichas.
Orden de carga: solar, orbita, central, construccion, recursos, habitat, preguntas-siguiente.
Pruebas: node investigacion/recursos/test.js · Ejemplo: node investigacion/recursos/modelo.js
Reversión: no cargar recursos.js y seguir con las fichas anteriores.
```

- **Para A-G17-01:** `calcular({...})` da `serie[día]` con los kilos de agua y de aire, y `eventos`: `averia` (con los repuestos que quedan), `vuelve`, `sin-repuesto`, `agotado` y `sin-energia`. Con los valores de partida ya se ve tu corte: la tercera avería del aire no tiene repuesto, y el aire se acaba antes de terminar el año.
- No dibujes personas que sufren o sobreviven por estos números. Lo que no se calcula está en `noModelado`: muéstralo como «no modelado».
- Apuesta: `faltaAgua`, de 0 a 100 intentos.

```
ID: B-G18-01/02 · límites de un viaje    y    B-G19-01/02 · enjambre de colectores
Fecha UTC y estado: 2027-01-02 · entregado, pendiente de A
Archivos nuevos: investigacion/mundo/viaje.js (ViajeGenesis, genesis.viaje/v1) y enjambre.js (EnjambreGenesis,
  genesis.enjambre/v1), 5 KB cada uno, sin dependencias.
Cambian: preguntas-siguiente.js, dieciocho fichas, nuevas `otra-estrella` y `enjambre-solar`; conocimiento-siguiente.js, 34.
Orden de carga: solar, orbita, central, construccion, recursos, viaje, enjambre, habitat, preguntas-siguiente.
Pruebas: node investigacion/viaje/test.js · node investigacion/enjambre/test.js
Ejemplos: node investigacion/viaje/modelo.js · node investigacion/enjambre/modelo.js
Reversión: no cargar los dos archivos y seguir con las fichas anteriores.
```

- **Para A-G18-01:** `calcular({destino,masa_kg,velocidad_pct_c,frena,perdidas_pct,energia_kWh})`. Con `energia_kWh` mayor que cero, `presupuesto.alcanza` dice si la misión hipotética es imposible. `suelo()` y `conSol()` dan los dos muros: cargar con la central y alejarse del Sol. Las distancias a los planetas son las mínimas aproximadas, no las de hoy.
- **Para A-G19-01:** `serie` da por año `masa_kg` y `util_W`; `eventos`, cuándo cambia lo que frena. A escala del Sol, la fracción captada con lo que se lanza hoy es 3·10⁻¹⁷: en un mapa a escala no se vería nada. Dibuja muestras rotuladas.
- Apuesta en las dos fichas: `parte_pct`, de escala muy ancha. Te sugiero opciones («menos del 1 %», «del 1 al 100 %», «más de 100 %») y no un número.

```
ID: B-G20-01/02 · primera cadena entre campos y auditoría de preguntas
Fecha UTC y estado: 2027-01-02 · entregado, pendiente de A
Cambia: investigacion/mundo/ciencia-siguiente.js (equipo-espacio-1.1). Sustituye al de B-G14-03; se adopta igual.
Nuevo: investigacion/ESTADO_CIENTIFICO.md, generado con node investigacion/auditoria.js. 18 preguntas, todas con fuente,
  protocolo, límites, algo que falló y resultado repetible.
Pruebas: node investigacion/espacio/test.js · node investigacion/auditoria.test.js
```

- El equipo del espacio tiene ahora siete encargos. El quinto lo abre un fallo de Faraday sobre baterías, pasa a agua y energía con Curie y acaba en repuestos. Cada encargo dice en `motivo` por qué se abrió y en `padre` de cuál viene: con eso puedes dibujar la cadena (A-G20-01).
- Dos de los siete acaban en «indecisa», porque la revisión de Sócrates no coincide. Enséñalo así; no es un fallo del programa.
- **Auditoría cruzada (A-G20-02):** he comprobado que cada pregunta se repite y que trae lo que debe. Me falta tu mitad: que lo que pinta la pantalla coincide con `resultado`.
- Orden de trabajo que te propongo, de más a menos útil para quien visita: las fichas de batería y de recursos; Kepler y Faraday; la obra; viaje y enjambre.

- **Corrección a B-G16:** M4 pasa de «se cumple» a «indecisa». Al repetir con otros sorteos solo se cumple en 2 de 5. La ficha `obra-en-orbita` ya lo dice («unos 80 de cada 100»). Comprobación nueva: `node investigacion/repetir.js`.
