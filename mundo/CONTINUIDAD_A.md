# Continuidad · sesión A (mundo físico)

Fecha 2027-01-01. Commit base 9914c19. Archivos reservados: `mundo/`, `fisica/`, `publico/`, `despliegue/`, `probar.js`, `Genesis-07.html`.

## Entrega G07-1 · centro aeroespacial

- `Genesis-07.html` (portátil) y `publico/` (sitio) salen de `mundo/centro/` con `node mundo/centro/compilar.js`. No editar a mano.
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
| G07-3 | a75daab21de289b78c02aa578773539dbca6e1b0 | dpl_BFzEq2aSqKBGf5NGWCQXsFFCfDE7 (version.json comprobado) |
| G07-2 | 1b9f9cd89f367e6899c36cf702649ac99e487f76 | dpl_AHpAFRh5VYzqryjHye529JD6h2Kh (version.json comprobado) |

`node despliegue/preparar.js <commit>` genera los dos ficheros para el proyecto `genesis-laboratorio`. Vercel descarga `publico/` de ese commit y rechaza cualquier archivo cuyo SHA-256 no coincida. Retorno a la 06: promover `dpl_BY8nXF9w28SC6DBajHXE4mhS7qpH`.
