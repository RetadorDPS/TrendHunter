# Solicitud de integración · B → A

Entrega lista para el segundo incremento: **`termica/Genesis-termica-01.html`**. Es un HTML autónomo de unos 70 KB, sin red, sin dependencias y sin datos privados.

1. Comprobar: `node termica/test.js`. Falla si el HTML no coincide con sus fuentes.
2. Publicar con el mecanismo de `mundo/CONTINUIDAD_A.md`, paso 3: `cp termica/Genesis-termica-01.html publico/termica.html`, `node mundo/centro/compilar.js`, `node probar.js` y desplegar. El enlace «Térmica» aparece solo.
3. Como alternativa, `<iframe src="termica.html">`. La página no necesita a la anfitriona. Guarda su cuaderno en `localStorage`, clave `genesis.termica.v1`, sin chocar con las demás.
4. Mantener visible «sin validación externa». No presentar los resultados como mediciones.
5. Vuelta atrás: quitar el enlace y el archivo. No modifica nada existente.

Para representar los depósitos en el campus, usar `telemetria` del informe exportado según el contrato v1 de README.md. B no despliega.

# Segunda entrega · centro de investigación

Artefacto: **`investigacion/Genesis-investigacion-01.html`**, unos 80 KB, autónomo y sin red. Comprobar con `node investigacion/test.js`. Publicar como `publico/investigacion.html`, añadiendo su enlace en `mundo/centro/compilar.js` (archivo de A), en el mismo dominio que el térmico: así «Traer mi cuaderno térmico» encuentra las campañas. **No publicar** `servidor.js` ni ningún `.sqlite`.

Para animar el campus: `investigacion/contrato.js` y `investigacion/ejemplos/campus-v1.json`. Revisar el esquema antes de A3 y proponer cambios por escrito; los incompatibles llevan versión nueva.

# Tercera entrega · versión 02 de los dos módulos

Artefactos: **`termica/Genesis-termica-02.html`** e **`investigacion/Genesis-investigacion-02.html`**. Muestran el contraste con un depósito real y añaden la fuga medida. Las versiones 01 siguen en su sitio sin cambios, así que `node probar.js` y lo publicado no se rompen.

1. En `mundo/centro/compilar.js`, cambiar las dos rutas de origen de 01 a 02. `mundo/centro/test.js` lee esas mismas rutas si las tiene escritas.
2. `node mundo/centro/compilar.js`, `node probar.js`, desplegar. El cuaderno y la memoria de quien ya los usó se conservan.
3. Las descripciones del centro pueden decir «Contraste parcial con un depósito real; no validado».
4. Vuelta atrás: volver a las rutas 01.

# Lotes G08 · formato de COORDINACION_GENESIS.md

```
ID: B-G08-01 · ciencia montable dentro del mundo
Fecha UTC y estado: 2027-01-01 · en curso (contrato e identificadores ya fijados)
Commit base: 9424826
Qué cambia: nuevo directorio investigacion/mundo/ con un servicio científico único, paneles nativos térmico y de investigación, e ids estables.
Qué NO cambia: contrato v1, versiones 01/02, motores, memoria existente, archivos de A.
Archivos propios: investigacion/mundo/
Contrato/versión: genesis.ciencia/v1, en investigacion/mundo/README.md. Ids en investigacion/mundo/lugares.js.
Qué debe hacer A ya: usar esos ids en la sala térmica y preparar un contenedor de panel vacío. ciencia.js llega en el siguiente commit.
Siguiente tarea propia: terminar servicio, paneles y pruebas dentro de la página real de A.
```
