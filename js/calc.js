/*
 * calc.js — Todas las cuentas del presupuesto en un solo lugar.
 *
 *   Importe de un material = cantidad × precio unitario
 *   Costo de materiales    = suma de importes
 *   Mano de obra           = un solo monto
 *   Gastos extra           = transporte + pintura + andamios + caja chica + …
 *   COSTO TOTAL            = materiales + mano de obra + gastos extra
 *
 *   PRESUPUESTO AL CLIENTE = costo total  +  10 % del costo total
 *   (ejemplo: materiales 800, mano de obra 500, extras 200 → costo 1,500
 *    → 1,500 + 150 = S/ 1,650)
 *   El 10 % es un ADICIONAL (no se llama ganancia): un colchón por alzas del acero, mermas o
 *   imprevistos. Se saca del costo total, mano de obra incluida (decisión del usuario).
 *
 *   A PEDIDO DEL CLIENTE   = lo de "No incluye" que el cliente sí quiere pagar (con precio).
 *                            No entra al costo total ni lleva el %: se suma al final.
 *   TOTAL AL CLIENTE       = presupuesto del trabajo + a pedido
 *
 * El "10 %" se cambia en Guardados › Cómo calculo el presupuesto (ya no se multiplica × 2).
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
    var pct = num(aj.porcentaje);
    var base = r2(costo);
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
    var manoObra = r2(p && p.manoObra);
    var costo = r2(materiales + manoObra + gastos);
    var pc = precioCliente(costo, aj);
    var adelantoPct = aj && aj.adelanto != null ? num(aj.adelanto) : 50;
    var aPedido = 0;
    ((p && p.noIncluye) || []).forEach(function (x) { aPedido += num(x.monto); });
    aPedido = r2(aPedido);
    var total = r2(pc.final + aPedido);
    var adelanto = r2(total * adelantoPct / 100);

    return {
      materiales: materiales,
      extras: gastos,
      costo: costo,
      manoObra: manoObra,
      piezas: piezas,
      base: pc.base,
      ajuste: pc.ajuste,
      redondeo: pc.redondeo,
      trabajo: pc.final,                 // presupuesto del trabajo (costo + %)
      aPedido: aPedido,                  // lo que el cliente pidió aparte
      presupuesto: total,                // lo que paga el cliente
      adicional: pc.ajuste,              // el % sumado (o restado) al costo total
      adelantoPct: adelantoPct,
      adelanto: adelanto,
      saldo: r2(total - adelanto)
    };
  }

  A.calc = { num: num, r2: r2, importe: importe, precioCliente: precioCliente, resumen: resumen };
})(window.Cruz = window.Cruz || {});
