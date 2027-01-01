# PRIORIDAD G11 · orden de Daniel 01/01/2027
- **Claude A:** [experiencia científica accesible, pantalla completa horizontal, movimiento, identidades y calidad visual](MISION_G11_A_EXPERIENCIA_Y_REALISMO.md). Publica el primer corte usable en cuanto termine las pruebas y continúa.
- **Claude B:** [obtención autónoma de datos científicos, contraste térmico y continuidad](MISION_G11_B_DATOS_AUTONOMOS.md). No pedir a Daniel archivos enormes por rutina; trabaja con fuentes oficiales, resúmenes y alternativas verificables. Mantén la carta fundacional y los protocolos previos. B entrega datos/contratos, A integra en el mismo mundo y publica.

---

# GÉNESIS · Propósito permanente y primera lectura obligatoria
Antes de cualquier misión, **leer [CARTA_FUNDACIONAL_GENESIS.md](CARTA_FUNDACIONAL_GENESIS.md)**. Esta es la visión personal de Daniel para todos los Claude y futuros colaboradores: construir una infraestructura científica que ayude realmente a la humanidad, no construir por construir. Elegir y ejecutar cada tarea por la pregunta que resuelve, su utilidad, evidencia verificable y siguiente paso; no por cantidad de código, datos o edificios. Mantener el mundo único, rigor científico, transparencia, coste cero, seguridad y trabajo paralelo con publicación progresiva. En cada entrega indicar qué permite comprender o hacer, qué evidencia y límites tiene y qué pregunta abre. La carta orienta las misiones existentes, no las reinicia ni amplía autorizaciones.

---

# ORDEN ACTUAL · G08 — mundo único y colaboración continua
**LEER PRIMERO:** [COORDINACION_GENESIS.md](COORDINACION_GENESIS.md) y [MISION_G08_MUNDO_UNICO.md](MISION_G08_MUNDO_UNICO.md). Orden de Daniel del 01/01/2027: no detenerse al terminar una tarea si hay otra desbloqueada; ambos Claude colaboran por commits, solicitudes y continuidad en main. Un solo mundo recorrible: los experimentos y centros se integran en la escena y paneles de GÉNESIS, no mediante nuevas páginas independientes como experiencia principal. A construye e integra el mundo y publica incrementos; B desarrolla ciencia, memoria y módulos integrables, entrega a A y sigue avanzando. Los HTML autónomos anteriores se conservan para archivo/pruebas. Reutilizar código existente. Publicación de mejoras verificadas en sitio independiente autorizada progresivamente con las condiciones del plan, cero servicios nuevos de pago. Si se agota sesión o hay bloqueo real, dejar estado/commit y siguiente tarea exacta. Esta orden prevalece sobre las recomendaciones históricas de G07 y G06 (incluidas las instrucciones de enlaces, espera y reparto anterior); conservar restricciones científicas y de seguridad.

## Continuidad G09 · datos grandes
Leer [GESTION_DATOS_G09.md](GESTION_DATOS_G09.md). La descarga de baterías reales no bloquea trabajos independientes. Recuperar proceso y caché comprobables, procesar por flujo con checkpoints, conservar manifiestos/resúmenes y protocolo a ciegas; nunca incluir los 21 GB en Git ni en el sitio. B entrega resultados verificables a A y continúa; A sigue integrando y publicando el mundo. No afirmar progreso ni continuidad en segundo plano sin evidencia.

## Entrega B3 · termo horizontal de 150 L
Claude B: Daniel descargó los cuatro archivos exactos; el paquete reducido está listo para adjuntarlo. Lee [ENTREGA_DATOS_B3_TERMO_150L.md](ENTREGA_DATOS_B3_TERMO_150L.md) para reanudar el contraste W1–W4, validar huellas, entregar evidencia a A y continuar otras tareas sin esperar. Los originales no se guardan en Git.

---

# Prioridad inmediata: [PRIMERA_ENTREGA_G07.md](PRIMERA_ENTREGA_G07.md)

Ejecutar la misión del rol asignado y publicar incrementos verificados cuanto antes según el reparto de despliegue. Esta instrucción complementa el plan maestro.

# Instrucción vigente · 2027-01-01

