/* LIGHT VISUAL Store — interactions */
(function () {
  'use strict';

  var PROMO_CODE = String.fromCharCode(110, 111, 118, 121, 115, 108, 97, 121);
  var STORAGE_KEY = 'lv_store_promo';
  var LINKS = {
    telegram: 'https://t.me/keyraft',
    setupExe: 'https://github.com/light-visual/nimbus-site/releases/download/v1.3.30/LightVisualLauncher-Setup-1.3.30.exe',
    setupZip: 'https://github.com/light-visual/nimbus-site/releases/download/v1.3.30/LightVisualLauncher-Setup-1.3.30.zip',
    portable: 'https://github.com/light-visual/nimbus-site/releases/download/v1.3.30/LightVisualLauncher-1.3.30-win32-x64.zip'
  };

  function $(id) { return document.getElementById(id); }

  function storageGet() {
    try { return sessionStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }

  function storageSet(value) {
    try {
      if (value) sessionStorage.setItem(STORAGE_KEY, value);
      else sessionStorage.removeItem(STORAGE_KEY);
    } catch (e) { /* private mode */ }
  }

  /* ---------------------------------------------------------------- toast */
  var toastTimer = null;

  function showToast(message, type) {
    var toast = $('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.className = 'toast ' + (type || 'success');
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.hidden = true; }, 4200);
  }

  /* ---------------------------------------------------------------- reveal */
  function initReveal() {
    var items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('visible'); });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { observer.observe(el); });
  }

  /* ---------------------------------------------------------------- nav */
  function initNav() {
    var nav = document.querySelector('.nav');
    var toggle = $('nav-toggle');
    var menu = $('mobile-menu');

    function onScroll() {
      if (!nav) return;
      nav.classList.toggle('scrolled', window.scrollY > 8);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (!toggle || !menu) return;

    function closeMenu() {
      menu.classList.remove('open');
      menu.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
    }

    toggle.addEventListener('click', function () {
      var open = menu.hidden;
      menu.hidden = !open;
      menu.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    menu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 760) closeMenu();
    });
  }

  /* ---------------------------------------------------------------- promo */
  function initPromo() {
    var input = $('promo');
    var applyBtn = $('apply-promo');
    var result = $('promo-result');
    var buyBtn = $('buy-premium');
    var price = $('premium-price');
    var oldPrice = $('premium-old');
    var period = $('premium-period');
    var section = $('promo-section');
    var note = $('premium-note');
    var downloads = $('download-links');

    if (!input || !applyBtn || !buyBtn) return;

    var applied = false;

    function setPaid() {
      applied = false;
      storageSet(null);
      if (price) price.textContent = '$3';
      if (oldPrice) oldPrice.hidden = true;
      if (period) period.textContent = 'разово';
      if (section) section.classList.remove('applied');
      if (downloads) downloads.hidden = true;
      input.placeholder = 'Введите промокод';
      if (note) note.textContent = 'Оплата и выдача установщика — в Telegram @keyraft.';
      if (result) {
        result.className = '';
        result.textContent = '';
      }
      buyBtn.textContent = 'Купить за $3';
      buyBtn.href = LINKS.telegram;
      buyBtn.target = '_blank';
      buyBtn.rel = 'noopener';
      buyBtn.classList.remove('promo-active');
    }

    function setFree(silent) {
      applied = true;
      storageSet('applied');
      if (price) price.textContent = '$0';
      if (oldPrice) oldPrice.hidden = false;
      if (period) period.textContent = 'по промокоду';
      if (section) section.classList.add('applied');
      if (downloads) downloads.hidden = false;
      if (note) note.textContent = 'Промокод применён: Premium бесплатно. Выберите сборку ниже.';
      buyBtn.textContent = 'Скачать бесплатно';
      buyBtn.href = LINKS.setupExe;
      buyBtn.target = '_blank';
      buyBtn.rel = 'noopener';
      buyBtn.classList.add('promo-active');
      if (result) {
        result.className = 'promo-ok';
        result.textContent = '✓ Промокод применён — Premium бесплатно';
      }
      input.value = '';
      input.placeholder = 'Промокод применён';
      if (!silent) showToast('Промокод применён: Premium бесплатно.', 'success');
    }

    function apply(code, silent) {
      var value = String(code || '').trim().toLowerCase();
      if (!value) {
        if (applied) {
          if (result) {
            result.className = 'promo-ok';
            result.textContent = '✓ Промокод уже применён';
          }
          return true;
        }
        if (result) {
          result.className = 'promo-err';
          result.textContent = 'Введите промокод.';
        }
        return false;
      }
      if (value === PROMO_CODE) {
        setFree(silent);
        return true;
      }
      setPaid();
      if (result) {
        result.className = 'promo-err';
        result.textContent = '✗ Неверный промокод';
      }
      if (!silent) showToast('Такого промокода нет. Проверьте написание.', 'error');
      return false;
    }

    applyBtn.addEventListener('click', function () { apply(input.value, false); });

    input.addEventListener('keydown', function (event) {
      if (event.key === 'Enter') {
        event.preventDefault();
        apply(input.value, false);
      }
    });

    input.addEventListener('input', function () {
      if (applied && input.value.trim().toLowerCase() !== PROMO_CODE) setPaid();
    });

    buyBtn.addEventListener('click', function () {
      if (!applied) return;
      // the anchor already points at the installer and opens in a new tab
      showToast('Загрузка установщика Light Visual…', 'success');
    });

    if (storageGet() === 'applied') {
      setFree(true);
    } else {
      setPaid();
    }
  }

  /* ---------------------------------------------------------------- copy */
  function initCopy() {
    document.querySelectorAll('[data-copy]').forEach(function (button) {
      button.addEventListener('click', function () {
        var text = button.getAttribute('data-copy') || '';
        function done() { showToast('Промокод ' + text + ' скопирован.', 'success'); }

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done); });
        } else {
          fallbackCopy(text, done);
        }
      });
    });
  }

  function fallbackCopy(text, done) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try { document.execCommand('copy'); done(); } catch (e) { showToast('Не удалось скопировать. Промокод: ' + text, 'error'); }
    document.body.removeChild(area);
  }

  /* ---------------------------------------------------------------- misc */
  function initMisc() {
    var year = $('year');
    if (year) year.textContent = String(new Date().getFullYear());

    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
      anchor.addEventListener('click', function () {
        var id = anchor.getAttribute('href');
        if (!id || id === '#') return;
        var target = document.querySelector(id);
        if (!target) return;
        // native smooth scrolling handles the motion, this only keeps focus tidy
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initReveal();
    initNav();
    initPromo();
    initCopy();
    initMisc();
  });
})();
