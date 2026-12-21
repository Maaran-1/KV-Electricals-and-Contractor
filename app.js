(() => {
  'use strict';

  const CONFIG = {
    whatsappNumber: '919791424522',
    langStorageKey: 'kv_lang',
    hireShownKey: 'hirePopShown',
    hireDelayMs: 8000
  };

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ════════════════════════════
  // PRELOADER (dismiss promptly)
  // ════════════════════════════
  function hidePreloader() {
    const pl = document.getElementById('preloader');
    if (!pl || pl.classList.contains('done')) return;
    pl.classList.add('done');
    syncBodyLock();
  }
  if (document.readyState === 'complete') {
    setTimeout(hidePreloader, 250);
  } else {
    window.addEventListener('load', () => setTimeout(hidePreloader, 250), { once: true });
    // Safety fallback in case a third-party iframe/font stalls load
    setTimeout(hidePreloader, 2500);
  }

  // ════════════════════════════
  // TOAST NOTIFICATIONS
  // ════════════════════════════
  function ensureToastWrap() {
    let wrap = document.getElementById('kvToastWrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'kvToastWrap';
      wrap.className = 'kv-toast-wrap';
      wrap.setAttribute('aria-live', 'polite');
      wrap.setAttribute('role', 'status');
      document.body.appendChild(wrap);
    }
    return wrap;
  }

  function showToast(message, type = 'success', duration = 4200) {
    const wrap = ensureToastWrap();
    const el = document.createElement('div');
    el.className = `kv-toast${type === 'error' ? ' error' : ''}`;
    el.textContent = `${type === 'error' ? '⚠️ ' : '✅ '}${message}`;
    wrap.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(() => {
      el.classList.remove('show');
      setTimeout(() => el.remove(), 300);
    }, duration);
  }

  // ════════════════════════════
  // HERO CANVAS (paused when hidden/offscreen/reduced-motion)
  // ════════════════════════════
  (function initHeroCanvas() {
    const c = document.getElementById('hero-canvas');
    const hero = document.getElementById('hero');
    if (!c || !hero) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;

    let W = 0, H = 0, pts = [], GRID = 70;
    let rafId = null;
    let inView = true;
    let pageVisible = !document.hidden;

    function makePts() {
      pts = [];
      const cols = Math.floor(W / GRID) + 2;
      const rows = Math.floor(H / GRID) + 2;
      for (let r = 0; r < rows; r++) {
        for (let col = 0; col < cols; col++) {
          pts.push({
            x: col * GRID + (Math.random() - 0.5) * 10,
            y: r * GRID + (Math.random() - 0.5) * 10,
            vx: (Math.random() - 0.5) * 0.25,
            vy: (Math.random() - 0.5) * 0.25,
            a: Math.random() * 0.4 + 0.05,
            r: Math.random() * 1.5 + 0.4
          });
        }
      }
    }

    function drawFrame() {
      ctx.clearRect(0, 0, W, H);
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const dx = pts[i].x - pts[j].x;
          const dy = pts[i].y - pts[j].y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < GRID * 1.6) {
            const a = (1 - d / (GRID * 1.6)) * 0.12;
            ctx.beginPath();
            ctx.strokeStyle = `rgba(37,99,235,${a})`;
            ctx.lineWidth = 0.7;
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.stroke();
          }
        }
      }
      pts.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(96,165,250,${p.a})`;
        ctx.fill();
        if (!prefersReducedMotion) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < -20) p.x = W + 20;
          if (p.x > W + 20) p.x = -20;
          if (p.y < -20) p.y = H + 20;
          if (p.y > H + 20) p.y = -20;
        }
      });
    }

    function loop() {
      if (!inView || !pageVisible || prefersReducedMotion) {
        rafId = null;
        return;
      }
      drawFrame();
      rafId = requestAnimationFrame(loop);
    }

    function start() {
      if (!rafId && inView && pageVisible && !prefersReducedMotion) {
        rafId = requestAnimationFrame(loop);
      }
    }

    function resize() {
      W = c.width = c.offsetWidth;
      H = c.height = c.offsetHeight;
      makePts();
      drawFrame();
    }

    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', () => {
      pageVisible = !document.hidden;
      if (pageVisible) start();
    });

    if ('IntersectionObserver' in window) {
      const heroObserver = new IntersectionObserver(entries => {
        inView = entries[0]?.isIntersecting ?? true;
        if (inView) start();
      }, { threshold: 0 });
      heroObserver.observe(hero);
    }

    resize();
    start();
  })();

  // ════════════════════════════
  // NAVBAR (dynamic offset so it never covers #ann)
  // ════════════════════════════
  const annEl = document.getElementById('ann');
  const nav = document.getElementById('nav');
  function updateNavOffset() {
    if (!nav) return;
    const annH = annEl ? annEl.offsetHeight : 0;
    const topPx = Math.max(0, annH - window.scrollY);
    nav.style.top = `${topPx}px`;
    nav.classList.toggle('scrolled', window.scrollY > annH + 10);
    const ribbon = document.getElementById('hiringRibbon');
    if (ribbon && ribbon.offsetHeight > 0) {
      document.documentElement.style.setProperty('--ribbon-h', `${ribbon.offsetHeight}px`);
    }
  }
  window.addEventListener('scroll', updateNavOffset, { passive: true });
  window.addEventListener('resize', updateNavOffset, { passive: true });
  updateNavOffset();

  // ════════════════════════════
  // ACTIVE NAV LINK HIGHLIGHT
  // ════════════════════════════
  const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const sectionIds = [...new Set(navLinks.map(a => a.getAttribute('href').slice(1)))];
  if ('IntersectionObserver' in window && sectionIds.length) {
    const navObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        navLinks.forEach(a => {
          a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
        });
      });
    }, { rootMargin: '-40% 0px -50% 0px', threshold: 0 });
    sectionIds.forEach(id => {
      const el = document.getElementById(id);
      if (el) navObserver.observe(el);
    });
  }

  // ════════════════════════════
  // LANGUAGE (persisted in localStorage)
  // ════════════════════════════
  let lang = 'ta';
  function getSavedLang() {
    try {
      const saved = localStorage.getItem(CONFIG.langStorageKey);
      return saved === 'en' || saved === 'ta' ? saved : 'ta';
    } catch {
      return 'ta';
    }
  }
  function saveLang(l) {
    try {
      localStorage.setItem(CONFIG.langStorageKey, l);
    } catch {
      // ignore storage errors
    }
  }
  function setLang(l, e) {
    if (e) e.stopPropagation();
    lang = l === 'en' ? 'en' : 'ta';
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('lang', lang);
    document.getElementById('btn-ta')?.classList.toggle('on', lang === 'ta');
    document.getElementById('btn-en')?.classList.toggle('on', lang === 'en');
    saveLang(lang);
    updateNavOffset();
  }
  setLang(getSavedLang());

  // ════════════════════════════
  // SCROLL REVEAL
  // ════════════════════════════
  const revealEls = document.querySelectorAll('.rv,.rv-l,.rv-r');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(el => el.classList.add('in'));
  } else {
    const ro = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          ro.unobserve(e.target);
        }
      });
    }, { threshold: 0.1 });
    revealEls.forEach(el => ro.observe(el));
  }

  // ════════════════════════════
  // COUNTERS
  // ════════════════════════════
  const counterEls = document.querySelectorAll('[data-target]');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    counterEls.forEach(el => {
      el.textContent = el.dataset.target + (el.dataset.suffix || '+');
    });
  } else {
    const co = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target;
        const target = +el.dataset.target;
        const suf = el.dataset.suffix || '+';
        let n = 0;
        const step = target / 70;
        const tmr = setInterval(() => {
          n += step;
          if (n >= target) {
            el.textContent = target + suf;
            clearInterval(tmr);
          } else {
            el.textContent = Math.floor(n) + suf;
          }
        }, 20);
        co.unobserve(el);
      });
    }, { threshold: 0.5 });
    counterEls.forEach(el => co.observe(el));
  }

  // ════════════════════════════
  // PROJECT FILTER
  // ════════════════════════════
  function filterP(cat, btn) {
    document.querySelectorAll('.ptab').forEach(t => t.classList.remove('on'));
    if (btn) btn.classList.add('on');
    document.querySelectorAll('.pc').forEach(c => {
      const match = cat === 'all' || c.dataset.cat === cat;
      c.style.opacity = match ? '1' : '0.2';
      c.style.transform = match ? '' : 'scale(.96)';
      c.style.transition = 'all .35s';
    });
  }

  // ════════════════════════════
  // SERVICES BENTO -> CONTACT FORM
  // ════════════════════════════
  const serviceMap = {
    'bc-1': 'House Wiring',
    'bc-2': 'Solar Installation',
    'bc-3': 'Industrial Electrical Works',
    'bc-4': 'Commercial Electrical Works',
    'bc-5': 'Smart Home Automation',
    'bc-6': 'Generator Wiring',
    'bc-7': 'EB Connection',
    'bc-8': 'Panel Board Installation',
    'bc-9': 'CCTV Installation',
    'bc-10': 'Earthing Solutions',
    'bc-11': 'Electrical Maintenance',
    'bc-12': 'Other',
    'bc-13': 'Cable Laying'
  };
  document.querySelectorAll('.bento .bc').forEach(card => {
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    const go = () => {
      const key = Array.from(card.classList).find(c => serviceMap[c]);
      const sel = document.getElementById('cf-service');
      if (key && sel) sel.value = serviceMap[key];
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    };
    card.addEventListener('click', go);
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        go();
      }
    });
  });

  // ════════════════════════════
  // SCROLL LOCK, DIALOGS & FOCUS TRAP
  // ════════════════════════════
  let lastFocused = null;

  function getActiveOverlay() {
    const hire = document.getElementById('hirePopOv');
    if (hire?.classList.contains('open')) return hire;
    const pop = document.getElementById('popOv');
    if (pop?.classList.contains('open')) return pop;
    return null;
  }

  function syncBodyLock() {
    const mobOpen = document.getElementById('mobMenu')?.classList.contains('open');
    const anyOpen = mobOpen || Boolean(getActiveOverlay());
    document.body.style.overflow = anyOpen ? 'hidden' : '';
    document.body.classList.toggle('popup-open', anyOpen);
    const ham = document.getElementById('ham');
    if (ham) ham.setAttribute('aria-expanded', String(Boolean(mobOpen)));
  }

  function focusFirst(container) {
    const focusable = container?.querySelector(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    focusable?.focus();
  }

  function openDialog(id) {
    const ov = document.getElementById(id);
    if (!ov) return;
    lastFocused = document.activeElement;
    ov.classList.add('open');
    syncBodyLock();
    focusFirst(ov);
  }

  function closeDialog(id, e) {
    const ov = document.getElementById(id);
    if (!ov) return;
    if (!e || e.target === ov) {
      ov.classList.remove('open');
      syncBodyLock();
      if (!getActiveOverlay() && lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
        lastFocused = null;
      }
    }
  }

  function toggleMob() {
    const mob = document.getElementById('mobMenu');
    if (!mob) return;
    const willOpen = !mob.classList.contains('open');
    mob.classList.toggle('open', willOpen);
    syncBodyLock();
    if (willOpen) focusFirst(mob);
  }

  function openPop() { openDialog('popOv'); }
  function closePop(e) { closeDialog('popOv', e); }
  function openHirePop() { openDialog('hirePopOv'); }
  function closeHirePop(e) { closeDialog('hirePopOv', e); }

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      const active = getActiveOverlay();
      if (active) {
        closeDialog(active.id);
        return;
      }
      const mob = document.getElementById('mobMenu');
      if (mob?.classList.contains('open')) {
        mob.classList.remove('open');
        syncBodyLock();
      }
      return;
    }

    if (e.key === 'Tab') {
      const active = getActiveOverlay();
      if (!active) return;
      const items = Array.from(active.querySelectorAll(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )).filter(el => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // ════════════════════════════
  // FORM VALIDATION & WHATSAPP SUBMISSION
  // ════════════════════════════
  function isValidPhone(val) {
    const digits = val.replace(/\D/g, '');
    return digits.length === 10 || (digits.length === 12 && digits.startsWith('91')) || (digits.length === 11 && digits.startsWith('0'));
  }

  function setFieldError(inputId, msg) {
    const input = document.getElementById(inputId);
    const err = document.getElementById(`${inputId}-err`);
    if (input) input.classList.toggle('invalid', Boolean(msg));
    if (err) {
      err.textContent = msg || '';
      err.classList.toggle('show', Boolean(msg));
    }
    return !msg;
  }

  function clearErrorOnInput(id) {
    const el = document.getElementById(id);
    if (!el) return;
    const evt = el.tagName === 'SELECT' ? 'change' : 'input';
    el.addEventListener(evt, () => setFieldError(id, ''));
  }
  ['cf-name', 'cf-phone', 'cf-service', 'pop-name', 'pop-phone'].forEach(clearErrorOnInput);

  function submitQuote(e) {
    if (e) e.preventDefault();
    const name = document.getElementById('cf-name').value.trim();
    const phone = document.getElementById('cf-phone').value.trim();
    const email = document.getElementById('cf-email').value.trim();
    const service = document.getElementById('cf-service').value;
    const loc = document.getElementById('cf-location').value.trim();
    const msg = document.getElementById('cf-msg').value.trim();

    let ok = true;
    ok = setFieldError('cf-name', name ? '' : (lang === 'ta' ? 'பெயரை உள்ளிடவும்.' : 'Please enter your name.')) && ok;
    ok = setFieldError('cf-phone', isValidPhone(phone) ? '' : (lang === 'ta' ? 'சரியான 10 இலக்க தொலைபேசி எண்ணை உள்ளிடவும்.' : 'Enter a valid 10-digit phone number.')) && ok;
    ok = setFieldError('cf-service', service ? '' : (lang === 'ta' ? 'சேவையை தேர்வு செய்யவும்.' : 'Please select a service.')) && ok;

    if (!ok) {
      showToast(lang === 'ta' ? 'தயவுசெய்து தேவையான விவரங்களை சரிபார்க்கவும்.' : 'Please check the highlighted fields.', 'error');
      return;
    }

    const text = encodeURIComponent(
`*NEW QUOTE REQUEST*
==================
*Name:* ${name}
*Phone:* ${phone}
*Email:* ${email || '—'}
*Service:* ${service}
*Location:* ${loc || '—'}
*Details:* ${msg || '—'}

_From: KV Electricals Website Contact Form_`
    );

    window.open(`https://wa.me/${CONFIG.whatsappNumber}?text=${text}`, '_blank', 'noopener,noreferrer');
    showToast(
      lang === 'ta'
        ? `நன்றி ${name}! உங்கள் கோரிக்கை WhatsApp மூலம் அனுப்ப தயாராக உள்ளது.`
        : `Thank you ${name}! Your quote request is ready to be sent via WhatsApp.`
    );
    document.getElementById('contactForm')?.reset();
  }

  function submitPop(e) {
    if (e) e.preventDefault();
    const name = document.getElementById('pop-name').value.trim();
    const phone = document.getElementById('pop-phone').value.trim();
    const service = document.getElementById('pop-service').value;

    let ok = true;
    ok = setFieldError('pop-name', name ? '' : (lang === 'ta' ? 'பெயரை உள்ளிடவும்.' : 'Please enter your name.')) && ok;
    ok = setFieldError('pop-phone', isValidPhone(phone) ? '' : (lang === 'ta' ? 'சரியான 10 இலக்க தொலைபேசி எண்ணை உள்ளிடவும்.' : 'Enter a valid 10-digit phone number.')) && ok;

    if (!ok) {
      showToast(lang === 'ta' ? 'தயவுசெய்து தேவையான விவரங்களை சரிபார்க்கவும்.' : 'Please check the highlighted fields.', 'error');
      return;
    }

    const text = encodeURIComponent(
`*CALLBACK REQUEST*
==================
*Name:* ${name}
*Phone:* ${phone}
*Service:* ${service}

_From: KV Electricals Website Callback Popup_`
    );

    window.open(`https://wa.me/${CONFIG.whatsappNumber}?text=${text}`, '_blank', 'noopener,noreferrer');
    closePop();
    document.getElementById('callbackForm')?.reset();
    showToast(
      lang === 'ta'
        ? `நன்றி ${name}! நாங்கள் விரைவில் ${phone} என்ற எண்ணில் தொடர்புகொள்கிறோம்.`
        : `Thank you ${name}! We will call you at ${phone} shortly.`
    );
  }

  // Bind form submit listeners
  document.getElementById('contactForm')?.addEventListener('submit', submitQuote);
  document.getElementById('callbackForm')?.addEventListener('submit', submitPop);

  // ════════════════════════════
  // MAGNETIC BUTTONS (skip on reduced motion / touch)
  // ════════════════════════════
  if (!prefersReducedMotion) {
    document.querySelectorAll('.btn-amber,.btn-blue').forEach(b => {
      b.addEventListener('mousemove', e => {
        const r = b.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.1;
        const y = (e.clientY - r.top - r.height / 2) * 0.1;
        b.style.transform = `translate(${x}px,${y}px) translateY(-3px)`;
      });
      b.addEventListener('mouseleave', () => { b.style.transform = ''; });
    });
  }

  // ════════════════════════════
  // TA-CENTER UTIL
  // ════════════════════════════
  document.querySelectorAll('.ta-center').forEach(el => { el.style.textAlign = 'center'; });

  // ════════════════════════════
  // AUTO HIRING POPUP (once per session, when idle)
  // ════════════════════════════
  try {
    if (!sessionStorage.getItem(CONFIG.hireShownKey)) {
      setTimeout(() => {
        const busy =
          getActiveOverlay() ||
          document.getElementById('mobMenu')?.classList.contains('open');
        if (!busy) {
          openHirePop();
          try { sessionStorage.setItem(CONFIG.hireShownKey, '1'); } catch { /* ignore */ }
        }
      }, CONFIG.hireDelayMs);
    }
  } catch {
    // ignore storage errors
  }

  // Expose handlers used by inline HTML attributes
  window.setLang = setLang;
  window.filterP = filterP;
  window.toggleMob = toggleMob;
  window.openPop = openPop;
  window.closePop = closePop;
  window.openHirePop = openHirePop;
  window.closeHirePop = closeHirePop;
  window.submitQuote = submitQuote;
  window.submitPop = submitPop;
})();
