# G09 · Protocolo de electricidad y calor, registrado antes de calcular

Fecha 2027-01-01. Dos estudios distintos: uno simulado y otro contra baterías reales. No se mezclan sus conclusiones.

## Parte 1 · Motor acoplado (simulación)

Pregunta: con 72 horas sin red, ¿qué mantiene más tiempo el agua por encima de 50 °C: más aislamiento, más batería o calentar cuando sobra sol?

**Motor.** `investigacion/acople.js`. Usa sin modificar `energia/modelo.js`, un intervalo por paso, y las pérdidas de `termica/modelo.js`. SI en la frontera: 1 kWh = 3 600 000 J. En cada paso se decide con la temperatura, la carga y la generación de ese instante; nunca con las futuras. Primero se atiende el consumo de la casa y después el calentador.

**Supuestos, no medidas.** Casa de la estación 04: 25 m² al 16 %, batería de 24,1 kWh, 3 kW y 95 % por sentido, al 90 % al empezar. Consumo de fondo 1,1 / 0,65 kW, que aquí **no incluye** el agua caliente. Depósito de 200 L a 60 °C, ambiente 20 °C, 50 mm de aislante y fugas de 1,1 W/K, calentador de 1500 W. Sin consumo de agua. Temperatura uniforme, que ya se sabe que falla en el fondo. La generación se supone constante dentro de cada hora.

| Configuración | Único cambio |
|---|---|
| Base | Termostato: enciende por debajo de 51 °C y apaga a 55 °C |
| Aislante | 100 mm en vez de 50 |
| Batería | +20 % de capacidad |
| Horario | Además del termostato, calienta hasta 65 °C cuando la generación supera al consumo |

**Periodos.** Año típico PVGIS de la estación 04. Inicios cada 7 h dentro de cada mes. Diseño: ocho meses. Reserva: enero, abril, julio y octubre. Esa reserva ya se usó en la estación 04 con otra pregunta, así que no es virgen.

**Métrica principal:** minutos por debajo de 50 °C, media por corte. Secundaria: kWh de la casa sin servir.

| Hipótesis | Se cumple en la reserva si |
|---|---|
| G1 | El aislante reduce los minutos al menos un 30 % |
| G2 | El horario reduce los minutos más que la batería |
| G3 | El horario no aumenta la energía de la casa sin servir en más de un 1 % |
| G4 | La mejor configuración en diseño es también la mejor en la reserva |

**Controles obligatorios.** Balance eléctrico y térmico con residuo relativo ≤ 1e-9. Sin calentador, mismo déficit que `energia/modelo.js` por horas (≤ 1e-6 kWh). Sin electricidad, misma temperatura que `termica/modelo.js` (≤ 0,001 °C). Sin electricidad ni pérdidas, temperatura constante. Cambiar la generación futura no cambia el pasado. Paso a la mitad: los minutos cambian ≤ 1 %.

## Parte 2 · Autonomía de una batería real

Datos previstos: [Zenodo 12091223](https://zenodo.org/records/12091223), 21 baterías domésticas medidas en viviendas alemanas entre 2015 y 2022, RWTH Aachen. **Sin descargar ni abrir**: este entorno no permite ese sitio. Solo se ha leído un resumen de búsqueda: 21 sistemas, hasta ocho años, 60 pruebas de capacidad. La licencia está por comprobar.

**No es del todo a ciegas:** es conocimiento general que las baterías pierden capacidad con los años y que las de litio devuelven más del 90 % de la energía en corriente continua. No se han visto los valores de este conjunto en esta sesión.

Modelo a prueba: `energia/modelo.js`, con capacidad constante y 95 % por sentido, 90,25 % ida y vuelta.

| Predicción | Se cumple si |
|---|---|
| P1 · rendimiento | La mediana entre sistemas de energía descargada / cargada, en periodos de al menos 30 días con igual carga al empezar y al acabar, está en 90,25 ± 5 puntos |
| P2 · capacidad constante | En los sistemas con dos pruebas separadas 2 años o más, la mediana del cambio es ≤ 5 % |
| P3 · autonomía | Con la capacidad de la primera prueba y la potencia medida, el tiempo hasta agotar la batería en pruebas posteriores tiene un error mediano ≤ 10 % |

Mi pronóstico: P1 dudosa, porque los datos de continua no incluyen el inversor; P2 falla; P3 depende de la antigüedad.

Reglas: la mediana se calcula por sistema, no por día. Plomo y litio se publican por separado y juntos. Huecos de más de 5 minutos dentro de una prueba la excluyen. Si los datos solo miden el lado de continua, P1 se etiqueta «sin inversor» y no valida el 95 % en el bus de la casa. No se ajusta nada con los 21 sistemas: si P1 a P3 fallan, el modelo corregido se ajustará con los de número impar y se evaluará una vez en los pares.
Dato que falta: temperatura de la vivienda, consumo propio del equipo y fecha de instalación, si no están en los metadatos.
