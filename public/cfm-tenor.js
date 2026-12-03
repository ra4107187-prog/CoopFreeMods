/**
 * Coop Free Mods — GIFs de Tenor en comentarios
 * Inserta [gif:URL] en el textarea más cercano.
 */
(function () {
  'use strict';
  if (window.__cfmTenorLoaded) return;
  window.__cfmTenorLoaded = true;

  var modal = null;
  var grid = null;
  var input = null;
  var targetTa = null;
  var timer = null;

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }

  function ensureModal() {
    if (modal) return modal;
    modal = el('div', 'cfm-tenor-modal');
    modal.hidden = true;
    modal.innerHTML =
      '<div class="cfm-tenor-panel" role="dialog" aria-label="Buscar GIF">' +
      '<div class="cfm-tenor-head">' +
      '<strong>GIF (GIPHY)</strong>' +
      '<button type="button" class="cfm-tenor-close" aria-label="Cerrar">✕</button>' +
      '</div>' +
      '<input type="search" class="cfm-tenor-q" placeholder="Buscar GIFs… mario, lol, yes…" autocomplete="off">' +
      '<div class="cfm-tenor-grid"></div>' +
      '<p class="cfm-tenor-foot">Powered by GIPHY · también podés pegar un link de GIPHY/Tenor en el comentario</p>' +
      '</div>';
    document.body.appendChild(modal);
    grid = modal.querySelector('.cfm-tenor-grid');
    input = modal.querySelector('.cfm-tenor-q');
    modal.querySelector('.cfm-tenor-close').onclick = close;
    modal.addEventListener('click', function (e) {
      if (e.target === modal) close();
    });
    input.addEventListener('input', function () {
      clearTimeout(timer);
      timer = setTimeout(function () { search(input.value.trim()); }, 320);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal && !modal.hidden) close();
    });
    return modal;
  }

  function open(ta) {
    targetTa = ta;
    ensureModal();
    modal.hidden = false;
    input.value = '';
    grid.innerHTML = '<p class="cfm-tenor-hint">Escribí algo para buscar</p>';
    setTimeout(function () { input.focus(); }, 50);
    search('mario');
  }

  function close() {
    if (modal) modal.hidden = true;
    targetTa = null;
  }

  function insertGif(url) {
    if (!targetTa || !url) return;
    var tag = '[gif:' + url + ']';
    var start = targetTa.selectionStart != null ? targetTa.selectionStart : targetTa.value.length;
    var end = targetTa.selectionEnd != null ? targetTa.selectionEnd : start;
    var v = targetTa.value || '';
    var padL = start > 0 && v[start - 1] !== '\n' && v[start - 1] !== ' ' ? ' ' : '';
    var padR = end < v.length && v[end] !== '\n' && v[end] !== ' ' ? ' ' : '';
    targetTa.value = v.slice(0, start) + padL + tag + padR + v.slice(end);
    try {
      targetTa.dispatchEvent(new Event('input', { bubbles: true }));
    } catch (e) {}
    targetTa.focus();
    close();
  }

  function search(q) {
    if (!grid) return;
    if (!q) {
      grid.innerHTML = '<p class="cfm-tenor-hint">Escribí algo para buscar</p>';
      return;
    }
    grid.innerHTML = '<p class="cfm-tenor-hint">Buscando…</p>';
    fetch('/api/gifs?q=' + encodeURIComponent(q) + '&limit=24', { credentials: 'same-origin' })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        var results = (data && data.results) || [];
        if (!results.length) {
          grid.innerHTML = '<p class="cfm-tenor-hint">' +
            (data && data.error ? escapeHtml(data.error) : 'Sin resultados') + '</p>';
          return;
        }
        grid.innerHTML = '';
        results.forEach(function (item) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'cfm-tenor-item';
          btn.title = item.title || 'GIF';
          var img = document.createElement('img');
          img.src = item.preview || item.url;
          img.alt = item.title || 'GIF';
          img.loading = 'lazy';
          btn.appendChild(img);
          btn.onclick = function () { insertGif(item.url || item.preview); };
          grid.appendChild(btn);
        });
      })
      .catch(function () {
        grid.innerHTML = '<p class="cfm-tenor-hint">Error al buscar. Revisá GIPHY_API_KEY en Vercel o pegá un link de GIPHY.</p>';
      });
  }

  function escapeHtml(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function enhance() {
    var areas = document.querySelectorAll('textarea[name="ctext"], textarea[name="texto"]');
    areas.forEach(function (ta) {
      if (ta.dataset.cfmGif === '1') return;
      // no en biografías largas de perfil si el form no es comentario
      var form = ta.closest('form');
      if (!form) return;
      var action = (form.getAttribute('action') || '').toLowerCase();
      var isComment =
        action.indexOf('/comment') !== -1 ||
        action.indexOf('/reply') !== -1 ||
        action.indexOf('/foros') !== -1 ||
        action.indexOf('/cooptube') !== -1 ||
        action.indexOf('/mensajes') !== -1 ||
        action.indexOf('/chat') !== -1 ||
        (ta.getAttribute('placeholder') || '').toLowerCase().indexOf('coment') !== -1 ||
        (ta.getAttribute('placeholder') || '').toLowerCase().indexOf('responder') !== -1 ||
        (ta.getAttribute('placeholder') || '').toLowerCase().indexOf('mensaje') !== -1;
      if (!isComment && ta.name === 'texto' && ta.maxLength && Number(ta.maxLength) <= 500 && action.indexOf('bio') !== -1) {
        return;
      }
      if (!isComment && ta.name === 'descripcion') return;
      if (!isComment && action.indexOf('/publicar') !== -1) return;
      if (!isComment && action.indexOf('/edit') !== -1 && ta.name === 'descripcion') return;

      ta.dataset.cfmGif = '1';
      var bar = el('div', 'cfm-gif-bar');
      var btn = el('button', 'cfm-gif-btn');
      btn.type = 'button';
      btn.textContent = 'GIF';
      btn.title = 'Buscar GIF en GIPHY';
      btn.onclick = function (e) {
        e.preventDefault();
        open(ta);
      };
      bar.appendChild(btn);
      if (ta.nextSibling) ta.parentNode.insertBefore(bar, ta.nextSibling);
      else ta.parentNode.appendChild(bar);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', enhance);
  } else {
    enhance();
  }
  // por si hay comments cargados tarde
  setTimeout(enhance, 800);
})();
