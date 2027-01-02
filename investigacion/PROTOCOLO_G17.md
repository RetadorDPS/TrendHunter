# G17 · ¿Qué se acaba primero en un lugar remoto?

Escrito el 2 de enero de 2027, **antes de programar y de calcular**. Contabilidad abstracta de dos inventarios, agua y aire, sin personas. No sirve para decidir nada sobre la vida de nadie ni explica cómo se recicla.

## Lo publicado, visto en extracto

- La Estación Espacial recuperó el 98 % del agua en 2023; antes, entre el 93 y el 94 % ([NASA](https://www.nasa.gov/missions/station/iss-research/nasa-achieves-water-recovery-milestone-on-international-space-station)).
- Del oxígeno recupera como mucho alrededor de la mitad ([NASA, 2024](https://ntrs.nasa.gov/api/citations/20240004053/downloads/ICES-2024-156-Final.pdf)).
- Los equipos se paran: a principios de 2024 fallaron dos bombas y hubo un momento sin repuestos nuevos a bordo ([estado del agua en la Estación, 2026](https://ntrs.nasa.gov/api/citations/20260004140/downloads/2026%20Status%20of%20ISS%20Water%20FINAL.pdf)).
- MOXIE hizo 122 gramos de oxígeno en Marte en toda su vida ([NASA](https://www.nasa.gov/missions/mars-2020-perseverance/nasas-oxygen-generating-experiment-moxie-completes-mars-mission/)). Es una demostración, no un suministro.

## Supuestos míos

| | Agua | Aire |
|---|---|---|
| Uso al día | 15 kg | 3 kg |
| Se recupera, con el equipo en marcha | 98 % | 50 % |
| Fuga al día | 0 | 0,1 kg |
| Reserva | 500 kg | 700 kg |
| Energía por kilo reciclado | 1 kWh | 15 kWh |
| Avería media cada | 180 días | 180 días |
| Repuestos | 2, de 40 kg | 2, de 40 kg |

Reparar cuesta 5 días y un repuesto. Sin repuesto, el equipo no vuelve. Hay 200 kWh al día, que bajan un 3 % al año; el resto del lugar pide 100. Primero se atiende el agua, luego el aire y luego lo demás. No llega nada de fuera.

## Criterios, en 365 días y con 200 sorteos de averías

- **R1 · Las paradas pesan más que el rendimiento.** En la mitad de los sorteos o más se pierde más agua con el equipo parado que con él en marcha.
- **R2 · Una prueba corta engaña.** Multiplicar lo perdido en los primeros 30 días por 365/30 se equivoca en más de un 20 % en al menos la mitad de los sorteos.
- **R3 · Un repuesto vale más que su peso en agua.** Con 40 kg más, el agua que falta en promedio es menor si son un repuesto que si son agua.
- **R4 · Aguanta la duda.** R1 y R3 salen igual en al menos el 80 % de 200 mundos con los supuestos entre la mitad y el doble. En el reciclaje varía lo que se pierde. R3 cuenta como igual solo si el repuesto gana de verdad; sin falta de agua en ninguno de los dos casos, no gana.

Mi pronóstico: se cumplen R1, R2 y R3; falla R4, porque en muchos mundos no faltará agua.
