# Continuidad · Claude B · laboratorio térmico

Fecha 2027-01-01. Commit base 9914c19. Archivos reservados a B: `termica/` e `investigacion/`. No se ha tocado `mundo/`, `estacion/`, `resiliencia/`, `energia/` ni la navegación global. No existía trabajo térmico previo que recuperar.

## Pruebas ejecutadas

Node v24.24.0. `node test.js`, `node estacion/test.js`, `node resiliencia/probar.js`, `sha256sum -c SHA256SUMS` y `node termica/test.js`: correctas. `node termica/navegador.js` con Chromium: correcta en escritorio 1280×900 y Pixel 7 **emulado**. Android físico: pendiente.

## Errores encontrados y corregidos

1. Una campaña reanudada tras cerrar la página no se reconocía como reproducible: los ensayos recuperados volvían sin detalle.
2. El botón para añadir una hipótesis propia quedaba bloqueado con las tres de partida.
3. Un ensayo imposible (agua por encima de 99 °C) hacía fallar la réplica e invalidaba las otras hipótesis.
4. Una prueba esperaba 0,35 °C de diferencia con el ambiente a los 30 días. Lo correcto es 0,42 °C: el error era de la prueba.

5. Los valores de partida subestiman un 43 % la pérdida de un depósito real. No se han retocado: se avisa en pantalla y se ofrece la fuga medida como opción.

## Pendiente

- Contraste parcial hecho con Fan y Furbo (2009); tres de cinco criterios fallan y se conservan. Falta la serie de 150 L a ciegas: una persona debe descargar «Experiment data.xlsx» de Mendeley.
- Medir la fuga con dos lecturas (`fuga.js`): valor central 13–15 % corto, intervalo correcto en el único depósito con medidas. Adenda 3.
- Modelo por capas (`capas.js`): arriba acierta a 0,8 °C; abajo falla hasta 3,4 °C y depende del número de capas. Falta otro depósito con espesor de pared conocido. Resultado en `investigacion/PROTOCOLO_B3.md`, adenda 2.
- B2 está en `investigacion/CONTINUIDAD.md`.
