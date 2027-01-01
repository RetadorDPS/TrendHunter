# Continuidad · Claude B · laboratorio térmico

Fecha 2027-01-01. Commit base 9914c19. Archivos reservados a B: `termica/` e `investigacion/`. No se ha tocado `mundo/`, `estacion/`, `resiliencia/`, `energia/` ni la navegación global. No existía trabajo térmico previo que recuperar.

## Pruebas ejecutadas

Node v24.24.0. `node test.js`, `node estacion/test.js`, `node resiliencia/probar.js`, `sha256sum -c SHA256SUMS` y `node termica/test.js`: correctas. `node termica/navegador.js` con Chromium: correcta en escritorio 1280×900 y Pixel 7 **emulado**. Android físico: pendiente.

## Errores encontrados y corregidos

1. Una campaña reanudada tras cerrar la página no se reconocía como reproducible: los ensayos recuperados volvían sin detalle.
2. El botón para añadir una hipótesis propia quedaba bloqueado con las tres de partida.
3. Un ensayo imposible (agua por encima de 99 °C) hacía fallar la réplica e invalidaba las otras hipótesis.
4. Una prueba esperaba 0,35 °C de diferencia con el ambiente a los 30 días. Lo correcto es 0,42 °C: el error era de la prueba.

## Pendiente

- Validación externa: leer las fuentes marcadas en README.md y contrastar la serie de 150 L con tolerancia fijada antes de abrirla. Necesita permitir `data.mendeley.com` y `tsapps.nist.gov` en la red de la sesión.
- Siguiente misión de B: B2 en `investigacion/`, memoria persistente y cola de investigación.
