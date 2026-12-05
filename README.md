# Presupuesto rápido · Cruz — MVP 1

App web para el celular. Sirve para sacar en un minuto el costo de materiales y el presupuesto para el cliente, y así cerrar el contrato en el momento.

Está hecha con la misma base que el *Cuaderno de la avícola*: el mismo diseño, la pizarra amarilla siempre a la vista, funciona sin internet y se puede instalar como app.

## Cómo se usa

1. **Armar**: escribe el cliente y el trabajo. Toca el material (tubo redondo, cuadrado, rectangular, ángulo, platina, plancha, placa drywall, parante, riel, omega u otro). Después elige la medida y el espesor (1.2 · 1.5 · 1.8 · 2.0 mm…) y pon la cantidad (con − y +) y el precio de cada unidad.
2. **Gastos extra**: transporte, pintura, almuerzo y gaseosa… con un toque.
3. La **pizarra amarilla** de abajo muestra el costo de materiales, los extras, el **costo total** y el **presupuesto** (costo × 2 + 10 %).
4. **Boleta**: es lo que ve el cliente, sin tus costos. Se puede compartir de tres formas:
   - **Para captura**: muestra solo la boleta en pantalla completa para tomar un pantallazo.
   - **Imprimir o PDF**: tamaño A5, solo la boleta.
   - **Enviar por WhatsApp**: manda el texto al celular del cliente.
5. **Guardados**: todos los presupuestos. "Copiar" sirve para un trabajo parecido. Ahí también se cambia la fórmula (× 2, + 10 %), el nombre del negocio y el WhatsApp de la boleta, y están los precios guardados y la copia de seguridad.

| Necesidad | Cómo la resuelve la app |
|---|---|
| El precio del acero cambia cada mes | Recuerda el último precio de cada material (tipo + medida + espesor). Lo muestra punteado con la fecha para que lo confirmes |
| Que el cliente no vea mi ganancia | La boleta solo muestra qué incluye (sin precios) y el total. Los gastos internos (almuerzo, ayudante) no salen, salvo que los marques |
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

- Confirmar la fórmula con Marcelo: ¿× 2 **+** 10 % (S/ 2,100) o × 2 **−** 10 % (S/ 1,900)? Se cambia con un toque en Guardados.
- Poner el WhatsApp real del negocio en Guardados › Datos de la boleta.
- Ver cuál de las tres formas de compartir usa más y dejar esa como principal.
- Calcular cuántos tubos hacen falta a partir de los metros lineales (tubos de 6 m).
- Un logo para "CRUZ" en la boleta.
