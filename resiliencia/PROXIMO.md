# Próximo experimento propuesto · electricidad y temperatura

La pregunta que une los laboratorios es cuánto tiempo se puede mantener un depósito dentro de una banda de temperatura con electricidad limitada. Es una propuesta pendiente de ejecución. La tarea de Claude en CLAUDE.md sigue siendo el laboratorio térmico independiente.

## Primera prueba de integración

Usar agua como carga de ensayo, sin materiales sensibles ni control de equipos físicos. Registrar volumen, temperatura inicial, banda objetivo, ambiente, aislamiento, capacidad térmica, rendimiento del calentador, potencia máxima, generación y consumo de fondo. Declarar qué datos proceden de instrumentos y cuáles son supuestos.

1. Antes de calcular, fijar un periodo y una métrica principal. Propuesta inicial — minutos fuera de banda. Medir aparte energía no servida y coste solo si se dispone de precios comparables.
2. En cada intervalo, el modelo térmico solicita potencia. El balance eléctrico devuelve únicamente la energía que puede entregar. El motor térmico actualiza el estado usando la energía efectivamente recibida, con las pérdidas del intervalo. No sumar dos veces el calentamiento al consumo de fondo.
3. Comparar por separado aislamiento adicional, batería adicional y cambio del horario de calentamiento. La decisión solo puede utilizar información disponible hasta ese instante. No anticipar la irradiancia futura con datos observados.
4. Verificar los balances de energía, ausencia de calor gratuito, casos sin electricidad y sin pérdidas, y sensibilidad a la resolución temporal. Repartir una medición horaria en minutos es una hipótesis, no una medición más precisa.
5. Reservar una serie nueva para contrastar temperaturas y energía. Conservar fallos y detenerse si falta evidencia. Activar la reproducción de la máquina virtual solo a partir de telemetría.

Contrato propuesto entre módulos — tiempo en segundos, temperatura interna en kelvin, potencia en vatios y energía en julios. Adaptar los kWh en la frontera del motor eléctrico mediante 1 kWh = 3 600 000 J. Mantener el motor estable de la estación 04 como control de regresión.
