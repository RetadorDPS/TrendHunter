# Continuidad · Claude B · investigación

Fecha 2027-01-01. Commit base 2b25acb. Reservado a B: `investigacion/` y `termica/`. Sin cambios en `mundo/`, `estacion/`, `resiliencia/`, `energia/` ni navegación global.

## Hecho en B2

Memoria de solo añadir, cola sin repetidos, recuperación tras corte, pausa, descarte, límites, reglas de agenda, laboratorio de incertidumbre, contrato v1 con ejemplos y validador, servidor local, órdenes de consola, adaptador de IA local apagado, pantalla para navegador y catálogo de fuentes.

Auditoría de `estacion/`: no se ha modificado. Su coordinador y el de `resiliencia/` guardan un JSON por campaña que se reescribe en cada paso. La memoria nueva usa otro archivo y no los lee ni los cambia.

## Pruebas ejecutadas (Node v24.24.0)

`test.js`, `servidor.test.js` (tres SIGKILL reales), `navegador.js` (Chromium, Pixel 7 **emulado** y escritorio), `termica/test.js`, `resiliencia/probar.js` y `sha256sum -c SHA256SUMS`: correctas.

## Errores de método encontrados

1. El equipo analizaba la incertidumbre de cada tanteo de una búsqueda: 121 investigaciones y un recuento inflado de lo que había que medir (28 para puentes térmicos). Ahora solo examina la respuesta final.
2. Las conclusiones favorables «estables» no se sometían a la prueba completa. Al hacerlo, «aislar evita el 80 %» solo resiste en 1 de 5 casos. Ahora toda conclusión favorable se intenta tumbar.
3. Con puentes térmicos a 0 en la base y un rango de 0 a 2 W/K, la base es el caso más optimista. Los espesores acotados son mínimos ideales, no recomendaciones.

4. El depósito ideal de partida pierde un 43 % menos que uno real. El equipo investiga ahora también con la fuga medida: 109 investigaciones, 879 ensayos, 109 de 109 reproducidas. Con esa fuga, doblar el aislante ahorra casi lo mismo que bajar 10 °C, al contrario que en el ideal.

Una memoria creada con la versión 01 se abre, se comprueba y continúa con la 02.

## G08-B1 · dentro del mundo

`mundo/`: servicio, almacén, hilo de cálculo, paneles, ids y compilador. Pruebas: `node investigacion/mundo/test.js` y `navegador.js`.

Decisiones: una sola memoria, la de siempre, para ensayos pedidos en la sala y para el equipo. Un ensayo pedido abre una ronda «solo encargos», que para al acabar. Un encargo descartado se puede reabrir y continúa donde quedó. La 02 entiende esa memoria.

Errores encontrados: al fallar una prueba, su servidor local quedaba huérfano y bloqueaba la salida. Las teclas escritas en un panel movían al visitante. Con la escena dibujada por software, cada paso esperaba cuatro vueltas del hilo principal; ahora tres.

## G09 · electricidad y calor, aislado

`acople.js` une `energia/` y `termica/` sin tocarlos. Criterios y resultados en `PROTOCOLO_G09.md`. G1 y G3 fallan; G2 y G4 se cumplen de forma frágil. Prueba: `node investigacion/acople.test.js`.

## Baterías reales · evaluadas

21 de 21 procesadas y juzgadas una vez. P1 se cumple con reservas; P2 y P3 fallan; el modelo corregido falla Q1 y no entra. Comprobar: `node investigacion/datos/gestor.js comprobar`. Los originales están solo en la caché de la sesión, que se pierde al cerrar; los resúmenes, en Git.

## Fuentes abiertas

`datos/fuentes.js`: fichas, lectura por tramos y huellas. Ver `datos/README.md`. Zenodo funciona; Mendeley no deja bajar archivos sin una persona y no se rodea.

## Pendiente

- **B3, adenda 7:** juzgada. H2 se cumple en 3 de 3, H4 falla, H1 y H3 sin veredicto. **Adenda 8:** registrada; petición a ChatGPT en `datos/entregas/PETICION_ADENDA_8.md`. Daniel no tiene que bajar nada.
- **C1–C4, 5 °C:** sin acceso. Los ocho archivos exactos están también en 10.17632/68jkb7x6t4.3, tras la misma barrera.
- Android físico y un modelo de IA local real: sin probar.
- G09, motor acoplado de electricidad y depósito: esperar a la puerta G08 (A2 + B2) y a la revisión cruzada.
- Siguiente paso sin bloqueo: registrar la predicción de autonomía de batería de B3 antes de buscar mediciones.

