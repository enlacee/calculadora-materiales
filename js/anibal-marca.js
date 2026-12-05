/*!
 * anibal-marca.js — Firma "Made by Anibal Linux".
 * Un solo archivo, sin dependencias y sin internet.
 * Sirve para cualquier app web: cópialo al proyecto y agrégalo al final del <body>.
 *
 *   <div id="firmaAutor"></div>
 *   <script src="js/anibal-marca.js" data-firma="#firmaAutor"></script>
 *
 * Opciones (atributos del <script>, opcionales):
 *   data-firma   Selector donde va la firma "Made by Anibal Linux". Acepta varios
 *                separados por coma ("#a, #b"). Si no se pone, va al final del <body>.
 *                Con "no", no se muestra.
 *   data-enlace  Adónde lleva la firma. Por defecto, la página de acompañamiento.
 *   data-texto   Texto antes del nombre. Por defecto "Made by" (por ejemplo, "Hecho por").
 *
 * Para adaptarla a cada lugar, la app puede definir estas variables CSS en el contenedor:
 *   --firma-fondo, --firma-borde, --firma-alto (área para tocar, por defecto 44px),
 *   --firma-tamano (tamaño de letra).
 *
 * Los estilos van en Shadow DOM, así no chocan con los de la app. No envía datos a ningún lado.
 */
(function () {
  'use strict';

  var MARCA = {
    firma: 'Anibal Linux',
    enlace: 'https://anibalcopitan.com/acompanamiento-tecnologico/'
  };

  var script = document.currentScript;
  function opcion(nombre) { return script ? script.getAttribute('data-' + nombre) : null; }

  // Limpieza: borra un ajuste que guardaban versiones anteriores de este archivo.
  try { localStorage.removeItem('anibal-marca.modo'); } catch (e) {}

  function attr(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // Ícono de terminal ">_": se lee al instante como "desarrollador" y va con Linux.
  var ICONO = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">' +
    '<rect x="1.5" y="3" width="21" height="18" rx="4.5" fill="currentColor"/>' +
    '<path d="M6.5 9.25 9.75 12 6.5 14.75" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M12.25 15.25h5" stroke="#7DD3FC" stroke-width="2.1" stroke-linecap="round"/></svg>';

  // ---------- firma: cápsula pequeña con el ícono ----------
  // Se nota sin brillar: borde fino y fondo claro. El área para tocar mide 44 px de alto.
  var CSS_FIRMA = [
    ':host { display: block; text-align: center; }',
    'a { display: inline-flex; align-items: center; min-height: var(--firma-alto, 44px); color: inherit; text-decoration: none;',
    '  font: inherit; -webkit-tap-highlight-color: transparent; }',
    '.capsula { display: inline-flex; align-items: center; gap: .45rem; padding: .3rem .85rem .3rem .35rem;',
    '  border-radius: 999px; border: 1px solid var(--firma-borde, rgba(127,127,127,.3));',
    '  background: var(--firma-fondo, rgba(255,255,255,.75));',
    '  box-shadow: 0 1px 2px rgba(0,0,0,.06); font-size: var(--firma-tamano, .875rem); line-height: 1.2; white-space: nowrap;',
    '  transition: border-color .2s, box-shadow .2s; }',
    'svg { flex: none; display: block; }',
    '.de { opacity: .78; }',
    'strong { font-weight: 700; letter-spacing: .01em; }',
    'a:hover .capsula { border-color: currentColor; box-shadow: 0 2px 8px rgba(0,0,0,.1); }',
    'a:focus-visible { outline: none; }',
    'a:focus-visible .capsula { outline: 2px solid currentColor; outline-offset: 2px; }',
    '@media (prefers-reduced-motion: reduce) { .capsula { transition: none; } }'
  ].join('\n');

  function pintarFirma() {
    var donde = opcion('firma');
    if (donde === 'no') return;
    var lugares = donde ? Array.prototype.slice.call(document.querySelectorAll(donde)) : [];
    if (!lugares.length) {
      var nuevo = document.createElement('div');
      nuevo.style.cssText = 'padding:.5rem 0;';
      document.body.appendChild(nuevo);
      lugares = [nuevo];
    }
    var html = '<style>' + CSS_FIRMA + '</style>' +
      '<a href="' + attr(opcion('enlace') || MARCA.enlace) + '" target="_blank" rel="noopener">' +
      '<span class="capsula">' + ICONO + '<span><span class="de">' + attr(opcion('texto') || 'Made by') +
      '</span> <strong>' + MARCA.firma + '</strong></span></span></a>';
    lugares.forEach(function (lugar) {
      var raiz = lugar.shadowRoot || (lugar.attachShadow ? lugar.attachShadow({ mode: 'open' }) : lugar);
      raiz.innerHTML = html;
    });
  }

  window.AnibalMarca = { version: '2.1.0' };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pintarFirma);
  else pintarFirma();
})();
