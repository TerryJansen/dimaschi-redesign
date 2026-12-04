/* Di Maschi — tekeningen en interactie. Geen externe bibliotheken. */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const f = (n) => Math.round(n * 10) / 10;

  /* ---------- materialen ---------- */
  const LEER = {
    zwart:  { naam: 'Zwart',  base: '#1f1b19', strand: '#3b3532', sheen: '#5a524d', url: 'https://www.dimaschi.nl/a-58014816/zilveren-armbanden/lusso-black-leren-armband-a/' },
    cognac: { naam: 'Cognac', base: '#6f3c1c', strand: '#a3622d', sheen: '#c8854a', url: 'https://www.dimaschi.nl/a-58014645/zilveren-armbanden/lusso-cognac-leren-armband/' },
    blauw:  { naam: 'Blauw',  base: '#18263f', strand: '#30507f', sheen: '#4f72a6', url: 'https://www.dimaschi.nl/a-58014981/zilveren-armbanden/lusso-blue-leren-armband-b/' },
  };
  const STEEN = {
    onyx:      { naam: 'Onyx',      main: '#17171a', band: null,      hi: '#5b5b63', dot: null },
    tijgeroog: { naam: 'Tijgeroog', main: '#82501a', band: '#c48936', hi: '#efc27a', dot: null },
    lava:      { naam: 'Lavasteen', main: '#4a423e', band: null,      hi: '#7a706a', dot: '#2a2422' },
  };
  const STAAL = { light: '#dedbd4', mid: '#b4b0a7', dark: '#7f7b73' };
  const STONE_URL = 'https://www.dimaschi.nl/c-5053921/natuurstenen-armbanden/';

  /* ---------- tekeningen ---------- */
  function slider(x, y, a, s = 1) {
    // edelstalen merkschuiver met 'DM' erin
    return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)}) scale(${s})">
      <rect x="-30" y="-27" width="60" height="54" rx="6" fill="${STAAL.mid}"/>
      <rect x="-30" y="-27" width="60" height="18" rx="6" fill="${STAAL.light}"/>
      <rect x="-22" y="-14" width="44" height="28" rx="3" fill="${STAAL.dark}"/>
      <text x="0" y="7" text-anchor="middle" font-family="Anton, Impact, sans-serif" font-size="19" fill="${STAAL.light}" letter-spacing="1">DM</text>
    </g>`;
  }
  function clasp(x, y, a, s = 1) {
    return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)}) scale(${s})">
      <rect x="-24" y="-36" width="48" height="72" rx="8" fill="${STAAL.mid}"/>
      <rect x="-24" y="-36" width="48" height="26" rx="8" fill="${STAAL.light}"/>
      <rect x="-26" y="-3" width="52" height="6" fill="${STAAL.dark}"/>
    </g>`;
  }
  function cap(x, y, a, s = 1) {
    return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)}) scale(${s})"><rect x="-7" y="-24" width="14" height="48" rx="4" fill="${STAAL.light}"/><rect x="-2" y="-24" width="4" height="48" fill="${STAAL.mid}"/></g>`;
  }

  function leer({ cx = 300, cy = 380, r = 150, kleur = 'cognac', band = 34, ornaments = true }) {
    const c = LEER[kleur];
    const circ = 2 * Math.PI * r;
    const n = Math.max(24, Math.round(circ / 15));
    let s = `<circle cx="${cx}" cy="${cy}" r="${f(r)}" fill="none" stroke="${c.base}" stroke-width="${band}"/>`;
    const sw = band * 0.48, sh = band * 0.26;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 360;
      const rad = (a * Math.PI) / 180;
      for (const row of [-1, 1]) {
        const rr = r + row * band * 0.24;
        const x = cx + rr * Math.cos(rad), y = cy + rr * Math.sin(rad);
        const tilt = a + 90 + row * 38;
        s += `<rect x="${f(x - sw / 2)}" y="${f(y - sh / 2)}" width="${f(sw)}" height="${f(sh)}" rx="${f(sh / 2)}" fill="${c.strand}" transform="rotate(${f(tilt)} ${f(x)} ${f(y)})"/>`;
      }
    }
    // glans: een kort vlak boogje linksboven
    const a0 = 200, a1 = 250;
    const p = (deg) => [cx + (r + band * 0.18) * Math.cos(deg * Math.PI / 180), cy + (r + band * 0.18) * Math.sin(deg * Math.PI / 180)];
    const [x0, y0] = p(a0), [x1, y1] = p(a1);
    s += `<path d="M${f(x0)} ${f(y0)} A${f(r)} ${f(r)} 0 0 1 ${f(x1)} ${f(y1)}" fill="none" stroke="${c.sheen}" stroke-width="${f(band * 0.12)}" stroke-linecap="round" opacity=".7"/>`;
    if (ornaments) {
      const sc = band / 34;
      s += cap(cx + r * Math.cos(-1.95), cy + r * Math.sin(-1.95), (-1.95 * 180 / Math.PI) + 0, sc);
      s += cap(cx + r * Math.cos(-1.19), cy + r * Math.sin(-1.19), (-1.19 * 180 / Math.PI) + 0, sc);
      s += slider(cx, cy - r, 0, sc);
      s += clasp(cx, cy + r, 0, sc);
    }
    return s;
  }

  function bead(x, y, rad, st, seed) {
    let s = `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rad)}" fill="${st.main}"/>`;
    if (st.band) s += `<ellipse cx="${f(x)}" cy="${f(y + rad * 0.1)}" rx="${f(rad * 0.9)}" ry="${f(rad * 0.28)}" fill="${st.band}" transform="rotate(${(seed * 47) % 180} ${f(x)} ${f(y)})" opacity=".85"/>`;
    if (st.dot) for (let k = 0; k < 4; k++) {
      const a = seed * 2.3 + k * 1.7, d = rad * (0.25 + (k % 2) * 0.35);
      s += `<circle cx="${f(x + d * Math.cos(a))}" cy="${f(y + d * Math.sin(a))}" r="${f(rad * 0.13)}" fill="${st.dot}"/>`;
    }
    s += `<circle cx="${f(x - rad * 0.35)}" cy="${f(y - rad * 0.38)}" r="${f(rad * 0.24)}" fill="${st.hi}" opacity=".9"/>`;
    return s;
  }
  function steen({ cx = 300, cy = 380, r = 150, soort = 'tijgeroog', size = 15 }) {
    const st = STEEN[soort];
    const circ = 2 * Math.PI * r;
    const n = Math.max(14, Math.floor(circ / (size * 2.05)));
    let s = '';
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
      const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
      if (i === 0) {
        s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(size * 0.95)}" fill="${STAAL.mid}"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(size * 0.6)}" fill="${STAAL.light}"/><circle cx="${f(x - size * .2)}" cy="${f(y - size * .25)}" r="${f(size * .18)}" fill="#fff" opacity=".8"/>`;
      } else if (i === 1 || i === n - 1) {
        s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(size * 0.42)}" fill="${STAAL.light}"/>`;
      } else {
        s += bead(x, y, size, st, i);
      }
    }
    return s;
  }

  function ketting({ cx = 300, cy = 380, r = 170 }) {
    const circ = 2 * Math.PI * r;
    const n = Math.floor(circ / 22);
    let s = '';
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 360;
      const rad = a * Math.PI / 180;
      const x = cx + r * Math.cos(rad), y = cy + r * Math.sin(rad);
      const flat = i % 2 === 0;
      s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="15" ry="${flat ? 9 : 4}" fill="none" stroke="${flat ? STAAL.light : STAAL.mid}" stroke-width="5" transform="rotate(${f(a + 90)} ${f(x)} ${f(y)})"/>`;
    }
    s += `<g transform="translate(${cx} ${cy + r})"><circle r="16" fill="none" stroke="${STAAL.light}" stroke-width="7"/><rect x="-6" y="-24" width="12" height="14" rx="3" fill="${STAAL.mid}"/></g>`;
    return s;
  }

  let uid = 0;
  function riem({ cx = 300, cy = 380, scale = 1 }) {
    const id = 'kroko' + (uid++);
    const turns = 2.2, r0 = 46 * scale, r1 = 205 * scale, steps = 260;
    let d = '';
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const a = t * turns * Math.PI * 2 - Math.PI / 2;
      const r = r0 + (r1 - r0) * t;
      d += (i ? 'L' : 'M') + f(cx + r * Math.cos(a)) + ' ' + f(cy + r * Math.sin(a));
    }
    const endA = turns * Math.PI * 2 - Math.PI / 2;
    const ex = cx + r1 * Math.cos(endA), ey = cy + r1 * Math.sin(endA);
    return `<defs><pattern id="${id}" width="22" height="16" patternUnits="userSpaceOnUse">
        <rect width="22" height="16" fill="#8d4f22"/>
        <rect x="1.5" y="1.5" width="9" height="6" rx="2.5" fill="#a9652f"/><rect x="12" y="1.5" width="8.5" height="6" rx="2.5" fill="#b06c34"/>
        <rect x="-4" y="9" width="9" height="5.5" rx="2.5" fill="#a9652f"/><rect x="6.5" y="9" width="9" height="5.5" rx="2.5" fill="#b56f36"/><rect x="17" y="9" width="9" height="5.5" rx="2.5" fill="#a9652f"/>
      </pattern></defs>
      <path d="${d}" fill="none" stroke="#5f3215" stroke-width="${f(50 * scale)}" stroke-linejoin="round"/>
      <path d="${d}" fill="none" stroke="url(#${id})" stroke-width="${f(44 * scale)}" stroke-linejoin="round"/>
      <g transform="translate(${f(ex)} ${f(ey)}) rotate(${f(endA * 180 / Math.PI + 90)}) scale(${scale})">
        <rect x="-40" y="-34" width="80" height="68" rx="10" fill="none" stroke="${STAAL.light}" stroke-width="10"/>
        <rect x="-4" y="-30" width="8" height="60" rx="3" fill="${STAAL.mid}"/>
      </g>`;
  }

  const draw = (el, html) => { if (el) el.innerHTML = html; };

  /* ---------- toestand van de armband ---------- */
  const state = { mat: 'cognac', cm: 18.5 };
  const cmTxt = (cm) => cm.toFixed(1).replace('.', ',').replace(',0', '') + ' cm';
  const isLeer = (m) => m in LEER;
  const ringR = (cm, base) => base * (cm / 18.5);

  function piece(mat, cm, cx, cy, base) {
    const r = ringR(cm, base);
    return isLeer(mat) ? leer({ cx, cy, r, kleur: mat }) : steen({ cx, cy, r, soort: mat });
  }
  function name(mat) { return isLeer(mat) ? 'Lusso ' + LEER[mat].naam : STEEN[mat].naam + ', natuursteen'; }

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const layers = $$('.scene[data-look="leer"] .layer');
  const stageName = $('.js-stage-name'), stagePrice = $('.js-stage-price');
  let currentScene = 'leer';

  function barFor(scene) {
    if (scene === 'leer') return [name(state.mat) + ' · ' + cmTxt(state.cm), isLeer(state.mat) ? '€ 39,95' : 'prijs in de webwinkel'];
    if (scene === 'steen') return ['Natuursteen, tijgeroog · op maat', 'zilver- of goudkleurig'];
    if (scene === 'ketting') return ['Edelstalen schakelketting', 'voor elke dag'];
    return ['Riem 45 mm, krokoprint', '€ 59,95'];
  }
  function setBar(scene) {
    const [n, p] = barFor(scene);
    if (stageName) stageName.textContent = n;
    if (stagePrice) stagePrice.textContent = p;
  }

  function render(fade = false) {
    const vis = layers.find((l) => l.classList.contains('is-vis')) || layers[0];
    const hid = layers.find((l) => l !== vis);
    const art = piece(state.mat, state.cm, 300, 380, 165);
    if (fade && hid && !reduce) {
      draw(hid, art); hid.classList.add('is-vis'); vis.classList.remove('is-vis');
    } else draw(vis, art);
    draw($('.js-mini'), piece(state.mat, state.cm, 300, 300, 150));
    const out = $('.js-size-out'); if (out) out.textContent = cmTxt(state.cm);
    const res = $('.js-result'); if (res) res.textContent = 'Uw ' + name(state.mat) + ', gemaakt op ' + cmTxt(state.cm) + '.';
    const order = $('.js-order'); if (order) order.href = isLeer(state.mat) ? LEER[state.mat].url : STONE_URL;
    const mail = $('.js-mail');
    if (mail) {
      const body = `Hallo Di Maschi,\n\nIk wil graag een armband laten maken:\n- ${name(state.mat)}\n- polsmaat ${cmTxt(state.cm)}\n\nMet vriendelijke groet,\n`;
      mail.href = 'mailto:info@dimaschi.nl?subject=' + encodeURIComponent('Armband op maat, ' + cmTxt(state.cm)) + '&body=' + encodeURIComponent(body);
    }
    const radio = $(`input[name="mat"][value="${state.mat}"]`); if (radio) radio.checked = true;
    if (currentScene === 'leer') setBar('leer');
    // Lusso-blok
    if (isLeer(state.mat)) {
      draw($('.js-plate'), leer({ cx: 450, cy: 470, r: 330, kleur: state.mat, band: 70 }));
      const l = $('.js-lusso-link'); if (l) l.href = LEER[state.mat].url;
      $$('.tabs button').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.colour === state.mat)));
    }
  }

  /* ---------- vaste scènes ---------- */
  draw($('.scene[data-look="steen"] .js-bracelet'), steen({ r: 165, soort: 'tijgeroog', size: 17 }));
  draw($('.scene[data-look="ketting"] .js-bracelet'), ketting({ r: 175 }));
  draw($('.scene[data-look="riem"] .js-bracelet'), riem({ scale: 1.05 }));
  render();

  /* ---------- kenmerkende beweging: het leer wisselt langzaam van kleur ---------- */
  let touched = false;
  const cycle = ['cognac', 'zwart', 'blauw'];
  const timer = reduce ? null : setInterval(() => {
    if (touched || document.hidden || currentScene !== 'leer') return;
    state.mat = cycle[(cycle.indexOf(state.mat) + 1) % cycle.length];
    render(true);
  }, 6000);
  const stopCycle = () => {
    touched = true; if (timer) clearInterval(timer);
  };

  /* ---------- bediening ---------- */
  const range = $('#pols');
  if (range) range.addEventListener('input', () => { stopCycle(); state.cm = parseFloat(range.value); showScene('leer'); render(); });
  $$('input[name="mat"]').forEach((r) => r.addEventListener('change', () => { stopCycle(); state.mat = r.value; showScene('leer'); render(true); }));
  const tabs = $$('.tabs button');
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => {
      stopCycle(); state.mat = b.dataset.colour;
      const radio = $(`input[name="mat"][value="${state.mat}"]`); if (radio) radio.checked = true;
      showScene('leer'); render(true);
    });
    b.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      next.focus(); next.click();
    });
  });

  /* ---------- podium wisselt mee met de sectie ---------- */
  function showScene(id) {
    if (id === currentScene) return;
    currentScene = id;
    $$('.scene').forEach((s) => {
      const on = s.dataset.look === id;
      s.classList.toggle('is-on', on);
      s.setAttribute('aria-hidden', String(!on));
    });
    setBar(id);
  }
  if ('IntersectionObserver' in window) {
    const so = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) showScene(e.target.dataset.stage); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    $$('[data-stage]').forEach((el) => so.observe(el));
  }

  /* ---------- entree per sectie, getrapt ---------- */
  const reveals = $$('.reveal');
  $$('section, header').forEach((sec) => {
    $$('.reveal', sec).forEach((el, i) => el.style.setProperty('--d', Math.min(i, 8) * 80 + 'ms'));
  });
  if (reduce || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-in'));
  } else {
    const ro = new IntersectionObserver((entries, obs) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); obs.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach((el) => ro.observe(el));
    // vangnet: alles zichtbaar na 4 seconden voor wie snel springt
    setTimeout(() => reveals.forEach((el) => { if (el.getBoundingClientRect().top < innerHeight) el.classList.add('is-in'); }), 4000);
  }

  /* ---------- geschulpte rand van de prijslijst ---------- */
  const menu = $('.menu');
  function scallop() {
    if (!menu) return;
    const w = menu.offsetWidth, h = menu.offsetHeight, tooth = 26, depth = 10;
    const n = Math.max(6, Math.round(w / tooth)), tw = w / n, pts = [];
    for (let i = 0; i < n; i++) for (let k = 0; k <= 6; k++) {
      const t = k / 6, x = (i + t) * tw, y = Math.sin(t * Math.PI) * depth;
      pts.push(`${f(x)}px ${f(y)}px`);
    }
    for (let i = n - 1; i >= 0; i--) for (let k = 6; k >= 0; k--) {
      const t = k / 6, x = (i + t) * tw, y = h - Math.sin(t * Math.PI) * depth;
      pts.push(`${f(x)}px ${f(y)}px`);
    }
    menu.style.clipPath = `polygon(${pts.join(',')})`;
  }
  scallop();
  if ('ResizeObserver' in window && menu) new ResizeObserver(scallop).observe(menu);

  /* ---------- fotostrook in de winkelsectie ---------- */
  const strip = $('.js-strip');
  if (strip) {
    const grounds = ['#cec8bb', '#456f3a', '#2a1d17', '#b9b2a3', '#e5e1d8', '#3a2a22'];
    const tiles = [
      [3, 4, (w, h) => leer({ cx: w / 2, cy: h / 2, r: w * .32, kleur: 'cognac', band: 22 })],
      [1, 1, (w, h) => steen({ cx: w / 2, cy: h / 2, r: w * .32, soort: 'onyx', size: 9 })],
      [3, 2, (w, h) => riem({ cx: w / 2, cy: h / 2, scale: .32 })],
      [3, 4, (w, h) => leer({ cx: w / 2, cy: h / 2, r: w * .32, kleur: 'zwart', band: 22 })],
      [1, 1, (w, h) => ketting({ cx: w / 2, cy: h / 2, r: w * .3 })],
      [3, 2, (w, h) => steen({ cx: w / 2, cy: h / 2, r: h * .32, soort: 'tijgeroog', size: 9 })],
      [3, 4, (w, h) => leer({ cx: w / 2, cy: h / 2, r: w * .32, kleur: 'blauw', band: 22 })],
      [1, 1, (w, h) => steen({ cx: w / 2, cy: h / 2, r: w * .32, soort: 'lava', size: 9 })],
      [3, 2, (w, h) => leer({ cx: w * .35, cy: h * .6, r: h * .62, kleur: 'cognac', band: 30 })],
      [3, 4, (w, h) => steen({ cx: w / 2, cy: h / 2, r: w * .32, soort: 'onyx', size: 8 })],
      [1, 1, (w, h) => leer({ cx: w / 2, cy: h * .7, r: w * .5, kleur: 'zwart', band: 28 })],
      [3, 2, (w, h) => ketting({ cx: w / 2, cy: h / 2, r: h * .3 })],
    ];
    let html = '';
    tiles.forEach(([a, b, fn], i) => {
      const h = 300, w = Math.round(h * a / b);
      html += `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="aspect-ratio:${w}/${h}"><rect width="${w}" height="${h}" fill="${grounds[i % grounds.length]}"/>${fn(w, h)}</svg>`;
    });
    strip.innerHTML = html + html;
  }

  /* ---------- footer: grote vlecht op de achtergrond ---------- */
  draw($('.js-footer-art'),
    leer({ cx: 1180, cy: 260, r: 520, kleur: 'cognac', band: 120, ornaments: false }) +
    leer({ cx: 260, cy: 980, r: 420, kleur: 'zwart', band: 110, ornaments: false }));
})();
