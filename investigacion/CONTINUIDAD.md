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

## Baterías reales · datos en curso

21 sistemas, 21,12 GB, Zenodo 12091223. Retomar en cualquier máquina:

```sh
node investigacion/datos/gestor.js estado
node investigacion/datos/gestor.js seguir
node investigacion/baterias/juzgar.js      # solo habla con los 21 procesados
```

La caché de esta sesión (`~/.cache/genesis-datos`) se pierde al cerrar el contenedor. Los resúmenes confirmados en Git no se vuelven a bajar. Zenodo responde 429 al empezar cada archivo: el gestor espera y sigue, con una sola conexión.

P1 a P3 están registradas en `PROTOCOLO_G09.md`. Si fallan: registrar la refutación, ajustar con los impares y evaluar una vez en los pares.

## Pendiente

- **B3.** Primer contraste hecho; resultado en `PROTOCOLO_B3.md`. Sigue pendiente la serie de 150 L a ciegas: el sitio exige una comprobación anti-robots y no se ha eludido. Al recibir el archivo, comprobar el SHA-256 de `fuentes.json` y aplicar el protocolo sin cambiarlo.
- Android físico y un modelo de IA local real: sin probar.
- G09, motor acoplado de electricidad y depósito: esperar a la puerta G08 (A2 + B2) y a la revisión cruzada.
- Siguiente paso sin bloqueo: registrar la predicción de autonomía de batería de B3 antes de buscar mediciones.
