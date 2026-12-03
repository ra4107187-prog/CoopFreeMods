/**
 * CFM — atajos de teclado + navegación con mando (Gamepad API)
 */
(function () {
  'use strict';
  if (window.__cfmUxLoaded) return;
  window.__cfmUxLoaded = true;

  function isTypingTarget(el) {
    if (!el) return false;
    var t = (el.tagName || '').toLowerCase();
    if (t === 'input' || t === 'textarea' || t === 'select') return true;
    if (el.isContentEditable) return true;
    return false;
  }

  /* —— Atajos —— */
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (isTypingTarget(document.activeElement)) return;

    // / → ir a búsqueda
    if (e.key === '/') {
      e.preventDefault();
      location.href = '/buscar';
      return;
    }
    // g → abrir picker GIF si hay textarea de comentario
    if (e.key === 'g' || e.key === 'G') {
      var btn = document.querySelector('.cfm-gif-btn');
      if (btn) { e.preventDefault(); btn.click(); }
      return;
    }
    // h → inicio
    if (e.key === 'h' || e.key === 'H') {
      e.preventDefault();
      location.href = '/';
      return;
    }
    // m → mods
    if (e.key === 'm' || e.key === 'M') {
      e.preventDefault();
      location.href = '/mods';
      return;
    }
    // c → config
    if (e.key === 'c' || e.key === 'C') {
      e.preventDefault();
      location.href = '/config';
      return;
    }
    // ? → ayuda de atajos
    if (e.key === '?') {
      e.preventDefault();
      showHelp();
    }
  });

  function showHelp() {
    if (document.getElementById('cfm-keys-help')) return;
    var d = document.createElement('div');
    d.id = 'cfm-keys-help';
    d.style.cssText = 'position:fixed;inset:0;z-index:100001;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:16px;';
    d.innerHTML = '<div style="background:#161920;border:1px solid #2d3139;border-radius:14px;padding:20px;max-width:420px;color:#fff;font-family:system-ui,sans-serif;">' +
      '<h3 style="margin:0 0 12px;">⌨️ Atajos</h3>' +
      '<ul style="margin:0;padding-left:18px;line-height:1.7;color:#d1d5db;font-size:14px;">' +
      '<li><b>/</b> Buscar</li>' +
      '<li><b>H</b> Inicio</li>' +
      '<li><b>M</b> Mods</li>' +
      '<li><b>C</b> Config</li>' +
      '<li><b>G</b> GIF (en comentarios)</li>' +
      '<li><b>?</b> Esta ayuda</li>' +
      '<li><b>Mando:</b> D-pad / stick mover foco · A/× confirmar · B/○ atrás</li>' +
      '</ul>' +
      '<button type="button" style="margin-top:14px;padding:8px 14px;border-radius:8px;border:none;background:#e11d48;color:#fff;font-weight:700;cursor:pointer;">Cerrar</button>' +
      '</div>';
    d.onclick = function (ev) { if (ev.target === d || ev.target.tagName === 'BUTTON') d.remove(); };
    document.body.appendChild(d);
  }

  /* —— Gamepad —— */
  var focusables = [];
  var fi = 0;
  var prevButtons = [];
  var stickCool = 0;

  function refreshFocusables() {
    focusables = Array.prototype.slice.call(document.querySelectorAll(
      'a[href], button:not([disabled]), .card a, .btn-red, .btn-blue, .btn-gray, input, textarea, select, [tabindex]:not([tabindex="-1"])'
    )).filter(function (el) {
      if (el.disabled) return false;
      var r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    });
  }

  function setFocusIndex(i) {
    if (!focusables.length) return;
    focusables.forEach(function (el) { el.classList.remove('cfm-pad-focus'); });
    fi = (i + focusables.length) % focusables.length;
    var el = focusables[fi];
    el.classList.add('cfm-pad-focus');
    try { el.focus({ preventScroll: false }); } catch (e) { try { el.focus(); } catch (e2) {} }
    try { el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {}
  }

  function pressed(buttons, i) {
    return !!(buttons[i] && (buttons[i].pressed || buttons[i].value > 0.5));
  }

  function poll() {
    var pads = navigator.getGamepads ? navigator.getGamepads() : [];
    var gp = null;
    for (var i = 0; i < pads.length; i++) {
      if (pads[i]) { gp = pads[i]; break; }
    }
    if (!gp) {
      requestAnimationFrame(poll);
      return;
    }
    if (!focusables.length) refreshFocusables();
    var b = gp.buttons || [];
    var axes = gp.axes || [];
    var now = Date.now();

    // D-pad: 12 up 13 down 14 left 15 right — stick axis 0/1
    var up = pressed(b, 12) || (axes[1] < -0.55);
    var down = pressed(b, 13) || (axes[1] > 0.55);
    var left = pressed(b, 14) || (axes[0] < -0.55);
    var right = pressed(b, 15) || (axes[0] > 0.55);
    var a = pressed(b, 0); // A / cross
    var bb = pressed(b, 1); // B / circle
    var start = pressed(b, 9);

    if (now > stickCool) {
      if (down || right) { setFocusIndex(fi + 1); stickCool = now + 180; }
      else if (up || left) { setFocusIndex(fi - 1); stickCool = now + 180; }
    }

    if (a && !prevButtons[0]) {
      var el = focusables[fi];
      if (el) {
        if (el.tagName === 'A' || el.tagName === 'BUTTON') el.click();
        else try { el.focus(); } catch (e) {}
      }
    }
    if (bb && !prevButtons[1]) {
      if (history.length > 1) history.back();
      else location.href = '/';
    }
    if (start && !prevButtons[9]) {
      location.href = '/';
    }

    prevButtons = [];
    for (var j = 0; j < b.length; j++) prevButtons[j] = pressed(b, j);

    requestAnimationFrame(poll);
  }

  window.addEventListener('gamepadconnected', function () {
    refreshFocusables();
    if (!focusables.length) return;
    setFocusIndex(0);
  });
  document.addEventListener('DOMContentLoaded', function () {
    refreshFocusables();
    requestAnimationFrame(poll);
  });
  setInterval(refreshFocusables, 3000);
})();
