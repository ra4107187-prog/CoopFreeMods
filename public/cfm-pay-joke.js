/**
 * Coop Pay Mods — broma (Día de los Inocentes / activable ya)
 * Menú de pago con aspecto real. NO procesa pagos. NO envía datos a ningún servidor.
 */
(function () {
  'use strict';
  if (window.__cfmPayJoke) return;
  window.__cfmPayJoke = true;

  function enabled() {
    try {
      if (window.__CFM_PAY_MODE === true) return true;
      if (window.__CFM_PAY_MODE === false) return false;
      var d = new Date();
      return d.getMonth() === 11 && d.getDate() === 28;
    } catch (e) {
      return false;
    }
  }

  if (!enabled()) return;

  var prices = {
    enter: 50,
    logo: 40,
    sections: 50,
    publish: 50,
    comment: 50,
    follow: 50,
    viewMod: 50,
    download: 50,
    video: 50,
    register: 50,
    login: 50,
    profile: 50,
    click: 50,
    key: 50,
    discord: 50,
    browse10s: 50,
    url: 50,
    like: 50,
    toadcode: 50
  };

  var total = 0;
  try {
    total = parseInt(localStorage.getItem('cfm_pay_total') || '0', 10) || 0;
  } catch (e) {}

  function saveTotal() {
    try {
      localStorage.setItem('cfm_pay_total', String(total));
    } catch (e) {}
  }

  function charge(amount, reason) {
    total += amount;
    saveTotal();
    showCheckout(amount, reason);
  }

  function showCheckout(amount, reason) {
    var old = document.getElementById('cfm-pay-modal');
    if (old) old.remove();

    var m = document.createElement('div');
    m.id = 'cfm-pay-modal';
    m.innerHTML =
      '<div class="cfm-pay-backdrop"></div>' +
      '<div class="cfm-pay-card" role="dialog" aria-modal="true">' +
      '  <div class="cfm-pay-head">' +
      '    <div class="cfm-pay-badge">COOP PAY MODS · CHECKOUT</div>' +
      '    <div class="cfm-pay-secure">🔒 Pago seguro (demo)</div>' +
      '  </div>' +
      '  <h2>Completar pago</h2>' +
      '  <p class="cfm-pay-reason"></p>' +
      '  <div class="cfm-pay-amount-row">' +
      '    <span>Total a pagar</span>' +
      '    <strong>US$ <b class="cfm-pay-amt"></b></strong>' +
      '  </div>' +
      '  <p class="cfm-pay-total">Deuda acumulada en esta sesión: US$ <span class="cfm-pay-debt"></span></p>' +
      '  <form class="cfm-pay-form" autocomplete="off" novalidate>' +
      '    <label>Nombre en la tarjeta</label>' +
      '    <input name="name" type="text" placeholder="Como aparece en la tarjeta" maxlength="64" />' +
      '    <label>Número de tarjeta</label>' +
      '    <input name="card" type="text" inputmode="numeric" placeholder="ACCT-000015" maxlength="19" />' +
      '    <div class="cfm-pay-row2">' +
      '      <div><label>Vencimiento</label><input name="exp" type="text" placeholder="MM/AA" maxlength="5" /></div>' +
      '      <div><label>CVC</label><input name="cvc" type="password" placeholder="123" maxlength="4" autocomplete="off" /></div>' +
      '    </div>' +
      '    <label>Email del recibo</label>' +
      '    <input name="email" type="email" placeholder="tu@email.com" />' +
      '    <div class="cfm-pay-methods">' +
      '      <span class="cfm-pay-chip">Visa</span><span class="cfm-pay-chip">Mastercard</span><span class="cfm-pay-chip">Amex</span><span class="cfm-pay-chip">Solo USD</span>' +
      '    </div>' +
      '    <button type="submit" class="cfm-pay-btn">Pagar US$ <span class="cfm-pay-amt2"></span></button>' +
      '    <button type="button" class="cfm-pay-skip">Cancelar</button>' +
      '    <p class="cfm-pay-fine">Al pagar aceptás los términos de Coop Pay Mods. Los fondos se destinan al plan de Supabase. Transacción cifrada en tu navegador · no se envía a ningún servidor.</p>' +
      '  </form>' +
      '</div>';

    m.querySelector('.cfm-pay-reason').textContent = reason;
    m.querySelectorAll('.cfm-pay-amt, .cfm-pay-amt2').forEach(function (el) {
      el.textContent = amount;
    });
    m.querySelector('.cfm-pay-debt').textContent = total;
    document.body.appendChild(m);

    var form = m.querySelector('.cfm-pay-form');
    var cardInput = form.querySelector('[name="card"]');
    var expInput = form.querySelector('[name="exp"]');

    cardInput.addEventListener('input', function () {
      var v = cardInput.value.replace(/\D/g, '').slice(0, 16);
      cardInput.value = v.replace(/(\d{4})(?=\d)/g, '$1 ').trim();
    });
    expInput.addEventListener('input', function () {
      var v = expInput.value.replace(/\D/g, '').slice(0, 4);
      if (v.length >= 3) v = v.slice(0, 2) + '/' + v.slice(2);
      expInput.value = v;
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      e.stopPropagation();
      // Nunca se envían datos: solo animación local
      var btn = form.querySelector('.cfm-pay-btn');
      btn.disabled = true;
      btn.textContent = 'Procesando pago…';
      var steps = ['Verificando tarjeta…', 'Contactando banco…', 'Aplicando descuento Supabase…', 'Confirmando…'];
      var i = 0;
      var t = setInterval(function () {
        if (i < steps.length) {
          btn.textContent = steps[i++];
        } else {
          clearInterval(t);
          revealJoke(m, amount);
        }
      }, 700);
    });

    m.querySelector('.cfm-pay-skip').onclick = function () {
      m.remove();
    };
    m.querySelector('.cfm-pay-backdrop').onclick = function () {
      m.remove();
    };
  }

  function revealJoke(m, amount) {
    var card = m.querySelector('.cfm-pay-card');
    card.innerHTML =
      '<div class="cfm-pay-badge">BROMA · DÍA DE LOS INOCENTES</div>' +
      '<h2>😂 Pago rechazado (a propósito)</h2>' +
      '<p style="color:#d1d5db;line-height:1.55;margin:8px 0 0;">' +
      'No se cobró <b style="color:#fff;">nada</b>. No se guardó tu tarjeta. No hay pasarela real.<br><br>' +
      '<b style="color:#fff;">Coop Free Mods</b> sigue siendo <b style="color:#86efac;">gratis</b>.<br>' +
      'Esto era una actualización en broma: <b style="color:#facc15;">Coop Pay Mods</b>.' +
      '</p>' +
      '<p style="color:#9ca3af;font-size:13px;margin-top:12px;">Tu “deuda” de US$ ' +
      total +
      ' fue cancelada. Gracias por bancar el chiste 🍄</p>' +
      '<button type="button" class="cfm-pay-btn" id="cfm-pay-close">Volver a la web gratis</button>';
    document.getElementById('cfm-pay-close').onclick = function () {
      m.remove();
    };
  }

  var style = document.createElement('style');
  style.textContent =
    '#cfm-pay-banner{position:sticky;top:0;z-index:99990;background:linear-gradient(90deg,#854d0e,#a16207,#854d0e);color:#fff;text-align:center;padding:8px 12px;font-weight:800;font-size:14px;border-bottom:3px solid #facc15;}' +
    '#cfm-pay-modal{position:fixed;inset:0;z-index:100000;display:flex;align-items:center;justify-content:center;padding:16px;}' +
    '.cfm-pay-backdrop{position:absolute;inset:0;background:rgba(0,0,0,.78);}' +
    '.cfm-pay-card{position:relative;background:#0f1218;border:1px solid #3f3f46;border-radius:16px;padding:22px;max-width:440px;width:100%;color:#fff;font-family:system-ui,sans-serif;box-shadow:0 24px 60px rgba(0,0,0,.55);}' +
    '.cfm-pay-head{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap;}' +
    '.cfm-pay-badge{display:inline-block;background:#facc15;color:#111;font-size:11px;font-weight:900;padding:3px 8px;border-radius:6px;letter-spacing:.03em;}' +
    '.cfm-pay-secure{font-size:11px;color:#86efac;}' +
    '.cfm-pay-card h2{margin:0 0 6px;font-size:20px;}' +
    '.cfm-pay-reason{color:#d1d5db;margin:0 0 10px;font-size:14px;}' +
    '.cfm-pay-amount-row{display:flex;justify-content:space-between;align-items:center;background:#18181b;border:1px solid #3f3f46;border-radius:10px;padding:12px 14px;margin-bottom:6px;}' +
    '.cfm-pay-amount-row strong{color:#facc15;font-size:20px;}' +
    '.cfm-pay-total{font-size:12px;color:#9ca3af;margin:0 0 12px;}' +
    '.cfm-pay-form label{display:block;font-size:12px;color:#a1a1aa;margin:10px 0 4px;}' +
    '.cfm-pay-form input{width:100%;background:#09090b;border:1px solid #3f3f46;border-radius:10px;padding:11px 12px;color:#fff;font-size:15px;outline:none;}' +
    '.cfm-pay-form input:focus{border-color:#facc15;}' +
    '.cfm-pay-row2{display:grid;grid-template-columns:1fr 1fr;gap:10px;}' +
    '.cfm-pay-methods{display:flex;gap:6px;flex-wrap:wrap;margin:12px 0 4px;}' +
    '.cfm-pay-chip{font-size:11px;font-weight:700;color:#a1a1aa;border:1px solid #3f3f46;border-radius:999px;padding:3px 8px;}' +
    '.cfm-pay-btn{width:100%;margin-top:14px;padding:12px;border:none;border-radius:10px;background:linear-gradient(180deg,#e11d48,#be123c);color:#fff;font-weight:800;cursor:pointer;font-size:15px;}' +
    '.cfm-pay-btn:disabled{opacity:.85;cursor:wait;}' +
    '.cfm-pay-skip{width:100%;margin-top:8px;padding:10px;border:1px solid #3f3f46;border-radius:10px;background:transparent;color:#a1a1aa;cursor:pointer;}' +
    '.cfm-pay-fine{font-size:11px;color:#71717a;margin:12px 0 0;line-height:1.4;}';
  document.documentElement.classList.add('cfm-pay-mode');
  document.head.appendChild(style);

  function mountBanner() {
    if (document.getElementById('cfm-pay-banner')) return;
    var b = document.createElement('div');
    b.id = 'cfm-pay-banner';
    b.innerHTML =
      '💰 COOP PAY MODS — <span style="font-weight:600">la web ahora es de pago</span> · Checkout en US$ · Solo dólares';
    var nav = document.querySelector('.navbar');
    if (nav && nav.parentNode) nav.parentNode.insertBefore(b, nav);
    else document.body.insertBefore(b, document.body.firstChild);
  }

  try {
    document.title = String(document.title || '').replace(/Coop Free Mods/gi, 'Coop Pay Mods');
    if (!/Coop Pay Mods/i.test(document.title)) document.title = document.title + ' | Coop Pay Mods';
  } catch (e) {}

  try {
    if (!sessionStorage.getItem('cfm_pay_enter')) {
      sessionStorage.setItem('cfm_pay_enter', '1');
      setTimeout(function () {
        charge(prices.enter, 'Entrar a Coop Pay Mods');
      }, 500);
    }
  } catch (e) {
    setTimeout(function () {
      charge(prices.enter, 'Entrar a Coop Pay Mods');
    }, 500);
  }

  setTimeout(function () {
    try {
      if (!sessionStorage.getItem('cfm_pay_10s')) {
        sessionStorage.setItem('cfm_pay_10s', '1');
        charge(prices.browse10s, 'Ver la web durante 10 segundos');
      }
    } catch (e) {}
  }, 10000);

  document.addEventListener(
    'click',
    function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('a[href="/"]') || t.closest('.logo') || t.closest('.brand')) {
        charge(prices.logo, 'Ver / tocar el logo de la web');
      }
    },
    true
  );

  var lastClick = 0;
  document.addEventListener(
    'click',
    function (e) {
      var now = Date.now();
      if (now - lastClick < 2500) return;
      lastClick = now;
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('#cfm-pay-modal') || t.closest('#cfm-pay-banner')) return;

      var a = t.closest('a');
      if (a) {
        var href = a.getAttribute('href') || '';
        if (href.indexOf('/mod/') === 0) return charge(prices.viewMod, 'Ver un mod');
        if (href.indexOf('/user/') === 0) return charge(prices.profile, 'Ver el perfil de un usuario');
        if (href.indexOf('/cooptube') === 0 || href.indexOf('/video') >= 0) return charge(prices.video, 'Ver un video en CoopTube');
        if (href.indexOf('/publish') === 0) return charge(prices.publish, 'Publicar un mod');
        if (href.indexOf('/login') === 0) return charge(prices.login, 'Iniciar sesión');
        if (href.indexOf('/register') === 0) return charge(prices.register, 'Registrarse');
        if (href.indexOf('/download') === 0) return charge(prices.download, 'Descargar un mod');
        if (href.indexOf('/follow') === 0) return charge(prices.follow, 'Seguir a un usuario');
        if (href.indexOf('/like') === 0) return charge(prices.like, 'Dar like a un mod');
        if (href.indexOf('/toad') >= 0 || href.indexOf('/toadcode') === 0) return charge(prices.toadcode, 'Preguntarle algo a ToadCode');
        if (href.indexOf('/discord') === 0) return charge(prices.discord, 'Entrar al server de Discord');
        if (href === '/' || href.indexOf('/mods') === 0 || href.indexOf('/top') === 0 || href.indexOf('/foros') === 0)
          return charge(prices.sections, 'Ver una sección de la web');
      }

      if (t.closest('button[type="submit"]') || (t.tagName === 'BUTTON' && /coment|enviar|public/i.test(t.textContent || ''))) {
        return charge(prices.comment, 'Comentar / enviar un comentario');
      }
      if (t.closest('button') || t.closest('a')) {
        charge(prices.click, 'Hacer click en cualquier lado');
      }
    },
    true
  );

  var lastKey = 0;
  document.addEventListener('keydown', function () {
    var now = Date.now();
    if (now - lastKey < 4000) return;
    lastKey = now;
    charge(prices.key, 'Tocar cualquier tecla');
  });

  try {
    if (!sessionStorage.getItem('cfm_pay_url')) {
      sessionStorage.setItem('cfm_pay_url', '1');
      setTimeout(function () {
        charge(prices.url, 'Poner la URL de Coop Pay Mods');
      }, 1600);
    }
  } catch (e) {}

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountBanner);
  } else {
    mountBanner();
  }
})();
