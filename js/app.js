/*
 * app.js — Pantallas y eventos.
 * Depende de calc.js (cuentas), catalogo.js (materiales) y store.js (guardado).
 */
(function (A) {
  'use strict';

  var calc = A.calc, store = A.store, catalogo = A.catalogo;

  // ---------- utilidades ----------
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  var fmtSoles = function (n) {
    return 'S/ ' + (Number(n) || 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };
  var fmtNum = function (n) {
    return (Number(n) || 0).toLocaleString('es-PE', { maximumFractionDigits: 2 });
  };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var fechaLarga = function (iso) {
    return store.deISO(iso).toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' });
  };
  var fechaCorta = function (iso) {
    return store.deISO(iso).toLocaleDateString('es-PE', { day: 'numeric', month: 'short' });
  };
  var sumarDias = function (iso, n) {
    var d = store.deISO(iso);
    d.setDate(d.getDate() + n);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  };
  var numero = function (p) { return 'N° ' + String(p.numero).padStart(3, '0'); };

  // Íconos de cada material: el corte del perfil, como se ve en la ferretería.
  var ICONOS = {
    redondo: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5.5"/>',
    cuadrado: '<rect x="3.5" y="3.5" width="17" height="17" rx="1.5"/><rect x="7" y="7" width="10" height="10" rx=".5"/>',
    rectangular: '<rect x="2" y="6" width="20" height="12" rx="1.5"/><rect x="5.5" y="9.5" width="13" height="5" rx=".5"/>',
    angulo: '<path d="M5 3.5h3.5v12h12V19H5z"/>',
    platina: '<rect x="2" y="10" width="20" height="4" rx="1"/>',
    plancha: '<path d="M2.5 9 12 4.5 21.5 9 12 13.5z"/><path d="M2.5 9v3L12 16.5 21.5 12V9"/>',
    placa: '<rect x="5" y="2.5" width="14" height="19" rx="1"/><path d="M5 9h14M5 15h14"/>',
    parante: '<path d="M17 8V4.5H7v15h10V16"/>',
    riel: '<path d="M5 5v14h14V5"/>',
    omega: '<path d="M2.5 17H7V7h10v10h4.5"/>',
    // Fierro macizo: relleno, para no confundirlo con el tubo (hueco)
    liso_redondo: '<circle class="relleno" cx="12" cy="12" r="7.5"/>',
    liso_cuadrado: '<rect class="relleno" x="5" y="5" width="14" height="14" rx="1"/>',
    corrugado: '<rect class="relleno" x="9" y="2" width="6" height="20" rx="1.5"/><path d="M6.5 6.5l11 2.5M6.5 11.5l11 2.5M6.5 16.5l11 2.5"/>',
    otro: '<path d="M12 5v14M5 12h14"/>'
  };
  var icono = function (id) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (ICONOS[id] || ICONOS.otro) + '</svg>';
  };

  // ---------- estado ----------
  var state = store.load();
  var vista = 'armar';

  function p() { return store.actual(state); }

  function guardar() {
    if (!store.save(state)) avisar('No se pudo guardar. Revisa el espacio del celular.');
  }

  var avisoTimer;
  function avisar(texto, deshacer) {
    var el = $('#aviso');
    el.textContent = texto;
    if (deshacer) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'aviso-deshacer';
      b.textContent = 'Deshacer';
      b.onclick = function () {
        clearTimeout(avisoTimer);
        b.remove();
        deshacer();
        avisar('Listo, lo dejé como estaba.');
      };
      el.appendChild(b);
    }
    el.classList.add('visible');
    clearTimeout(avisoTimer);
    avisoTimer = setTimeout(function () {
      el.classList.remove('visible');
      var boton = el.querySelector('button');
      if (boton) boton.remove();
    }, deshacer ? 6000 : 2600);
  }

  // Ventana de confirmación propia (los confirm() del navegador se ven mal en el celular).
  function confirmar(texto, textoSi, peligro) {
    return new Promise(function (resolver) {
      var fondo = $('#dialogo'), si = $('#dialogoSi'), no = $('#dialogoNo');
      var previo = document.activeElement;
      $('#dialogoTexto').textContent = texto;
      si.textContent = textoSi || 'Aceptar';
      si.classList.toggle('boton-peligro', !!peligro);
      fondo.hidden = false;
      si.focus();
      function terminar(valor) {
        fondo.hidden = true;
        si.onclick = no.onclick = fondo.onclick = null;
        document.removeEventListener('keydown', alTeclado);
        if (previo && previo.focus) previo.focus();
        resolver(valor);
      }
      function alTeclado(e) { if (e.key === 'Escape') terminar(false); }
      si.onclick = function () { terminar(true); };
      no.onclick = function () { terminar(false); };
      fondo.onclick = function (e) { if (e.target === fondo) terminar(false); };
      document.addEventListener('keydown', alTeclado);
    });
  }

  // ---------- textos de materiales ----------
  // "Tubo cuadrado 1" · 1.5 mm"
  function nombreMaterial(m) {
    var t = catalogo.tipo(m.tipo);
    if (t.id === 'otro') return m.medida || 'Otro material';
    return [t.nombre, m.medida, m.espesor].filter(Boolean).join(' · ');
  }

  // Para la boleta: "4 tubos cuadrados de 1", 1.5 mm"
  function lineaBoleta(m) {
    var t = catalogo.tipo(m.tipo);
    var n = calc.num(m.cantidad);
    if (t.id === 'otro') return { cant: fmtNum(n), texto: m.medida || 'Material' };
    var nombre = n === 1 ? t.nombre.toLowerCase() : t.plural;
    var medidas = [m.medida, m.espesor].filter(Boolean).join(', ');
    return { cant: fmtNum(n), texto: nombre + (medidas ? ' de ' + medidas : '') };
  }

  // ---------- cabecera y pestañas ----------
  function pintarTitulo() {
    var pr = p();
    $('#tNumero').textContent = 'Presupuesto ' + numero(pr);
    $('#tSub').textContent = (pr.cliente || 'Sin cliente todavía') + ' · ' + fechaCorta(pr.fecha);
    var n = store.lista(state).length;
    var c = $('#contadorGuardados');
    c.hidden = !n;
    c.textContent = n;
  }

  function cambiarVista(v) {
    if (consolidar()) guardar();
    vista = v;
    document.body.dataset.vista = v;
    $$('.pestanas button').forEach(function (b) {
      if (b.dataset.vista === v) b.setAttribute('aria-current', 'page');
      else b.removeAttribute('aria-current');
    });
    ['armar', 'boleta', 'guardados'].forEach(function (n) { $('#vista-' + n).hidden = n !== v; });
    if (v === 'armar') pintarArmar();
    if (v === 'boleta') pintarBoleta();
    if (v === 'guardados') pintarGuardados();
    pintarTitulo();
    window.scrollTo(0, 0);
  }

  // ---------- ARMAR ----------
  function pintarArmar() {
    var pr = p();
    $('#cCliente').value = pr.cliente;
    $('#cCelular').value = pr.celular;
    $('#cTrabajo').value = pr.trabajo;
    $('#cManoObra').value = pr.manoObra || '';

    var lista = $('#listaMateriales');
    lista.innerHTML = '';
    pr.materiales.forEach(function (m) {
      var li = $('#tplMaterial').content.firstElementChild.cloneNode(true);
      li.dataset.id = m.id;
      pintarFilaMaterial(li, m);
      lista.appendChild(li);
    });
    $('#materialesVacio').hidden = pr.materiales.length > 0;

    var extras = $('#listaExtras');
    extras.innerHTML = '';
    pr.extras.forEach(function (e) {
      var li = $('#tplExtra').content.firstElementChild.cloneNode(true);
      li.dataset.id = e.id;
      $('.e-nombre', li).value = e.nombre;
      $('.e-monto', li).value = e.monto;
      $('.quitar', li).setAttribute('aria-label', 'Quitar ' + (e.nombre || 'este gasto'));
      extras.appendChild(li);
    });

    var noInc = $('#listaNoIncluye');
    noInc.innerHTML = '';
    pr.noIncluye.forEach(function (x) {
      var li = $('#tplNoIncluye').content.firstElementChild.cloneNode(true);
      li.dataset.id = x.id;
      $('.e-nombre', li).value = x.nombre;
      $('.e-monto', li).value = x.monto;
      li.classList.toggle('con-precio', calc.num(x.monto) > 0);
      $('.quitar', li).setAttribute('aria-label', 'Quitar ' + (x.nombre || 'este ítem'));
      noInc.appendChild(li);
    });
    $('#cNotas').value = pr.notas || '';
    // Los que ya están se marcan con ✓ (no se duplican).
    $('#chipsNoIncluye').innerHTML = catalogo.NO_INCLUYE.map(function (n) {
      var ya = pr.noIncluye.some(function (x) { return x.nombre === n; });
      return '<button type="button" class="chip' + (ya ? ' chip-ya' : '') + '" data-noinc="' + esc(n) + '"' +
        (ya ? ' aria-pressed="true"' : '') + '>' + (ya ? '✓ ' : '+ ') + esc(n) + '</button>';
    }).join('') + '<button type="button" class="chip chip-otro" data-noinc="">+ Otro</button>';

    pintarMisMateriales();
    pintarTotales();
  }

  // ---------- Mis materiales: lo que ya usó, a un toque ----------
  var DIAS_PRECIO_VIEJO = 30;

  function precioViejo(g) {
    return g.fecha < sumarDias(store.hoy(), -DIAS_PRECIO_VIEJO);
  }

  // Guarda en "Mis materiales" las filas completas con precio escrito a mano.
  // Se llama en momentos "seguros" (al escribir el precio, al agregar otro
  // material, al cambiar de pestaña) para no guardar combinaciones a medio elegir.
  function consolidar() {
    var nuevos = 0;
    // Solo crea los que no existen: el precio de uno ya guardado cambia solo
    // cuando se escribe a mano (en su fila o en Guardados), nunca por una fila vieja.
    p().materiales.forEach(function (m) {
      if (!m.sugerido && !store.precioGuardado(state, m) && store.recordarPrecio(state, m)) nuevos++;
    });
    return nuevos;
  }

  function enPresupuesto(k) {
    return p().materiales.some(function (m) { return store.clave(m) === k; });
  }

  function textoItem(g) {
    if (g.tipo === 'otro') return g.medida;
    return [String(g.medida || '').replace(' mm', ''), String(g.espesor || '').replace(' mm', '')].filter(Boolean).join(' · ');
  }

  // "Agregar material": primero los materiales que creó el usuario (★ MÍO, un toque
  // y quedan agregados con medida, espesor y precio), después la plantilla base.
  function pintarMisMateriales() {
    var mios = [];
    store.misMateriales(state).forEach(function (gr) { mios = mios.concat(gr.items); });
    $('#tAgregarAyuda').textContent = mios.length ? '· ★ = tus materiales, un toque y listo' : '';
    var htmlMios = mios.map(function (g) {
      var ya = enPresupuesto(g.clave);
      var t = catalogo.tipo(g.tipo);
      var tipoCorto = t.id === 'otro' ? 'Otro' : t.corto || t.nombre.replace(/^Tubo /, '').replace(/^\w/, function (c) { return c.toUpperCase(); });
      return '<button type="button" class="boton-tipo boton-mio' + (ya ? ' ya' : '') + '" data-clave="' + esc(g.clave) + '"' +
        ' aria-label="' + esc('Mi material: ' + nombreMaterial(g) + ', ' + fmtSoles(calc.num(g.precio)) +
          (ya ? ', ya está en el presupuesto' : ', agregar')) + '">' +
        '<span class="mio-etiqueta" aria-hidden="true">' + (ya ? '✓ Agregado' : '★ MÍO') + '</span>' +
        '<span class="mio-medida">' + icono(t.id) + esc(textoItem(g)) + '</span>' +
        '<span class="mio-precio">' + esc(tipoCorto) + ' · <span class="sin-corte">' + fmtSoles(calc.num(g.precio)).replace('.00', '') + '</span></span></button>';
    }).join('');
    var htmlBase = catalogo.TIPOS.map(function (t) {
      return '<button type="button" class="boton-tipo" data-tipo="' + t.id + '" data-grupo="' + t.grupo + '">' +
        icono(t.id) + '<span>' + esc(t.id === 'otro' ? 'Otro' : t.nombre) + '</span></button>';
    }).join('');
    $('#botonesTipo').innerHTML = htmlMios + htmlBase;
  }

  function resaltarFila(id) {
    var li = $('#listaMateriales [data-id="' + CSS.escape(id) + '"]');
    if (!li) return null;
    li.classList.remove('resaltada');
    void li.offsetWidth; // reinicia la animación
    li.classList.add('resaltada');
    return li;
  }

  function agregarDesdeMis(k) {
    if (consolidar()) guardar();
    var g = state.precios[k];
    if (!g) return;
    var pr = p();
    var ya = pr.materiales.find(function (m) { return store.clave(m) === k; });
    if (ya) {
      // Ya está: no se suma nada a escondidas. Se lleva a su fila para cambiar la cantidad ahí.
      var fila = resaltarFila(ya.id);
      if (fila) {
        fila.scrollIntoView({ block: 'center', behavior: suave() });
        $('[data-accion="mas"]', fila).focus({ preventScroll: true });
      }
      avisar('Ya está en el presupuesto. Cambia la cantidad en su fila.');
      return;
    }
    var m = { id: store.id(), tipo: g.tipo, medida: g.medida, espesor: g.espesor,
      cantidad: '1', precio: g.precio, sugerido: precioViejo(g) };
    store.usarMaterial(state, k);
    store.recordarMedida(state, m);
    pr.materiales.push(m);
    guardar();
    pintarArmar();
    pintarTitulo();
    resaltarFila(m.id);
    var boton = $('#botonesTipo [data-clave="' + CSS.escape(k) + '"]');
    if (boton) boton.focus({ preventScroll: true });
    avisar('Agregaste ' + nombreMaterial(m) + '.', function () {
      var i = pr.materiales.indexOf(m);
      if (i >= 0) pr.materiales.splice(i, 1);
      if (state.precios[k]) state.precios[k].usos = Math.max(1, (state.precios[k].usos || 1) - 1);
      guardar();
      pintarArmar();
      pintarTitulo();
    });
  }

  function suave() {
    return matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  }

  // Filas abiertas a mano con "Cambiar" (o recién creadas desde la plantilla).
  // No se guarda: al volver a abrir la app, todas las filas completas salen cerradas.
  var abiertas = {};

  function filaAbierta(m) {
    return !store.completo(m) || !!abiertas[m.id];
  }

  function pintarFilaMaterial(li, m) {
    var t = catalogo.tipo(m.tipo);
    var esOtro = t.id === 'otro';
    var n = p().materiales.indexOf(m) + 1;
    var abierta = filaAbierta(m);
    li.dataset.tipo = t.id;
    li.classList.toggle('abierta', abierta);
    $('.m-num', li).textContent = n;

    var titulo = esOtro ? (m.medida || 'Otro material') : t.nombre;
    var detalle = esOtro ? '' : [m.medida, m.espesor].filter(Boolean).join(' · ');
    $('.m-nombre', li).innerHTML = icono(t.id) + '<span class="m-texto"><strong>' + esc(titulo) + '</strong>' +
      (detalle ? ' <span class="m-detalle">' + esc(detalle) + '</span>' : '') + '</span>';
    var resumen = $('.m-resumen', li);
    resumen.setAttribute('aria-expanded', String(abierta));
    resumen.setAttribute('aria-label', 'Material ' + n + ': ' + nombreMaterial(m) + (abierta ? '' : '. Tocar para cambiar medida o espesor'));
    $('.m-cambiar', li).hidden = abierta;
    $('.m-listo', li).hidden = !store.completo(m);

    $('.m-unidad', li).textContent = esOtro ? '' : 'Cantidad en ' + t.unidad.replace(/^(\w+)/, '$1s').replace('placas 1.22×2.44', 'placas') + ' · precio de cada uno';
    $('.m-etiqueta-medida', li).textContent = esOtro ? 'Qué material' : 'Medida';
    var medida = $('.m-medida', li);
    medida.value = m.medida;
    medida.setAttribute('list', 'dl-' + t.id);
    medida.placeholder = esOtro ? 'Ej.: Tornillos, masilla…' : 'Escribe o elige';
    $('.m-cantidad', li).value = m.cantidad;
    var precio = $('.m-precio', li);
    precio.value = m.precio;
    precio.classList.toggle('sugerido', !!m.sugerido);
    $('.m-importe', li).textContent = fmtSoles(calc.importe(m));
    $('.quitar', li).setAttribute('aria-label', 'Quitar el material ' + n + ': ' + nombreMaterial(m));

    var caja = $('.mat-espesor', li);
    caja.hidden = !t.espesores.length;
    $('.chips-espesor', li).innerHTML = t.espesores.map(function (e) {
      var elegido = store.norm(e) === store.norm(m.espesor);
      return '<button type="button" class="chip-espesor" role="radio" data-espesor="' + esc(e) + '" aria-checked="' + elegido + '">' +
        esc(e.replace(' mm', '')) + (e.indexOf(' mm') > 0 ? '<small>mm</small>' : '') + '</button>';
    }).join('');

    var nota = $('.nota-precio', li);
    var g = store.precioGuardado(state, m);
    if (m.sugerido && g) {
      nota.hidden = false;
      nota.textContent = (precioViejo(g) ? 'Precio de hace más de un mes (' : 'Último precio que usaste (') +
        fechaCorta(g.fecha) + '). Si subió, cámbialo.';
    } else {
      nota.hidden = true;
    }
  }

  function pintarTotales() {
    var pr = p();
    var r = calc.resumen(pr, state.ajustes);
    $('#pzMateriales').textContent = fmtSoles(r.materiales);
    $('#pzExtras').textContent = fmtSoles(r.extras);
    $('#pzCosto').textContent = fmtSoles(r.costo);
    $('#pzMano').textContent = fmtSoles(r.manoObra);
    $('#pzPresupuesto').textContent = fmtSoles(r.presupuesto);
    // La suma a la vista: costo total + 10 % adicional = presupuesto.
    $('#pzDetalle').textContent = textoAdicional(r);
    $('#totMateriales').textContent = pr.materiales.length ? fmtSoles(r.materiales) : '';
    var cuenta = $('#cuentaMateriales');
    cuenta.hidden = !pr.materiales.length;
    cuenta.textContent = pr.materiales.length;
    $('#totExtras').textContent = pr.extras.length ? fmtSoles(r.extras) : '';
    $('#totNoIncluye').textContent = r.aPedido > 0 ? 'A pedido ' + fmtSoles(r.aPedido) : '';
    var pedido = $('#pzPedido');
    pedido.hidden = !(r.aPedido > 0);
    pedido.textContent = '+ a pedido ' + fmtSoles(r.aPedido);
    $('#enviarCostos').href = 'https://wa.me/?text=' + encodeURIComponent(textoCostos());
  }

  // "Costo total + 10 % adicional (S/ 7.40)". No se llama ganancia: es un colchón
  // por alzas del acero, mermas o imprevistos (decisión del usuario).
  function textoAdicional(r) {
    var pct = calc.num(state.ajustes.porcentaje);
    if (!pct) return 'Costo total, sin % adicional';
    var t = 'Costo total ' + (state.ajustes.modo === 'resta' ? '− ' : '+ ') + fmtNum(pct) + ' % adicional';
    if (r.costo > 0) t += ' (' + fmtSoles(Math.abs(r.adicional)) + ')';
    if (r.redondeo) t += ' + redondeo';
    return t;
  }

  function materialDeFila(li) {
    var id = li && li.dataset.id;
    return p().materiales.find(function (m) { return m.id === id; });
  }
  function noIncluyeDeFila(li) {
    var id = li && li.dataset.id;
    return p().noIncluye.find(function (x) { return x.id === id; });
  }
  function extraDeFila(li) {
    var id = li && li.dataset.id;
    return p().extras.find(function (e) { return e.id === id; });
  }

  // Pone el último precio guardado si el precio está vacío o todavía es sugerido.
  function aplicarPrecioGuardado(m) {
    if (calc.num(m.precio) > 0 && !m.sugerido) return;
    var g = store.precioGuardado(state, m);
    if (g) { m.precio = g.precio; m.sugerido = true; }
    else if (m.sugerido) { m.precio = ''; m.sugerido = false; }
  }

  function agregarMaterial(tipoId) {
    consolidar();
    var ult = state.ultimos[tipoId] || {};
    var m = { id: store.id(), tipo: tipoId, medida: ult.medida || '', espesor: ult.espesor || '',
      cantidad: '1', precio: '', sugerido: false };
    aplicarPrecioGuardado(m);
    // Al crear desde la plantilla se quiere una combinación nueva: la fila nace abierta.
    // Las demás filas completas se cierran para que la lista siga compacta.
    abiertas = {};
    abiertas[m.id] = true;
    p().materiales.push(m);
    guardar();
    pintarArmar();
    pintarTitulo();
    var li = $('#listaMateriales').lastElementChild;
    if (li) {
      li.scrollIntoView({ block: 'center', behavior: suave() });
      var foco = !m.medida ? $('.m-medida', li) : !m.precio ? $('.m-precio', li) : $('.m-cantidad', li);
      foco.focus({ preventScroll: true });
      if (foco.select) foco.select();
    }
  }

  function agregarExtra(nombre) {
    var e = { id: store.id(), nombre: nombre || '', monto: '',
      visible: /transporte|pintura|instalaci/i.test(nombre || '') };
    p().extras.push(e);
    guardar();
    pintarArmar();
    pintarTitulo();
    var li = $('#listaExtras').lastElementChild;
    if (li) (nombre ? $('.e-monto', li) : $('.e-nombre', li)).focus();
  }

  // "No incluye": un toque y queda en la lista, sin precio. No se repite.
  function agregarNoIncluye(nombre) {
    var pr = p();
    var ya = nombre && pr.noIncluye.find(function (x) { return x.nombre === nombre; });
    if (ya) {
      var fila = $('#listaNoIncluye [data-id="' + ya.id + '"]');
      if (fila) { fila.scrollIntoView({ block: 'center', behavior: 'smooth' }); $('.e-monto', fila).focus({ preventScroll: true }); }
      avisar(nombre + ' ya está en la lista.');
      return;
    }
    pr.noIncluye.push({ id: store.id(), nombre: nombre || '', monto: '' });
    guardar();
    pintarArmar();
    pintarTitulo();
    if (!nombre) { var li = $('#listaNoIncluye').lastElementChild; if (li) $('.e-nombre', li).focus(); }
  }

  function alEscribirNoIncluye(e) {
    var li = e.target.closest('.extra');
    var x = noIncluyeDeFila(li);
    if (!x) return;
    if (e.target.classList.contains('e-nombre')) x.nombre = e.target.value;
    else { x.monto = e.target.value; li.classList.toggle('con-precio', calc.num(x.monto) > 0); }
    guardar();
    pintarTotales();
  }

  function alTocarNoIncluye(e) {
    var b = e.target.closest('[data-accion="quitar"]');
    var x = noIncluyeDeFila(e.target.closest('.extra'));
    if (!b || !x) return;
    var pr = p();
    var pos = pr.noIncluye.indexOf(x);
    pr.noIncluye.splice(pos, 1);
    guardar();
    pintarArmar();
    pintarTitulo();
    avisar('Quitaste ' + (x.nombre || 'el ítem') + '.', function () {
      pr.noIncluye.splice(pos, 0, x);
      guardar();
      pintarArmar();
      pintarTitulo();
    });
  }

  function alEscribirCliente() {
    var pr = p();
    pr.cliente = $('#cCliente').value;
    pr.celular = $('#cCelular').value;
    pr.trabajo = $('#cTrabajo').value;
    guardar();
    pintarTitulo();
  }

  function alEscribirManoObra() {
    p().manoObra = $('#cManoObra').value;
    guardar();
    pintarTotales();
  }

  function alEscribirMaterial(e) {
    var li = e.target.closest('.material');
    var m = materialDeFila(li);
    if (!m) return;
    var t = e.target;
    if (t.classList.contains('m-cantidad')) m.cantidad = t.value;
    else if (t.classList.contains('m-precio')) {
      m.precio = t.value;
      if (m.sugerido) { m.sugerido = false; t.classList.remove('sugerido'); $('.nota-precio', li).hidden = true; }
    } else if (t.classList.contains('m-medida')) m.medida = t.value;
    $('.m-importe', li).textContent = fmtSoles(calc.importe(m));
    guardar();
    pintarTotales();
  }

  function alCambiarMaterial(e) {
    var li = e.target.closest('.material');
    var m = materialDeFila(li);
    if (!m) return;
    if (e.target.classList.contains('m-precio')) {
      if (!m.sugerido) store.recordarPrecio(state, m);
      pintarMisMateriales();
    } else if (e.target.classList.contains('m-medida')) {
      m.medida = e.target.value.replace(/\s+/g, ' ').trim();
      if (!catalogo.tipo(m.tipo).espesores.length && store.completo(m)) delete abiertas[m.id];
      store.recordarMedida(state, m);
      aplicarPrecioGuardado(m);
      pintarFilaMaterial(li, m);
      pintarMisMateriales();
      pintarTotales();
    }
    guardar();
  }

  function alTocarMaterial(e) {
    var b = e.target.closest('button');
    var li = e.target.closest('.material');
    var m = materialDeFila(li);
    if (!b || !m) return;

    if (b.dataset.espesor) {
      m.espesor = store.norm(m.espesor) === store.norm(b.dataset.espesor) ? '' : b.dataset.espesor;
      if (m.espesor && store.completo(m)) delete abiertas[m.id];
      store.recordarMedida(state, m);
      aplicarPrecioGuardado(m);
      guardar();
      pintarFilaMaterial(li, m);
      pintarMisMateriales();
      pintarTotales();
      var foco = filaAbierta(m) ? $('[data-espesor="' + CSS.escape(b.dataset.espesor) + '"]', li)
        : (calc.num(m.precio) > 0 ? $('.m-resumen', li) : $('.m-precio', li));
      if (foco) foco.focus();
      return;
    }
    if (b.dataset.accion === 'editar' || b.dataset.accion === 'listo') {
      if (b.dataset.accion === 'listo' || abiertas[m.id]) delete abiertas[m.id];
      else abiertas[m.id] = true;
      if (b.dataset.accion === 'listo' && consolidar()) guardar();
      pintarFilaMaterial(li, m);
      pintarMisMateriales();
      if (filaAbierta(m)) $('.m-medida', li).focus();
      else $('.m-resumen', li).focus();
      return;
    }
    if (b.dataset.accion === 'mas' || b.dataset.accion === 'menos') {
      var n = calc.num(m.cantidad) + (b.dataset.accion === 'mas' ? 1 : -1);
      m.cantidad = String(Math.max(0, Math.round(n * 100) / 100));
      $('.m-cantidad', li).value = m.cantidad;
      $('.m-importe', li).textContent = fmtSoles(calc.importe(m));
      guardar();
      pintarTotales();
      return;
    }
    if (b.dataset.accion === 'quitar') {
      var pr = p();
      var pos = pr.materiales.indexOf(m);
      pr.materiales.splice(pos, 1);
      guardar();
      pintarArmar();
      pintarTitulo();
      avisar('Quitaste ' + nombreMaterial(m) + '.', function () {
        pr.materiales.splice(pos, 0, m);
        guardar();
        pintarArmar();
        pintarTitulo();
      });
    }
  }

  function alEscribirExtra(e) {
    var li = e.target.closest('.extra');
    var x = extraDeFila(li);
    if (!x) return;
    if (e.target.classList.contains('e-nombre')) x.nombre = e.target.value;
    else x.monto = e.target.value;
    guardar();
    pintarTotales();
  }

  function alTocarExtra(e) {
    var b = e.target.closest('[data-accion="quitar"]');
    var li = e.target.closest('.extra');
    var x = extraDeFila(li);
    if (!b || !x) return;
    var pr = p();
    var pos = pr.extras.indexOf(x);
    pr.extras.splice(pos, 1);
    guardar();
    pintarArmar();
    pintarTitulo();
    avisar('Quitaste ' + (x.nombre || 'el gasto') + '.', function () {
      pr.extras.splice(pos, 0, x);
      guardar();
      pintarArmar();
      pintarTitulo();
    });
  }

  function nuevo() {
    if (consolidar()) guardar();
    var antes = p();
    if (store.vacio(antes)) {
      avisar('Este presupuesto ya está en blanco.');
      cambiarVista('armar');
      $('#cCliente').focus();
      return;
    }
    var pr = store.nuevoPresupuesto(state);
    guardar();
    cambiarVista('armar');
    avisar('Presupuesto ' + numero(pr) + ' listo. El anterior quedó en Guardados.');
    $('#cCliente').focus();
  }

  function borrarActual() {
    var pr = p();
    if (store.vacio(pr)) { avisar('No hay nada que borrar.'); return; }
    confirmar('¿Borrar el presupuesto ' + numero(pr) + (pr.cliente ? ' de ' + pr.cliente : '') + '?', 'Borrar', true)
      .then(function (ok) {
        if (!ok) return;
        borrarConDeshacer(pr.id);
      });
  }

  function borrarConDeshacer(pid) {
    var copia = state.presupuestos[pid];
    var eraActual = state.actual === pid;
    store.borrar(state, pid);
    if (eraActual) store.nuevoPresupuesto(state);
    guardar();
    cambiarVista(vista);
    avisar('Borraste el presupuesto ' + numero(copia) + '.', function () {
      var blanco = state.presupuestos[state.actual];
      if (eraActual && blanco && store.vacio(blanco) && blanco.numero === state.contador) {
        delete state.presupuestos[blanco.id];
        state.contador -= 1;
      }
      state.presupuestos[pid] = copia;
      if (eraActual) state.actual = pid;
      guardar();
      cambiarVista(vista);
    });
  }

  // ---------- BOLETA ----------
  function htmlBoleta() {
    var pr = p();
    var neg = state.negocio;
    var aj = state.ajustes;
    var r = calc.resumen(pr, aj);
    var h = [];

    h.push('<header class="b-cabeza">');
    h.push('<div class="b-marca"><strong class="b-nombre">' + esc(neg.nombre || 'Mi negocio') + '</strong>');
    if (neg.rubro) h.push('<span class="b-rubro">' + esc(neg.rubro) + '</span>');
    if (neg.whatsapp) {
      h.push('<span class="b-wsp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 19l-4 1z"/></svg>' + esc(neg.whatsapp) + '</span>');
    }
    h.push('</div>');
    h.push('<div class="b-doc"><span>Presupuesto</span><strong>' + numero(pr) + '</strong><span>' + esc(fechaLarga(pr.fecha)) + '</span></div>');
    h.push('</header>');

    h.push('<dl class="b-datos">');
    h.push('<div><dt>Cliente</dt><dd>' + esc(pr.cliente || '—') + '</dd></div>');
    if (pr.trabajo) h.push('<div><dt>Trabajo</dt><dd>' + esc(pr.trabajo) + '</dd></div>');
    h.push('</dl>');

    // Mismo orden y mismo número que en Armar, para revisar línea por línea.
    var mats = [];
    pr.materiales.forEach(function (m, i) { if (calc.num(m.cantidad) > 0) mats.push({ m: m, n: i + 1 }); });
    var extras = pr.extras.filter(function (e) { return e.visible && e.nombre; });
    if (aj.mostrarDetalle && (mats.length || extras.length || r.manoObra > 0)) {
      h.push('<div class="b-detalle"><p class="b-titulo">Incluye</p><ul>');
      mats.forEach(function (x) {
        var l = lineaBoleta(x.m);
        h.push('<li><span class="b-n">' + x.n + '</span><span class="b-cant">' + esc(l.cant) + '</span><span>' + esc(l.texto) + '</span></li>');
      });
      h.push('<li><span class="b-n"></span><span class="b-cant">✓</span><span>Mano de obra</span></li>');
      extras.forEach(function (e) {
        h.push('<li><span class="b-n"></span><span class="b-cant">✓</span><span>' + esc(e.nombre) + '</span></li>');
      });
      h.push('</ul></div>');
    }

    // Lo que el cliente pidió aparte (con su precio) y lo que no incluye (sin precio).
    var pedido = aPedido(pr), noInc = noIncluidos(pr);
    if (pedido.length) {
      h.push('<div class="b-detalle b-pedido"><p class="b-titulo">A pedido del cliente</p><ul>');
      pedido.forEach(function (x) {
        h.push('<li><span class="b-n"></span><span class="b-cant">+</span><span class="b-txt"><span>' + esc(x.nombre) +
          '</span><b class="b-precio">' + fmtSoles(calc.num(x.monto)) + '</b></span></li>');
      });
      h.push('</ul></div>');
    }
    if (noInc.length) {
      h.push('<div class="b-no"><p class="b-titulo">No incluye</p><p>' +
        noInc.map(function (x) { return esc(x.nombre); }).join(' · ') + '</p></div>');
    }

    if (r.aPedido > 0) {
      h.push('<dl class="b-subtotales">' +
        '<div><dt>Trabajo</dt><dd>' + fmtSoles(r.trabajo) + '</dd></div>' +
        '<div><dt>A pedido del cliente</dt><dd>' + fmtSoles(r.aPedido) + '</dd></div></dl>');
    }
    h.push('<div class="b-total"><span>Total</span><strong>' + fmtSoles(r.presupuesto) + '</strong></div>');

    if (r.adelantoPct > 0 && r.adelantoPct < 100) {
      h.push('<dl class="b-pagos">');
      h.push('<div><dt>Adelanto (' + fmtNum(r.adelantoPct) + '%)</dt><dd>' + fmtSoles(r.adelanto) + '</dd></div>');
      h.push('<div><dt>Al terminar</dt><dd>' + fmtSoles(r.saldo) + '</dd></div>');
      h.push('</dl>');
    }

    if (String(pr.notas || '').trim()) {
      h.push('<div class="b-notas"><p class="b-titulo">Notas</p><p>' + esc(pr.notas.trim()) + '</p></div>');
    }

    var dias = Math.round(calc.num(aj.validez));
    h.push('<p class="b-pie">' + (dias > 0
      ? 'Precio válido por ' + dias + (dias === 1 ? ' día' : ' días') + ', hasta el ' + esc(fechaLarga(sumarDias(pr.fecha, dias))) + '. '
      : '') + 'El precio del acero puede variar.</p>');
    h.push('<p class="b-gracias">Gracias por su confianza.</p>');
    // Solo en la hoja impresa: la convierte en un mini contrato.
    h.push('<div class="b-firma"><p class="b-firma-titulo">Acepto el presupuesto</p>' +
      '<div class="b-firma-lineas"><span>Firma del cliente</span><span>DNI</span><span>Fecha</span></div></div>');
    return h.join('');
  }

  function aPedido(pr) {
    return (pr.noIncluye || []).filter(function (x) { return x.nombre && calc.num(x.monto) > 0; });
  }
  function noIncluidos(pr) {
    return (pr.noIncluye || []).filter(function (x) { return x.nombre && !(calc.num(x.monto) > 0); });
  }

  function pintarBoleta() {
    var pr = p();
    var r = calc.resumen(pr, state.ajustes);
    var boleta = $('#boleta');
    if (r.presupuesto <= 0) {
      boleta.classList.add('boleta-vacia');
      boleta.innerHTML = '<p class="b-vacia">Todavía no hay nada que cobrar.<br>Agrega materiales y precios en <strong>Armar</strong>.</p>';
    } else {
      boleta.classList.remove('boleta-vacia');
      boleta.innerHTML = htmlBoleta();
    }
    var sinDatos = r.presupuesto <= 0;
    $('#captura').disabled = sinDatos;
    $('#imprimir').disabled = sinDatos;
    var wa = $('#enviarCliente');
    wa.href = enlaceWhatsapp(pr.celular, textoCliente());
    wa.classList.toggle('desactivado', sinDatos);
    wa.setAttribute('aria-disabled', String(sinDatos));

    $('#oDetalle').checked = !!state.ajustes.mostrarDetalle;
    $('#oAdelanto').value = state.ajustes.adelanto;
    $('#oValidez').value = state.ajustes.validez;
    pintarExtrasVisibles();
  }

  // Casillas para elegir qué gastos extra salen en la boleta (sin su monto).
  function pintarExtrasVisibles() {
    var cont = $('#extrasVisibles');
    if (!cont) {
      cont = document.createElement('div');
      cont.id = 'extrasVisibles';
      cont.className = 'extras-visibles';
      $('#oDetalle').closest('.interruptor').after(cont);
    }
    var extras = p().extras.filter(function (e) { return e.nombre; });
    cont.hidden = !state.ajustes.mostrarDetalle || !extras.length;
    cont.innerHTML = '<p class="mini-etiqueta">Gastos que el cliente ve en "Incluye" (sin el monto)</p>' +
      extras.map(function (e) {
        return '<label class="interruptor interruptor-chico"><input type="checkbox" data-extra="' + esc(e.id) + '"' +
          (e.visible ? ' checked' : '') + '><span>' + esc(e.nombre) + '</span></label>';
      }).join('');
  }

  function enlaceWhatsapp(celular, texto) {
    var d = String(celular || '').replace(/\D/g, '');
    if (d.length === 9) d = '51' + d;
    return 'https://wa.me/' + (d.length >= 11 ? d : '') + '?text=' + encodeURIComponent(texto);
  }

  function textoCliente() {
    var pr = p();
    var neg = state.negocio;
    var aj = state.ajustes;
    var r = calc.resumen(pr, aj);
    var l = [];
    l.push('*' + (neg.nombre || 'Presupuesto') + '*');
    if (neg.rubro) l.push(neg.rubro);
    l.push('');
    l.push('*Presupuesto ' + numero(pr) + '* · ' + fechaLarga(pr.fecha));
    if (pr.cliente) l.push('Cliente: ' + pr.cliente);
    if (pr.trabajo) l.push('Trabajo: ' + pr.trabajo);
    if (aj.mostrarDetalle) {
      var mats = pr.materiales.filter(function (m) { return calc.num(m.cantidad) > 0; });
      var visibles = pr.extras.filter(function (e) { return e.visible && e.nombre; });
      if (mats.length || visibles.length || r.manoObra > 0) {
        l.push('');
        l.push('Incluye:');
        mats.forEach(function (m) { var x = lineaBoleta(m); l.push((pr.materiales.indexOf(m) + 1) + '. ' + x.cant + ' ' + x.texto); });
        l.push('• Mano de obra');
        visibles.forEach(function (e) { l.push('• ' + e.nombre); });
      }
    }
    var pedido = aPedido(pr), noInc = noIncluidos(pr);
    if (pedido.length) {
      l.push('');
      l.push('A pedido del cliente:');
      pedido.forEach(function (x) { l.push('+ ' + x.nombre + ': ' + fmtSoles(calc.num(x.monto))); });
    }
    if (noInc.length) {
      l.push('');
      l.push('No incluye: ' + noInc.map(function (x) { return x.nombre; }).join(', ') + '.');
    }
    l.push('');
    if (r.aPedido > 0) {
      l.push('Trabajo: ' + fmtSoles(r.trabajo));
      l.push('A pedido del cliente: ' + fmtSoles(r.aPedido));
    }
    l.push('*TOTAL: ' + fmtSoles(r.presupuesto) + '*');
    if (r.adelantoPct > 0 && r.adelantoPct < 100) {
      l.push('Adelanto (' + fmtNum(r.adelantoPct) + '%): ' + fmtSoles(r.adelanto));
      l.push('Al terminar: ' + fmtSoles(r.saldo));
    }
    var dias = Math.round(calc.num(aj.validez));
    if (String(pr.notas || '').trim()) { l.push(''); l.push('Notas: ' + pr.notas.trim()); }
    if (dias > 0) { l.push(''); l.push('_Precio válido por ' + dias + (dias === 1 ? ' día' : ' días') + '._'); }
    if (neg.whatsapp) { l.push(''); l.push('WhatsApp: ' + neg.whatsapp); }
    return l.join('\n');
  }

  // Resumen para el dueño: con costos y el % adicional. No es para el cliente.
  function textoCostos() {
    var pr = p();
    var r = calc.resumen(pr, state.ajustes);
    var l = [];
    l.push('*Mis costos · Presupuesto ' + numero(pr) + '*');
    if (pr.cliente || pr.trabajo) l.push([pr.cliente, pr.trabajo].filter(Boolean).join(' — '));
    if (pr.materiales.length) {
      l.push('');
      l.push('Materiales:');
      pr.materiales.forEach(function (m, i) {
        l.push((i + 1) + '. ' + fmtNum(calc.num(m.cantidad)) + ' × ' + nombreMaterial(m) + ' a ' + fmtSoles(calc.num(m.precio)) +
          ' = ' + fmtSoles(calc.importe(m)));
      });
    }
    if (r.manoObra > 0) {
      l.push('');
      l.push('Mano de obra: ' + fmtSoles(r.manoObra));
    }
    if (pr.extras.length) {
      l.push('');
      l.push('Gastos extra:');
      pr.extras.forEach(function (e) { l.push('• ' + (e.nombre || 'Gasto') + ': ' + fmtSoles(calc.num(e.monto))); });
    }
    l.push('');
    l.push('Costo total: ' + fmtSoles(r.costo));
    var pct = calc.num(state.ajustes.porcentaje);
    if (pct) l.push((state.ajustes.modo === 'resta' ? '− ' : '+ ') + fmtNum(pct) + ' % adicional: ' + fmtSoles(Math.abs(r.adicional)));
    if (r.redondeo) l.push('+ Redondeo: ' + fmtSoles(r.redondeo));
    var pedido = aPedido(pr), noInc = noIncluidos(pr);
    if (pedido.length) {
      l.push('Presupuesto del trabajo: ' + fmtSoles(r.trabajo));
      l.push('');
      l.push('A pedido del cliente (sin el %):');
      pedido.forEach(function (x) { l.push('+ ' + x.nombre + ': ' + fmtSoles(calc.num(x.monto))); });
      l.push('*Total al cliente: ' + fmtSoles(r.presupuesto) + '*');
    } else {
      l.push('*Presupuesto: ' + fmtSoles(r.presupuesto) + '*');
    }
    if (noInc.length) { l.push(''); l.push('No incluye: ' + noInc.map(function (x) { return x.nombre; }).join(', ') + '.'); }
    return l.join('\n');
  }

  // Vista para captura: solo la boleta en pantalla, sin botones ni pestañas.
  var capturaTimer;
  function abrirCaptura() {
    var v = $('#capturaVista');
    $('#capturaBoleta').innerHTML = '<div class="boleta">' + htmlBoleta() + '</div>';
    v.hidden = false;
    ajustarCaptura();
    document.body.classList.add('capturando');
    var aviso = $('#capturaAviso');
    aviso.classList.remove('oculto');
    clearTimeout(capturaTimer);
    capturaTimer = setTimeout(function () { aviso.classList.add('oculto'); }, 2500);
    v.focus();
  }
  // ---------- Ajuste automático: 1 pantallazo / 1 hoja A4 ----------
  // Si la boleta no entra, se compacta por escalones sin cambiar el orden:
  // 1) compacta, 2) lista en 2 columnas (se lee hacia abajo), 3) se achica lo justo.
  var NIVELES = ['', 'ajuste-1', 'ajuste-2'];
  var A4_ALTO_UTIL_MM = 297 - 2 * 12 - 3; // hoja A4 con márgenes de 12 mm (y 3 mm de holgura)

  function ajustarA(el, alto) {
    el.style.zoom = '';
    NIVELES.forEach(function (c) { if (c) el.classList.remove(c); });
    for (var i = 0; i < NIVELES.length; i++) {
      if (NIVELES[i]) el.classList.add(NIVELES[i]);
      if (el.offsetHeight <= alto) return i;
    }
    el.style.zoom = String(Math.max(0.5, Math.floor(alto / el.offsetHeight * 100) / 100));
    return NIVELES.length;
  }

  function ajustarCaptura() {
    var el = $('#capturaBoleta .boleta');
    if (el) ajustarA(el, window.innerHeight - 24);
  }

  function mmAPx(mm) {
    var d = document.createElement('div');
    d.style.cssText = 'position:absolute;visibility:hidden;height:' + mm + 'mm';
    document.body.appendChild(d);
    var px = d.offsetHeight;
    d.remove();
    return px;
  }

  // Antes de imprimir: la boleta toma el ancho y las letras de una hoja A4 y se ajusta a su alto.
  // Funciona aunque se imprima desde otra pestaña (Ctrl+P): la boleta se muestra
  // un momento para poder medirla y luego vuelve a ocultarse.
  var boletaOcultaAlImprimir = false;
  function prepararImpresion() {
    var el = $('#boleta');
    var vistaBoleta = $('#vista-boleta');
    boletaOcultaAlImprimir = vistaBoleta.hidden;
    vistaBoleta.hidden = false;
    if (calc.resumen(p(), state.ajustes).presupuesto > 0) el.innerHTML = htmlBoleta();
    el.classList.add('papel');
    ajustarA(el, mmAPx(A4_ALTO_UTIL_MM));
  }
  function terminarImpresion() {
    var el = $('#boleta');
    el.classList.remove('papel', 'ajuste-1', 'ajuste-2');
    el.style.zoom = '';
    if (boletaOcultaAlImprimir) $('#vista-boleta').hidden = true;
    boletaOcultaAlImprimir = false;
  }

  function cerrarCaptura() {
    $('#capturaVista').hidden = true;
    document.body.classList.remove('capturando');
    clearTimeout(capturaTimer);
    $('#captura').focus();
  }

  // ---------- GUARDADOS ----------
  function pintarGuardados() {
    var lista = store.lista(state);
    var ul = $('#listaGuardados');
    if (!lista.length) {
      ul.innerHTML = '<li class="vacio">Todavía no hay presupuestos. Arma el primero en la pestaña Armar.</li>';
    } else {
      ul.innerHTML = lista.map(function (pr) {
        var r = calc.resumen(pr, state.ajustes);
        var actual = pr.id === state.actual;
        return '<li class="guardado' + (actual ? ' actual' : '') + '" data-id="' + esc(pr.id) + '">' +
          '<div class="g-datos"><strong>' + numero(pr) + ' · ' + esc(pr.cliente || 'Sin cliente') + '</strong>' +
          '<span>' + esc([pr.trabajo, fechaCorta(pr.fecha)].filter(Boolean).join(' · ')) + (actual ? ' · <em>abierto</em>' : '') + '</span></div>' +
          '<strong class="g-total">' + fmtSoles(r.presupuesto) + '</strong>' +
          '<div class="g-acciones">' +
          '<button type="button" class="boton-chico" data-accion="abrir">' + (actual ? 'Ver' : 'Abrir') + '</button>' +
          '<button type="button" class="boton-chico" data-accion="copiar">Copiar</button>' +
          '<button type="button" class="quitar" data-accion="borrar" aria-label="Borrar el presupuesto ' + numero(pr) + '">×</button>' +
          '</div></li>';
      }).join('');
    }

    var aj = state.ajustes;
    $('#aPct').value = aj.porcentaje;
    $$('.segmento button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.modo === aj.modo)); });
    $('#aRedondeo').checked = !!aj.redondeo;
    pintarEjemplo();

    $('#nNombre').value = state.negocio.nombre;
    $('#nRubro').value = state.negocio.rubro;
    $('#nWhatsapp').value = state.negocio.whatsapp;

    pintarPrecios();
  }

  function pintarEjemplo() {
    var aj = state.ajustes;
    var pc = calc.precioCliente(1000, aj);
    var pct = calc.num(aj.porcentaje);
    var txt = 'Ejemplo: costo total S/ 1,000';
    if (pct) txt += (aj.modo === 'resta' ? ' − ' : ' + ') + fmtNum(Math.abs(pc.ajuste)) + ' (' + fmtNum(pct) + ' % adicional)';
    txt += ' = ';
    $('#aEjemplo').innerHTML = esc(txt) + '<strong>' + fmtSoles(pc.final) + '</strong>';
  }

  // Si el presupuesto abierto está vacío y es el último número, se descarta
  // para no dejar números sueltos al abrir o copiar otro.
  function descartarBlanco() {
    var abierto = state.presupuestos[state.actual];
    if (abierto && store.vacio(abierto) && abierto.numero === state.contador) {
      delete state.presupuestos[abierto.id];
      state.contador -= 1;
    }
  }

  function alTocarGuardados(e) {
    var b = e.target.closest('button');
    var li = e.target.closest('.guardado');
    if (!b || !li) return;
    var pid = li.dataset.id;
    if (b.dataset.accion === 'abrir') {
      if (state.actual !== pid) descartarBlanco();
      store.abrir(state, pid);
      guardar();
      cambiarVista('armar');
    } else if (b.dataset.accion === 'copiar') {
      descartarBlanco();
      var nuevoP = store.duplicar(state, pid);
      guardar();
      cambiarVista('armar');
      avisar('Copia lista: ' + numero(nuevoP) + '. Cambia el cliente y revisa los precios.');
    } else if (b.dataset.accion === 'borrar') {
      var pr = state.presupuestos[pid];
      confirmar('¿Borrar el presupuesto ' + numero(pr) + (pr.cliente ? ' de ' + pr.cliente : '') + '?', 'Borrar', true)
        .then(function (ok) { if (ok) borrarConDeshacer(pid); });
    }
  }

  // "Mis materiales" en Guardados: corregir precios cuando sube el acero, o borrar.
  function pintarPrecios() {
    var ul = $('#listaPrecios');
    var grupos = store.misMateriales(state);
    if (!grupos.length) {
      ul.innerHTML = '<li class="vacio">Aparecen aquí cuando pones medida, espesor y precio a un material.</li>';
      return;
    }
    ul.innerHTML = grupos.map(function (gr) {
      return gr.items.map(function (g) {
        var viejo = precioViejo(g);
        var usos = g.usos || 1;
        return '<li class="precio' + (viejo ? ' viejo' : '') + '" data-clave="' + esc(g.clave) + '">' +
          '<div class="g-datos"><strong>' + esc(nombreMaterial(g)) + '</strong>' +
          '<span>' + (viejo ? 'Precio de hace más de un mes · ' : 'Precio del ') + esc(fechaCorta(g.fecha)) +
          ' · usado ' + usos + (usos === 1 ? ' vez' : ' veces') + '</span></div>' +
          '<span class="con-moneda precio-campo"><input type="text" inputmode="decimal" autocomplete="off" value="' + esc(g.precio) + '"' +
          ' aria-label="Precio de ' + esc(nombreMaterial(g)) + '"></span>' +
          '<button type="button" class="quitar" data-accion="olvidar" aria-label="Borrar ' + esc(nombreMaterial(g)) + ' de mis materiales">×</button></li>';
      }).join('');
    }).join('');
  }

  function alCambiarPrecioGuardado(e) {
    var li = e.target.closest('.precio');
    if (!li) return;
    var k = li.dataset.clave;
    if (store.cambiarPrecio(state, k, e.target.value)) {
      guardar();
      pintarPrecios();
      avisar('Precio actualizado. Se usará en los próximos presupuestos.');
    } else {
      e.target.value = state.precios[k] ? state.precios[k].precio : '';
      avisar('Escribe un precio mayor que cero.');
    }
  }

  function alTocarPrecios(e) {
    var b = e.target.closest('[data-accion="olvidar"]');
    var li = e.target.closest('.precio');
    if (!b || !li) return;
    var k = li.dataset.clave;
    var g = state.precios[k];
    store.olvidarPrecio(state, k);
    guardar();
    pintarPrecios();
    avisar('Quitaste ' + nombreMaterial(g) + ' de tus materiales.', function () {
      state.precios[k] = g;
      guardar();
      pintarPrecios();
    });
  }


  // ---------- copia de seguridad ----------
  function exportar() {
    var blob = new Blob([store.exportar(state)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'presupuestos-' + store.hoy() + '.json';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    avisar('Copia guardada en Descargas.');
  }

  function importar(e) {
    var archivo = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!archivo) return;
    var lector = new FileReader();
    lector.onload = function () {
      var nuevoEstado;
      try { nuevoEstado = store.importar(String(lector.result)); }
      catch (err) { avisar('Ese archivo no es una copia de esta app.'); return; }
      confirmar('Esto reemplaza lo que hay en este celular por la copia. ¿Seguir?', 'Recuperar', true).then(function (ok) {
        if (!ok) return;
        state = nuevoEstado;
        guardar();
        cambiarVista('guardados');
        avisar('Copia recuperada.');
      });
    };
    lector.readAsText(archivo);
  }

  // ---------- inicio ----------
  function iniciar() {
    // Sugerencias de medidas para cada material
    $('#datalists').innerHTML = catalogo.TIPOS.map(function (t) {
      return '<datalist id="dl-' + t.id + '">' + t.medidas.map(function (m) {
        return '<option value="' + esc(m) + '"></option>';
      }).join('') + '</datalist>';
    }).join('');

    $('#chipsExtras').innerHTML = catalogo.EXTRAS.map(function (n) {
      return '<button type="button" class="chip" data-extra="' + esc(n) + '">+ ' + esc(n) + '</button>';
    }).join('') + '<button type="button" class="chip chip-otro" data-extra="">+ Otro gasto</button>';


    $$('.pestanas button').forEach(function (b) {
      b.addEventListener('click', function () { cambiarVista(b.dataset.vista); });
    });
    $('#nuevo').addEventListener('click', nuevo);

    ['#cCliente', '#cCelular', '#cTrabajo'].forEach(function (s) { $(s).addEventListener('input', alEscribirCliente); });
    $('#cManoObra').addEventListener('input', alEscribirManoObra);
    $('#cNotas').addEventListener('input', function () { p().notas = this.value; guardar(); });

    $('#botonesTipo').addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.clave) agregarDesdeMis(b.dataset.clave);
      else if (b.dataset.tipo) agregarMaterial(b.dataset.tipo);
    });
    $('#chipsNoIncluye').addEventListener('click', function (e) {
      var b = e.target.closest('[data-noinc]');
      if (b) agregarNoIncluye(b.dataset.noinc);
    });
    var ln = $('#listaNoIncluye');
    ln.addEventListener('input', alEscribirNoIncluye);
    ln.addEventListener('click', alTocarNoIncluye);
    $('#chipsExtras').addEventListener('click', function (e) {
      var b = e.target.closest('[data-extra]');
      if (b) agregarExtra(b.dataset.extra);
    });

    var lm = $('#listaMateriales');
    lm.addEventListener('input', alEscribirMaterial);
    lm.addEventListener('change', alCambiarMaterial);
    lm.addEventListener('click', alTocarMaterial);
    var le = $('#listaExtras');
    le.addEventListener('input', alEscribirExtra);
    le.addEventListener('click', alTocarExtra);

    $('#irBoleta').addEventListener('click', function () { cambiarVista('boleta'); });
    $('#borrarActual').addEventListener('click', borrarActual);

    // Boleta
    $('#captura').addEventListener('click', abrirCaptura);
    $('#capturaVista').addEventListener('click', cerrarCaptura);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !$('#capturaVista').hidden) cerrarCaptura();
    });
    $('#imprimir').addEventListener('click', function () { window.print(); });
    // También con Ctrl+P o "Imprimir" del navegador
    window.addEventListener('beforeprint', prepararImpresion);
    window.addEventListener('afterprint', terminarImpresion);
    window.addEventListener('resize', function () { if (!$('#capturaVista').hidden) ajustarCaptura(); });
    $('#enviarCliente').addEventListener('click', function (e) {
      if (this.getAttribute('aria-disabled') === 'true') { e.preventDefault(); avisar('Primero agrega materiales y precios.'); }
    });
    $('#oDetalle').addEventListener('change', function () {
      state.ajustes.mostrarDetalle = this.checked; guardar(); pintarBoleta();
    });
    $('#vista-boleta').addEventListener('change', function (e) {
      var id = e.target.dataset && e.target.dataset.extra;
      if (!id) return;
      var x = p().extras.find(function (z) { return z.id === id; });
      if (x) { x.visible = e.target.checked; guardar(); pintarBoleta(); }
    });
    $('#oAdelanto').addEventListener('input', function () { state.ajustes.adelanto = this.value; guardar(); refrescarBoleta(); });
    $('#oValidez').addEventListener('input', function () { state.ajustes.validez = this.value; guardar(); refrescarBoleta(); });

    // Guardados
    $('#listaGuardados').addEventListener('click', alTocarGuardados);
    $('#listaPrecios').addEventListener('click', alTocarPrecios);
    $('#listaPrecios').addEventListener('change', alCambiarPrecioGuardado);
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden' && consolidar()) guardar();
    });
    $('#aPct').addEventListener('input', function () { state.ajustes.porcentaje = this.value; guardar(); pintarEjemplo(); pintarTotales(); });
    $$('.segmento button').forEach(function (b) {
      b.addEventListener('click', function () {
        state.ajustes.modo = b.dataset.modo;
        guardar();
        pintarGuardados();
        pintarTotales();
      });
    });
    $('#aRedondeo').addEventListener('change', function () { state.ajustes.redondeo = this.checked; guardar(); pintarEjemplo(); });
    $('#nNombre').addEventListener('input', function () { state.negocio.nombre = this.value; guardar(); });
    $('#nRubro').addEventListener('input', function () { state.negocio.rubro = this.value; guardar(); });
    $('#nWhatsapp').addEventListener('input', function () { state.negocio.whatsapp = this.value; guardar(); });
    $('#exportar').addEventListener('click', exportar);
    $('#importar').addEventListener('change', importar);

    guardar();
    cambiarVista('armar');

    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    }
  }

  // Repinta solo la boleta y el enlace de WhatsApp (sin tocar los campos que se están escribiendo).
  function refrescarBoleta() {
    var pr = p();
    var r = calc.resumen(pr, state.ajustes);
    if (r.presupuesto > 0) $('#boleta').innerHTML = htmlBoleta();
    $('#enviarCliente').href = enlaceWhatsapp(pr.celular, textoCliente());
  }

  // Para pruebas y para Claude Code
  A.app = {
    textoCliente: textoCliente, textoCostos: textoCostos,
    getState: function () { return state; }
  };

  iniciar();
})(window.Cruz = window.Cruz || {});
