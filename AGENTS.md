# Instrucción vigente · 2027-01-01

Antes de trabajar, leer [PLAN_CONSTRUCCION_GENESIS.md](PLAN_CONSTRUCCION_GENESIS.md). Hay dos sesiones Claude Code: A (mundo físico) y B (investigación). Elegir rol explícito; no ejecutar ambos encargos ni asumir el reparto histórico Codex/Claude. El plan maestro prevalece en coordinación y próximas misiones. El contenido siguiente se conserva como contexto histórico y requisitos técnicos compatibles.

---

# Continuidad para el nuevo chat · GÉNESIS

GÉNESIS se desarrolla en RetadorDPS/TrendHunter, rama main. Es un laboratorio científico autónomo y visual en español. Lee CONTINUIDAD.md. La aplicación antigua queda en claude/awesome-clarke-0x4x3b. No mezclar sus archivos o secretos. No heredar autorizaciones de despliegue de Laberinto ni contratar servicios.

## Visión

Inspirado en conversaciones sobre la nave Avalon, viajes interestelares, energía, longevidad y la Tierra vista desde el espacio. A largo plazo explorar desde el planeta hasta un campus con observatorio, taller, laboratorios, centro de control y plataforma de pruebas. Personajes estilizados sencillos, espacios creíbles y física cuantitativa. Priorizar navegador Android y ordenador. Daniel observa, plantea una pregunta y puede retirarse. Al volver debe encontrar intentos, fallos y razones. Un vuelo se dibuja a partir de telemetría y puede fracasar. No fijar de antemano el desenlace visual.

## Estado 0.1

Leer README.md, motor.js, test.js e index.html. Ejecutar node test.js. El código ejecuta tres comparaciones locales con controles numéricos automáticos. Los comentarios del panel son reglas. Aún no hay modelos de IA, agentes persistentes, servidor, mundo 3D ni validación experimental. No afirmar lo contrario.

## Próxima misión G-02 · campaña autónoma reproducible

1. Crear un coordinador local con cola persistente SQLite y límite de 12 ensayos por campaña. Ejecutar en proceso separado de la pantalla. Poder pausar, detener, reiniciar y recuperar después de cerrar la interfaz. Equipo encendido necesario para continuar localmente.
2. Separar funciones. Dirección formula una pregunta falsable. Física establece unidades y dominio. Ingeniería propone un cambio aislado. Operaciones ejecuta únicamente modelos aprobados. Revisión busca contradicciones y replica con otro paso. Archivo conserva resultados negativos e informes en español.
3. Primer ciclo sin intervención manual. Investigar cómo varía la diferencia aire/vacío entre 1 y 4 kg. Registrar hipótesis antes de simular, decidir qué condición repetir según discrepancia, explicar qué evidencia la contradice y detenerse al completar la matriz o agotar el presupuesto. Incluir caso de fallo. Guardar identificador, versión de motor, hipótesis, parámetros SI, procedencia, series, incertidumbres, decisiones, coste y motivo de parada.
4. Empezar con reglas comprobables. Añadir adaptador opcional para agentes IA con salidas estructuradas, presupuesto cero por defecto y validación de entradas. La IA propone y revisa. El motor calcula. Ningún agente puede reescribir resultados, ejecutar órdenes libres o controlar equipos físicos. Diferenciar mediciones, predicciones y especulación.
5. Mostrar cada rol, su tarea y la última decisión. Ensayar una interrupción real y recuperar sin duplicar registros. Entregar pruebas, instrucciones y límites. No reiniciar el proyecto desde cero.

Después, construir el campus visual con reproducción temporal, cámara y visitantes. Añadir validación frente a datos observados con tolerancias previas. Ampliar gradualmente a órbitas, energía, balance térmico y recursos de hábitats. Mantener el coste bajo. No prometer una réplica exacta del universo ni presentar un modelo como descubrimiento confirmado.

## Estado vigente · GÉNESIS 06

Las secciones 01 y 02 anteriores se conservan como historia. Comienza por README.md, CONTINUIDAD.md y mundo/README.md. Usa Node 24 y ejecuta `node resiliencia/probar.js`. Mantén las versiones 01–05 reproducibles. Para la 06 edita fuentes en mundo/ y recompila con `node mundo/compilar.js` antes de las pruebas. Comprueba el diff y los archivos protegidos con `sha256sum -c SHA256SUMS`. El campus y los experimentos son independientes de otros repositorios. No hay integración con juegos, agentes de IA ni control físico. La tarea de Claude se mantiene en termica/.