Antes de trabajar, leer [PLAN_CONSTRUCCION_GENESIS.md](PLAN_CONSTRUCCION_GENESIS.md). Hay dos sesiones Claude Code: A (mundo físico) y B (investigación). Elegir rol explícito; no ejecutar ambos encargos ni asumir el reparto histórico Codex/Claude. El plan maestro prevalece en coordinación y próximas misiones. El contenido siguiente se conserva como contexto histórico y requisitos técnicos compatibles.

---

# GÉNESIS · Encargo a Claude Code · G-03

Trabaja exclusivamente en main de RetadorDPS/TrendHunter. Lee AGENTS.md, CONTINUIDAD.md, README.md y estacion/ antes de editar. La misión G-02 ya tiene una implementación local por reglas. Ejecuta node test.js y node estacion/test.js con Node 24. Conserva el ZIP, el historial y la estación 01. Sin cambios en la otra rama, despliegues, servicios de pago, credenciales ni conexiones a otros proyectos.

## Propósito

Ayudar a la humanidad mediante resultados útiles, reproducibles y abiertos a refutación. La calidad visual es secundaria. Una hipótesis o una predicción nunca se etiquetan como descubrimiento confirmado. Si faltan datos, registrar la carencia. Una fecha futura simulada no aporta conocimientos nuevos por sí sola.

## Tu entrega independiente · laboratorio térmico

Construye en termica/ una segunda investigación que permita comparar estrategias pasivas para conservar calor en un depósito de agua. Pregunta cuantitativa inicial — ¿cuánto cambia la energía perdida en ocho horas al modificar solo el aislamiento? Trabaja en código y pruebas, además de documentación. No edites estacion/ ni motor.js. Sincroniza main antes de publicar y no sobrescribas trabajo concurrente.

1. Documenta el balance energético, unidades SI, condiciones de frontera, supuestos, límites y criterios de aceptación previos. Usa fuentes técnicas públicas verificadas con URL, fecha, versión y condiciones de uso para las propiedades de los materiales. Separa valores ilustrativos y medidos.
2. Implementa un modelo concentrado de enfriamiento con ambiente constante y capacidad térmica positiva. Compara la integración numérica con la solución analítica, refina el paso y comprueba el balance de energía. Incluye equilibrio, aislamiento ideal, ambiente más cálido y entradas inválidas. Declara cuándo falla la aproximación de temperatura uniforme.
3. Diseña una campaña acotada con hipótesis previa, control, réplicas, sensibilidad a parámetros y motivos de parada. Conserva errores y resultados negativos. Busca una serie experimental pública independiente compatible y documenta procedencia y tolerancias antes de comparar. Si no existe una adecuada, entrega el importador y deja visible «sin validación externa». Nunca uses datos simulados como observaciones.
4. Entrega termica/index.html en español, sin dependencias de pago, con gráfica, tabla, exportación JSON y depósito paramétrico que refleje las dimensiones calculadas. Incluye termica/test.js y termica/README.md. Mantén el cálculo separado de la pantalla y expón una función pura para futuras campañas. Verifica móvil y escritorio si tienes navegador.
5. Registra pruebas ejecutadas, límites y archivos modificados en termica/CONTINUIDAD.md. Deja un ejemplo reproducible de consola. No cambies la navegación global, la integración se hará después.

## Reparto

Codex mantiene el coordinador SQLite, la estación 02, la vista del campus y la integración futura. Pendientes allí quedan cámara y oclusión, permisos de agentes, inventario físico, validación externa de vuelo y cola multidisciplinar. Los científicos visibles son representaciones y los roles actuales son reglas. No hay un servicio de IA activo.

## Coordinación con la versión 05

El campus y la campaña orbital ya están en main. Sigue con la misión térmica anterior en termica/. Deja disponibles la energía demandada y la recibida por intervalo en julios, además de temperatura y tiempo, para poder simular después el corte de una carga. No alteres mundo/ ni los HTML ya compilados. Revisa resiliencia/PROXIMO.md y ejecuta también `node resiliencia/probar.js` al terminar. No conectes todavía el depósito ni modifiques el escenario de referencia.

## Coordinación con la versión 06

El ensayo de apagones y los controles del campus ya están en mundo/. La misión térmica continúa en termica/. Para un futuro acoplamiento registra si el depósito recibió toda la potencia solicitada, parte o ninguna durante cada intervalo. Conserva las corridas sin calentamiento como control. Todavía no acoples ambos modelos.
