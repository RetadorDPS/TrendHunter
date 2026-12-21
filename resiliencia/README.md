# Estudio 04 · ¿Resiste 72 horas sin red?

[GÉNESIS 04](../Genesis-04.html) compara modificaciones, encuentra un contraejemplo, ajusta la capacidad mínima y evalúa su propuesta en bloques reservados. Es un protocolo autónomo por reglas. Ningún agente puede ejecutar código propuesto por un usuario o manejar equipos físicos.

## Resultado del caso de referencia

Se conserva la batería de 24,1 kWh del ejemplo anterior y **se cambia la generación**. La pregunta nueva es si alcanza para todos los cortes de 72 horas que caben dentro de un mismo mes del año meteorológico típico. Hay 7.908 inicios distintos, 5.240 para diseño y 2.668 para prueba. Se descartan 781 inicios por solapar dos meses. Las ventanas se solapan entre sí, por lo que su fracción de fallo no es una probabilidad de apagón.

| Configuración | Fallos en diseño | Fallos en prueba | Déficit medio en prueba por corte (kWh) |
| --- | ---: | ---: | ---: |
| 24,1 kWh | 2.691 | 1.526 | 9,919 |
| 28,92 kWh (+20 %) | 2.493 | 1.359 | 7,699 |
| Generación +20 % | 2.475 | 1.321 | 7,910 |
| 72 kWh con generación base | 0 | 0 | 0 |

El orden se elige con los datos de diseño. Se minimizan primero los cortes con al menos un fallo y después el déficit medio, contando también los cortes sin fallos. Entre las dos intervenciones del 20 %, generar más evitó 38 fallos adicionales en prueba frente a aumentar batería. Aumentar batería redujo más los kWh sin cubrir por corte. Las intervenciones no tienen por qué costar lo mismo. La capacidad mínima se calcula como experimento separado.

El caso base falla en 673 de 673 inicios de enero y en 7 de 673 inicios de julio. El peor inicio reservado se da el 5 de enero de 2018 a las 09:00 UTC. En ese segmento faltan 37,7145 kWh en 47 horas. Son fechas de la serie usada, no un registro de interrupciones históricas.

### Un tramo que exige revisión

La fuente contiene 69 registros consecutivos de G(h) igual a cero entre el 16 de mayo de 2008 a las 13:00 y el 19 de mayo a las 09:00 UTC, extremos incluidos. Su causa no se conoce. El mínimo principal de 72 kWh conserva el tramo. Una cota por sumas acumuladas da 71,9111 kWh antes de redondear hacia arriba.

Tras ver el resultado se exploró la sensibilidad a excluir cualquier ventana afectada por 24 horas consecutivas o más de valores cero, dentro del mismo bloque. En esta serie se excluyen otros 140 inicios de diseño. El mínimo de esos 5.100 inicios baja a 65,5 kWh, pero falla en **71 de los 2.668 inicios reservados**. La regla es exploratoria, posterior al hallazgo. No corrige la serie original ni constituye una segunda prueba ciega. Puede excluir fenómenos auténticos. Debe contrastarse con otra fuente.

## Datos, supuestos y atribución

