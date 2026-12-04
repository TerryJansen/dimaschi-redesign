/* Di Maschi — interactie en beweging. Geen externe bibliotheken. */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const MAT = {
    zwart:     { naam: 'Lusso, zwart leer',  url: 'https://www.dimaschi.nl/a-58014816/zilveren-armbanden/lusso-black-leren-armband-a/' },
    cognac:    { naam: 'Lusso, cognac leer', url: 'https://www.dimaschi.nl/a-58014645/zilveren-armbanden/lusso-cognac-leren-armband/' },
    blauw:     { naam: 'Lusso, blauw leer',  url: 'https://www.dimaschi.nl/a-58014981/zilveren-armbanden/lusso-blue-leren-armband-b/' },
    onyx:      { naam: 'Onyx, natuursteen',      url: 'https://www.dimaschi.nl/c-5053921/natuurstenen-armbanden/' },
    tijgeroog: { naam: 'Tijgeroog, natuursteen', url: 'https://www.dimaschi.nl/c-5053921/natuurstenen-armbanden/' },
    lava:      { naam: 'Lavasteen, natuursteen', url: 'https://www.dimaschi.nl/c-5053921/natuurstenen-armbanden/' },
  };
  const cmTxt = (cm) => cm.toFixed(1).replace('.', ',').replace(',0', '') + ' cm';

  /* ---------- Lusso: kleur kiezen ---------- */
  const swaps = $$('.swap button');
  function setLusso(col) {
    swaps.forEach((b) => b.setAttribute('aria-checked', String(b.dataset.col === col)));
    $$('.show__macro').forEach((im) => im.classList.toggle('is-on', im.dataset.col === col));
    const whole = $('.js-whole');
    if (whole) {
      whole.style.opacity = '0';
      setTimeout(() => { whole.src = `img/product-${col}.webp`; whole.alt = `De hele Lusso-armband in ${col}`; whole.style.opacity = '1'; }, reduce ? 0 : 250);
    }
    const l = $('.js-lusso'); if (l) l.href = MAT[col].url;
  }
  swaps.forEach((b, i) => {
    b.addEventListener('click', () => setLusso(b.dataset.col));
    b.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const n = swaps[(i + (e.key === 'ArrowRight' ? 1 : swaps.length - 1)) % swaps.length];
      n.focus(); n.click();
    });
  });

  /* ---------- Op maat: de armband groeit mee ---------- */
  const state = { mat: 'cognac', cm: 18.5 };
  const fit = $('.js-fit');
  function renderFit(swapImage) {
    const m = MAT[state.mat];
    $('.js-out').textContent = cmTxt(state.cm);
    $('.js-result').textContent = `${m.naam}, gemaakt op ${cmTxt(state.cm)}.`;
    $('.js-fitcap').textContent = `Getoond op ${cmTxt(state.cm)}. De armband groeit mee met uw maat.`;
    $('.js-order').href = m.url;
    const body = `Hallo Di Maschi,\n\nIk wil graag een armband laten maken:\n- ${m.naam}\n- polsmaat ${cmTxt(state.cm)}\n\nMet vriendelijke groet,\n`;
    $('.js-mail').href = 'mailto:info@dimaschi.nl?subject=' + encodeURIComponent('Armband op maat, ' + cmTxt(state.cm)) + '&body=' + encodeURIComponent(body);
    if (!fit) return;
    fit.style.transform = `scale(${(state.cm / 20).toFixed(3)})`;
    fit.alt = `Voorbeeld: ${m.naam}, op ${cmTxt(state.cm)}`;
    if (swapImage) {
      fit.style.opacity = '0';
      setTimeout(() => { fit.src = `img/product-${state.mat}.webp`; fit.style.opacity = '1'; }, reduce ? 0 : 280);
    }
  }
  const range = $('#pols');
  if (range) range.addEventListener('input', () => { state.cm = parseFloat(range.value); renderFit(false); });
  $$('input[name="mat"]').forEach((r) => r.addEventListener('change', () => { state.mat = r.value; renderFit(true); }));
  renderFit(false);

  /* ---------- Collectie: omschrijving bij aanwijzen ---------- */
  const desc = $('.js-desc');
  if (desc) {
    const base = desc.textContent;
    $$('.index__col a').forEach((a) => {
      const show = () => { desc.textContent = a.dataset.d; };
      a.addEventListener('mouseenter', show);
      a.addEventListener('focus', show);
    });
    const idx = $('.index');
    if (idx) idx.addEventListener('mouseleave', () => { desc.textContent = base; });
  }

  /* ---------- Entree per sectie, getrapt ---------- */
  const reveals = $$('.reveal');
  $$('section').forEach((sec) => $$('.reveal', sec).forEach((el, i) => el.style.setProperty('--d', Math.min(i, 8) * 85 + 'ms')));
  if (reduce || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); obs.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -10% 0px' });
    reveals.forEach((el) => io.observe(el));
  }

  /* ---------- Scroll: de naam weegt zwaar, het beeld zakt mee ---------- */
  if (!reduce) {
    const name = $('.js-name'), foot = $('.js-foot'), heroImg = $('.js-heroimg');
    let ticking = false;
    const clamp = (v) => Math.max(0, Math.min(1, v));
    function onScroll() {
      ticking = false;
      const y = window.scrollY, vh = window.innerHeight;
      const p = clamp(y / vh);
      if (name) name.style.scale = String(1 - 0.06 * p);
      if (heroImg) heroImg.style.translate = `0 ${(p * 12).toFixed(2)}%`;
      if (foot) {
        const end = document.documentElement.scrollHeight - vh;
        const q = clamp(1 - (end - y) / vh);
        foot.style.scale = String(0.93 + 0.07 * q);
      }
    }
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
    onScroll();
  }
})();
