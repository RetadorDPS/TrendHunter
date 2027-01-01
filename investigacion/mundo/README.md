# Ciencia dentro del mundo · `genesis.ciencia/v1`

Un solo archivo, `ciencia.js`, para incluir en la aplicación de A como cualquier otro `<script>`. Define **una** variable global, `CienciaGenesis`. No toca el documento, no crea una escena y no usa la red.

```js
const ciencia=await CienciaGenesis.crear()          // una vez, al arrancar el mundo
ciencia.suscribir(aviso=>{ /* algo cambió: leer lo que haga falta */ })

const panel=CienciaGenesis.montarTermico(contenedor,{servicio:ciencia})   // al abrir el panel
panel.desmontar()                                                         // al cerrarlo. El ensayo sigue.

const o=ciencia.observacion()                       // en cada fotograma: qué deben mostrar los depósitos
```

## Reparto

- **El servicio** guarda la memoria, calcula en un hilo aparte y recibe órdenes. Vive mientras viva la página, con o sin paneles.
- **Los paneles** se montan y desmontan cuantas veces haga falta. Sus estilos e identificadores están aislados (Shadow DOM) y toman los colores del mundo si existen `--panel`, `--alto`, `--linea`, `--texto`, `--suave`, `--acento`, `--bien` y `--mal`.
- **La escena** solo lee. Para cambiar algo, envía una orden.

## Leer

| Función | Devuelve | Cuándo |
|---|---|---|
| `observacion()` | Depósitos de referencia y de prueba: medidas en metros y lectura en el instante `t_s` | Cada fotograma |
| `instantanea()` | Estado del equipo, encargo en curso, científicos con su `lugar`, secuencia y huella | Al recibir un aviso |
| `campus()` | El contrato `genesis.campus/v1` de siempre, validado por `validarCampus` | Si se necesita la lista completa |
| `resultados({desde,limite,lab,estado,texto})` | Página de resultados, 50 como máximo | En listas |
| `detalle(runId)` | Una investigación entera: parámetros, ensayos, decisiones, veredictos y fallos | Al abrirla |
| `cuaderno()` | La campaña que debe verse en la sala, con el esquema 1 de `genesis.termica.v1` | En la sala térmica |
| `equipos(runId,h)` | Los dos depósitos con su telemetría v1 completa | Para gráficas propias |

`suscribir(f)` devuelve la función que cancela la suscripción. Cada aviso es pequeño: `{tipo:'memoria'|'observacion'|'borrador'|'estado', secuencia, sucesos, runId}`. No lleva resultados dentro.

## Electricidad y calor (G09.1)

Archivo aparte, `electricidad-calor.js`, con un solo global. Así `ciencia.js` no cambia y el mundo ya compilado sigue siendo reproducible.

`AcopleGenesis.ejemplo({aislante, bateria, horario})` da 72 h sin red en enero: totales y `serie` cada 300 s con `t_s`, `T_K`, `bateria_J`, `generacion_J`, `casa_J`, `casaFalta_J`, `pedida_J`, `recibida_J`, `perdida_J` y `vertido_J`. `AcopleGenesis.simular` admite otras condiciones. Calcula en unos milisegundos, no escribe en la memoria y no usa el hilo. Es simulación con supuestos: mostrar siempre `procedencia`, y no presentar ningún cambio como el mejor.

`casos.js`, aparte, añade `CasosGenesis.correr(id, cambios)` con otros tres días: `enero`, `febrero`, `julio` y `enero-50`. Misma forma de respuesta. Cargar después de `electricidad-calor.js`.

## Medir la fuga

`medir-fuga.js`, global `FugaGenesis`. `montar(contenedor, {servicio, alAbrir})` pone el panel; `estimar({volumen_m3, diametro_m, inicio_K, fin_K, Tamb_K, duracion_s, sonda})` calcula sin pantalla. Devuelve `rango_W_K`, que es la respuesta, y `fuga_W_K`, el valor central.

## Montar

