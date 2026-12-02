/**
 * Coop Free Mods — nieve (copos)
 * Preferencias en localStorage (cfm-prefs):
 *   snowEnabled: "1" | "0"
 *   snowMode: "full" | "bg"     // full = encima de todo (suave), bg = solo detrás del contenido
 *   snowAmount: "1" | "2" | "3" // poco / medio / mucho
 *
 * Textura: /public/snowflake.png  (vos la subís)
 * Si no existe, usa un círculo blanco suave.
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'cfm-prefs';
  var MAX_FLAKES = { '1': 18, '2': 36, '3': 60 };
  var layer = null;
  var raf = null;
  var flakes = [];
  var running = false;
  var lastTs = 0;

  function readPrefs() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      return JSON.parse(raw) || {};
    } catch (e) {
      return {};
    }
  }

  function isEnabled() {
    var p = readPrefs();
    return p.snowEnabled === '1' || p.snowEnabled === true;
  }

  function getMode() {
    var p = readPrefs();
    return p.snowMode === 'full' ? 'full' : 'bg';
  }

  function getAmount() {
    var p = readPrefs();
    var a = String(p.snowAmount || '2');
    if (a !== '1' && a !== '3') a = '2';
    return a;
  }

  function ensureLayer() {
    if (layer && document.body.contains(layer)) return layer;
    layer = document.getElementById('cfm-snow-layer');
    if (!layer) {
      layer = document.createElement('div');
      layer.id = 'cfm-snow-layer';
      layer.setAttribute('aria-hidden', 'true');
      document.body.appendChild(layer);
    }
    applyMode();
    return layer;
  }

  function applyMode() {
    if (!layer) return;
    var mode = getMode();
    layer.className = 'cfm-snow-layer cfm-snow-' + mode;
  }

  function makeFlake() {
    var el = document.createElement('span');
    el.className = 'cfm-snow-flake';
    var size = 8 + Math.random() * 14;
    el.style.width = size + 'px';
    el.style.height = size + 'px';
    el.style.left = Math.random() * 100 + 'vw';
    el.style.opacity = String(0.35 + Math.random() * 0.55);
    el.style.transform = 'rotate(' + Math.floor(Math.random() * 360) + 'deg)';
    // velocidad lenta
    var speed = 12 + Math.random() * 22; // px/s aprox
    var drift = (Math.random() - 0.5) * 18;
    var rot = (Math.random() - 0.5) * 40;
    return {
      el: el,
      y: -20 - Math.random() * 80,
      x: Math.random() * window.innerWidth,
      speed: speed,
      drift: drift,
      rot: rot,
      angle: Math.random() * 360,
      size: size
    };
  }

  function rebuild() {
    stopAnim();
    var host = ensureLayer();
    host.innerHTML = '';
    flakes = [];
    if (!isEnabled()) {
      host.style.display = 'none';
      return;
    }
    host.style.display = 'block';
    applyMode();
    var n = MAX_FLAKES[getAmount()] || 36;
    for (var i = 0; i < n; i++) {
      var f = makeFlake();
      f.y = Math.random() * window.innerHeight;
      f.el.style.top = f.y + 'px';
      f.el.style.left = f.x + 'px';
      host.appendChild(f.el);
      flakes.push(f);
    }
    startAnim();
  }

  function tick(ts) {
    if (!running) return;
    if (!lastTs) lastTs = ts;
    var dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    var h = window.innerHeight;
    var w = window.innerWidth;
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.speed * dt;
      f.x += f.drift * dt;
      f.angle += f.rot * dt;
      if (f.y > h + 30) {
        f.y = -20 - Math.random() * 40;
        f.x = Math.random() * w;
      }
      if (f.x < -40) f.x = w + 20;
      if (f.x > w + 40) f.x = -20;
      f.el.style.top = f.y + 'px';
      f.el.style.left = f.x + 'px';
      f.el.style.transform = 'rotate(' + f.angle + 'deg)';
    }
    raf = requestAnimationFrame(tick);
  }

  function startAnim() {
    if (running) return;
    running = true;
    lastTs = 0;
    raf = requestAnimationFrame(tick);
  }

  function stopAnim() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = null;
  }

  function onResize() {
    if (isEnabled()) rebuild();
  }

  // API pública para Config
  window.CFMSnow = {
    refresh: rebuild,
    setEnabled: function (on) {
      var p = readPrefs();
      p.snowEnabled = on ? '1' : '0';
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); } catch (e) {}
      rebuild();
    },
    setMode: function (mode) {
      var p = readPrefs();
      p.snowMode = mode === 'full' ? 'full' : 'bg';
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); } catch (e) {}
      applyMode();
    },
    setAmount: function (amount) {
      var p = readPrefs();
      p.snowAmount = String(amount);
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); } catch (e) {}
      rebuild();
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      rebuild();
      window.addEventListener('resize', onResize);
    });
  } else {
    rebuild();
    window.addEventListener('resize', onResize);
  }

  // Si otra pestaña cambia prefs
  window.addEventListener('storage', function (ev) {
    if (ev.key === STORAGE_KEY) rebuild();
  });
})();
