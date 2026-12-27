(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Header, menu and reading progress
  const top = $('header.top'), bar = $('.progress'), menu = $('.menu'), nav = $('nav.main');
  const onScroll = () => {
    top.classList.toggle('stuck', scrollY > 8);
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (max > 0 ? (scrollY / max) * 100 : 0) + '%';
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const setMenu = (open) => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  // Things that appear as you reach them
  const seen = new IntersectionObserver((all) => all.forEach((x) => {
    if (x.isIntersecting) { x.target.classList.add('seen'); seen.unobserve(x.target); }
  }), { threshold: 0.12 });
  $$('.reveal').forEach((el) => seen.observe(el));

  // A field of small chevrons that all lean towards the pointer
  const field = $('#field');
  if (field) {
    const g = field.getContext('2d');
    let w = 0, h = 0, pts = [], mx = null, my = null, on = true;
    const size = () => {
      const d = Math.min(devicePixelRatio || 1, 2);
      w = field.clientWidth; h = field.clientHeight;
      field.width = w * d; field.height = h * d; g.setTransform(d, 0, 0, d, 0, 0);
      pts = [];
      for (let y = 24; y < h; y += 46) for (let x = 24; x < w; x += 46) pts.push({ x, y, a: 0 });
      draw(0);
    };
    const draw = (t) => {
      g.clearRect(0, 0, w, h);
      for (const p of pts) {
        let aim = Math.sin(p.x * 0.006 + t * 0.0005) * 0.5 + Math.cos(p.y * 0.008 + t * 0.0004) * 0.4;
        let near = 0;
        if (mx !== null) {
          const dx = mx - p.x, dy = my - p.y, d = Math.hypot(dx, dy);
          if (d < 240) { near = 1 - d / 240; aim = Math.atan2(dy, dx); }
        }
        p.a += Math.atan2(Math.sin(aim - p.a), Math.cos(aim - p.a)) * 0.09;
        const s = 4 + near * 4;
        g.save(); g.translate(p.x, p.y); g.rotate(p.a);
        g.strokeStyle = near > 0.05 ? `rgba(255,90,54,${0.2 + near * 0.6})` : 'rgba(255,255,255,0.09)';
        g.lineWidth = 1.6 + near; g.lineCap = 'round'; g.lineJoin = 'round';
        g.beginPath(); g.moveTo(-s / 2, -s); g.lineTo(s / 2, 0); g.lineTo(-s / 2, s); g.stroke();
        g.restore();
      }
    };
    const loop = (t) => { if (on && !document.hidden) draw(t); requestAnimationFrame(loop); };
    addEventListener('resize', size); size();
    new IntersectionObserver(([x]) => { on = x.isIntersecting; }).observe(field);
    if (!still) {
      requestAnimationFrame(loop);
      field.parentElement.addEventListener('pointermove', (e) => {
        const r = field.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top;
      });
      field.parentElement.addEventListener('pointerleave', () => { mx = null; });
    }
  }

  // The phone tilts a little with the pointer
  const stage = $('.stage');
  if (stage && !still) {
    stage.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect();
      stage.style.setProperty('--tx', ((e.clientX - r.left) / r.width - 0.5) * 12);
      stage.style.setProperty('--ty', (0.5 - (e.clientY - r.top) / r.height) * 8);
    });
    stage.addEventListener('pointerleave', () => { stage.style.setProperty('--tx', 0); stage.style.setProperty('--ty', 0); });
  }
  const heroMeter = $('.phone .meter i');
  if (heroMeter) setTimeout(() => heroMeter.style.setProperty('--w', '64%'), 700);

  // The journey: the drawing follows the step you are reading
  const steps = $$('.step'), scenes = $$('.pin .scene');
  if (steps.length) {
    const show = (n) => {
      steps.forEach((s, i) => s.classList.toggle('on', i === n));
      scenes.forEach((s, i) => s.classList.toggle('on', i === n));
    };
    const io = new IntersectionObserver((all) => all.forEach((x) => { if (x.isIntersecting) show(steps.indexOf(x.target)); }),
      { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach((s) => io.observe(s));
    show(0);
  }

  // Demonstration of money held and released in stages
  const demo = $('#demo');
  if (demo) {
    const goal = 90000, part = goal / 3;
    let raised = 0, released = 0, stage3 = 0;
    const money = (n) => 'KES ' + n.toLocaleString('en-US');
    const give = $('#give'), prove = $('#prove'), again = $('#again'), say = $('#say');
    const coin = (pipe) => {
      if (still) return;
      for (let i = 0; i < 3; i++) setTimeout(() => {
        const c = document.createElement('i'); c.className = 'coin'; $(pipe).append(c);
        c.addEventListener('animationend', () => c.remove());
      }, i * 160);
    };
    const hit = (id) => { const n = $(id); n.classList.add('hit'); setTimeout(() => n.classList.remove('hit'), 700); };
    const paint = () => {
      $('#held').textContent = money(raised - released);
      $('#paid').textContent = money(released);
      $('#bar').style.setProperty('--w', (raised / goal) * 100 + '%');
      $('#raised').textContent = money(raised) + ' of ' + money(goal);
      $$('.stone', demo).forEach((s, i) => {
        const done = i < stage3, now = i === stage3 && raised >= part * (i + 1);
        s.classList.toggle('done', done); s.classList.toggle('now', now);
        $('span', s).textContent = done ? 'Released' : now ? 'Waiting for proof' : 'Locked';
      });
      give.disabled = raised >= goal;
      prove.disabled = !(stage3 < 3 && raised >= part * (stage3 + 1));
    };
    give.addEventListener('click', () => {
      raised = Math.min(goal, raised + 15000); coin('#pipe1'); setTimeout(() => hit('#vault'), 700);
      say.textContent = raised >= part * (stage3 + 1)
        ? 'A stage is fully funded. The money waits in escrow until the proof is approved.'
        : 'The contribution is held in escrow. The campaign owner cannot touch it yet.';
      paint();
    });
    prove.addEventListener('click', () => {
      stage3 += 1; released += part; coin('#pipe2'); setTimeout(() => hit('#owner'), 700);
      say.textContent = stage3 === 3
        ? 'Every stage was proved and paid. The campaign is complete.'
        : 'Proof approved, so only this stage is paid out. The rest stays held.';
      paint();
    });
    again.addEventListener('click', () => {
      raised = released = stage3 = 0; say.textContent = 'Press "Contribute" to begin.'; paint();
    });
    paint();
  }

  // Soft light that follows the pointer over feature cards
  $$('.cell').forEach((c) => c.addEventListener('pointermove', (e) => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', e.clientX - r.left + 'px'); c.style.setProperty('--my', e.clientY - r.top + 'px');
  }));

  // Downloads
  const links = window.BRIGHTFORTH_DOWNLOADS;
  if (links) {
    $$('[data-get]').forEach((el) => {
      const [os, kind] = el.dataset.get.split('.');
      const url = (links[os] || {})[kind];
      if (url && /^https:\/\//.test(url)) {
        el.href = url; el.removeAttribute('aria-disabled');
        el.classList.remove('btn-line'); el.classList.add('btn-main');
        $('small', el).textContent = '';
      }
    });
    const ua = navigator.userAgent;
    const mine = /android/i.test(ua) ? 'android'
      : /iphone|ipad|ipod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'ios'
      : /windows/i.test(ua) ? 'windows' : /mac os/i.test(ua) ? 'macos' : /linux|cros/i.test(ua) ? 'linux' : 'web';
    const card = $('#' + mine);
    if (card) {
      card.classList.add('yours');
      card.insertAdjacentHTML('afterbegin', '<span class="badge">Your device</span>');
      card.parentElement.prepend(card);
    }
  }
})();