Datos y cálculos basados en el Photovoltaic Geographical Information System (PVGIS) — © Unión Europea, Centro Común de Investigación (JRC). [PVGIS](https://joint-research-centre.ec.europa.eu/photovoltaic-geographical-information-system-pvgis_en) · [Condiciones](https://joint-research-centre.ec.europa.eu/photovoltaic-geographical-information-system-pvgis/general-information/usage-conditions-data-protection_en) · [Manual](https://joint-research-centre.ec.europa.eu/photovoltaic-geographical-information-system-pvgis/using-pvgis-5/pvgis-5-user-manual_en).

Se extrajo la columna G(h) y los años de los meses del [CSV de referencia conservado en pvlib-python](https://github.com/pvlib/pvlib-python/blob/ebdc82bd1b5bf2d176cb3fc3b2b8e05030d01a5e/tests/data/tmy_45.000_8.000_2005_2023.csv). Identificador Git del archivo original `a227171c636ef90edf596ec5032434e1d8c6ad71`. Para extraer de nuevo los valores, usa `node resiliencia/extraer.js ruta-al-original.csv`. No se descarga nada durante la ejecución de la aplicación.

- Referencia meteorológica en 45° N, 8° E, 250 m. El archivo combina meses representativos de años diferentes entre 2005 y 2023. No representa automáticamente otra ubicación.
- G(h) se aproxima como irradiancia media de una hora. El archivo declara un desfase de irradiancia de 0,1761 h. Se usa el índice UTC de la fila sin interpolación temporal.
- Generación estimada en kWh = G(h) en W/m² × 25 m² horizontales × 0,16 × 1 h / 1000. Rendimiento neto supuesto. Sin inclinación, sombreado local ni modelo de inversor. No es generación medida.
- Consumo sintético de 1,1 kW entre 08:00 y 20:00 UTC y 0,65 kW el resto. Potencia de batería 3 kW y eficiencia del 95 % por sentido. Cada corte comienza de forma independiente al 90 % de carga. El mismo porcentaje inicial aporta más energía al ampliar la batería.
- Se usa [el motor de balance existente](../energia/README.md). La hipótesis falla si alguna hora deja más de 10⁻⁸ kWh sin servir. Sin condición de carga final, degradación, picos subhorarios ni validación física externa.
- Enero, abril, julio y octubre quedan fuera de la elección de diseño. Es una partición reproducible interna. Después de consultar resultados, reutilizar estos bloques no proporciona evidencia externa independiente.

## Cómo trabaja la campaña

1. Atlas registra la hipótesis, el criterio de selección y las divisiones antes de simular.
2. Faraday y Vega comparan tres opciones sobre los bloques de diseño, sin consultar errores de prueba. Se registra la preferencia.
3. Euler empieza con 0 kWh. Busca el inicio con mayor déficit, calcula mediante bisección la mínima capacidad que lo supera y evalúa esa nueva capacidad en todos los inicios de diseño. Cada contraejemplo aporta una cota inferior. Si la cota pasa todo el conjunto, es el mínimo de la cuadrícula. Si agota 12 barridos, el resultado queda inconcluso. Una limitación de potencia puede impedir cualquier solución.
4. Minerva registra los parámetros elegidos antes de que Sócrates abra los bloques reservados. Con el resultado principal fijado, se inspeccionan rachas de ceros y se ejecuta en su caso el diagnóstico de sensibilidad.
5. Se guardan los intentos, las decisiones, los peores inicios y la serie de entrada. Las 49.740 evaluaciones del ejemplo incluyen repeticiones por configuración y diagnóstico. No se cuentan las simulaciones puntuales internas de cada bisección.
6. La verificación por consola reproduce el informe y calcula además una cota independiente sin bisección. Para cada prefijo sea S la energía acumulada después de pérdidas, limitada por potencia al cargar. Si alguna descarga exige más potencia de la disponible no hay solución exacta. La capacidad debe cubrir tanto la caída desde el máximo anterior de S como la caída desde cero dividida por la fracción inicial de carga. Con carga inicial cero, un prefijo negativo es inviable. Se toma el máximo de todas las ventanas de diseño. Esta cota exige déficit estrictamente cero, por lo que puede diferir en el borde de la tolerancia numérica.

## Probar otra ubicación o instalación

**Cambiar datos** admite dos formatos. Los archivos se leen localmente. En modo servidor se conservan en SQLite en el propio equipo. No subas a GitHub mediciones privadas ni informes con información sensible.

- Otro año típico de PVGIS en CSV, con metadatos de coordenadas, 365 días, horas UTC consecutivas dentro de cada mes y columna G(h). Se mantienen las fechas de cada mes. Elige parámetros de consumo y conversión adecuados.
- Una serie propia en UTF-8 con cabecera `hora,generacion_kWh,demanda_kWh`, horas sucesivas desde 0 y punto decimal. Se admiten entre tres veces la duración del corte y 8.760 filas. Los primeros dos tercios, redondeados hacia abajo, sirven para diseñar. El tramo final se reserva. No se cruzan los límites entre ambos.

**Contrastar con mediciones** solo se habilita tras una campaña con una serie propia. El tramo final debe corresponder a operación sin apoyo externo. El estado inicial es el porcentaje declarado para el inicio de ese tramo. No se reinicia la batería en cada ventana. Antes de importar saldos fija la tolerancia según la precisión del instrumento y conserva el archivo de predicción. Carga después un CSV independiente con cabecera `hora,bateria_final_kWh`, horas absolutas de la serie reservada y un saldo útil al final de cada una. Se contrastan la primera desviación, error absoluto máximo, sesgo predicho menos observado, MAE y RMSE. El contraste vive en memoria hasta exportarlo. El archivo de predicción es un registro local modificable, no un prerregistro público certificado. No se ha realizado un contraste con batería física.

## Ejecución y reproducción

Desde la raíz, Node 24, sin instalar dependencias.

```sh
node resiliencia/compilar.js
node resiliencia/probar.js
node estacion/servidor.js
```

Visita http://127.0.0.1:8787/centro para usar la cola SQLite. La campaña comienza al pulsar Repetir estudio o Iniciar investigación. Con el proceso activo, cerrar la pestaña no interrumpe los cálculos. Si se interrumpe el servidor, al reiniciar se recupera el último paso confirmado. Las campañas pausadas permanecen pausadas. Los datos se guardan en la tabla resiliencia de ~/.genesis/campanas.sqlite, separados del vuelo. Ejecuta una sola instancia en el equipo.

En el [HTML portátil](../Genesis-04.html) usa una sola pestaña y mantenla activa durante la investigación. Guarda las cinco campañas más recientes si el navegador permite almacenamiento local. Si hay límites de espacio, exporta antes de salir. Al abrir el archivo por primera vez se presenta una campaña precalculada. El centro, Energía y Vuelo 3D comparten la navegación. No se transfieren automáticamente datos entre laboratorios.

Para reproducir el JSON de campaña completa o el informe de contraste con observaciones usa `node resiliencia/verificar.js ruta-al-informe.json`. La igualdad es exacta para la versión de referencia. El verificador no acredita autenticidad ni descarta una alteración coordinada de entradas y resultados.
