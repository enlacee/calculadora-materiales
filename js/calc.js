/*
 * calc.js — Todas las cuentas del presupuesto en un solo lugar.
 *
 *   Importe de un material = cantidad × precio unitario
 *   Costo de materiales    = suma de importes
 *   Gastos extra           = transporte + pintura + almuerzo + …
 *   COSTO TOTAL            = materiales + gastos extra
 *
 *   PRESUPUESTO AL CLIENTE = costo total × 2  +  10 % del costo total
 *   (ejemplo: costo S/ 1,000 → 1,000 × 2 = 2,000 + 100 = S/ 2,100)
 *
 * El "× 2" y el "10 %" se cambian en Guardados › Cómo calculo el presupuesto.
 * Los montos se redondean a céntimos para evitar errores de decimales.
 */
(function (A) {
  'use strict';

  function num(v) {
    if (typeof v === 'number') return isFinite(v) ? v : 0;
    var n = parseFloat(String(v == null ? '' : v).replace(',', '.').trim());
    return isFinite(n) ? n : 0;
  }

  function r2(n) { return Math.round(num(n) * 100) / 100; }

  function importe(m) {
    return r2(num(m.cantidad) * num(m.precio));
  }

  // Precio al cliente a partir del costo total, según los ajustes del negocio.
  function precioCliente(costo, aj) {
    aj = aj || {};
    var mult = num(aj.multiplicador) || 1;
    var pct = num(aj.porcentaje);
    var base = r2(costo * mult);
    var ajuste = r2(costo * pct / 100) * (aj.modo === 'resta' ? -1 : 1);
    var exacto = r2(base + ajuste);
    var final = aj.redondeo && exacto > 0 ? Math.ceil(exacto / 10) * 10 : exacto;
    return { base: base, ajuste: ajuste, exacto: exacto, final: r2(final), redondeo: r2(final - exacto) };
  }

  function resumen(p, aj) {
    var mats = (p && p.materiales) || [];
    var extras = (p && p.extras) || [];
    var materiales = 0, gastos = 0, piezas = 0;

    mats.forEach(function (m) { materiales += importe(m); piezas += num(m.cantidad); });
    extras.forEach(function (e) { gastos += num(e.monto); });

    materiales = r2(materiales);
    gastos = r2(gastos);
    var costo = r2(materiales + gastos);
    var pc = precioCliente(costo, aj);
    var adelantoPct = aj && aj.adelanto != null ? num(aj.adelanto) : 50;
    var adelanto = r2(pc.final * adelantoPct / 100);

    return {
      materiales: materiales,
      extras: gastos,
      costo: costo,
      piezas: piezas,
      base: pc.base,
      ajuste: pc.ajuste,
      redondeo: pc.redondeo,
      presupuesto: pc.final,
      ganancia: r2(pc.final - costo),
      adelantoPct: adelantoPct,
      adelanto: adelanto,
      saldo: r2(pc.final - adelanto)
    };
  }

  A.calc = { num: num, r2: r2, importe: importe, precioCliente: precioCliente, resumen: resumen };
})(window.Cruz = window.Cruz || {});