## G11 · cien casas, LFP guardadas y qué ayuda en un apagón

- Parte 11: cien casas reales. V4 falla. El primer cálculo se anuló porque leía el sol con el signo al revés; se conserva como inválido.
- Parte 14: guardar llena una LFP de casa no la gastó más que al 75 %. L1 y L2 fallan. La tabla de los autores no cuadra con su última medida: se usan las medidas originales.
- Parte 15: en invierno, 11 h de partida; batería llena 18; las dos medidas gratis 49; las tres 68.
- Sexta ficha: `casas-reales`.

Regla aprendida: antes de juzgar datos nuevos, comprobar signo, unidades y un total que se sepa creíble, como los kWh de sol al día. Las pruebas con datos inventados heredan mis suposiciones.
- Parte 16: lo imprescindible, medido, es un 15 % de mediana (11 a 35 %).
- Parte 17: con solo eso, la casa mediana pasa 14 días de invierno; sin sol, 26 h.

- Parte 18: en el norte de Italia aguanta con 3 kW de placas; un inversor de 50 W lo baja del 98 al 63 %.

- Parte 19: registrada y programada en `sol/`. Faltan los datos.

Bloqueo: PVGIS está caído por su parte; la red ya lo permite. Siguiente: `node investigacion/sol/sol.js traer` y después `juzgar ffa91f4`. Si sigue caído, buscar cuánto gasta un inversor en espera.

## G11 · primer contraste con apagones reales

- Parte 20: un inversor típico gasta 29 W encendido; uno bueno, 18.
- Parte 21: 110 cortes reales. El motor acierta la batería con 1 punto de error mediano. R5 falla. No está probado el momento de vaciarse.
- Ocho fichas: se añaden `corte-real` y `cuarto-cerrado`.

Norma nueva: agrupar los envíos a `main`. Cada uno gasta un despliegue de Vercel en otro proyecto y el límite es de 100 al día.
Siguiente: la parte 19 cuando PVGIS vuelva.

- Parte 22: predecir sin conocer el sol ni el consumo. Fallan F3, F4 y F5. No se ofrece a nadie.
- **Error mío:** el commit 407f798 cambió `mundo/preguntas.js`, que A compila dentro de la 08, y dejó en rojo `mundo/centro/test.js`. Reparado: ese archivo vuelve a la versión integrada y lo nuevo sale en `preguntas-siguiente.js`.
- Norma: si cambia `investigacion/mundo/`, pasar también `node mundo/centro/test.js` antes de enviar.
- PVGIS, 07:45 UTC del 2027-01-01: sin datos todavía. Leída G11.3: A ya usa las ocho fichas, así que `preguntas.js` y `preguntas-siguiente.js` son iguales.

## G12 · hábitat virtual y equipo autónomo

Criterios y resultados en `PROTOCOLO_G12.md`. Código en `habitat/`.

- **Clima nuevo:** NASA POWER v10, CC BY 4.0, 2001 a 2023, hora a hora, cualquier lugar. `node investigacion/habitat/clima.js` baja 185 MB a la caché; `clima.json` guarda las huellas.
- **Parte 1:** reservar quita del 50 al 96 % de las horas de fallo, pero sale caro. V5 falla.
- **Parte 2:** siete ciudades. K3 y K5 fallan. No sustituye a la parte 19.
- **Partes 3 y 4, B-G12-02:** dos rondas autónomas, seis preguntas, 29 ensayos. La hipótesis principal cae en la réplica, 19 % frente a 20.
- `habitat/equipo.js investigar|estado|verificar|exportar`. Memoria propia en `~/.genesis-habitat`, que se pierde con la sesión; la copia está en `habitat/ronda-2.json`.
- Contrato `genesis.habitat/v1` y fichas `refugio-aislado` y `mi-ciudad`, pendientes de A.
- IA local: auditada, apagada, sin ningún modelo instalado aquí. Prueba con uno simulado.

