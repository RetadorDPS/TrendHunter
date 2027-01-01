# Centro de investigación · B2

El equipo por reglas decide qué estudiar, lo calcula con los motores aprobados, recuerda todo y para cuando solo queda medir.

- **Dentro del mundo (principal):** `mundo/ciencia.js`, módulo que A monta en el campus. Contrato en `mundo/README.md`.
- **Datos medidos grandes:** `datos/`, gestor reanudable con huellas. Los originales nunca entran en Git.
- **Copia de respaldo, sin instalar nada:** `Genesis-investigacion-02.html`, congelada. Trabaja mientras la página esté abierta, guarda en IndexedDB y continúa al volver.
- **Con el navegador cerrado:** `node investigacion/servidor.js` (Node 24) y abrir http://127.0.0.1:8788. Sigue mientras el equipo esté encendido. Memoria en `~/.genesis/investigacion.sqlite`, o en `GENESIS_HOME`.
- **Sin pantalla:** `node investigacion/laboratorio.js investigar 30`, `estado`, `verificar`, `exportar copia.json`.

```sh
node investigacion/mundo/compilar.js  # genera ciencia.js para el mundo
node investigacion/test.js            # memoria, reglas, contrato, SQLite, IA opcional
node investigacion/servidor.test.js   # cortes reales con SIGKILL
node investigacion/navegador.js dir   # opcional, Chromium con playwright
```

## Cómo decide

1. **Acotar** (90): una hipótesis falló por el espesor; busca el que la cumpliría, hasta 6 niveles.
2. **Dudar** (80): una conclusión es frágil o una búsqueda terminó; propaga los supuestos. Las conclusiones favorables también se someten a esta prueba (45), porque la sensibilidad de la campaña solo cambia un supuesto cada vez.
3. **Iniciar** (60) y **generalizar** (50): repite las preguntas de partida en 50 L, 1000 L, 5 °C, 24 h y 20 mm.
4. Los encargos de Daniel van primero (100). Nunca se repite un encargo con las mismas condiciones, aunque cambie el texto.

Límites: 12 ensayos por campaña, de 1 a 60 campañas por ronda y 3 intentos por fallo. RESULTADOS.md recoge la ejecución completa.

## Incertidumbre

Lotes de 150 combinaciones con semilla: superficie ±30 %, aislante ±20 %, puentes 0 a 2 W/K y ambiente ±3 °C, uniformes. Para con error de muestreo ≤ 4 puntos (Wilson, 95 %) o a los 12 lotes. Da la **fracción de supuestos** en que se cumple la hipótesis, no una probabilidad real, e indica qué dato pesa más por correlación lineal, que no capta interacciones.

## Memoria

Solo se añade: cada evento lleva la huella SHA-256 del anterior y el estado se reconstruye aplicándolos. Errores, rechazos, descartes y refutaciones son eventos. SQLite rechaza modificar o borrar. La cadena detecta alteraciones accidentales o parciales; no impide que alguien con acceso al archivo la reescriba entera.

Archivo separado de `campanas.sqlite`: los coordinadores de `estacion/` y `resiliencia/` siguen intactos. Ellos reescriben un JSON por campaña; por eso no se han mezclado.

## IA opcional

Apagada. Con `GENESIS_IA_URL=http://127.0.0.1:11434` y `GENESIS_IA_MODELO=nombre`, al agotarse las reglas un modelo **del mismo equipo** puede proponer hasta 3 encargos por sesión. Solo envía un JSON que pasa las mismas validaciones; no calcula, no edita y no ejecuta nada. Probado con un servidor simulado, **no con un modelo real**.

## Contrato v1 para A

`contrato.js`: `campus(memoria)`, `validarCampus`, `validarTelemetria`. Ejemplos reales en `ejemplos/`. El servidor lo ofrece en `/campus`. Solo lectura. `agente: "regla"` significa que no hay IA detrás. `reloj` es tiempo de cálculo, no tiempo físico.

`fuentes.json` es el catálogo de fuentes con su estado de comprobación.
