# CLAUDE.md — Presupuesto rápido · Cruz

Contexto para Claude Code. Lee primero `README.md`. Proyecto hermano de `../calculadora-avicola` (misma base visual y mismas convenciones).

## Usuario final
Marcelo, de **Estructuras Metálicas Cruz** (estructuras metálicas y drywall, Perú). Usa la app en el celular delante del cliente. Quiere sacar el costo de materiales y el presupuesto **al toque** para cerrar el contrato antes de que el cliente se vaya. Boceto original: `docs/boceto-cliente.jpg`.

## Reglas del negocio (no cambiarlas sin preguntar)
- Materiales = cantidad × precio c/u. Gastos extra: transporte, pintura, andamios y escaleras, caja chica…
- **Costo total = materiales + mano de obra + gastos extra.** Ese orden (el del formulario) se usa en todas partes: pizarra, boleta, WhatsApp de costos y del cliente (decisión del usuario).
- **Presupuesto al cliente = costo total + 10 % del costo total**. Ej.: materiales 800, M. O. 500, extras 200 → costo 1,500 + 150 = S/ 1,650. El % se cambia en Guardados (también se puede restar).
  - ✅ Decisiones del usuario (2026-12-07): **ya no se multiplica × 2** (`normalizar()` borra `ajustes.multiplicador` de lo guardado). El 10 % se saca del **costo total, mano de obra incluida** (corregido por el usuario).
  - El % se muestra como **«+ 10 % adicional»**, nunca como «ganancia» (decisión del usuario: es un colchón por alzas del acero, mermas o imprevistos y puede subir a 30 % en un trabajo especial). En `calc.resumen()` es `adicional`.
- **Mano de obra** (sección después de Materiales, `p.manoObra`, un solo monto, en **una sola fila**: título a la izquierda y monto a la derecha). En la boleta sale "Mano de obra" en "Incluye", sin monto, después de los materiales. "Ayudante" se queda como gasto extra (decisión del usuario).
- **Mis materiales** (`state.precios`, clave `tipo|medida|espesor`): cada combinación completa con precio escrito a mano se guarda sola y se vuelve un botón **★ MÍO** (amarillo) dentro de la cuadrícula "Agregar material", antes de los botones de la plantilla (decisión del usuario). Orden fijo: tipo del catálogo y luego medida/espesor de menor a mayor (`tamano()`), para que los botones no se muevan al usarlos. `usos` se cuenta pero no reordena.
  - Se crean en momentos seguros (`consolidar()`: al escribir el precio, al agregar otro material, al cambiar de pestaña), nunca al tocar un espesor, para no guardar combinaciones a medio elegir.
  - `consolidar()` solo crea; nunca pisa el precio de uno existente. El precio cambia solo si se escribe a mano (en la fila o en Guardados › Mis materiales).
  - Tocar uno que ya está en el presupuesto NO suma +1 ni duplica: el botón muestra "✓ Agregado" y lleva a la fila (decisión del usuario: nada oculto).
- **Fila de material compacta y numerada** (1, 2, 3… y contador junto a "Materiales"): cerrada = 2 líneas (n° + material · medida · espesor / cantidad − + · precio c/u · importe). Se abre mientras falta medida/espesor, al crear desde la plantilla o con "Cambiar"; se cierra sola al elegir el espesor o con "Listo". El estado abierto (`abiertas`) no se guarda. El resumen de costos por WhatsApp también va numerado (para pedir cotización al proveedor).
- El precio del acero cambia cada mes: precios con más de 30 días salen punteados ("sugerido") para que se confirmen.
- **No incluye** (`p.noIncluye: [{ id, nombre, monto }]`, sección después de Gastos extra, color gris `--sec-no`; botones en `catalogo.NO_INCLUYE`: **solo 3** (Chapa, Jaladores, Vidrio o policarbonato) + «Otro», decisión del usuario; «Obras civiles» se quitó porque no se entendía; no se duplican: el botón pasa a «✓»). Decisiones del usuario (2026-12-07):
  - Sin precio → la boleta lo lista en «No incluye» (una línea: «Chapa · Jaladores»).
  - Con precio → el cliente lo pidió: sale en «A pedido del cliente» **con su precio** y se suma al final. **No entra al costo total ni lleva el %.** `resumen()`: `trabajo` = costo + %, `aPedido`, `presupuesto` = trabajo + aPedido (lo que paga el cliente; el adelanto se saca de esto).
  - Cuando hay algo a pedido, la boleta muestra «Trabajo / A pedido del cliente / TOTAL». Nada se agrega solo a un presupuesto nuevo.
- **Notas para el cliente** (`p.notas`, texto libre, opcional, al final de Armar): salen en la boleta después del adelanto y en el WhatsApp del cliente.
- El cliente **nunca** ve costos ni el % adicional: la boleta solo muestra lo que incluye (sin precios) y el total. Los gastos extra salen en "Incluye" solo si se marcan (por defecto: Transporte y Pintura).
- La boleta se comparte de tres formas: captura de pantalla (vista "Para captura"), imprimir/PDF (**A4**) y texto por WhatsApp.
- **Siempre 1 pantallazo y 1 hoja A4** (`ajustarA()`): si no entra, se compacta por escalones (`ajuste-1` compacta → `ajuste-2` lista en 2 columnas que se leen hacia abajo → `zoom` mínimo 0.5). Nunca se agrupa ni se reordena: la boleta mantiene el **mismo orden y número** que Armar (decisión del usuario, para revisar línea por línea).
- Al imprimir (`beforeprint`, también con Ctrl+P desde cualquier pestaña) la boleta toma la clase `.papel`: medidas en pt/mm para A4 y la línea de firma "Acepto el presupuesto" (firma, DNI, fecha), que solo sale en papel.

- **Un color por sección que suma plata** (`--sec-mat` azul acero, `--sec-mano` naranja, `--sec-extra` morado, en `:root` de `styles.css`): borde izquierdo, fondo muy suave y cuadradito junto al título. El **mismo cuadradito** sale en la fila de la pizarra, para ligar cada número con su sección. Cliente y trabajo van sin color.

## Convenciones del código
- JavaScript plano, sin frameworks ni build. Scripts clásicos (no ES modules), para que funcione abriendo `index.html` con file://.
- Espacio de nombres global `window.Cruz` con `calc`, `catalogo`, `store` y `app`.
- Todas las cuentas en `js/calc.js`. Todo el acceso a datos en `js/store.js`. Materiales, medidas y espesores en `js/catalogo.js`.
- Textos en español de Perú, tuteando. Moneda `S/ 0.00` con `toLocaleString('es-PE')`.
- Cantidades y precios se guardan como texto y se convierten con `calc.num()` (acepta coma decimal).
- Mobile-first; lo que se toca mide 44 px como mínimo.
- No usar `alert`, `confirm` ni `window.open`: usar `confirmar()` y enlaces `<a>`.
- Cada vez que cambies archivos, sube `VERSION` en `sw.js`.

## Marca del autor
`js/anibal-marca.js` es el mismo archivo que en la avícola (firma "Made by Anibal Linux" en la pizarra y al final de las otras pestañas). No va en la boleta del cliente. No quitarla ni cambiarla sin preguntar; si se mejora, copiarla a las demás apps.

## Probar
```bash
python3 -m http.server 8080   # y abrir http://localhost:8080
```
En la consola: `Cruz.app.textoCliente()`, `Cruz.app.textoCostos()` y `Cruz.app.getState()`.
