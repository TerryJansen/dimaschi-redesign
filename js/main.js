/* Di Maschi — interactie. Geen externe bibliotheken. */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const LUSSO = {
    zwart: { naam: 'Zwart', url: 'https://www.dimaschi.nl/a-58014816/zilveren-armbanden/lusso-black-leren-armband-a/' },
    cognac: { naam: 'Cognac', url: 'https://www.dimaschi.nl/a-58014645/zilveren-armbanden/lusso-cognac-leren-armband/' },
    blauw: { naam: 'Blauw', url: 'https://www.dimaschi.nl/a-58014981/zilveren-armbanden/lusso-blue-leren-armband-b/' },
  };
  const STONE = 'https://www.dimaschi.nl/c-5053921/natuurstenen-armbanden/';
  const MAT = {
    zwart: { naam: 'Lusso, zwart leer', kort: 'Leer, zwart', url: LUSSO.zwart.url },
    cognac: { naam: 'Lusso, cognac leer', kort: 'Leer, cognac', url: LUSSO.cognac.url },
    blauw: { naam: 'Lusso, blauw leer', kort: 'Leer, blauw', url: LUSSO.blauw.url },
    onyx: { naam: 'Onyx, natuursteen', kort: 'Onyx', url: STONE },
    tijgeroog: { naam: 'Tijgeroog, natuursteen', kort: 'Tijgeroog', url: STONE },
    lava: { naam: 'Lavasteen, natuursteen', kort: 'Lavasteen', url: STONE },
  };
  const cmTxt = (cm) => cm.toFixed(1).replace('.', ',').replace(',0', '') + ' cm';

  /* aankondiging wisselt */
  const msgs = $$('.announce__msg');
  if (msgs.length > 1 && !reduce) {
    let i = 0;
    setInterval(() => { msgs[i].classList.remove('is-active'); i = (i + 1) % msgs.length; msgs[i].classList.add('is-active'); }, 4500);
  }

  /* kop krijgt schaduw na scrollen */
  const header = $('.js-header');
  const onScroll = () => header && header.classList.toggle('is-scrolled', window.scrollY > 10);
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* hero: langzame zoom en tekst die opkomt */
  const hero = $('.hero');
  if (hero) requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('is-active')));

  /* showcase: beelden, miniaturen en kleur */
  function show(key) {
    $$('.showcase__img').forEach((im) => im.classList.toggle('is-active', im.dataset.key === key));
    $$('.showcase__thumb').forEach((t) => t.classList.toggle('is-active', t.dataset.key === key));
    if (LUSSO[key]) {
      $$('.swatch').forEach((s) => { const on = s.dataset.key === key; s.classList.toggle('is-active', on); s.setAttribute('aria-checked', String(on)); });
      const cn = $('.js-colname'); if (cn) cn.textContent = LUSSO[key].naam;
      const l = $('.js-lusso'); if (l) l.href = LUSSO[key].url;
    }
  }
  $$('.showcase__thumb').forEach((t) => t.addEventListener('click', () => show(t.dataset.key)));
  const sw = $$('.swatch');
  sw.forEach((s, i) => {
    s.addEventListener('click', () => show(s.dataset.key));
    s.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const n = sw[(i + (e.key === 'ArrowRight' ? 1 : sw.length - 1)) % sw.length];
      n.focus(); n.click();
    });
  });

  /* carrousel: pijlen */
  const car = $('.js-carousel'), prev = $('.js-prev'), next = $('.js-next');
  if (car && prev && next) {
    const step = () => (car.firstElementChild ? car.firstElementChild.getBoundingClientRect().width + 14 : 300);
    prev.addEventListener('click', () => car.scrollBy({ left: -step(), behavior: reduce ? 'auto' : 'smooth' }));
    next.addEventListener('click', () => car.scrollBy({ left: step(), behavior: reduce ? 'auto' : 'smooth' }));
    const upd = () => { prev.disabled = car.scrollLeft < 4; next.disabled = car.scrollLeft + car.clientWidth > car.scrollWidth - 4; };
    car.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd); upd();
  }

  /* op maat: de armband groeit mee */
  const state = { mat: 'cognac', cm: 18.5 };
  const fit = $('.js-fit');
  function renderFit(swap) {
    if (!fit) return;
    const m = MAT[state.mat];
    $('.js-out').textContent = cmTxt(state.cm);
    $('.js-matname').textContent = m.kort;
    $('.js-result').textContent = `${m.naam}, op ${cmTxt(state.cm)}.`;
    $('.js-fitcap').textContent = `Getoond op ${cmTxt(state.cm)}`;
    $('.js-order').href = m.url;
    const body = `Hallo Di Maschi,\n\nIk wil graag een armband laten maken:\n- ${m.naam}\n- polsmaat ${cmTxt(state.cm)}\n\nMet vriendelijke groet,\n`;
    $('.js-mail').href = 'mailto:info@dimaschi.nl?subject=' + encodeURIComponent('Armband op maat, ' + cmTxt(state.cm)) + '&body=' + encodeURIComponent(body);
    if (!fit) return;
    fit.style.transform = `scale(${(state.cm / 19).toFixed(3)})`;
    fit.alt = `Voorbeeld: ${m.naam}, op ${cmTxt(state.cm)}`;
    if (swap) {
      fit.style.opacity = '0';
      setTimeout(() => { fit.src = `img/card-${state.mat}.webp`; fit.style.opacity = '1'; }, reduce ? 0 : 250);
    }
  }
  const range = $('#pols');
  if (range) range.addEventListener('input', () => { state.cm = parseFloat(range.value); renderFit(false); });
  $$('input[name="mat"]').forEach((r) => r.addEventListener('change', () => { state.mat = r.value; renderFit(true); }));
  renderFit(false);

  /* onthullen bij scrollen */
  const reveals = $$('.reveal');
  if (reduce || !('IntersectionObserver' in window)) reveals.forEach((el) => el.classList.add('is-in'));
  else {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); obs.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach((el) => io.observe(el));
  }
})();
