# Qué sabe hacer Génesis y qué no

Generado por `node investigacion/auditoria.js`. No editar a mano. 18 preguntas que cualquiera puede ejecutar; 18 pasan la auditoría: fuente, protocolo, límites, algo que falló y el mismo resultado al repetir.

La auditoría comprueba que todo eso está y se repite. **No comprueba que el modelo acierte:** eso lo dice la columna de evidencia. Las claves como «R2» son criterios del protocolo enlazado.

| Pregunta | Evidencia | Se sostiene | Falló o no se sabe |
|---|---|---|---|
| [¿Cuánto aguanta la luz si se va la electricidad tres días?](../investigacion/PROTOCOLO_G09.md) | simulado | E1. E2. E3. E4. R1 | R2. R3 |
| [¿Acierta Génesis con un apagón de verdad?](../investigacion/PROTOCOLO_G09.md) | medido y predicho | R1. R2. R3. R4 | R5 |
| [¿Cuánto dura el aire en un cuarto sin ventilar?](../investigacion/PROTOCOLO_G09.md) | calculado, sin comprobar con medidas | X1, aunque la media sola también. Y5 | X2 a X5, con ventilación. Y1 a Y4, con ventilación |
| [En un refugio aislado, ¿qué apagas primero: los aparatos o la calefacción?](../investigacion/PROTOCOLO_G12.md) | simulado | V1 a V4. V6. Bajar solo la temperatura, en Madrid, París y Berlín. Con bomba de calor manda apagar aparatos. G6: lo aprendido aguanta si se añaden paredes | V5: las dos cosas juntas dejan sin servicio demasiado. Saber cuándo recortar gana siempre un 20 %: 19 % en la réplica de Berlín. Otro umbral lo arregla. G1: una sola masa basta para una casa real |
| [¿Cuánta energía da un panel solar en el espacio según lo lejos que esté del Sol?](../investigacion/PROTOCOLO_G13.md) | calculado | Cuatro comparaciones con naves, por debajo del 20 % | La cuenta se queda corta las cuatro veces: hasta un 16 % con Psyche |
| [¿Qué batería necesita una estación en órbita para pasar la sombra de la Tierra?](../investigacion/PROTOCOLO_G14.md) | calculado | Sombra contra un cálculo ajeno. Más sol no es menos batería | La sombra geoestacionaria sale 2,5 minutos más corta que los 72 publicados, porque aquí la penumbra cuenta solo en parte |
| [¿Cuánto se gana al acercar un panel al Sol si se calienta?](../investigacion/PROTOCOLO_G15.md) | calculado | Pierde más del 10 % antes de bajar de 0,7 UA. Acercarse siempre da más, dentro de lo que sabe | Por debajo de unas 0,6 UA no sabe responder |
| [¿Cuántos años aguanta la batería de una estación en órbita?](../investigacion/PROTOCOLO_G15.md) | calculado | En diez años, la órbita baja pide más batería que la geoestacionaria. Mover la mitad del gasto al sol dura lo mismo que doblar la batería | No está comprobado con ninguna batería en órbita, y no cuenta lo que envejece por la edad |
| [¿Qué acelera una obra en órbita: más manos, más envíos o usar lo que ya hay arriba?](../investigacion/PROTOCOLO_G16.md) | simulado | Un segundo equipo no acelera la obra si faltan piezas | Usar material de arriba ahorra un 12 % de masa; esperaba un 20. Llevar repuestos en el primer envío no adelanta la obra: suele retrasarla |
| [¿Cuánto aguanta un lugar remoto sin recibir nada?](../investigacion/PROTOCOLO_G17.md) | simulado | Se pierde más agua en las paradas que por reciclar solo el 98 %. Una prueba de 30 días no predice el año. Un repuesto evita más falta que su peso en agua | Al cambiar los supuestos de la mitad al doble, esas conclusiones aguantan en menos de 80 de cada 100 casos |
| [¿Cuánta energía y cuánto tiempo pide llegar a otra estrella?](../investigacion/PROTOCOLO_G18.md) | calculado | La energía total cabe en la electricidad mundial de un año. Con la central a bordo, ni paneles diez veces mejores bajan de 300 años | Con velocidad fija y sin motor no se puede decir cuánto costaría de verdad |
| [¿Qué frena primero a un enjambre de colectores solares?](../investigacion/PROTOCOLO_G19.md) | simulado | Con lo que se lanza hoy, no llega al 1 % de la electricidad mundial. Fabricar con la mitad de energía casi no cambia el tamaño | Que el material frene en 160 de 200 casos: son 151 |
| [¿Pasaría mi ciudad dos semanas de invierno sin red?](../investigacion/PROTOCOLO_G12.md) | simulado con sol de satélite | K0. K1. K2. K4, sin demostrarlo | K3: París y Londres sí pasan con 3 kW sin contar el inversor. K5: Bilbao no tiene inviernos malos |
| [Si se va la luz en invierno, ¿qué ayuda más?](../investigacion/PROTOCOLO_G09.md) | consumo y sol medidos, apagón simulado | V1. V2. V3. V5. W1. W3. Z1 a Z4. T1. T2. T3, pero prueba poco. T4. U1 a U3. N1 a N4 | V4. W2 |
| [¿Cuánto tarda en enfriarse un termo apagado?](../investigacion/PROTOCOLO_B3.md) | medido y predicho | W1. W2. W4. H2, solo a 20 °C | W3. H4 |
| [¿Qué pasa si la batería está a 0 °C durante el apagón?](../investigacion/PROTOCOLO_G09.md) | pérdida medida, apagón simulado | G1. G2. G4. J1. J3. J4. J5 | G3. J2 |
| [¿Tener la batería siempre llena por si hay un apagón la desgasta?](../investigacion/PROTOCOLO_G09.md) | desgaste medido, apagón simulado | K1. K2, pero no se sostiene al igualar los días. K3. K5. L3. L4 | K4. L1. L2 |
| [¿Aguanta igual una batería con años de uso?](../investigacion/PROTOCOLO_G09.md) | pérdida medida, apagón simulado | P1, con reservas. Q2. Q3. Q4 | P2. P3. Q1 |

## Deuda científica

- **Baterías.** No hay ensayos independientes del envejecimiento a 25 °C y a 5 °C con los que contrastar.
- **Casa y refugio.** La energía de un equipo de aire se calcula; no se ha medido en un edificio con el mismo equipo.
- **Aire interior.** Predecir el gas funciona en un conjunto de aulas; falta otro edificio.
- **Órbita.** Sin fricción con el aire ni otras fuerzas: sirve para la sombra, no para saber dónde está una nave.
- **Obra en órbita.** Casi todo es supuesto. Falta masa de entrada y de salida de ensayos reales de fabricación en órbita.
- **Recursos.** No tengo la frecuencia real de averías de un reciclador. El servidor de informes de NASA corta la conexión desde aquí.
- **Viaje y enjambre.** Son límites y ejercicios. No existe nada con que contrastarlos.

## Siguientes preguntas, por utilidad

1. ¿Con cuántos meses de espera compensa llevar repuestos desde el principio de una obra?
2. ¿Con qué frecuencia se paran de verdad los equipos de agua de la Estación?
3. ¿Predice el modelo de aire otro edificio, sin ajustarlo?
4. ¿Cuánto ahorra una batería doméstica si parte del gasto se mueve a las horas de sol?
5. ¿Cuántos sorteos hacen falta para que una comparación no cambie al repetirla?
