# Datos grandes

Los originales nunca entran en Git, `publico/` ni Vercel. Aquí solo están el gestor, un manifiesto por conjunto y su prueba. Los resúmenes viven junto al lector que los hace.

```sh
node investigacion/datos/gestor.js estado      # cuánto hay de verdad: descargado, verificado, procesado
node investigacion/datos/gestor.js seguir      # continúa por donde iba; se puede cortar cuando sea
node investigacion/datos/gestor.js comprobar   # los resúmenes coinciden con sus huellas
node investigacion/datos/gestor.js liberar     # borra originales ya resumidos y comprobados
node investigacion/datos/test.js               # servidor falso: cortes, límite de ritmo, archivos corruptos
```

Caché: `~/.cache/genesis-datos`, o la carpeta de `GENESIS_DATOS`. El gestor se niega a usar una dentro del repositorio.

Cada archivo guarda en `manifiestos/` su origen, licencia, tamaño, MD5 de la fuente, SHA-256 calculado aquí, fechas, estado, errores, versión del lector, cobertura y la huella de su resumen. Un archivo que no coincide con la huella de la fuente se aparta y no se procesa. Un resumen hecho con otra versión del lector se rehace.

**Otra máquina o sesión nueva:** la caché no viaja. `seguir` respeta los resúmenes ya guardados en Git y solo baja lo que falta. Necesita Node 24, `curl` y `unzip`.

| Conjunto | Origen | Tamaño | Estado |
|---|---|---:|---|
| `zenodo-12091223` | 21 baterías domésticas, RWTH Aachen, CC BY 4.0 | 21,12 GB | `gestor.js estado` |

Nadie mira resultados de baterías hasta tener los 21 sistemas: `baterias/juzgar.js` se niega a mostrarlos antes.

Conjunto nuevo: ficha en `manifiestos/`, un lector con `VERSION` que acepte `ID original salida.json` y una línea en `CONJUNTOS`. Primero los metadatos, después el protocolo, al final los datos.

## Fuentes nuevas: `fuentes.js`

Busca, describe y trae datos abiertos archivo a archivo. Cada pregunta tiene una ficha en `fichas/`, con criterios escritos antes de abrir resultados.

```sh
node investigacion/datos/fuentes.js buscar "texto"            # solo fichas, sin resultados
node investigacion/datos/fuentes.js registro 23372521
node investigacion/datos/fuentes.js traer FICHA [ARCHIVO]     # se niega si falta el protocolo
node investigacion/datos/fuentes.js indice FICHA archivo.zip  # lee el índice por tramos
node investigacion/datos/fuentes.js estado --guardar          # estado-fuentes.json para el mundo
node investigacion/datos/fuentes.test.js
```

- Reanuda si el servidor lo admite y comprueba tamaño y huella. Espera ante 429 y 503, con un número máximo de intentos.
- 401, 403 y páginas de comprobación terminan en «sin acceso». No se insiste ni se rodea.
- Solo sigue redirecciones a los sitios permitidos. Rechaza ZIP con rutas peligrosas, enlaces o expansión sospechosa.
- Medido el 2027-01-01: índices de tres ZIP, 524 MB, leídos con 215 KB. 42 ensayos traídos sueltos, cada uno con el SHA-256 de sus autores.
- Lectores propios, sin instalar nada: `deflate64.js` (ZIP método 9), `mat5.js` (MATLAB 5) y `xlsx.js`. Prueba: `lectores.test.js`, con 300 archivos alterados.
- Antes de juzgar datos nuevos, mirar signo, unidades y un total que se sepa creíble. Una fuente con el sol en negativo ya dio un resultado falso (parte 11).
- Hoy solo Zenodo permite bajar archivos. Mendeley deja leer la ficha, no el archivo.
