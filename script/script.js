/* ==========================================================================
   Estética Jaz — interacciones
   - WhatsApp (links + formulario)
   - Nav con fondo al hacer scroll + menú móvil
   - Scroll reveal (IntersectionObserver) con fallback de seguridad
   - Comparador antes/después
   - Filtro de tratamientos
   - Acordeón de preguntas frecuentes
   ========================================================================== */
(function () {
  'use strict';

  var WA_NUMBER = '5491163602233';
  var WA = 'https://wa.me/' + WA_NUMBER;
  function waMsg(text) { return WA + '?text=' + encodeURIComponent(text); }

  /* ---- enlaces de WhatsApp con mensaje --------------------------------- */
  function buildWhatsAppLinks() {
    document.querySelectorAll('[data-wa]').forEach(function (el) {
      el.setAttribute('href', waMsg(el.getAttribute('data-wa')));
    });
  }

  /* ---- nav: fondo al scrollear ----------------------------------------- */
  function setupNav() {
    var nav = document.getElementById('nav');
    if (!nav) return;
    function onScroll() {
      nav.classList.toggle('scrolled', window.scrollY > 40);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---- menú móvil ------------------------------------------------------- */
  function setupMobileMenu() {
    var menu = document.getElementById('mobileMenu');
    var openBtn = document.getElementById('burger');
    var closeBtn = document.getElementById('mmClose');
    if (!menu) return;
    function open() { menu.classList.add('open'); }
    function close() { menu.classList.remove('open'); }
    if (openBtn) openBtn.addEventListener('click', open);
    if (closeBtn) closeBtn.addEventListener('click', close);
    menu.querySelectorAll('a.mm-link, .btn').forEach(function (a) {
      a.addEventListener('click', close);
    });
  }

  /* ---- scroll reveal ---------------------------------------------------- */
  function setupReveal() {
    var els = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
    if (!els.length) return;

    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) {
      els.forEach(function (e) { e.classList.add('in'); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          var el = en.target;
          var d = parseInt(el.getAttribute('data-reveal-delay') || '0', 10);
          el.style.transitionDelay = d + 'ms';
          el.classList.add('in');
          io.unobserve(el);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });

    var vh = window.innerHeight || 800;
    els.forEach(function (e) {
      // lo que ya está dentro de la primera pantalla y media aparece de una;
      // el resto aparece al hacer scroll.
      if (e.getBoundingClientRect().top < vh * 1.4) e.classList.add('in');
      else io.observe(e);
    });

    // red de seguridad: nada puede quedar invisible para siempre
    setTimeout(function () {
      els.forEach(function (e) { e.classList.add('in'); });
    }, 2500);
  }

  /* ---- comparador antes / después -------------------------------------- */
  function setupSlider() {
    var c = document.getElementById('ba');
    if (!c) return;
    var clip = document.getElementById('baBefore');
    var img = document.getElementById('baBeforeImg');
    var handle = document.getElementById('baHandle');
    var dragging = false;

    function sizeInner() { if (img) img.style.width = c.clientWidth + 'px'; }
    function setPct(clientX) {
      var r = c.getBoundingClientRect();
      var p = (clientX - r.left) / r.width;
      p = Math.max(0, Math.min(1, p));
      var pct = (p * 100).toFixed(1) + '%';
      clip.style.width = pct;
      handle.style.left = pct;
    }

    sizeInner();
    // El contenedor puede reportar ancho 0 en DOMContentLoaded (layout/imágenes
    // aún sin asentar). Re-medir cuando todo esté listo para que el panel
    // "Antes" nunca quede en blanco.
    window.addEventListener('load', sizeInner);
    window.addEventListener('resize', sizeInner);
    if (img) img.addEventListener('load', sizeInner);
    if ('ResizeObserver' in window) new ResizeObserver(sizeInner).observe(c);
    requestAnimationFrame(sizeInner);
    c.addEventListener('pointerdown', function (e) { e.preventDefault(); dragging = true; try { c.setPointerCapture(e.pointerId); } catch (_) {} setPct(e.clientX); });
    c.addEventListener('pointermove', function (e) { if (dragging) setPct(e.clientX); });
    window.addEventListener('pointermove', function (e) { if (dragging) setPct(e.clientX); });
    window.addEventListener('pointerup', function () { dragging = false; });
    c.addEventListener('pointercancel', function () { dragging = false; });
  }

  /* ---- filtro de tratamientos ------------------------------------------ */
  function setupFilters() {
    var tabs = document.querySelectorAll('[data-filter]');
    var cards = document.querySelectorAll('[data-card-cat]');
    if (!tabs.length) return;
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var cat = tab.getAttribute('data-filter');
        cards.forEach(function (card) {
          var show = cat === 'todos' || card.getAttribute('data-card-cat') === cat;
          card.style.display = show ? 'flex' : 'none';
        });
        tabs.forEach(function (t) { t.classList.toggle('active', t === tab); });
      });
    });
  }

  /* ---- acordeón FAQ ----------------------------------------------------- */
  function setupFaq() {
    document.querySelectorAll('.faq-q').forEach(function (btn) {
      btn.addEventListener('click', function () {
        btn.parentElement.classList.toggle('open');
      });
    });
  }

  /* ---- formulario -> WhatsApp ------------------------------------------ */
  function setupForm() {
    var form = document.getElementById('reservaForm');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      function val(id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; }
      var name = val('fName'), phone = val('fPhone'), treat = val('fTreat'), extra = val('fMsg');
      var t = 'Hola Estética Jaz \uD83D\uDC4B Quisiera reservar un turno.';
      if (name) t += '\n\nNombre: ' + name;
      if (treat) t += '\nTratamiento: ' + treat;
      if (phone) t += '\nContacto: ' + phone;
      if (extra) t += '\nMensaje: ' + extra;
      window.open(waMsg(t), '_blank');
    });
  }

  /* ---- init ------------------------------------------------------------- */
  function init() {
    buildWhatsAppLinks();
    setupNav();
    setupMobileMenu();
    setupReveal();
    setupSlider();
    setupFilters();
    setupFaq();
    setupForm();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