**Errores míos:** la regla `acotar` probaba donde ya se cumplía; corregida con `repetir`. El protocolo se escribió antes de bajar el clima, pero se envió después; no se leyó ningún valor entre medias.
**PVGIS, 2 de enero:** sigue redirigiendo sin datos.
**Parte 6, calor contra una casa medida:** una sola masa se queda corta; G1, G2 y G4 fallan. El motor `habitat-1.3` admite aire y paredes, apagado por defecto. La comparación entre estrategias aguanta.
**Parte 7, B-G12-03, aire y agua en la misma casa:** el agua cierra al 9 %; la caja única del aire falla, 0,77.
**Datos:** casas gemelas de Holzkirchen, 100 MB en la caché, CC BY-SA 4.0. `habitat/casa.js` y `habitat/aire-agua.js` comprueban la huella.
**Parte 5, celda RICO:** registrada y sin datos. Zenodo respondió 429 porque hice doce búsquedas seguidas. Un fichero cada vez, sin insistir.
**Siguiente:** 1) dos cajas de aire unidas por la trampilla, sin ajustar; 2) hábitat con aire y paredes como opción del contrato, si A la quiere; 3) parte 5. Las tablas de la NASA sobre agua y aire por persona siguen sin leer: `ntrs.nasa.gov` está permitido y corta la conexión.

## G13 · registro y colector solar

`PROTOCOLO_G13.md`. Motor `solar/`, registro `conocimiento/`, ficha `colector-solar`. La distancia sola acierta con Dawn, Psyche y Juno entre el 1 y el 16 %.
**Siguiente:** B-G14-01, posiciones de referencia de JPL Horizons. `ssd.jpl.nasa.gov` no está en la red permitida: hay que pedirlo. Mientras, el tiempo de sombra de una órbita circular se puede resolver con geometría y comprobar sin datos.


## G14 · sombra en órbita

`PROTOCOLO_G14.md`, motor `orbita/`, ficha `sombra-en-orbita`. Las posiciones del JPL (DE421) vienen en el paquete `skyfield-data` de PyPI: no hace falta pedir más red. Rehacer la referencia: `python investigacion/orbita/referencia.py`.
Hecho también la parte 8 de G12: el gas que vuelve explica el fallo de la caja de aire y dos cajas no mejoran nada.
**Siguiente:** B-G15-01, el calor de un panel según su distancia al Sol, con la hipótesis ya registrada en `PROTOCOLO_G13.md`; y B-G15-02, el desgaste de la batería en órbita baja y geoestacionaria. Después, encargos de Faraday y Kepler.

## G15 · calor del panel y desgaste de la batería

`PROTOCOLO_G15.md`, motor `central/`, dos fichas. Red permitida nueva: `www.spectrolab.com` y `www.osti.gov`. Lo que A ya lleva dentro de su página (`preguntas.js`, `conocimiento.js`, `solar.js`, `habitat.js`) **no se cambia**: lo nuevo va en «-siguiente» o en un archivo nuevo.
**Siguiente:** B-G15-02, más batería o gastar menos en la sombra; encargos de Faraday y Kepler; B-G16-01.

## G15-02 y G16 · gasto al sol y obra en órbita

`PROTOCOLO_G15.md`, segunda parte, y `PROTOCOLO_G16.md`. Motor `construccion/`, ficha `obra-en-orbita`. Fallan M2 y M3: los repuestos retrasan la obra.
Kepler y Faraday trabajan en `espacio/equipo.js`; para el navegador, `mundo/ciencia-siguiente.js`. Falta que A lo adopte.
G17, `PROTOCOLO_G17.md` y `recursos/`: falla R4; lo que decide es cuántas veces se para el reciclador.
G18, `viaje/`: el límite es cargar con la fuente de energía. G19, `enjambre/`: falla N2; el techo es material por año × duración.
G20, `PROTOCOLO_G20.md`: primera cadena entre campos en `espacio/equipo.js` 1.1. `auditoria.js` genera `ESTADO_CIENTIFICO.md`, con la deuda y la cola de preguntas.
**Siguiente:** la cola de `ESTADO_CIENTIFICO.md`, por orden. Y pasar a frases las claves de criterios que aún enseñan las fichas antiguas.
