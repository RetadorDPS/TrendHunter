# G16 · construir en órbita: masa, trabajo y tiempo

Registrado el 2027-01-02, antes de programar. B-G16-01 y B-G16-02, primera parte.

Una obra abstracta: 12 módulos de energía junto a una estación. Contabilidad de piezas, kilos, horas y energía. No es un diseño ni unas instrucciones: no dice cómo se fabrica ni se monta nada.

| Dato | Valor | De dónde |
|---|---|---|
| Ala solar enrollable | 331 kg, 28 kW al empezar | Fabricante Redwire, modelo de clase parecida a los de la Estación; visto en extracto |
| Batería de la Estación | 197 kg | Spaceflight101, en extracto. Otras fuentes dan 170 y 250 |
| Trabajo para un ala | Una salida de dos personas, 6 h 28 min | NASA, 20 de junio de 2021, en extracto |
| Trabajo para una batería | 14 salidas para 24 baterías | En extracto |
| Armazón | 300 kg y una salida | **Supuesto** |
| Envíos | 2.000 kg cada 30 días | **Supuesto** |
| Ritmo | Un equipo, dos salidas por semana | **Supuesto** |
| Una pieza se estropea al montarla | 5 de cada 100 | **Supuesto** |
| Material ya en órbita | 3.000 kg; se aprovecha la mitad, 10 kWh por kilo y 5 kg por hora como mucho | **Supuesto**. Nadie lo hace hoy a esta escala |
| Energía de la estación para la obra | 10 kW | **Supuesto** |

Cada módulo lleva un ala, dos baterías y un armazón. Da energía cuando está entero.
Nada se crea: cada pieza que entra acaba montada, rota o en el almacén, y cada kilo de material usado es armazón o resto.

| Criterio | Se cumple si |
|---|---|
| M1 · más manos no es más deprisa | Un segundo equipo acorta la obra menos de un 20 %, en mediana de 200 sorteos |
| M2 · aprovechar lo que hay arriba | Fabricar armazones con el material en órbita baja al menos un 20 % la masa enviada, en mediana |
| M3 · llevar repuestos | Mandar en el primer envío una pieza de más de cada clase hace terminar antes en al menos 120 de los 200 sorteos |
| M4 · aguanta la duda | M1 y M2 salen igual en el 80 % o más de 200 obras con los supuestos cambiados de la mitad al doble |

Mi pronóstico: M1 se cumple, porque mandan los envíos. M2 **falla**: con ese material solo salen 5 armazones. M3 se cumple. M4 falla para M1.

## Resultado

`construccion/construccion.json`, 200 sorteos. Se repite con `node investigacion/construccion/juicio.js`. Simulación sin contraste externo.

| | Obtenido | |
|---|---|---|
| M1 · más manos no es más deprisa | Un segundo equipo acorta un 1 % | Se cumple |
| M2 · aprovechar lo que hay arriba | Baja un 12 % la masa enviada; pedía 20 | **Falla** |
| M3 · llevar repuestos | Adelanta 15 obras, no cambia 59 y **retrasa 126** | **Falla** |
| M4 · aguanta la duda | M1 sale igual en 83 de cada 100 variaciones y M2 en 90 | Se cumple |

| Obra, valor central | Días | Masa enviada |
|---|---|---|
| Un equipo, todo desde la Tierra | 214 | 12.930 kg |
| Dos equipos | 214 | 12.930 kg |
| Armazones con material de arriba | 182 | 11.430 kg |
| Con repuestos | 217 | 13.330 kg |
| Envíos cada 15 días | 144 | 12.930 kg |

Acerté M1 y M2. Me equivoqué en M3 y M4.
**Qué permite comprender.** Manda lo que escasea. Aquí son las piezas: los repuestos ocupan el sitio de piezas que ya se podrían montar. Aprovechar material ahorra poca masa, pero adelanta un mes porque libera un envío.
**Qué no es legítimo concluir.** Que los repuestos sobren. El modelo supone que la pieza de recambio viaja en el siguiente envío, sin esperar a que nadie la fabrique. Con esperas de meses podría salir al revés. Tampoco nada sobre costes ni sobre si se puede fabricar así en órbita.
**Qué pregunta abre:** ¿a partir de cuántos meses de espera compensa llevar repuestos?

## Corrección: M4 depende del sorteo

Repetí el contraste con otras cuatro tandas (`node investigacion/repetir.js`). M1, M2 y M3 no cambian. **M4 depende del sorteo:** pide un 80 % y sale 83, 76, 78,5, 83,5 y 78. Solo se cumple en dos de cinco. Arriba di M4 por cumplido y fue suerte: con 200 mundos no se puede decidir. Queda como **indecisa**, y mi pronóstico de que fallaría, también.
