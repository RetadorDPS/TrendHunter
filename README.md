# GÉNESIS · Estación 01

Proyecto independiente de Daniel. Comienza en AGENTS.md. Abre index.html con motor.js al lado. Sin servidor, claves, red ni dependencias. Ejecuta node test.js para repetir las pruebas. resultados.json contiene los ensayos iniciales. archivo/Genesis.html es una copia autónoma de la interfaz distribuida aparte.

## Pregunta inicial

¿Qué cambia al retirar el aire dejando la gravedad intacta? A igual masa inicial, flujo y empuje prescrito, se compara el apogeo. Otro control cambia solo el empuje. Datos inventados para explorar el modelo, sin calibración con un vehículo real.

motor.js usa metros, segundos, kg y N. Masa = masa seca + propelente restante. La aceleración es (empuje − ½ ρ CdA v |v|) / masa − g. ρ = ρ inicial × exp(−altura / 8500 m). La plataforma sostiene al vehículo mientras el empuje sea insuficiente. Se consume propelente incluso sobre la plataforma. Gravedad constante 9,81 m/s². Corte al agotar la carga. Sin viento, sustentación, rotación, guiado, termodinámica ni caída. Primera cima o fin sin despegue. Dominio educativo limitado a 10 km. No modela el acceso al espacio.

Paso de 20 ms con aceleración constante por intervalo, masa central, resistencia al inicio, integración trapezoidal de altura y ajuste en corte y apogeo. Se repite a 10 ms. La diferencia mide sensibilidad numérica, no incertidumbre física. test.js contrasta el vacío con la integral analítica de masa variable, comprueba los cuatro escenarios de carga, ausencia de despegue y entradas inválidas. Validar externamente con mediciones independientes antes de concluir nada sobre el mundo real.

## Traspaso

[Contexto y equipo](CONTINUIDAD.md) · [Próxima misión](AGENTS.md) · [ZIP original](archivo/Genesis.zip) · [Historial portátil](archivo/Genesis.bundle)

Comprobar el archivo histórico con `sha256sum -c SHA256SUMS`. La interfaz activa está en index.html.
