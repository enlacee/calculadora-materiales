# CLAUDE.md — Presupuesto rápido · Cruz

Contexto para Claude Code. Lee primero `README.md`. Proyecto hermano de `../calculadora-avicola` (misma base visual y mismas convenciones).

## Usuario final
Marcelo, de **Estructuras Metálicas Cruz** (estructuras metálicas y drywall, Perú). Usa la app en el celular delante del cliente. Quiere sacar el costo de materiales y el presupuesto **al toque** para cerrar el contrato antes de que el cliente se vaya. Boceto original: `docs/boceto-cliente.jpg`.

## Reglas del negocio (no cambiarlas sin preguntar)
- Costo total = materiales (cantidad × precio c/u) + gastos extra (transporte, pintura, almuerzo…).
- **Presupuesto al cliente = costo total × 2 + 10 % del costo total** (S/ 1,000 → S/ 2,100). El × y el % se pueden cambiar en Guardados; también se puede restar el % en vez de sumarlo.
  - ⚠️ Pendiente de confirmar con el cliente: ¿es + 10 % (2,100) o − 10 % (1,900)? Por defecto: suma.
- El precio del acero cambia cada mes: la app recuerda el último precio por material (tipo + medida + espesor) y lo muestra punteado ("sugerido") para que se confirme.
- El cliente **nunca** ve costos ni ganancia: la boleta solo muestra lo que incluye (sin precios) y el total. Los gastos extra salen en "Incluye" solo si se marcan (por defecto: Transporte y Pintura).
- La boleta se comparte de tres formas: captura de pantalla (vista "Para captura"), imprimir/PDF (A5) y texto por WhatsApp. Se dejaron las tres para ver cuál le sirve más.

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
