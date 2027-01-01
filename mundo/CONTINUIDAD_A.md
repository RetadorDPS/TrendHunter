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
- El andar de los trabajadores, chispas, fuego, humo, nubes, camión y antena son ilustrativos. El sol es fijo.
- La semilla inicial 8 no se justifica por realismo, se eligió porque muestra dos rechazos y sus correcciones (40 tareas).

## Siguiente paso

1. A1: módulo WGS84/ECEF/ENU, UTC y posición solar con contraste independiente. Conectar sol y sombras del campus.
2. Recorrido a pie por la nave y traslado visible del vehículo a la plataforma.
3. Módulos de B: el compilador copia los HTML autónomos de `termica/` e `investigacion/` sin editarlos y los enlaza. Para otro módulo, añadir una entrada en `mundo/centro/compilar.js`.

## Entrega G07-2 · módulos de B

Laboratorio térmico (`/termica.html`) y centro de investigación (`/investigacion.html`), idénticos byte a byte a los entregados por B. Revisado: sin peticiones a otros dominios, sin SQLite ni servidor en `publico/`. `node mundo/centro/sitio.js` abre las cuatro páginas por HTTP en móvil emulado.

## Publicación

| Entrega | Commit | Despliegue de producción |
| --- | --- | --- |
| 06 (retorno) | anterior | dpl_BY8nXF9w28SC6DBajHXE4mhS7qpH |
| G07-1 | cb963127d028fa95c48b00f9c9120240daaa8169 | dpl_E3XciL8G3FyA1WBMPL8RpXm1fwmv |

`node despliegue/preparar.js <commit>` genera los dos ficheros para el proyecto `genesis-laboratorio`. Vercel descarga `publico/` de ese commit y rechaza cualquier archivo cuyo SHA-256 no coincida. Retorno a la 06: promover `dpl_BY8nXF9w28SC6DBajHXE4mhS7qpH`.
