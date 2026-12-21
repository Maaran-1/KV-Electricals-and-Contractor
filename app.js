(() => {
  'use strict';

  const CONFIG = {
    whatsappNumber: '919791424522',
    email: 'kvelectricals.kvp@gmail.com',
    addressEn: 'K V Electricals Contractor, 11, Ashramam Street, AKS Theatre Road, Kovilpatti – 628502, Thoothukudi District, Tamil Nadu, India',
    addressTa: 'K V Electricals Contractor, 11, ஆஸ்ரமம் தெரு, AKS தியேட்டர் சாலை, கோவில்பட்டி – 628502, தூத்துக்குடி மாவட்டம்',
    langKey: 'kv_lang'
  };

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 'ta';
  let lbIndex = 0;
  let activeServiceKey = null;
  let lastFocused = null;

  // ════════════════════════════
  // SERVICE DETAILS CATALOG (Bilingual)
  // ════════════════════════════
  const SERVICES = {
    'House Wiring': {
      icon: '#i-home',
      tags: ['IS/IEC', 'ISI Cables', '1-Yr Warranty'],
      title: { en: 'House Wiring', ta: 'வீட்டு வயரிங்' },
      sub: { en: 'Safe concealed wiring, rewiring & protection upgrades for homes, apartments & villas.', ta: 'வீடு, அபார்ட்மெண்ட் & வில்லாக்களுக்கான பாதுகாப்பான வயரிங் மற்றும் மறு வயரிங்.' },
      items: {
        en: ['Concealed PVC/FRLS copper wiring with circuit separation', 'MCB, RCCB & surge-protection DB installation', 'AC, geyser, kitchen & inverter dedicated lines', 'Full insulation, polarity & earthing testing on handover'],
        ta: ['FRLS செப்பு கம்பிகள் மூலம் மறைமுக வயரிங்', 'MCB, RCCB & சர்ஜ் பாதுகாப்பு DB நிறுவல்', 'AC, கீசர், சமையலறை & இன்வெர்ட்டர் தனி லைன்கள்', 'முழுமையான பாதுகாப்பு மற்றும் எர்திங் சோதனை']
      }
    },
    'Smart Home Automation': {
      icon: '#i-cpu',
      tags: ['App & Voice', 'Retrofit Ready'],
      title: { en: 'Smart Home Automation', ta: 'ஸ்மார்ட் ஹோம் ஆட்டோமேஷன்' },
      sub: { en: 'Modern app and voice-controlled lighting, climate, curtains & security.', ta: 'ஆப் மற்றும் குரல் கட்டுப்பாட்டில் விளக்குகள், திரைச்சீலைகள் & பாதுகாப்பு.' },
      items: {
        en: ['Wi-Fi / Zigbee smart touch switches & dimmers', 'Mood lighting scenes & scheduled energy automation', 'Alexa / Google Home voice integration', 'Smart door locks, motion sensors & video doorbells'],
        ta: ['Wi-Fi / Zigbee ஸ்மார்ட் சுவிட்சுகள் & டிம்மர்கள்', 'ஆட்டோமேஷன் காட்சிகள் மற்றும் மின் சேமிப்பு திட்டம்', 'Alexa / Google Home குரல் கட்டுப்பாடு', 'ஸ்மார்ட் பூட்டு மற்றும் மோஷன் சென்சார்கள்']
      }
    },
    'Solar Installation': {
      icon: '#i-sun',
      tags: ['Net Metering', 'Rooftop'],
      title: { en: 'Solar Installation', ta: 'சோலார் நிறுவல்' },
      sub: { en: 'Turnkey rooftop solar power plants for homes, factories & institutions.', ta: 'வீடு, தொழிற்சாலை மற்றும் நிறுவனங்களுக்கான மேற்கூரை சோலார் அமைப்பு.' },
      items: {
        en: ['Site shading study & optimal kW system sizing', 'On-grid, off-grid & hybrid inverter setups', 'TANGEDCO net metering & approval assistance', 'DCDB/ACDB protection & dedicated solar earthing'],
        ta: ['இட ஆய்வு மற்றும் தேவையான kW அளவு தேர்வு', 'On-grid, Off-grid & Hybrid இன்வெர்ட்டர் அமைப்புகள்', 'TANGEDCO நெட் மீட்டரிங் அனுமதி உதவி', 'DCDB/ACDB பாதுகாப்பு மற்றும் சோலார் எர்திங்']
      }
    },
    'Industrial Electrical Works': {
      icon: '#i-factory',
      tags: ['HT / LT', 'IS/IEC'],
      title: { en: 'Industrial Electrical Works', ta: 'தொழில்துறை மின் பணிகள்' },
      sub: { en: 'Heavy-duty power engineering for textile mills, factories & warehouses.', ta: 'ஜவுளி ஆலைகள், தொழிற்சாலைகள் மற்றும் கிடங்குகளுக்கான மின் பொறியியல்.' },
      items: {
        en: ['Machinery feeder wiring, bus ducts & cable trays', 'PCC, MCC & APFC power-factor correction panels', 'Load balancing, harmonic checks & safety audits', 'Scheduled preventive shutdown maintenance'],
        ta: ['இயந்திர ஃபீடர் வயரிங் மற்றும் கேபிள் ட்ரேக்கள்', 'PCC, MCC & APFC பேனல் போர்டுகள்', 'சுமை சமநிலை மற்றும் பாதுகாப்பு தணிக்கை', 'திட்டமிட்ட தடுப்பு பராமரிப்பு சேவை']
      }
    },
    'Commercial Electrical Works': {
      icon: '#i-building',
      tags: ['Turnkey', 'On-Time'],
      title: { en: 'Commercial Electrical Works', ta: 'வணிக மின் பணிகள்' },
      sub: { en: 'Reliable electrical infrastructure for offices, hospitals, showrooms & malls.', ta: 'அலுவலகங்கள், மருத்துவமனைகள், ஷோரூம்கள் மற்றும் வணிக வளாகங்கள்.' },
      items: {
        en: ['Floor-wise sub-distribution & energy metering', 'Emergency exit, UPS & backup power circuits', 'Showroom accent, track & facade lighting', 'Zero-disruption upgrades for active hospitals & offices'],
        ta: ['தள வாரியான மின் விநியோகம் மற்றும் மீட்டரிங்', 'UPS & அவசர விளக்கு பேக்கப் இணைப்புகள்', 'ஷோரூம் மற்றும் முகப்பு விளக்கு அமைப்பு', 'செயல்பாட்டை பாதிக்காமல் பாதுகாப்பான புதுப்பிப்பு']
      }
    },
    'Generator Wiring': {
      icon: '#i-gauge',
      tags: ['AMF / ATS', 'Backup'],
      title: { en: 'Generator Wiring', ta: 'ஜெனரேட்டர் வயரிங்' },
      sub: { en: 'Seamless DG set integration with automatic changeover protection.', ta: 'தானியங்கி மாற்று சுவிட்ச் பாதுகாப்புடன் DG ஜெனரேட்டர் இணைப்பு.' },
      items: {
        en: ['DG set commissioning & armoured feeder cabling', 'Automatic Transfer Switch (ATS / AMF) panels', 'Separate body & neutral earthing pits', 'Full load-transfer testing & commissioning'],
        ta: ['DG செட் மற்றும் கேபிள் இணைப்புகள்', 'ATS / AMF தானியங்கி மாற்று பேனல்கள்', 'தனித்தனி பாடி மற்றும் நியூட்ரல் எர்திங்', 'முழுமையான சுமை பரிசோதனை']
      }
    },
    'EB Connection': {
      icon: '#i-plug',
      tags: ['TANGEDCO', 'Approvals'],
      title: { en: 'EB Connection', ta: 'EB இணைப்பு' },
      sub: { en: 'Complete statutory handling for new TANGEDCO connections & upgrades.', ta: 'புதிய TANGEDCO இணைப்பு மற்றும் சுமை நீட்டிப்புக்கான முழு ஆவண சேவை.' },
      items: {
        en: ['New residential, commercial & industrial EB services', 'Single-phase to three-phase conversion', 'Additional load extensions & tariff changes', 'End-to-end documentation, drawings & inspection'],
        ta: ['புதிய வீட்டு, வணிக மற்றும் தொழில்துறை EB இணைப்பு', 'Single-phase முதல் Three-phase மாற்றம்', 'சுமை நீட்டிப்பு மற்றும் கட்டண பிரிவு மாற்றம்', 'முழுமையான ஆவணங்கள் மற்றும் ஆய்வு சேவை']
      }
    },
    'Panel Board Installation': {
      icon: '#i-panel',
      tags: ['MDB / DB', 'APFC'],
      title: { en: 'Panel Board Installation', ta: 'பேனல் போர்டு நிறுவல்' },
      sub: { en: 'Neatly dressed, labelled & code-compliant power distribution panels.', ta: 'நேர்த்தியான, பெயரிடப்பட்ட மற்றும் பாதுகாப்பான மின் விநியோக பேனல்கள்.' },
      items: {
        en: ['MDB, SDB, DB, MCC, PCC & APFC panel installation', 'Copper busbar dressing, ferruling & circuit labeling', 'Digital power meters, phase indicators & breakers', 'Torque checks & thermal safety verification'],
        ta: ['MDB, SDB, DB, MCC & APFC பேனல் நிறுவல்', 'செப்பு பஸ்பார், ஃபெருலிங் & சர்க்யூட் பெயரிடல்', 'டிஜிட்டல் மீட்டர் & பிரேக்கர் பொருத்துதல்', 'முழுமையான பாதுகாப்பு மற்றும் இறுக்க சோதனை']
      }
    },
    'CCTV Installation': {
      icon: '#i-cam',
      tags: ['HD / IP', 'Remote View'],
      title: { en: 'CCTV & Security', ta: 'CCTV & பாதுகாப்பு' },
      sub: { en: 'Reliable indoor & perimeter surveillance with mobile live viewing.', ta: 'மொபைலில் நேரலையில் பார்க்கக்கூடிய உள் மற்றும் வெளிப்புற கேமரா அமைப்பு.' },
      items: {
        en: ['HD / IP night-vision dome & bullet cameras', 'Concealed cabling, DVR/NVR rack & UPS backup', 'Phone app setup for live monitoring & playback', 'Optimal blind-spot coverage planning'],
        ta: ['HD / IP நைட் விஷன் டோம் மற்றும் புல்லட் கேமராக்கள்', 'மறைமுக கேபிளிங் மற்றும் DVR/NVR அமைப்பு', 'மொபைல் ஆப் நேரலை மற்றும் ரெக்கார்டிங் அமைப்பு', 'முழு பாதுகாப்பு பார்வை திட்டமிடல்']
      }
    },
    'Earthing Solutions': {
      icon: '#i-globe',
      tags: ['Chemical', 'IS 3043'],
      title: { en: 'Earthing Solutions', ta: 'எர்திங் தீர்வுகள்' },
      sub: { en: 'Low-resistance grounding & lightning protection for lasting safety.', ta: 'நீண்ட கால பாதுகாப்புக்கான குறைந்த மின்தடை எர்திங் மற்றும் மின்னல் பாதுகாப்பு.' },
      items: {
        en: ['Chemical, GI pipe & copper plate earthing pits', 'Low earth-resistance backfill & inspection chambers', 'Digital earth-tester resistance certification', 'Lightning arresters for villas, plants & towers'],
        ta: ['ரசாயன, GI குழாய் மற்றும் செப்பு தட்டு எர்திங்', 'குறைந்த மின்தடை கனிமக் கலவை & ஆய்வுத் தொட்டி', 'டிஜிட்டல் எர்த் டெஸ்டர் சோதனை சான்றிதழ்', 'மின்னல் தடுப்பான் நிறுவல்']
      }
    },
    'Electrical Maintenance': {
      icon: '#i-wrench',
      tags: ['24/7', 'AMC Available'],
      title: { en: 'Electrical Maintenance', ta: 'மின் பராமரிப்பு' },
      sub: { en: 'Rapid fault diagnostics, preventive inspections & ongoing support.', ta: 'விரைவான பழுது கண்டறிதல், தடுப்பு ஆய்வு & தொடர் பராமரிப்பு.' },
      items: {
        en: ['Tripping breaker, short-circuit & voltage fault repair', 'DB tightening, earthing check & load diagnostics', 'Annual Maintenance Contracts (AMC) for businesses', '24/7 emergency call-out across Kovilpatti & Thoothukudi'],
        ta: ['ட்ரிப் ஆகும் பிரேக்கர் & ஷார்ட் சர்க்யூட் பழுது', 'DB இறுக்கம், எர்திங் & சுமை ஆய்வு', 'நிறுவனங்களுக்கான வருடாந்திர பராமரிப்பு ஒப்பந்தம்', '24/7 அவசர பழுது நீக்க சேவை']
      }
    },
    'Other': {
      icon: '#i-lamp',
      tags: ['Architectural', 'LED Profile'],
      title: { en: 'Architectural & LED Lighting', ta: 'கட்டிட & LED விளக்கு வடிவமைப்பு' },
      sub: { en: 'Warm facade sconces, geometric LED profiles, chandeliers & street lighting.', ta: 'முகப்பு விளக்குகள், LED ப்ரொஃபைல்கள், சர விளக்குகள் மற்றும் தெரு விளக்குகள்.' },
      items: {
        en: ['Exterior up/down wall sconces & compound lighting', 'Recessed LED strip profiles & geometric feature walls', 'Double-height crystal chandelier mounting & rigging', 'Energy-efficient outdoor, garden & street lights'],
        ta: ['வெளிப்புற அப்/டவுன் முகப்பு விளக்குகள்', 'மறைமுக LED ப்ரொஃபைல் & வடிவமைப்பு சுவர் ஒளி', 'இரட்டை உயர சர விளக்கு பாதுகாப்பு நிறுவல்', 'தோட்டம் மற்றும் தெரு LED விளக்குகள்']
      }
    },
    'Cable Laying': {
      icon: '#i-cable',
      tags: ['UG / OH', 'Armoured'],
      title: { en: 'Cable Laying', ta: 'கேபிள் போடுதல்' },
      sub: { en: 'Underground armoured cabling, trenching & overhead distribution lines.', ta: 'நிலத்தடி ஆர்மர்டு கேபிள், அகழி அமைப்பு மற்றும் மேல்நிலை மின் இணைப்பு.' },
      items: {
        en: ['Excavation, sand-bedding, brick cover & warning tape', 'LT/HT XLPE armoured cable laying & termination', 'Overhead poles, stays & weatherproof lines', 'Insulation (Megger) testing before energization'],
        ta: ['அகழி வெட்டுதல், மணல் & பாதுகாப்பு ஓடு அமைப்பு', 'LT/HT XLPE ஆர்மர்டு கேபிள் இணைப்பு', 'மேல்நிலை கம்பி மற்றும் கம்பம் அமைப்பு', 'இயக்கும் முன் மெக்கர் பாதுகாப்பு சோதனை']
      }
    }
  };

  // ════════════════════════════
  // LIGHTBOX GALLERY ITEMS
  // ════════════════════════════
  const GALLERY = [
    { type: 'img', src: 'assets/showcase/4.webp', fallback: 'assets/showcase/4.jpeg', en: 'Exterior Architectural Sconces', ta: 'வெளிப்புற கட்டிட விளக்குகள்' },
    { type: 'img', src: 'assets/showcase/6.webp', fallback: 'assets/showcase/6.jpeg', en: 'Backlit Geometric Feature Wall', ta: 'LED பேக்லிட் வடிவமைப்பு சுவர்' },
    { type: 'img', src: 'assets/showcase/2.webp', fallback: 'assets/showcase/2.jpeg', en: 'Double-Height Cascade Chandelier', ta: 'இரட்டை உயர சர விளக்கு' },
    { type: 'img', src: 'assets/showcase/3.webp', fallback: 'assets/showcase/3.jpeg', en: 'Modern Villa Exterior Lighting', ta: 'நவீன வில்லா வெளிப்புற மின்னொளி' },
    { type: 'img', src: 'assets/showcase/5.webp', fallback: 'assets/showcase/5.jpeg', en: 'Compound Perimeter Beam Lights', ta: 'சுற்றுச்சுவர் ஒளி அமைப்பு' },
    { type: 'video', src: 'assets/showcase/project.mp4', poster: 'assets/showcase/4.webp', en: 'Site Walkthrough Video', ta: 'திட்ட வீடியோ காட்சி' }
  ];

  // ════════════════════════════
  // PRELOADER
  // ════════════════════════════
  function hidePreloader() {
    const pl = document.getElementById('preloader');
    if (pl && !pl.classList.contains('done')) pl.classList.add('done');
  }
  if (document.readyState === 'complete') setTimeout(hidePreloader, 180);
  else {
    window.addEventListener('load', () => setTimeout(hidePreloader, 180), { once: true });
    setTimeout(hidePreloader, 1600);
  }

  // ════════════════════════════
  // TOAST
  // ════════════════════════════
  function showToast(msg, type = 'success', duration = 4200) {
    let wrap = document.getElementById('kvToastWrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'kvToastWrap';
      wrap.className = 'kv-toast-wrap';
      wrap.setAttribute('role', 'status');
      wrap.setAttribute('aria-live', 'polite');
      document.body.appendChild(wrap);
    }
    const el = document.createElement('div');
    el.className = `kv-toast${type === 'error' ? ' error' : ''}`;
    el.textContent = `${type === 'error' ? '⚠ ' : '✓ '}${msg}`;
    wrap.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(() => {
      el.classList.remove('show');
      setTimeout(() => el.remove(), 260);
    }, duration);
  }

  // ════════════════════════════
  // SCROLL PROGRESS & NAVBAR OFFSET
  // ════════════════════════════
  const annEl = document.getElementById('ann');
  const navEl = document.getElementById('nav');
  const scrollBar = document.getElementById('scrollBar');

  function onScroll() {
    const y = window.scrollY;
    const annH = annEl ? annEl.offsetHeight : 0;
    if (navEl) {
      navEl.style.top = `${Math.max(0, annH - y)}px`;
      navEl.classList.toggle('scrolled', y > annH + 8);
    }
    if (scrollBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      scrollBar.style.width = `${max > 0 ? Math.min(100, (y / max) * 100) : 0}%`;
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  // Active nav highlight
  const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  if ('IntersectionObserver' in window && navLinks.length) {
    const ioNav = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const id = `#${entry.target.id}`;
        navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === id));
      });
    }, { rootMargin: '-40% 0px -50% 0px', threshold: 0 });
    navLinks.forEach(a => {
      const el = document.querySelector(a.getAttribute('href'));
      if (el) ioNav.observe(el);
    });
  }

  // ════════════════════════════
  // LANGUAGE (Persisted)
  // ════════════════════════════
  function setLang(next, e) {
    if (e) e.stopPropagation();
    lang = next === 'en' ? 'en' : 'ta';
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('lang', lang);
    document.getElementById('btn-ta')?.classList.toggle('on', lang === 'ta');
    document.getElementById('btn-en')?.classList.toggle('on', lang === 'en');

    document.querySelectorAll('[data-placeholder-en][data-placeholder-ta]').forEach(el => {
      el.placeholder = lang === 'ta' ? el.dataset.placeholderTa : el.dataset.placeholderEn;
    });
    document.querySelectorAll('option[data-label-en][data-label-ta]').forEach(opt => {
      opt.textContent = lang === 'ta' ? opt.dataset.labelTa : opt.dataset.labelEn;
    });

    if (activeServiceKey && document.getElementById('svcModal')?.classList.contains('open')) {
      renderServiceModal(activeServiceKey);
    }
    if (document.getElementById('lightbox')?.classList.contains('open')) {
      updateLightboxCaption();
    }

    try { localStorage.setItem(CONFIG.langKey, lang); } catch { /* ignore */ }
    onScroll();
  }

  let initialLang = 'ta';
  try {
    const saved = localStorage.getItem(CONFIG.langKey);
    if (saved === 'en' || saved === 'ta') initialLang = saved;
  } catch { /* ignore */ }
  setLang(initialLang);

  // ════════════════════════════
  // HERO AMBIENT CANVAS
  // ════════════════════════════
  (function initCanvas() {
    const c = document.getElementById('hero-canvas');
    const hero = document.getElementById('hero');
    if (!c || !hero || prefersReducedMotion) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;

    let W = 0, H = 0, pts = [], rafId = null, inView = true, visible = !document.hidden;

    function build() {
      pts = [];
      const count = Math.min(48, Math.max(20, Math.floor((W * H) / 26000)));
      for (let i = 0; i < count; i++) {
        pts.push({
          x: Math.random() * W,
          y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.25,
          vy: (Math.random() - 0.5) * 0.25,
          r: Math.random() * 1.4 + 0.5,
          gold: i % 3 === 0
        });
      }
    }

    function draw() {
      if (!inView || !visible) { rafId = null; return; }
      ctx.clearRect(0, 0, W, H);
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y;
          const d = Math.hypot(dx, dy);
          if (d < 130) {
            ctx.strokeStyle = `rgba(245,165,36,${(1 - d / 130) * 0.08})`;
            ctx.lineWidth = 0.7;
            ctx.beginPath();
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.stroke();
          }
        }
      }
      pts.forEach(p => {
        ctx.fillStyle = p.gold ? 'rgba(252,211,77,0.42)' : 'rgba(96,165,250,0.34)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        p.x += p.vx; p.y += p.vy;
        if (p.x < -10) p.x = W + 10; if (p.x > W + 10) p.x = -10;
        if (p.y < -10) p.y = H + 10; if (p.y > H + 10) p.y = -10;
      });
      rafId = requestAnimationFrame(draw);
    }

    function start() { if (!rafId && inView && visible) rafId = requestAnimationFrame(draw); }
    function resize() { W = c.width = c.offsetWidth; H = c.height = c.offsetHeight; build(); }

    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', () => { visible = !document.hidden; if (visible) start(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(e => { inView = e[0]?.isIntersecting ?? true; if (inView) start(); }).observe(hero);
    }
    resize();
    start();
  })();

  // ════════════════════════════
  // CURSOR SPOTLIGHT ON SERVICE CARDS
  // ════════════════════════════
  if (!prefersReducedMotion) {
    document.querySelectorAll('.svc-card').forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    });
  }

  // ════════════════════════════
  // SCROLL REVEAL & COUNTERS
  // ════════════════════════════
  const revEls = document.querySelectorAll('.rv');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revEls.forEach(el => el.classList.add('in'));
  } else {
    const ro = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); }
      });
    }, { threshold: 0.08 });
    revEls.forEach(el => ro.observe(el));
  }

  const counterEls = document.querySelectorAll('[data-target]');
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const co = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target;
        const target = +el.dataset.target;
        const suf = el.dataset.suffix || '+';
        let current = 0;
        const step = Math.max(1, target / 50);
        const timer = setInterval(() => {
          current += step;
          if (current >= target) { el.textContent = target + suf; clearInterval(timer); }
          else el.textContent = Math.floor(current) + suf;
        }, 20);
        co.unobserve(el);
      });
    }, { threshold: 0.5 });
    counterEls.forEach(el => co.observe(el));
  }

  // ════════════════════════════
  // PROJECT FILTER (Smooth hide/show)
  // ════════════════════════════
  function filterP(cat, btn) {
    document.querySelectorAll('.ptab').forEach(t => {
      t.classList.remove('on');
      t.setAttribute('aria-selected', 'false');
    });
    if (btn) {
      btn.classList.add('on');
      btn.setAttribute('aria-selected', 'true');
    }
    document.querySelectorAll('.pcard').forEach(card => {
      const show = cat === 'all' || card.dataset.cat === cat;
      card.classList.toggle('hidden', !show);
    });
  }

  // ════════════════════════════
  // FAQ ACCORDION
  // ════════════════════════════
  document.querySelectorAll('.faq-item').forEach(item => {
    const btn = item.querySelector('.faq-q');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const willOpen = !item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(other => {
        if (other !== item) {
          other.classList.remove('open');
          other.querySelector('.faq-q')?.setAttribute('aria-expanded', 'false');
        }
      });
      item.classList.toggle('open', willOpen);
      btn.setAttribute('aria-expanded', String(willOpen));
    });
  });

  // ════════════════════════════
  // OVERLAYS, FOCUS TRAP & MOBILE DRAWER
  // ════════════════════════════
  function activeModal() {
    return Array.from(document.querySelectorAll('.modal-ov.open')).pop() || null;
  }

  function syncBodyLock() {
    const drawerOpen = document.getElementById('mobDrawer')?.classList.contains('open');
    const anyOpen = drawerOpen || Boolean(activeModal());
    document.body.classList.toggle('overlay-open', anyOpen);
    document.getElementById('ham')?.setAttribute('aria-expanded', String(Boolean(drawerOpen)));
    document.getElementById('mobDrawer')?.setAttribute('aria-hidden', String(!drawerOpen));
  }

  function focusFirst(el) {
    const target = el?.querySelector('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled])');
    target?.focus();
  }

  function openModal(id) {
    const ov = document.getElementById(id);
    if (!ov) return;
    lastFocused = document.activeElement;
    ov.classList.add('open');
    syncBodyLock();
    focusFirst(ov);
  }

  function closeModal(id, e) {
    const ov = document.getElementById(id);
    if (!ov) return;
    if (!e || e.target === ov) {
      ov.classList.remove('open');
      if (id === 'lightbox') {
        const media = document.getElementById('lbMedia');
        if (media) media.innerHTML = ''; // stop video playback immediately
      }
      syncBodyLock();
      if (!activeModal() && lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
        lastFocused = null;
      }
    }
  }

  function toggleMob() {
    const drawer = document.getElementById('mobDrawer');
    if (!drawer) return;
    const willOpen = !drawer.classList.contains('open');
    drawer.classList.toggle('open', willOpen);
    syncBodyLock();
    if (willOpen) focusFirst(drawer);
  }

  document.addEventListener('keydown', e => {
    const modal = activeModal();
    if (e.key === 'Escape') {
      if (modal) { closeModal(modal.id); return; }
      const drawer = document.getElementById('mobDrawer');
      if (drawer?.classList.contains('open')) { drawer.classList.remove('open'); syncBodyLock(); }
      return;
    }
    if (modal?.id === 'lightbox') {
      if (e.key === 'ArrowRight') { stepLightbox(1); return; }
      if (e.key === 'ArrowLeft') { stepLightbox(-1); return; }
    }
    if (e.key === 'Tab' && modal) {
      const items = Array.from(modal.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled])'))
        .filter(el => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // ════════════════════════════
  // SERVICE DETAIL MODAL
  // ════════════════════════════
  function renderServiceModal(key) {
    const data = SERVICES[key];
    if (!data) return;
    document.getElementById('svcModalIco').innerHTML = `<svg class="ico"><use href="${data.icon}"></use></svg>`;
    document.getElementById('svcModalTitle').textContent = data.title[lang];
    document.getElementById('svcModalSub').textContent = data.sub[lang];
    document.getElementById('svcModalMeta').innerHTML = data.tags.map(t => `<span class="svc-meta-pill">${t}</span>`).join('');
    document.getElementById('svcModalList').innerHTML = data.items[lang]
      .map(item => `<li><svg class="ico ico-sm"><use href="#i-check"></use></svg><span>${item}</span></li>`)
      .join('');
    const cta = document.getElementById('svcModalCta');
    cta.onclick = () => {
      closeModal('svcModal');
      const sel = document.getElementById('cf-service');
      if (sel) sel.value = key;
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => document.getElementById('cf-name')?.focus({ preventScroll: true }), 450);
    };
  }

  document.querySelectorAll('.svc-card[data-service]').forEach(card => {
    card.addEventListener('click', () => {
      activeServiceKey = card.dataset.service;
      renderServiceModal(activeServiceKey);
      openModal('svcModal');
    });
  });

  // ════════════════════════════
  // FULLSCREEN LIGHTBOX
  // ════════════════════════════
  function updateLightboxCaption() {
    const item = GALLERY[lbIndex];
    if (!item) return;
    document.getElementById('lbCaption').textContent = item[lang];
    document.getElementById('lbCounter').textContent = `${lbIndex + 1} / ${GALLERY.length}`;
  }

  function renderLightbox() {
    const item = GALLERY[lbIndex];
    const media = document.getElementById('lbMedia');
    if (!item || !media) return;
    if (item.type === 'video') {
      media.innerHTML = `<video controls autoplay playsinline poster="${item.poster}" style="max-height:100%;max-width:100%"><source src="${item.src}" type="video/mp4"></video>`;
    } else {
      media.innerHTML = `<picture style="display:flex;width:100%;height:100%;align-items:center;justify-content:center"><source srcset="${item.src}" type="image/webp"><img src="${item.fallback}" alt="${item.en}" style="max-height:100%;max-width:100%;object-fit:contain"></picture>`;
    }
    updateLightboxCaption();
  }

  function openLightbox(idx) {
    lbIndex = ((idx % GALLERY.length) + GALLERY.length) % GALLERY.length;
    renderLightbox();
    openModal('lightbox');
  }

  function stepLightbox(delta) {
    lbIndex = (lbIndex + delta + GALLERY.length) % GALLERY.length;
    renderLightbox();
  }

  // ════════════════════════════
  // CLIPBOARD HELPERS
  // ════════════════════════════
  async function copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast(successMsg);
    }
  }

  function copyAddress() {
    copyText(
      lang === 'ta' ? CONFIG.addressTa : CONFIG.addressEn,
      lang === 'ta' ? 'அலுவலக முகவரி நகலெடுக்கப்பட்டது!' : 'Office address copied!'
    );
  }

  // ════════════════════════════
  // HARDENED FORM VALIDATION & SUBMISSION
  // ════════════════════════════
  function isValidPhone(val) {
    const digits = val.replace(/\D/g, '');
    let core = null;
    if (digits.length === 10) core = digits;
    else if (digits.length === 12 && digits.startsWith('91')) core = digits.slice(2);
    else if (digits.length === 11 && digits.startsWith('0')) core = digits.slice(1);
    if (!core || /^(\d)\1{9}$/.test(core)) return false;
    if (digits.length === 11 && digits.startsWith('0')) return /^[2-9]/.test(core);
    return /^[6-9]/.test(core);
  }

  function isValidEmail(val) {
    return !val || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val);
  }

  function setErr(id, msg) {
    const input = document.getElementById(id);
    const err = document.getElementById(`${id}-err`);
    if (input) input.classList.toggle('invalid', Boolean(msg));
    if (err) { err.textContent = msg || ''; err.classList.toggle('show', Boolean(msg)); }
    return !msg;
  }

  function focusFirstInvalid(ids) {
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el?.classList.contains('invalid')) {
        el.focus({ preventScroll: true });
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        break;
      }
    }
  }

  function renderFallback(boxId, waUrl, subject, plainBody, blocked) {
    const box = document.getElementById(boxId);
    if (!box) return;
    const mailUrl = `mailto:${CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(plainBody)}`;
    box.innerHTML = '';
    const msg = document.createElement('div');
    msg.textContent = blocked
      ? (lang === 'ta' ? 'உலாவி WhatsApp சாளரத்தை தடுத்துள்ளது. கீழே உள்ள விருப்பங்களை பயன்படுத்தவும்:' : 'Browser blocked the WhatsApp window. Choose an option below:')
      : (lang === 'ta' ? 'WhatsApp திறக்கவில்லையா? மீண்டும் திறக்கலாம், மின்னஞ்சல் அனுப்பலாம் அல்லது நகலெடுக்கலாம்:' : 'Prefer email or need to resend? Use any option below:');
    const row = document.createElement('div');
    row.className = 'form-fallback-links';

    const waA = document.createElement('a');
    waA.href = waUrl; waA.target = '_blank'; waA.rel = 'noopener noreferrer';
    waA.textContent = lang === 'ta' ? 'WhatsApp திறக்க' : 'Open WhatsApp';

    const emA = document.createElement('a');
    emA.href = mailUrl; emA.className = 'fb-email';
    emA.textContent = lang === 'ta' ? 'மின்னஞ்சல் அனுப்பு' : 'Send via Email';

    const cpB = document.createElement('button');
    cpB.type = 'button'; cpB.className = 'fb-copy';
    cpB.textContent = lang === 'ta' ? 'விவரத்தை நகலெடு' : 'Copy Summary';
    cpB.addEventListener('click', () => copyText(plainBody, lang === 'ta' ? 'விவரம் நகலெடுக்கப்பட்டது!' : 'Quote summary copied!'));

    row.append(waA, emA, cpB);
    box.append(msg, row);
    box.classList.add('show');
  }

  ['cf-name', 'cf-phone', 'cf-email', 'cf-service', 'pop-name', 'pop-phone'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', () => setErr(id, ''));
  });

  document.getElementById('contactForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const name = document.getElementById('cf-name').value.trim();
    const phone = document.getElementById('cf-phone').value.trim();
    const email = document.getElementById('cf-email').value.trim();
    const service = document.getElementById('cf-service').value;
    const loc = document.getElementById('cf-location').value.trim();
    const details = document.getElementById('cf-msg').value.trim();

    let ok = true;
    ok = setErr('cf-name', name ? '' : (lang === 'ta' ? 'பெயரை உள்ளிடவும்.' : 'Please enter your name.')) && ok;
    ok = setErr('cf-phone', isValidPhone(phone) ? '' : (lang === 'ta' ? 'சரியான 10 இலக்க தொலைபேசி எண்ணை உள்ளிடவும்.' : 'Enter a valid Indian phone number (10 digits).')) && ok;
    ok = setErr('cf-email', isValidEmail(email) ? '' : (lang === 'ta' ? 'சரியான மின்னஞ்சல் முகவரியை உள்ளிடவும்.' : 'Please enter a valid email address.')) && ok;
    ok = setErr('cf-service', service ? '' : (lang === 'ta' ? 'சேவையை தேர்வு செய்யவும்.' : 'Please select a service.')) && ok;

    if (!ok) {
      focusFirstInvalid(['cf-name', 'cf-phone', 'cf-email', 'cf-service']);
      showToast(lang === 'ta' ? 'குறிப்பிடப்பட்ட புலங்களை சரிபார்க்கவும்.' : 'Please check the highlighted fields.', 'error');
      return;
    }

    const plain = `NEW QUOTE REQUEST\n==================\nName: ${name}\nPhone: ${phone}\nEmail: ${email || '—'}\nService: ${service}\nLocation: ${loc || '—'}\nDetails: ${details || '—'}\n\nFrom: KV Electricals Website`;
    const waText = `*NEW QUOTE REQUEST*\n==================\n*Name:* ${name}\n*Phone:* ${phone}\n*Email:* ${email || '—'}\n*Service:* ${service}\n*Location:* ${loc || '—'}\n*Details:* ${details || '—'}\n\n_From: KV Electricals Website_`;
    const waUrl = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(waText)}`;
    const blocked = !window.open(waUrl, '_blank', 'noopener,noreferrer');

    renderFallback('cf-fallback', waUrl, `Quote Request - ${service} (${name})`, plain, blocked);
    if (blocked) {
      showToast(lang === 'ta' ? 'கீழே உள்ள WhatsApp / மின்னஞ்சல் பொத்தானை பயன்படுத்தவும்.' : 'Tap WhatsApp, Email, or Copy below to send.', 'error');
      return;
    }
    showToast(lang === 'ta' ? `நன்றி ${name}! WhatsApp திறக்கப்பட்டது.` : `Thank you ${name}! Your quote is ready on WhatsApp.`);
    e.target.reset();
  });

  document.getElementById('callbackForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const name = document.getElementById('pop-name').value.trim();
    const phone = document.getElementById('pop-phone').value.trim();
    const service = document.getElementById('pop-service').value;

    let ok = true;
    ok = setErr('pop-name', name ? '' : (lang === 'ta' ? 'பெயரை உள்ளிடவும்.' : 'Please enter your name.')) && ok;
    ok = setErr('pop-phone', isValidPhone(phone) ? '' : (lang === 'ta' ? 'சரியான 10 இலக்க தொலைபேசி எண்ணை உள்ளிடவும்.' : 'Enter a valid Indian phone number (10 digits).')) && ok;

    if (!ok) {
      focusFirstInvalid(['pop-name', 'pop-phone']);
      showToast(lang === 'ta' ? 'குறிப்பிடப்பட்ட புலங்களை சரிபார்க்கவும்.' : 'Please check the highlighted fields.', 'error');
      return;
    }

    const plain = `CALLBACK REQUEST\n==================\nName: ${name}\nPhone: ${phone}\nService: ${service}\n\nFrom: KV Electricals Website`;
    const waText = `*CALLBACK REQUEST*\n==================\n*Name:* ${name}\n*Phone:* ${phone}\n*Service:* ${service}\n\n_From: KV Electricals Website_`;
    const waUrl = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(waText)}`;
    if (!window.open(waUrl, '_blank', 'noopener,noreferrer')) {
      renderFallback('pop-fallback', waUrl, `Callback Request - ${service} (${name})`, plain, true);
      showToast(lang === 'ta' ? 'கீழே உள்ள WhatsApp / மின்னஞ்சல் பொத்தானை பயன்படுத்தவும்.' : 'Tap WhatsApp, Email, or Copy below to send.', 'error');
      return;
    }
    document.getElementById('pop-fallback')?.classList.remove('show');
    closeModal('popOv');
    e.target.reset();
    showToast(lang === 'ta' ? `நன்றி ${name}! விரைவில் ${phone} எண்ணிற்கு அழைப்போம்.` : `Thank you ${name}! We'll call ${phone} shortly.`);
  });

  // Expose minimal handlers for inline markup
  window.setLang = setLang;
  window.filterP = filterP;
  window.toggleMob = toggleMob;
  window.openModal = openModal;
  window.closeModal = closeModal;
  window.openLightbox = openLightbox;
  window.stepLightbox = stepLightbox;
  window.copyAddress = copyAddress;
})();
