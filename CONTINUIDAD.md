# Continuidad actual · prioridad G08
Último código revisado en esta coordinación: a75daab2. Leer [COORDINACION_GENESIS.md](COORDINACION_GENESIS.md) y [MISION_G08_MUNDO_UNICO.md](MISION_G08_MUNDO_UNICO.md) antes de elegir tarea. Ambos frentes están activos. Consultar [continuidad A](mundo/CONTINUIDAD_A.md), [continuidad térmica B](termica/CONTINUIDAD.md), [continuidad científica B](investigacion/CONTINUIDAD.md), [solicitudes B a A](termica/SOLICITUD_A.md), commits nuevos y acuses. La revisión de preparación no ejecutó pruebas ni desplegó. La prioridad es transformar los experimentos enlazados de G07 en laboratorios que se usen dentro del mundo. En lo sucesivo, cada agente conserva su propio historial, deja evidencia y continúa siguiente tarea desbloqueada.

---

# Continuidad · GÉNESIS 08

Versión activa: `Genesis-08.html`. La `Genesis-07.html` queda congelada. Leer [mundo/CONTINUIDAD_A.md](mundo/CONTINUIDAD_A.md) para el estado, las pruebas, la publicación y el siguiente paso. Lo que sigue se conserva como historia.

---

# Continuidad · GÉNESIS 06

Trabaja exclusivamente en main de RetadorDPS/TrendHunter. La versión activa es [Genesis-06.html](Genesis-06.html). Se genera en Node 24 a partir de mundo/ y Genesis-04.html. La versión 05 se conserva intacta y su fuente histórica está en b02609c. Las secciones anteriores de continuidad describen su momento de entrega.

El sitio independiente es [genesis-laboratorio.vercel.app](https://genesis-laboratorio.vercel.app/). Corresponde al proyecto genesis-laboratorio de Vercel. Solo se publica la copia del HTML portátil como index.html. La publicación es manual y separada de GitHub. No enviar el servidor SQLite ni el resto del repositorio al sitio. No vincularlo a otros proyectos.

La 06 corrige el sentido de los gestos y añade seguimiento de rumbo, rutas guiadas con colisión y un banco de energía dentro del laboratorio. El ensayo doméstico conserva el control fallido y compara horarios con y sin un 10 % adicional de consumo. Las mediciones que declare el usuario van separadas del cálculo. La comparación cuantifica discrepancias y no constituye una validación independiente. El sitio funciona por reglas en la pestaña. La ejecución persistente de 02 y 04 sigue limitada al servidor local.

Próxima tarea propuesta para Codex. Registrar una predicción antes de abrir un conjunto independiente de duraciones medidas, con condiciones comunes, criterio de aceptación y exclusiones documentadas. Evaluar el error por potencia de salida y carga inicial. No ajustar y evaluar con los mismos casos. Comprobar los gestos en Android físico. Mantener el trabajo térmico de Claude en termica/.

---

# Continuidad · GÉNESIS 05

Trabajar en `main` de RetadorDPS/TrendHunter. Las secciones 01 y 02 más abajo documentan el inicio. La entrada más reciente es [Genesis-05.html](Genesis-05.html), con fuentes en [mundo/](mundo/README.md). Conservar las versiones anteriores y mantener independientes los demás proyectos. No se ha desplegado ningún sitio.

Daniel quiere magnitudes físicas reales desde el laboratorio hasta el espacio. El campus usa metros y el visor emplea radios medios y parámetros gravitatorios de JPL. No existe aún un recorrido orbital continuo. La posición de los astros en la vista de distancia es ilustrativa. El campus tiene escala local propia. El vuelo 01 sigue limitado a 10 km.

**Siguiente integración propuesta para Codex.** Vincular el emplazamiento del campus a coordenadas y fecha, con posición solar, sombras e irradiancia medidas o identificadas como supuestos. Contrastar las horas de luz con datos independientes, incluidos los 69 ceros de la referencia 04. Conservar el protocolo 04 como control. En paralelo, preparar una prueba independiente de duración de eclipse frente a efemérides públicas. No atribuir a los agentes descubrimientos reales a partir de las réplicas numéricas.

La misión del depósito de agua en `CLAUDE.md` permanece independiente. El módulo 05 no modifica sus archivos. La entrega de energía y el calentamiento se deben acoplar más adelante según [el contrato propuesto](resiliencia/PROXIMO.md).

---
# GÉNESIS · Continuidad G-01

Trabaja en RetadorDPS/TrendHunter, rama main, desde la raíz. Lee AGENTS.md y README.md y ejecuta node test.js. El código de la raíz manda sobre las instrucciones históricas de archivo/. No migrar a OmegaHub. El ZIP y el bundle originales conservan el commit c055a228a5f95aec556ccb32cd6a181e743e63b3. La aplicación anterior de TrendHunter queda en otra rama. No mezclar sus integraciones ni desplegar la web sin indicaciones específicas. Nunca guardar secretos en Git.

## Encargo del fundador

El laboratorio tiene que funcionar sin que Daniel dicte cada ensayo. Debe poder plantear una pregunta por la noche, volver después y revisar hipótesis, errores, comparaciones y evidencias. La vista del mundo conecta espacio, Tierra y campus. Los científicos se verán como personajes sencillos en edificios y zonas reconocibles. Los movimientos de las máquinas deben responder a la física simulada. Si el empuje disponible no basta o se agota el propelente, esa limitación tiene que verse y quedar registrada. Alcanzar una altura no demuestra que se haya conseguido una órbita.

Equipo conceptual, con nombres provisionales de personajes originales:

| Agente | Responsabilidad |
|---|---|
| Atlas | Dirección, preguntas, presupuesto y parada |
| Newton | Física, unidades y dominio |
| Kepler | Astronomía y órbitas |
| Faraday | Energía y electricidad |
| Vega | Ingeniería aeroespacial y experimentos |
| Euler | Cálculo numérico y análisis |
| Curie | Materiales |
| Sócrates | Crítica independiente, controles y réplicas |
| Minerva | Memoria, procedencia e informes |

En G-02 usa solo los roles necesarios para el primer ciclo. Son funciones previstas. La versión 0.1 aún usa reglas, sin agentes IA conectados. Separar propuestas, ejecución numérica, revisión y visualización. Mostrar las suposiciones, márgenes de error y nivel de evidencia. Distinguir ciencia contrastada, hipótesis experimentales y escenarios especulativos. Un resultado prometedor requiere validación externa.

## Siguientes etapas

Antes de programar G-02, presentar a Daniel una arquitectura breve y el primer experimento reproducible descrito en AGENTS.md. Priorizar una campaña local que pueda retomarse tras una interrupción. Un proceso independiente permite cerrar la interfaz mientras el equipo sigue encendido. Servidor permanente e IA de pago quedan pendientes de decisión. Presupuesto inicial cero, sin suscripciones nuevas ni publicación de la aplicación.

Más adelante, conectar el cuaderno a un campus visual con laboratorios, observatorio, talleres, centro de control, centro energético, plataforma de pruebas y biblioteca. Explorar el sistema Tierra-Luna-Sol, energía, materiales, hábitats y viajes interestelares de larga duración. Interesa estudiar a futuro la vida humana y el paso del tiempo mediante modelos con límites explícitos. Herramientas candidatas, sin compromiso de instalarlas todas, incluyen Three.js, Rapier, Python científico, REBOUND y OpenFOAM. Conservar la interfaz en español y ligera para móvil.
