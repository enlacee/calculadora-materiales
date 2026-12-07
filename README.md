# Presupuesto rápido · Cruz — MVP 1

App web para el celular. Sirve para sacar en un minuto el costo de materiales y el presupuesto para el cliente, y así cerrar el contrato en el momento.

Está hecha con la misma base que el *Cuaderno de la avícola*: el mismo diseño, la pizarra amarilla siempre a la vista, funciona sin internet y se puede instalar como app.


## MVP preview

![preview calculadora de materiales](./docs/README/01-preview.png)

## Cómo se usa

1. **Armar**: escribe el cliente y el trabajo. Toca el material (tubo redondo, cuadrado, rectangular, fierro liso redondo, fierro liso cuadrado, fierro corrugado, ángulo, platina, plancha, placa drywall, parante, riel, omega u otro). Después elige la medida y el espesor (1.2 · 1.5 · 1.8 · 2.0 mm…) y pon la cantidad (con − y +) y el precio de cada unidad.
   - **Mis materiales**: cada combinación que completas (p. ej. *Tubo cuadrado 3/4" · 1.2 mm · S/ 38*) se guarda sola y aparece en "Agregar material" como un botón amarillo **★ MÍO**, antes de los botones de la plantilla. La próxima vez: **un toque y ya está en el presupuesto**. Así la app se va llenando con los materiales típicos del negocio. Si el material ya está en el presupuesto, el botón dice *✓ Agregado* y te lleva a su fila para cambiar la cantidad (no suma nada a escondidas). Los botones tienen un orden fijo (por tipo y de menor a mayor medida), para que no cambien de lugar.
   - Cada material va **numerado** (1, 2, 3…) y en una fila compacta de 2 líneas. Para cambiar la medida o el espesor, toca **Cambiar**.
2. **Mano de obra**: un solo monto. Entra al costo total.
3. **Gastos extra**: transporte, pintura, andamios y escaleras, caja chica… con un toque.
   - **No incluye**: chapa, jaladores y vidrio o policarbonato, con un toque (lo demás, con «+ Otro»). Sin precio sale en la boleta como «No incluye» (te protege si después reclaman). Si el cliente lo quiere pagar, ponle precio: sale como «A pedido del cliente» con su precio y se suma al total, **sin** el % adicional y sin entrar al costo total.
   - **Notas para el cliente** (opcional): plazo de entrega, garantía… Salen en la boleta.
4. La **pizarra amarilla** de abajo muestra, en el mismo orden, materiales, mano de obra, extras, el **costo total** y el **presupuesto** (costo total + 10 % adicional). Ej.: 800 + 500 + 200 = 1,500 + 150 = S/ 1,650. El % adicional no se llama ganancia: es un colchón por alzas del acero, mermas o imprevistos, y se puede subir (ej.: 30 %) para un trabajo especial.
5. **Boleta**: es lo que ve el cliente, sin tus costos. Se puede compartir de tres formas:
   - **Para captura**: muestra solo la boleta en pantalla completa para tomar un pantallazo.
   - **Imprimir o PDF**: hoja A4, solo la boleta, con línea de firma «Acepto el presupuesto» (sirve como mini contrato).
   - La boleta **siempre entra en 1 pantallazo y en 1 hoja**: si hay muchos materiales se compacta sola (y pasa a 2 columnas), sin cambiar el orden ni los números de Armar.
   - **Enviar por WhatsApp**: manda el texto al celular del cliente.
6. **Guardados**: todos los presupuestos. "Copiar" sirve para un trabajo parecido. Ahí también se cambia el porcentaje (+ 10 %), el nombre del negocio y el WhatsApp de la boleta, y están los precios guardados y la copia de seguridad.

| Necesidad | Cómo la resuelve la app |
|---|---|
| Materiales que se repiten siempre | Botones ★ MÍO: se crean solos y se agregan con un toque |
| El precio del acero cambia cada mes | En Guardados › Mis materiales se corrige el precio de cada uno. Si un precio tiene más de un mes, sale punteado para revisarlo |
| Que el cliente no vea mis costos ni el % adicional | La boleta solo muestra qué incluye (sin precios) y el total. Los gastos internos (caja chica, ayudante) no salen, salvo que los marques |
| Trabajos que se repiten | "Copiar" un presupuesto guardado |
| Saber cuánto gano | La pizarra y "Enviarme mis costos por WhatsApp" |
| Cobrar adelanto | La boleta muestra el adelanto (50 % por defecto) y lo que falta pagar al terminar |

## Probar

```bash
cd calculadora-materiales
python3 -m http.server 8080   # abrir http://localhost:8080
```

También funciona abriendo `index.html` directamente. Para instalarla en el celular, hay que subirla a un hosting con HTTPS.

## Estructura

```
calculadora-materiales/
├── index.html            Pantallas: Armar, Boleta, Guardados
├── css/styles.css        Estilos mobile-first, más los de impresión de la boleta
├── js/calc.js            Todas las cuentas (costo, presupuesto, adelanto)
├── js/catalogo.js        Materiales, medidas y espesores (aquí se agregan nuevos)
├── js/store.js           Guardado en el celular, precios recordados, copia de seguridad
├── js/app.js             Pantallas y eventos
├── js/anibal-marca.js    Firma "Made by Anibal Linux" (la misma de la avícola)
├── sw.js                 Uso sin internet (sube VERSION en cada cambio)
├── manifest.webmanifest  Datos para instalarla como app
├── icons/  fonts/
└── docs/boceto-cliente.jpg  Boceto original del cliente
```

## Pendiente para el MVP 2

- Poner el WhatsApp real del negocio en Guardados › Datos de la boleta.
- Ver cuál de las tres formas de compartir usa más y dejar esa como principal.
- Calcular cuántos tubos hacen falta a partir de los metros lineales (tubos de 6 m).
- Un logo para "CRUZ" en la boleta.
