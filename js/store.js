/*
 * store.js — Guardado de datos en el celular (localStorage).
 *
 * Modelo de datos (versión 1):
 * {
 *   version: 1,
 *   negocio: { nombre, rubro, whatsapp },
 *   ajustes: { porcentaje: '10', modo: 'suma'|'resta', redondeo: false,
 *              adelanto: '50', validez: '7', mostrarDetalle: true },
 *   contador: 7,               // último número de presupuesto usado
 *   actual: 'id',              // presupuesto abierto
 *   presupuestos: {
 *     'id': { id, numero, fecha: '2026-12-04', cliente, celular, trabajo,
 *             materiales: [{ id, tipo, medida, espesor, cantidad, precio, sugerido }],
 *             manoObra: '0.00' (texto, un solo monto),
 *             extras: [{ id, nombre, monto }],
 *             noIncluye: [{ id, nombre, monto }],   // monto vacío = no incluye; con monto = a pedido
 *             notas: 'texto libre para el cliente' }
 *   },
 *   // "Mis materiales": cada combinación completa que se usó, con su último precio
 *   precios: { 'cuadrado|1"|1.5 mm': { tipo, medida, espesor, precio: '45', fecha: '2026-12-04', usos: 3 } },
 *   ultimos: { cuadrado: { medida: '1"', espesor: '1.5 mm' } }                 // última medida por tipo
 * }
 *
 * Cantidades, precios y montos se guardan como texto (tal como se escribieron)
 * y se convierten a número en calc.js.
 *
 * Fase 2: este archivo es el único que debe cambiar para sincronizar con
 * Google Sheets. El resto de la app solo usa estas funciones.
 */
