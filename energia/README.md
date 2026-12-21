# GÉNESIS · Autonomía eléctrica

Pregunta reproducible — durante una desconexión de la red, ¿qué capacidad útil cubre todas las horas dadas una generación, una demanda y un límite de potencia fija? El ejemplo es sintético, no contiene observaciones de una instalación real.

## Contrato de cálculo

Intervalo Δt = 1 h. Generación G y demanda D son energías de cada intervalo en el mismo bus. Capacidad útil C en kWh, límite P en kW para ambos sentidos, eficiencia por sentido η entre 0,01 y 1. Saldo inicial B = C por fracción de carga. Prioridad al consumo directo.

- Entrada A = min(max(G − D, 0), P Δt, (C − B)/η).
- Salida S = min(max(D − G, 0), P Δt, B η).
- Saldo siguiente = B + A η − S/η.
- Déficit = max(D − G − S, 0). Vertido = max(G − D − A, 0).
- Pérdidas = A(1 − η) + S(1/η − 1).

La suma del saldo inicial y la generación debe coincidir con demanda servida, pérdidas, vertido y saldo final. Se rechaza un residuo absoluto por encima de 10⁻⁸ veces el máximo entre 1 kWh y la suma de carga inicial, generación y demanda.

Antes de simular se define fallo como cualquier intervalo con más de 10⁻⁸ kWh sin servir. La búsqueda binaria devuelve el primer tamaño factible en una cuadrícula de 0,1 kWh hasta 10⁶ kWh. Cada paso de carga es monótono en capacidad y saldo. Cada descarga también lo es en el saldo entrante. Aumentar capacidad a porcentaje inicial constante nunca reduce el saldo disponible. La búsqueda se verifica contra barrido exhaustivo en 100 series deterministas. Un límite de potencia insuficiente no se arregla aumentando capacidad.

## Reproducción

Ejecutar desde la raíz con Node 24, sin instalar dependencias.

```sh
node energia/test.js
node energia/compilar.js
node energia/interfaz.test.js
node energia/verificar.js balance.json
```

El último comando usa el informe JSON exportado desde la interfaz. Comprueba los parámetros y reproduce todos los cálculos, incluidas las tentativas fallidas, pero no autentica el origen de la serie. El CSV de entrada lleva una cabecera hora,generacion_kWh,demanda_kWh y horas consecutivas desde cero. El CSV de salida contiene además los resultados. El fichero de un solo documento Genesis-03.html incorpora los dos laboratorios en modo navegador. Regenerarlo después de editar cualquiera de ellos.

## Qué falta para usar evidencia de campo

Registrar fuente, fecha, zona horaria, resolución, huecos, precisión instrumental y si los valores corresponden al mismo bus eléctrico. Reservar un periodo independiente y acordar las tolerancias antes de comparar con la batería real. La prueba matemática no valida sensores, comportamiento físico ni idoneidad de una instalación. La serie se mantiene en memoria del navegador hasta cerrar o cambiar los datos. Exportar antes de salir.

No se impone saldo terminal. Una carga inicial alta puede cubrir un periodo aunque la instalación agote sus reservas a largo plazo. Se ignoran picos subhorarios, degradación, autodescarga, variaciones de eficiencia, límites térmicos y costes. Los escenarios ±20 % modifican solo la generación y no son probabilidades.
