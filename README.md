# GÉNESIS 06 · Energía durante un apagón

> **Versión activa: [GÉNESIS 07 · Centro aeroespacial](Genesis-07.html)**, publicada en [genesis-laboratorio.vercel.app](https://genesis-laboratorio.vercel.app/). Fuentes en `mundo/centro/`, física en [fisica/](fisica/README.md), continuidad en [mundo/CONTINUIDAD_A.md](mundo/CONTINUIDAD_A.md). Compilar con `node mundo/centro/compilar.js` y probar todo con `node probar.js`. La 06 y las anteriores se conservan.

**[Entrar en GÉNESIS](https://genesis-laboratorio.vercel.app/)** · [Genesis-06.html para usar sin conexión](https://github.com/RetadorDPS/TrendHunter/raw/refs/heads/main/Genesis-06.html) · [Experimento y límites](mundo/README.md) · [Continuidad](CONTINUIDAD.md) · [Trabajo de Claude](CLAUDE.md)

¿Cómo mantener encendidos la luz y el router cuando se va la electricidad? El modelo prueba cuánto tiempo se puede usar también el ventilador. Los datos iniciales son ilustrativos. Es posible compararlos con una duración observada.

1. En la plaza, toca una puerta o un letrero para ir caminando. Toca otra vez para parar. También puedes usar el mando o el acceso rápido **Ir a…**. La cámara sigue el movimiento. Para mirar a otro lado sin cambiar de rumbo, arrastra la vista con el otro dedo. Suelta el mando para fijar la nueva orientación de referencia. Con teclado usa WASD y flechas.
2. Pulsa **Simular apagón → Ir al corte**. Mira qué ocurre a las 7 h 30 min. Pulsa **Probar el plan de reserva**. En el mismo instante, el ventilador está apagado y la luz y el router siguen funcionando. **Consumo +10 %** pone a prueba la propuesta. **Ver la mesa en el campus** lleva al mismo banco de pruebas.
3. En **Cambiar datos** ajusta batería, potencia de los aparatos y duración del corte. Pulsa **Probar estos datos**. Si ya tienes una medición comparable, usa **Comparar con una duración real**. Guarda el ensayo. En **Cuaderno** puedes repetirlo o exportar el informe.
4. En **Órbitas** los laboratorios solares dependen de la batería durante un eclipse. Además de aguantar la sombra, tienen que recuperar la carga entre eclipses. Los dos problemas comparten el balance de energía.

Todo se calcula localmente con reglas. La web estática se detiene al cerrar la pestaña. El cuaderno guarda hasta 24 ensayos por tema en el navegador cuando está disponible. Conserva una copia de los informes importantes. La aplicación no conecta instrumentos ni servicios de IA.

Con Node 24, ejecuta `node mundo/compilar.js`, `node resiliencia/probar.js` y `sha256sum -c SHA256SUMS`. El servidor local opcional `node estacion/servidor.js` ofrece la 06 en [/mundo](http://127.0.0.1:8787/mundo) y conserva las rutas de los estudios anteriores.

---

# GÉNESIS · Campus y órbitas 05

**[Descargar Genesis-05.html](https://github.com/RetadorDPS/TrendHunter/raw/refs/heads/main/Genesis-05.html)** · [Modelo, pruebas y límites](mundo/README.md) · [Continuidad](CONTINUIDAD.md) · [Tarea de Claude](CLAUDE.md)

Guarda el archivo y ábrelo en un navegador con JavaScript. En Android busca el archivo en Descargas y elige el navegador. Si GitHub muestra el código, usa **Download raw file**. El HTML incluye el campus, los datos geográficos y el Centro 04 completo. Puede funcionar sin conexión.

![Vista del campus calculada por el motor 05](mundo/plaza.png)

1. Mueve el mando con un dedo y arrastra el paisaje con el otro. En ordenador usa WASD, flechas y ratón. Entra por las puertas o pulsa **Ir a…** para elegir un lugar.
2. En la plaza, pulsa **Consultar a Minerva → Reproducir el fallo**. Observa los dos laboratorios a los 42 minutos y vuelve al campus. En el laboratorio de energía los indicadores reproducen la carga de cada uno.
3. En **Órbitas**, pulsa **Investigar y guardar**. En **Cuaderno** revisa los fallos, reproduce un ensayo, exporta el JSON o pulsa **Probar propuesta**. Compara 700 y 750 Wh con las demás condiciones iniciales iguales. Después cambia la eficiencia por sentido a 92 %.
4. **Centro 04** conserva Estudios, Energía y Vuelo 3D. Las versiones anteriores siguen disponibles por separado.

El mundo es un campus local recorrible y dos órbitas de referencia. Los personajes son representaciones de roles con reglas. La campaña 05 se calcula al solicitarla, sin servicios de pago, cuentas ni IA externa. Las pruebas físicas reales y una conexión continua del suelo al espacio siguen pendientes.

Con Node 24, ejecuta `node estacion/servidor.js` y abre [el campus local](http://127.0.0.1:8787/mundo). El servidor conserva las rutas y campañas SQLite anteriores. Los informes orbitales se guardan en el navegador cuando está disponible. Exporta antes de cambiar de equipo o archivo.

Para repetir todas las pruebas ejecuta `node resiliencia/probar.js`. La fuente histórica de la 05 se conserva en el commit b02609c.

---

# GÉNESIS · Centro de investigación 04

[Descargar Genesis-04.html](https://github.com/RetadorDPS/TrendHunter/raw/refs/heads/main/Genesis-04.html) · [Estudio reproducible](resiliencia/README.md) · [Próximo experimento](resiliencia/PROXIMO.md)

Guarda el HTML completo y ábrelo en el navegador. Incluye Estudios, Energía y Vuelo 3D. La pantalla inicial muestra resultados precalculados. **Repetir estudio** ejecuta el protocolo. **Cambiar datos** permite cargar un CSV de PVGIS o una serie propia de generación y demanda.

Para dejar el proceso trabajando al cerrar el navegador, desde la raíz con Node 24 ejecuta `node estacion/servidor.js` y abre http://127.0.0.1:8787/centro en el mismo equipo. El servidor y el equipo deben permanecer activos. No hace falta instalar paquetes. No se conectan API de pago ni agentes de IA.

Pruebas anteriores y actuales con `node resiliencia/probar.js`. Las versiones anteriores se conservan y la misión térmica de [Claude](CLAUDE.md) sigue separada.

---

## GÉNESIS · Estación 01

Proyecto independiente de Daniel. Comienza en AGENTS.md. Abre index.html con motor.js al lado. Sin servidor, claves, red ni dependencias. Ejecuta node test.js para repetir las pruebas. resultados.json contiene los ensayos iniciales. archivo/Genesis.html es una copia autónoma de la interfaz distribuida aparte.

## Pregunta inicial

¿Qué cambia al retirar el aire dejando la gravedad intacta? A igual masa inicial, flujo y empuje prescrito, se compara el apogeo. Otro control cambia solo el empuje. Datos inventados para explorar el modelo, sin calibración con un vehículo real.

motor.js usa metros, segundos, kg y N. Masa = masa seca + propelente restante. La aceleración es (empuje − ½ ρ CdA v |v|) / masa − g. ρ = ρ inicial × exp(−altura / 8500 m). La plataforma sostiene al vehículo mientras el empuje sea insuficiente. Se consume propelente incluso sobre la plataforma. Gravedad constante 9,81 m/s². Corte al agotar la carga. Sin viento, sustentación, rotación, guiado, termodinámica ni caída. Primera cima o fin sin despegue. Dominio educativo limitado a 10 km. No modela el acceso al espacio.

Paso de 20 ms con aceleración constante por intervalo, masa central, resistencia al inicio, integración trapezoidal de altura y ajuste en corte y apogeo. Se repite a 10 ms. La diferencia mide sensibilidad numérica, no incertidumbre física. test.js contrasta el vacío con la integral analítica de masa variable, comprueba los cuatro escenarios de carga, ausencia de despegue y entradas inválidas. Validar externamente con mediciones independientes antes de concluir nada sobre el mundo real.

## Traspaso

[Contexto y equipo](CONTINUIDAD.md) · [Próxima misión](AGENTS.md) · [ZIP original](archivo/Genesis.zip) · [Historial portátil](archivo/Genesis.bundle)

Comprobar el archivo histórico con `sha256sum -c SHA256SUMS`. La interfaz activa está en index.html.

## Estación 02 · primera campaña autónoma

[Descargar la versión de un solo archivo](https://raw.githubusercontent.com/RetadorDPS/TrendHunter/main/estacion/Genesis-02.html) y abrirla en un navegador con JavaScript. Si se muestra el código, guardar como Genesis-02.html. Pulsa **Iniciar campaña**. En este modo usa una sola pestaña y mantenla abierta. El navegador puede suspenderla. Exporta el historial antes de salir. Si el almacenamiento está bloqueado, solo habrá memoria temporal.

Para cerrar la pestaña sin perder el proceso, con Node 24 desde la raíz ejecuta:

```sh
node test.js
node estacion/test.js
node estacion/servidor.js
```

Abre http://127.0.0.1:8787 en ese equipo. Inicia una campaña. Mantén el ordenador despierto y la terminal activa. Ctrl+C interrumpe el proceso. Repite el comando del servidor para recuperar el último registro confirmado en ~/.genesis/campanas.sqlite. Pausar conserva la cola, detener cierra esa campaña y permite iniciar otra sin borrar el historial. El navegador y SQLite tienen archivos separados. Servidor exclusivo para uso local. No exponer a internet.

La matriz ejecuta ocho vuelos, un control negativo y tres refinamientos. Elige una fila y reproduce su serie. La cámara de seguimiento sigue el ascenso. El control de 80 N permanece en tierra. El tiempo entre ensayos facilita la inspección y no representa tiempo de cálculo. La escena usa perspectiva y geometría ilustrativa con oclusión aproximada. Los personajes son estáticos. No hay IA conectada ni observaciones físicas reales.

Para contrastar un historial exportado ejecuta `node estacion/verificar.js genesis-campanas.json`. La comparación exacta puede detectar diferencias de redondeo entre plataformas. Comprueba resultados y series, no autenticidad. Para regenerar el HTML tras cambios ejecuta `node estacion/compilar.js`. [Trabajo para Claude](CLAUDE.md).

## Prototipo integrado · energía y vuelo

[Genesis-03.html](Genesis-03.html) reúne ambos laboratorios en un archivo para descargar y abrir en el navegador. Si GitHub muestra código, usa **Download raw file**. Selecciona Energía o Vuelo 3D. La versión portátil requiere mantener la pestaña abierta para la campaña de vuelo. El servidor SQLite de la estación 02 sigue disponible por separado.

El laboratorio de Faraday compara tres escenarios, acepta series CSV de generación y demanda y calcula el mínimo de almacenamiento en pasos de 0,1 kWh para el intervalo estudiado. Exporta el informe antes de salir. [Ecuaciones, límites y verificación](energia/README.md). Este módulo es independiente del laboratorio térmico asignado a Claude.
