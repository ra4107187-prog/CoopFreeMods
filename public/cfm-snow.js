/**
 * Coop Free Mods — nieve (copos)
 * Prefs:
 *   cfm_snow = "1"|"0"
 *   cfm_snow_mode = "bg"|"full"
 *   cfm_snow_amount = "1"|"2"|"3"
 *   cfm_snow_size = "1"|"2"|"3"   // chico / medio / grande (siempre hay variantes)
 * Textura: /public/snowflake.png
 */
(function () {
  'use strict';
  if (window.__cfmSnowLoaded) return;
  window.__cfmSnowLoaded = true;

  var MAX = { '1': 18, '2': 36, '3': 60 };
  // rangos de tamaño en px [min, max] — siempre hay variación
  var SIZE_RANGE = {
    '1': [6, 16],
    '2': [10, 26],
    '3': [14, 40]
  };

  var layer = null, raf = null, flakes = [], running = false, lastTs = 0;

  function getPref(k) {
    try {
      var v = localStorage.getItem(k);
      if (v !== null && v !== '') return v;
    } catch (e) {}
    return null;
  }
  function setPref(k, v) {
    try { localStorage.setItem(k, String(v)); } catch (e) {}
  }
  function enabled() { return getPref('cfm_snow') === '1'; }
  function mode() { return getPref('cfm_snow_mode') === 'full' ? 'full' : 'bg'; }
  function amount() {
    var a = getPref('cfm_snow_amount') || '2';
    return (a === '1' || a === '3') ? a : '2';
  }
  function sizeKey() {
    var a = getPref('cfm_snow_size') || '2';
    return (a === '1' || a === '3') ? a : '2';
  }

  function applyHtmlModeClass() {
    try {
      document.documentElement.classList.remove('cfm-snow-mode-bg', 'cfm-snow-mode-full');
      if (!enabled()) return;
      document.documentElement.classList.add(mode() === 'full' ? 'cfm-snow-mode-full' : 'cfm-snow-mode-bg');
    } catch (e) {}
  }

  function ensureLayer() {
    if (!document.body) return null;
    if (layer && document.body.contains(layer)) return layer;
    layer = document.getElementById('cfm-snow-layer');
    if (!layer) {
      layer = document.createElement('div');
      layer.id = 'cfm-snow-layer';
      layer.setAttribute('aria-hidden', 'true');
      // al inicio del body para quedar detrás del contenido en el árbol
      document.body.insertBefore(layer, document.body.firstChild);
    }
    layer.className = 'cfm-snow-layer cfm-snow-' + mode();
    return layer;
  }

  function randomSize() {
    var r = SIZE_RANGE[sizeKey()] || SIZE_RANGE['2'];
    return r[0] + Math.random() * (r[1] - r[0]);
  }

  function makeFlake() {
    var el = document.createElement('span');
    el.className = 'cfm-snow-flake';
    var size = randomSize();
    el.style.width = size + 'px';
    el.style.height = size + 'px';
    // más chicos un poco más transparentes
    var op = 0.3 + Math.random() * 0.55;
    if (size < 12) op *= 0.85;
    el.style.opacity = String(Math.min(0.95, op));
    return {
      el: el,
      y: -20 - Math.random() * 80,
      x: Math.random() * (window.innerWidth || 800),
      speed: 10 + Math.random() * 20 + (size / 8), // un poco más lentos los chicos
      drift: (Math.random() - 0.5) * 18,
      rot: (Math.random() - 0.5) * 40,
      angle: Math.random() * 360
    };
  }

  function stopAnim() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = null;
  }

  function tick(ts) {
    if (!running) return;
    if (!lastTs) lastTs = ts;
    var dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    var h = window.innerHeight || 600;
    var w = window.innerWidth || 800;
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.speed * dt;
      f.x += f.drift * dt;
      f.angle += f.rot * dt;
      if (f.y > h + 40) {
        f.y = -20 - Math.random() * 40;
        f.x = Math.random() * w;
        // al reaparecer, nuevo tamaño (variantes en pantalla)
        var size = randomSize();
        f.el.style.width = size + 'px';
        f.el.style.height = size + 'px';
        f.speed = 10 + Math.random() * 20 + (size / 8);
      }
      if (f.x < -50) f.x = w + 20;
      if (f.x > w + 50) f.x = -20;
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

  function rebuild() {
    stopAnim();
    applyHtmlModeClass();
    if (!document.body) return;
    var host = ensureLayer();
    if (!host) return;
    host.innerHTML = '';
    flakes = [];
    if (!enabled()) {
      host.style.display = 'none';
      return;
    }
    host.style.display = 'block';
    host.className = 'cfm-snow-layer cfm-snow-' + mode();
    // reinsertar al inicio del body en modo bg
    if (mode() === 'bg' && host.parentNode === document.body) {
      document.body.insertBefore(host, document.body.firstChild);
    }
    var n = MAX[amount()] || 36;
    var h = window.innerHeight || 600;
    var w = window.innerWidth || 800;
    for (var i = 0; i < n; i++) {
      var f = makeFlake();
      f.y = Math.random() * h;
      f.x = Math.random() * w;
      f.el.style.top = f.y + 'px';
      f.el.style.left = f.x + 'px';
      host.appendChild(f.el);
      flakes.push(f);
    }
    startAnim();
  }

  window.CFMSnow = {
    refresh: rebuild,
    setEnabled: function (on) { setPref('cfm_snow', on ? '1' : '0'); rebuild(); },
    setMode: function (m) { setPref('cfm_snow_mode', m === 'full' ? 'full' : 'bg'); rebuild(); },
    setAmount: function (a) { setPref('cfm_snow_amount', String(a)); rebuild(); },
    setSize: function (a) { setPref('cfm_snow_size', String(a)); rebuild(); }
  };

  function boot() {
    rebuild();
    window.addEventListener('resize', function () {
      if (enabled()) rebuild();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
