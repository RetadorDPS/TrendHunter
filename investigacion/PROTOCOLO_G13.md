# G13 · conocimiento y energía solar en el espacio

Empezado el 2027-01-02. B-G13-01 y B-G13-02.

## El motor

`solar/modelo.js`, contrato `genesis.solar/v1`. Usa 1361 W/m² junto a la Tierra y la ley de la distancia. La superficie, el giro y la eficiencia las pone quien pregunta. Toda la luz acaba en tres sitios: reflejada, convertida o calor.

| Control | Resultado |
|---|---|
| 1 m² de frente, al 30 %, a 1 UA | 408,3 W |
| 1 km² igual | 408,3 MW |
| A 2 UA | La cuarta parte |
| Sin superficie, de canto o de espaldas | 0 |
| Una esfera completa alrededor del Sol | 3,828·10²⁶ W, su luz total |

## Contraste con naves

**No es una predicción a ciegas:** conocía las cifras antes de escribir el programa. Son de diseño o de divulgación, no telemetría. Parto de la potencia cerca de la Tierra y aplico solo la distancia.

| Nave | Distancia | Publicado | Calculado | |
|---|---|---|---|---|
| Dawn | 3 UA | 1.300 W | 1.144 W | −12 % |
| Psyche | 2,5 UA | 3.400 W | 3.360 W | −1 % |
| Psyche | 3,3 UA | 2.300 W | 1.928 W | −16 % |
| Juno | 5,4 UA | 500 W | 480 W | −4 % |

Las distancias de Psyche y Juno las he puesto yo según sus órbitas.
**Qué permite comprender:** la distancia explica casi todo. La cuenta se queda corta las cuatro veces. Encaja con paneles que rinden más en frío, pero con cifras tan redondas no lo demuestra.
**Qué no es legítimo concluir:** nada por debajo de 1 UA. Ahí no he comparado.

## Pregunta registrada para G15

¿Hasta qué distancia del Sol vale una eficiencia fija? Hipótesis: un panel que se calienta hasta equilibrarse pierde más del 10 % de lo que dice este motor **antes de acercarse a 0,7 UA**.
Se juzgará con un coeficiente de temperatura y unas emisividades publicados para paneles espaciales, escritos aquí antes de calcular. Sin esas fuentes, no se juzga.

## El registro

`conocimiento/fichas.json`, 16 fichas. Cada una dice de dónde sale, dónde vale, qué duda tiene, qué motor la usa y **cómo la comprobé**. «extracto» significa que vi la cifra en el resumen de un buscador y no abrí la página: `nasa.gov` no está permitida en esta sesión. También guarda seis motores con su límite y cinco lagunas.