(function (A) {
  'use strict';

  var KEY = 'cruz-presupuestos.v1';

  function nuevoEstado() {
    return {
      version: 1,
      negocio: { nombre: 'Estructuras Metálicas Cruz', rubro: 'Estructuras metálicas y drywall', whatsapp: '' },
      ajustes: { porcentaje: '10', modo: 'suma', redondeo: false,
        adelanto: '50', validez: '7', mostrarDetalle: true },
      contador: 0,
      actual: null,
      presupuestos: {},
      precios: {},
      ultimos: {}
    };
  }

  function normalizar(s) {
    if (!s || typeof s !== 'object' || typeof s.presupuestos !== 'object') {
      throw new Error('El archivo no tiene el formato de la app.');
    }
    var base = nuevoEstado();
    var r = Object.assign(base, s);
    r.negocio = Object.assign(nuevoEstado().negocio, s.negocio || {});
    r.ajustes = Object.assign(nuevoEstado().ajustes, s.ajustes || {});
    // Presupuestos de antes de "No incluye" y "Notas".
    Object.keys(r.presupuestos).forEach(function (k) {
      var p = r.presupuestos[k];
      if (!Array.isArray(p.noIncluye)) p.noIncluye = [];
      if (p.notas == null) p.notas = '';
    });
    delete r.ajustes.multiplicador; // ya no se multiplica × 2 (decisión del usuario, 2026-12-07)
    return r;
  }

  function load() {
    var raw = null;
    try {
      raw = localStorage.getItem(KEY);
      if (!raw) return nuevoEstado();
      return normalizar(JSON.parse(raw));
    } catch (e) {
      try { if (raw) localStorage.setItem(KEY + '.danado.' + Date.now(), raw); } catch (_) {}
      return nuevoEstado();
    }
  }

  function save(state) {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      return false;
    }
  }

  function id() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function aISO(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function deISO(iso) {
    var p = String(iso).split('-').map(Number);
    return new Date(p[0], p[1] - 1, p[2]);
  }
  function hoy() { return aISO(new Date()); }

  function norm(s) {
    return String(s || '')
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .toLowerCase().replace(/\s+/g, ' ').trim();
  }

  // ---------- presupuestos ----------
  function vacio(p) {
    return !p || (!norm(p.cliente) && !norm(p.trabajo) && !p.materiales.length && !p.extras.length && !norm(p.manoObra) &&
      !(p.noIncluye || []).length && !norm(p.notas));
  }

  function nuevoPresupuesto(state) {
    // Si el abierto está vacío, se reutiliza: así no se gastan números.
    var abierto = state.presupuestos[state.actual];
    if (abierto && vacio(abierto)) { abierto.fecha = hoy(); return abierto; }
    state.contador = (state.contador || 0) + 1;
    var p = { id: id(), numero: state.contador, fecha: hoy(), cliente: '', celular: '', trabajo: '',
      materiales: [], manoObra: '', extras: [], noIncluye: [], notas: '' };
    state.presupuestos[p.id] = p;
    state.actual = p.id;
    return p;
  }

  function actual(state) {
    return state.presupuestos[state.actual] || nuevoPresupuesto(state);
  }

  function abrir(state, pid) {
    if (state.presupuestos[pid]) state.actual = pid;
    return actual(state);
  }

  // Copia un presupuesto como uno nuevo (para trabajos parecidos). Los precios
  // copiados quedan "sugeridos" para que se confirmen: el acero sube cada mes.
  function duplicar(state, pid) {
    var o = state.presupuestos[pid];
    if (!o) return null;
    state.contador = (state.contador || 0) + 1;
    var p = JSON.parse(JSON.stringify(o));
    p.id = id();
    p.numero = state.contador;
    p.fecha = hoy();
    p.materiales.forEach(function (m) { m.id = id(); m.sugerido = !!m.precio; });
    p.extras.forEach(function (e) { e.id = id(); });
    p.noIncluye = (p.noIncluye || []).map(function (x) { return Object.assign({}, x, { id: id() }); });
    if (p.notas == null) p.notas = '';
    state.presupuestos[p.id] = p;
    state.actual = p.id;
    return p;
  }

  function borrar(state, pid) {
    delete state.presupuestos[pid];
    if (state.actual === pid) state.actual = null;
  }

  // Lista de presupuestos con algo escrito, del más nuevo al más antiguo.
  function lista(state) {
    return Object.keys(state.presupuestos)
      .map(function (k) { return state.presupuestos[k]; })
      .filter(function (p) { return !vacio(p); })
      .sort(function (a, b) { return b.numero - a.numero; });
  }

  // ---------- precios recordados ----------
  function clave(m) {
    return [m.tipo, norm(m.medida), norm(m.espesor)].join('|');
  }

  function precioGuardado(state, m) {
    return state.precios[clave(m)] || null;
  }

  // Un material está completo cuando tiene medida y, si su tipo lo pide, espesor.
  function completo(m) {
    if (!norm(m.medida)) return false;
    var t = A.catalogo.tipo(m.tipo);
    return !t.espesores.length || !!norm(m.espesor);
  }

  // "Mis materiales": cada combinación completa con precio queda guardada y se
  // vuelve un botón de un toque. Si el precio cambia, se actualiza el guardado.
  function recordarPrecio(state, m) {
    if (A.calc.num(m.precio) <= 0 || !completo(m)) return false;
    var k = clave(m);
    var previo = state.precios[k];
    var cambio = !previo || previo.precio !== String(m.precio);
    state.precios[k] = {
      precio: String(m.precio),
      fecha: cambio ? hoy() : previo.fecha,
      tipo: m.tipo, medida: m.medida || '', espesor: m.espesor || '',
      usos: previo ? previo.usos || 1 : 1
    };
    return !previo;
  }

  function usarMaterial(state, k) {
    var g = state.precios[k];
    if (g) g.usos = (g.usos || 1) + 1;
  }

  function cambiarPrecio(state, k, precio) {
    var g = state.precios[k];
    if (!g || A.calc.num(precio) <= 0) return false;
    g.precio = String(precio);
    g.fecha = hoy();
    return true;
  }

  // Tamaño para ordenar: 1 1/4" → 1.25, 3/4" → 0.75, 20×40 mm → 20, 1.5 mm → 1.5
  function tamano(s) {
    s = String(s || '');
    var m = s.match(/(\d+)\s+(\d+)\/(\d+)/);
    if (m) return +m[1] + m[2] / m[3];
    m = s.match(/(\d+)\/(\d+)/);
    if (m) return m[1] / m[2];
    var n = parseFloat(s.replace(',', '.'));
    return isFinite(n) ? n : Infinity;
  }

  // Lista de "Mis materiales" agrupada por tipo (en el orden del catálogo) y,
  // dentro de cada tipo, de menor a mayor medida y espesor. El orden es fijo
  // a propósito: los botones no cambian de lugar al usarlos.
  function misMateriales(state) {
    var grupos = [];
    A.catalogo.TIPOS.forEach(function (t) {
      var items = Object.keys(state.precios)
        .filter(function (k) { return state.precios[k].tipo === t.id; })
        .map(function (k) { return Object.assign({ clave: k }, state.precios[k]); })
        .sort(function (a, b) {
          return tamano(a.medida) - tamano(b.medida) ||
            tamano(a.espesor) - tamano(b.espesor) ||
            String(a.medida).localeCompare(String(b.medida), 'es');
        });
      if (items.length) grupos.push({ tipo: t, items: items });
    });
    return grupos;
  }

  function olvidarPrecio(state, k) { delete state.precios[k]; }

  function recordarMedida(state, m) {
    state.ultimos[m.tipo] = { medida: m.medida || '', espesor: m.espesor || '' };
  }

  // ---------- copia de seguridad ----------
  function exportar(state) {
    return JSON.stringify({ app: 'cruz-presupuestos', exportado: new Date().toISOString(), datos: state }, null, 2);
  }

  function importar(texto) {
    var obj = JSON.parse(texto);
    return normalizar(obj && obj.datos ? obj.datos : obj);
  }

  A.store = {
    load: load, save: save, id: id, hoy: hoy, deISO: deISO, norm: norm,
    vacio: vacio, nuevoPresupuesto: nuevoPresupuesto, actual: actual, abrir: abrir,
    duplicar: duplicar, borrar: borrar, lista: lista,
    clave: clave, precioGuardado: precioGuardado, recordarPrecio: recordarPrecio,
    olvidarPrecio: olvidarPrecio, recordarMedida: recordarMedida,
    completo: completo, usarMaterial: usarMaterial, cambiarPrecio: cambiarPrecio, misMateriales: misMateriales,
    exportar: exportar, importar: importar
  };
})(window.Cruz = window.Cruz || {});
