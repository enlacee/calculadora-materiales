/*
 * catalogo.js — Materiales que se pueden agregar al presupuesto.
 *
 * Para agregar un material nuevo, copia una línea y cambia los datos:
 *   id         clave corta (sin espacios). No cambiarla después: se usa para recordar precios.
 *   nombre     como se muestra en la app y en la boleta.
 *   corto      (opcional) nombre corto para los botones ★ MÍO.
 *   plural     para la boleta ("4 tubos redondos …").
 *   unidad     cómo se compra (aparece junto a la cantidad).
 *   medidas    sugerencias del campo Medida (igual se puede escribir otra).
 *   espesores  botones de Espesor. Lista vacía = el material no lleva espesor.
 *   grupo      'metal' o 'drywall' (solo para ordenar los botones).
 *
 * Medidas y espesores comunes en ferreterías de Perú (tubo LAC/LAF de 6 m,
 * sistema drywall de 3 m). Los precios NO van aquí: la app recuerda el último
 * precio que escribiste para cada material, porque varían cada mes.
 */
(function (A) {
  'use strict';

  var MM_TUBO = ['0.9 mm', '1.2 mm', '1.5 mm', '1.8 mm', '2.0 mm', '2.5 mm', '3.0 mm'];
  var PULG_PERFIL = ['1/8"', '3/16"', '1/4"'];

  var TIPOS = [
    { id: 'redondo', nombre: 'Tubo redondo', plural: 'tubos redondos', unidad: 'tubo de 6 m', grupo: 'metal',
      medidas: ['1/2"', '3/4"', '1"', '1 1/4"', '1 1/2"', '2"', '2 1/2"', '3"'], espesores: MM_TUBO },
    { id: 'cuadrado', nombre: 'Tubo cuadrado', plural: 'tubos cuadrados', unidad: 'tubo de 6 m', grupo: 'metal',
      medidas: ['1/2"', '3/4"', '1"', '1 1/4"', '1 1/2"', '2"', '2 1/2"', '3"', '4"'], espesores: MM_TUBO },
    { id: 'rectangular', nombre: 'Tubo rectangular', plural: 'tubos rectangulares', unidad: 'tubo de 6 m', grupo: 'metal',
      medidas: ['20×40 mm', '25×50 mm', '30×50 mm', '40×60 mm', '40×80 mm', '50×100 mm', '50×150 mm'], espesores: MM_TUBO },
    // Fierro macizo: no lleva espesor, solo medida.
    { id: 'liso_redondo', nombre: 'Fierro liso redondo', corto: 'Fierro redondo', plural: 'fierros lisos redondos',
      unidad: 'varilla de 6 m', grupo: 'metal',
      medidas: ['1/4"', '3/8"', '1/2"', '5/8"', '3/4"', '1"'], espesores: [] },
    { id: 'liso_cuadrado', nombre: 'Fierro liso cuadrado', corto: 'Fierro cuadrado', plural: 'fierros lisos cuadrados',
      unidad: 'varilla de 6 m', grupo: 'metal',
      medidas: ['3/8"', '1/2"', '5/8"', '3/4"', '1"'], espesores: [] },
    { id: 'corrugado', nombre: 'Fierro corrugado', corto: 'Corrugado', plural: 'fierros corrugados',
      unidad: 'varilla de 9 m', grupo: 'metal',
      medidas: ['6 mm', '8 mm', '3/8"', '12 mm', '1/2"', '5/8"', '3/4"', '1"'], espesores: [] },
    { id: 'angulo', nombre: 'Ángulo', plural: 'ángulos', unidad: 'barra de 6 m', grupo: 'metal',
      medidas: ['3/4"', '1"', '1 1/4"', '1 1/2"', '2"', '2 1/2"'], espesores: PULG_PERFIL },
    { id: 'platina', nombre: 'Platina', plural: 'platinas', unidad: 'barra de 6 m', grupo: 'metal',
      medidas: ['1/2"', '3/4"', '1"', '1 1/4"', '1 1/2"', '2"'], espesores: PULG_PERFIL },
    { id: 'plancha', nombre: 'Plancha de acero', plural: 'planchas de acero', unidad: 'plancha', grupo: 'metal',
      medidas: ['1.22×2.44 m', '1.20×2.40 m', '1.50×3.00 m'], espesores: ['0.9 mm', '1.2 mm', '1.5 mm', '2.0 mm', '3.0 mm'] },
    { id: 'placa', nombre: 'Placa drywall', plural: 'placas drywall', unidad: 'placa 1.22×2.44', grupo: 'drywall',
      medidas: ['Estándar', 'Resistente a humedad (RH)', 'Resistente al fuego (RF)', 'Fibrocemento'], espesores: ['8 mm', '3/8"', '1/2"', '5/8"'] },
    { id: 'parante', nombre: 'Parante', plural: 'parantes', unidad: 'pieza de 3 m', grupo: 'drywall',
      medidas: ['38 mm', '64 mm', '89 mm'], espesores: ['0.45 mm', '0.50 mm', '0.90 mm'] },
    { id: 'riel', nombre: 'Riel', plural: 'rieles', unidad: 'pieza de 3 m', grupo: 'drywall',
      medidas: ['39 mm', '65 mm', '90 mm'], espesores: ['0.45 mm', '0.50 mm', '0.90 mm'] },
    { id: 'omega', nombre: 'Omega', plural: 'omegas', unidad: 'pieza de 3 m', grupo: 'drywall',
      medidas: ['Estándar'], espesores: ['0.45 mm', '0.50 mm'] },
    { id: 'otro', nombre: 'Otro material', plural: '', unidad: 'unidad', grupo: 'otro',
      medidas: ['Tornillos (ciento)', 'Masilla (balde)', 'Cinta de papel', 'Soldadura (kg)', 'Disco de corte',
        'Pintura anticorrosiva (galón)', 'Thinner (galón)', 'Bisagras', 'Chapa', 'Pernos de anclaje'], espesores: [] }
  ];

  // Gastos extra más comunes (botones de "Agregar rápido").
  var EXTRAS = ['Transporte', 'Pintura', 'Andamios y escaleras', 'Soldadura y discos', 'Ayudante', 'Caja chica'];

  function tipo(id) {
    return TIPOS.find(function (t) { return t.id === id; }) || TIPOS[TIPOS.length - 1];
  }

  // Lo que una obra metálica normalmente NO incluye (botones de "No incluye").
  // Sin precio: sale en la boleta como "No incluye". Con precio: el cliente lo
  // pidió y se suma al total (sin el % adicional).
  // Solo los más comunes (decisión del usuario); lo demás va con "+ Otro".
  var NO_INCLUYE = ['Chapa', 'Jaladores', 'Vidrio o policarbonato'];

  A.catalogo = { TIPOS: TIPOS, EXTRAS: EXTRAS, NO_INCLUYE: NO_INCLUYE, tipo: tipo };
})(window.Cruz = window.Cruz || {});
