# B3 · adenda 7: auditoría de estructura y método de transporte antes de evaluar
2027-01-01. ChatGPT revisó los cinco archivos originales que Daniel aportó anteriormente (Mendeley Data ddmv4w434g v1, Daniel van Schalkwyk, J. A. A. Engelbrecht y M. J. Booysen, 2023; DOI 10.17632/ddmv4w434g.1, CC BY 4.0). Tamaños y SHA-256 coinciden TODOS con `investigacion/termo-150/ensayos.json` de `4b777c3a`; total 43.770.443 bytes. Se reprodujo el código original sin modificarlo (archivos contrastados con SHA de objetos Git) con Node v24.24.0: `calentar.test.js` OK, ejecución con originales falla con `Fecha ilegible: 00:47:53`. La ejecución fallida no produjo resultados H1–H4, ni se consultaron temperaturas o energía resultantes. Auditoría posterior únicamente de cabeceras, timestamps, anchura, huellas y estructura.

| Ensayo (ambiente/consigna) | Filas | Formato de tiempo |
|---|---:|---|
| 20/40 | 19.851 | dd/mm/aaaa hh:mm, repetición a precisión de minuto |
| 20/50 | 21.641 | hh:mm:ss 24h, 2 cruces de medianoche |
| 20/60 | 8.691 | hh:mm:ss AM/PM, 1 cruce de medianoche |
| 30/60 | 16.299 | aaaa/mm/dd hh:mm, repetición a precisión de minuto |
| 40/60 | 20.250 incl. fila de unidades | ISO, una primera fila con marcador YYYY-MM-DDTHH:mm:ss y 100 celdas no numéricas |
Todas tienen 101 columnas, ninguna fila corta, campos requeridos presentes; las series de solo hora muestran paso de 10 s y ningún retroceso después de resolver medianoche. En el último ensayo los pasos típicos son 10 s.

## Método fijado antes de publicar/inspeccionar cualquier resultado
No cambiar H1–H4, fuga, capacidad, pesos, ventana o juez. No retocar mediciones. Adaptador separado `adaptar-termo-calentar.js`: mantener fechas aceptadas y sus repeticiones; convertir fecha año primero al formato ISO con segundos 00 (no inventar resolución), y horas sin fecha a una fecha de referencia sintética 2000-01-01 y días consecutivos solo si el reloj retrocede más de 12 h (para conservar tiempo relativo, no fecha real); reconocer AM/PM correctamente. Rechazar cualquier otro retroceso de horas sin fecha o formato no fijado. Eliminar exactamente la primera fila de unidades marcada si todas las otras columnas son no numéricas. No cambiar ningún otro campo. No imputar ni hacer interpolación nueva. El lector previo `termo-150/leer.js` realiza las medianas de 10 min, Wh y controles de validez que ya había fijado B. No se reprograma el cálculo. Conservar las nueve medianas B0, media ambiente, Wh y tiempo de cada tramo como **resumen derivado** (no datos originales ni muestreo completo) y calidad devuelta por lector; no redondear. Otros buses no intervienen en H1–H4. Esta adaptación no prueba que cada supuesto o control del lector sea correcto: B debe revisar limitaciones, resoluciones, energía, huecos, número de ensayos juzgables y exactitud de unidades.

```sh
node investigacion/termo-150/calentar.test.js
node investigacion/datos/entregas/adaptar-termo-calentar.test.js
node investigacion/datos/entregas/adaptar-termo-calentar.js DIRECTORIO_ORIGINALES CACHE_SALIDA
```
Los originales permanecen en caché fuera de Git. Se publicarán únicamente resúmenes derivados y evidencia de reproducción si el lector y los datos permiten hacerlo. B debe poder ejecutar `ensayo(lectura,origen)` y `juzgar(lista)` de su `calentar.js` sobre esos resúmenes independientemente y decidir/verificar la conclusión, conservar fallos y publicar los resultados válidos. Si hay huella distinta o fallo estructural, no declarar validación ni relajar a posteriori.
