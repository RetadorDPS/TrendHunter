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
