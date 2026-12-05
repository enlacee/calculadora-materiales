# CLAUDE.md — Presupuesto rápido · Cruz

Contexto para Claude Code. Lee primero `README.md`. Proyecto hermano de `../calculadora-avicola` (misma base visual y mismas convenciones).

## Usuario final
Marcelo, de **Estructuras Metálicas Cruz** (estructuras metálicas y drywall, Perú). Usa la app en el celular delante del cliente. Quiere sacar el costo de materiales y el presupuesto **al toque** para cerrar el contrato antes de que el cliente se vaya. Boceto original: `docs/boceto-cliente.jpg`.

## Reglas del negocio (no cambiarlas sin preguntar)
- Costo total = materiales (cantidad × precio c/u) + gastos extra (transporte, pintura, almuerzo…).
- **Presupuesto al cliente = costo total × 2 + 10 % del costo total** (S/ 1,000 → S/ 2,100). El × y el % se pueden cambiar en Guardados; también se puede restar el % en vez de sumarlo.
  - ⚠️ Pendiente de confirmar con el cliente: ¿es + 10 % (2,100) o − 10 % (1,900)? Por defecto: suma.
- **Mis materiales** (`state.precios`, clave `tipo|medida|espesor`): cada combinación completa con precio escrito a mano se guarda sola y se vuelve un botón **★ MÍO** (amarillo) dentro de la cuadrícula "Agregar material", antes de los botones de la plantilla (decisión del usuario). Orden fijo: tipo del catálogo y luego medida/espesor de menor a mayor (`tamano()`), para que los botones no se muevan al usarlos. `usos` se cuenta pero no reordena.
  - Se crean en momentos seguros (`consolidar()`: al escribir el precio, al agregar otro material, al cambiar de pestaña), nunca al tocar un espesor, para no guardar combinaciones a medio elegir.
  - `consolidar()` solo crea; nunca pisa el precio de uno existente. El precio cambia solo si se escribe a mano (en la fila o en Guardados › Mis materiales).
  - Tocar uno que ya está en el presupuesto NO suma +1 ni duplica: el botón muestra "✓ Agregado" y lleva a la fila (decisión del usuario: nada oculto).
- **Fila de material compacta y numerada** (1, 2, 3… y contador junto a "Materiales"): cerrada = 2 líneas (n° + material · medida · espesor / cantidad − + · precio c/u · importe). Se abre mientras falta medida/espesor, al crear desde la plantilla o con "Cambiar"; se cierra sola al elegir el espesor o con "Listo". El estado abierto (`abiertas`) no se guarda. El resumen de costos por WhatsApp también va numerado (para pedir cotización al proveedor).
- El precio del acero cambia cada mes: precios con más de 30 días salen punteados ("sugerido") para que se confirmen.
- El cliente **nunca** ve costos ni ganancia: la boleta solo muestra lo que incluye (sin precios) y el total. Los gastos extra salen en "Incluye" solo si se marcan (por defecto: Transporte y Pintura).
- La boleta se comparte de tres formas: captura de pantalla (vista "Para captura"), imprimir/PDF (**A4**) y texto por WhatsApp.
- **Siempre 1 pantallazo y 1 hoja A4** (`ajustarA()`): si no entra, se compacta por escalones (`ajuste-1` compacta → `ajuste-2` lista en 2 columnas que se leen hacia abajo → `zoom` mínimo 0.5). Nunca se agrupa ni se reordena: la boleta mantiene el **mismo orden y número** que Armar (decisión del usuario, para revisar línea por línea).
- Al imprimir (`beforeprint`, también con Ctrl+P desde cualquier pestaña) la boleta toma la clase `.papel`: medidas en pt/mm para A4 y la línea de firma "Acepto el presupuesto" (firma, DNI, fecha), que solo sale en papel.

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