`CienciaGenesis.montar(contenedor, 'termica'|'investigacion', {servicio, alCambiar, alAbrir})` devuelve `{desmontar, leer}`. `leer()` da `cuaderno()` en la térmica y `campus()` en investigación. `alAbrir(sala)` pide cambiar de sala. No pone título: lo pone la sala. `para-A.patch` es el cambio completo en el mundo de A e `integracion.js` lo prueba en una copia temporal.

## Ordenar

`await ciencia.enviar({tipo,…})` responde siempre `{ok,codigo,motivo,runId,estado,secuencia}`. Nunca lanza una excepción por una orden incorrecta.

| Orden | Campos | Efecto |
|---|---|---|
| `ensayar` | `entrada` (si falta, el borrador actual), `comandoId` | Encarga un ensayo térmico y lo ejecuta. Dos órdenes iguales dan un solo ensayo |
| `investigar` | `limite` de 1 a 60 | El equipo elige sus preguntas |
| `pausar`, `reanudar` | | |
| `cancelar` | `runId` | Lo descarta y conserva lo hecho |
| `repetir` | `runId` | Lo recalcula desde cero y dice si coincide. No escribe en la memoria |
| `traerCuaderno` | `entradas` | Añade campañas de la página térmica antigua, tras reproducirlas |
| `importar` | `copia` | Solo si continúa la memoria actual. Nunca mezcla historias distintas |

Estado de la vista, sin efecto en la memoria: `editar({…})` cambia el borrador, `observar({runId,h,t_s})` elige qué muestran los depósitos y `reproducir(activo,velocidad)` mueve el instante.

## Identificadores

`lugares.js`. El mismo id aparece en la escena, en los paneles y en los registros. Se añaden, no se renombran.

| Lugar | Equipos | Quién trabaja allí |
|---|---|---|
| `lugar.termico` | `equipo.deposito-referencia`, `equipo.deposito-prueba`, `equipo.consola-termica` | `agente.newton` |
| `lugar.calculo` | `equipo.consola-calculo` | `agente.euler` |
| `lugar.ensayos` | | `agente.curie` |
| `lugar.revision` | `equipo.mesa-revision` | `agente.socrates` |
| `lugar.biblioteca` | `equipo.archivo` | `agente.minerva` |
| `lugar.control` | `equipo.agenda` | `agente.atlas` |
| `lugar.taller` | | `agente.vega` |

Cuando un científico trabaja, `lugar` pasa a ser la sala del encargo y `lugarBase` no cambia. **Solo uno trabaja a la vez**: los demás están en espera y así deben verse.

`baterias.js`, aparte, da `BateriasGenesis.montar(contenedor)`: predicciones y, cuando exista, evidencia de 21 baterías medidas. Formato `genesis.baterias/v1`, hecho por `investigacion/baterias/evidencia.js`: cada sistema separa `medido`, `estimado` y `modelo`. No se mezcla con la simulación de `AcopleGenesis`.

`apagon.js`, aparte, da `ApagonGenesis.correr(caso, cambios)`: 72 h sin red con una parte de la batería reservada para lo imprescindible. `CASOS` y `CAMPOS` traen nombres, unidades y límites para construir los controles. Cada hora de `serie` lleva `bateria0_kWh`, `bateria_kWh`, `sol_kWh`, `imprescindible_kWh`, `resto_kWh`, `faltaImprescindible_kWh`, `faltaResto_kWh`, `vertido_kWh` y `recorta`. Es simulación: mostrar `procedencia`.

`termo-medido.js`, aparte, da `TermoGenesis.montar(contenedor)`: serie real de un termo de 150 L con la predicción del modelo encima y un control de horas de medida. `TermoGenesis.serie` trae `[h, media, arriba, abajo, sala]` en °C por hora y `predecir(horas)` devuelve fuga, serie y error máximo. Son **medidas reales**: citar la fuente.

`preguntas.js` da `PreguntasGenesis`, contrato `genesis.preguntas/v1`: `lista()`, `una(id)` y `correr(id, valores)`. Necesita `apagon.js` y `termo-medido.js` cargados antes. Cada ficha trae pregunta, por qué importa, hasta tres controles con límites y unidades, predicción previa, control, incertidumbre, límite, fuente y veredictos con sus fallos. `correr` devuelve `frase`, `numeros`, `comparacion`, `resultado` y `control`, listos para dibujar.

