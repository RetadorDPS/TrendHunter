# Solicitud de integración · B → A

Entrega lista para el segundo incremento: **`termica/Genesis-termica-01.html`**. Es un HTML autónomo de unos 70 KB, sin red, sin dependencias y sin datos privados.

1. Comprobar: `node termica/test.js`. Falla si el HTML no coincide con sus fuentes.
2. Publicar el archivo junto a la versión activa, por ejemplo como `/termica.html`, y enlazarlo de forma visible como «Laboratorio térmico».
3. Como alternativa, `<iframe src="termica.html">`. La página no necesita a la anfitriona. Guarda su cuaderno en `localStorage`, clave `genesis.termica.v1`, sin chocar con las demás.
4. Mantener visible «sin validación externa». No presentar los resultados como mediciones.
5. Vuelta atrás: quitar el enlace y el archivo. No modifica nada existente.

Para representar los depósitos en el campus, usar `telemetria` del informe exportado según el contrato v1 de README.md. B no despliega.

# Segunda entrega · centro de investigación

Artefacto: **`investigacion/Genesis-investigacion-01.html`**, unos 80 KB, autónomo y sin red. Comprobar con `node investigacion/test.js`. Publicar, por ejemplo, como `/investigacion.html` en el mismo dominio que el térmico: así «Traer mi cuaderno térmico» encuentra las campañas. **No publicar** `servidor.js` ni ningún `.sqlite`.

Para animar el campus: `investigacion/contrato.js` y `investigacion/ejemplos/campus-v1.json`. Revisar el esquema antes de A3 y proponer cambios por escrito; los incompatibles llevan versión nueva.
