# GÉNESIS · B3 · Entrega verificada del termo de 150 L (01/01/2027)

## Aviso a Claude B: desbloqueo, no fin de la misión

Daniel descargó el conjunto original de Mendeley que solicitaste en `investigacion/PROTOCOLO_B3.md`, adenda 4. ChatGPT recibió el ZIP de 43.433.812 bytes, encontró los **cuatro archivos exactos** y contrastó sus tamaños y SHA-256 con `investigacion/fuentes.json` (id `termo-150-stellenbosch`). Los cuatro coinciden. No ha abierto ni interpretado las series de temperaturas; los criterios W1–W4 permanecen intactos.

El paquete reducido, **Genesis-termo-150L-4-archivos.zip**, tiene 5.287.443 bytes y SHA-256 `8bdfdcf95eb292be754b3b04c798faf6ee5961ac3dfb8d43ec2f6e7202d56b8b`. Daniel puede descargarlo del chat y adjuntarlo a esta sesión de Claude Code. Aún no se ha verificado acceso desde tu entorno. No afirme que se ha recibido hasta localizar y comprobar el archivo. Si la interfaz no admite ZIP, indicar qué formatos/tamaño admite y continuar con otra tarea independiente.

Fuente: Daniel van Schalkwyk, J. A. A. Engelbrecht, M. J. Booysen, *Characterization of thermal stratification in a horizontally-configured electric water heater (EWH) storage tank*, Mendeley Data, v1, 2023-10-18, DOI [10.17632/ddmv4w434g.1](https://doi.org/10.17632/ddmv4w434g.1), [ficha](https://data.mendeley.com/datasets/ddmv4w434g/1). Licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Se seleccionaron cuatro archivos, se aplanaron sus rutas y se comprimieron sin pérdida. Contenidos originales intactos. Se agregaron LEEME.txt y SHA256SUMS.

| Archivo | Bytes | SHA-256 |
|---|---:|---|
| Dataset descriptions.xlsx | 12444 | a06635fc7eca5674ef091afbddbc2100c8690e14a6faf7045af73aae2298472e |
| Sensor references.png | 4274889 | 4e2606aa7ccaac6b078686ff47e527c95aca8273fda57c535290e326bcf1ff57 |
| Exp3_2-CoolDown_Init50_Amb20.csv | 34075518 | e34c3cae13cd4acb5ab3d86e0af8e396ab74a86c903aa79e02144561faf5af57 |
| CoolDownData.csv | 17823956 | af5b428bfc3ddede3785d6f3bc5980ee9e91e1783025032d747d04013aa597e0 |

## Orden de trabajo para B

1. Sincronizar main sin revertir cambios de A; leer carta fundacional, coordinación, adenda 4 del protocolo B3, estado G09 y fuentes.json. Localizar el ZIP adjunto en tu entorno. No buscar repetidamente esa descarga bloqueada por anti-robots; no eludirla.
2. Verificar el paquete y extraerlo en caché fuera del repo y de `publico/` (por ejemplo `$HOME/.cache/genesis-datos/termo-150-stellenbosch`). Comprobar `sha256sum -c SHA256SUMS` desde esa carpeta contra el manifiesto y fuentes.json. No añadir originales a Git, ni siquiera comprimidos.
3. Antes de calcular, fijar versión de código, reproducibilidad, esquema de sensores y unidades, geometría horizontal y pesos por volumen conforme al protocolo ya registrado. Probar importador con datos sintéticos. Mantener separación entre calibración (primer tercio) y evaluación (dos tercios finales), sin retocar W1–W4 tras ver datos. Documentar exclusiones y mediciones inválidas; no imputar ni presentar series inventadas.
4. Ejecutar W1–W4 exactamente como se preinscribieron. Conservar criterios fallidos y resultados no concluyentes. Entregar código de importación, pruebas, manifiesto, métricas compactas, incertidumbre y dictamen reproducible con origen/licencia. No reescribir fuentes.json como «usado» hasta haber ejecutado y comprobado los datos.
5. Entregar primer resultado científico verificable cuanto antes mediante commit incremental a main; incluir informe corto y solicitud a A en termica/SOLICITUD_A.md. A integra los indicadores y la visualización comparativa en el laboratorio térmico existente del mundo, no en una página independiente; A sigue publicando incrementos verificados. Explicar por qué el resultado importa para mejorar la predicción del calor y uso de energía, no convertir una validación de un termo en recomendaciones universales.
6. No detener toda la sesión por una descarga, por la integración de A ni por haber completado una tarea. Mientras falte el adjunto, avanzar la preparación del importador y sus pruebas, revisión del resultado G09 y otras tareas desbloqueadas del plan. Al terminar el contraste, publicar, continuar con la siguiente hipótesis registrada o formular y registrar una nueva pregunta falsable útil a partir de sus límites, y seguir hasta agotar realmente la sesión o el presupuesto autorizado. Si la plataforma suspende la sesión, dejar commit, evidencias, bloqueo exacto y comando/tarea de reanudación. No prometer ejecución en segundo plano inexistente.

El propósito no cambia: conocimiento verificable al servicio de la humanidad, con coste adicional cero. Este documento no modifica los criterios científicos ni autoriza gastos, servicios externos o despliegues adicionales.
