(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const keep = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* the page works without it */ } },
  };

  // Theme
  $('#theme').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next; keep.set('bf-theme', next);
  });

  // Menus
  const nav = $('nav.main'), menu = $('.menu'), drops = $$('.drop');
  const closeDrops = (but) => drops.forEach((d) => { if (d !== but) { d.classList.remove('open'); $('button', d).setAttribute('aria-expanded', 'false'); } });
  drops.forEach((d) => {
    const b = $('button', d);
    const set = (on) => { closeDrops(d); d.classList.toggle('open', on); b.setAttribute('aria-expanded', on); };
    b.addEventListener('click', () => set(!d.classList.contains('open') || (matchMedia('(hover: hover) and (min-width: 901px)').matches && d.matches(':hover'))));
    let t;
    d.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && innerWidth > 900) { clearTimeout(t); set(true); } });
    d.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && innerWidth > 900) t = setTimeout(() => set(false), 180); });
  });
  menu.addEventListener('click', () => { const on = !nav.classList.contains('open'); nav.classList.toggle('open', on); menu.setAttribute('aria-expanded', on); });
  addEventListener('click', (e) => { if (!e.target.closest('.drop')) closeDrops(); if (e.target.closest('nav.main a')) { nav.classList.remove('open'); closeDrops(); } });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeDrops(); nav.classList.remove('open'); } });

  // Search
  const find = $('dialog.find'), box = $('input', find), list = $('ul', find);
  let on = 0;
  const results = () => {
    const words = box.value.toLowerCase().split(/\s+/).filter(Boolean);
    const scored = (window.BRIGHTFORTH_INDEX || []).map((x) => {
      const title = x.t.toLowerCase(), all = (x.t + ' ' + x.d + ' ' + x.p).toLowerCase();
      return { x, n: words.every((w) => all.includes(w)) ? words.reduce((a, w) => a + (title.includes(w) ? 3 : 1), 0) : 0 };
    }).filter((s) => !words.length || s.n).sort((a, b) => b.n - a.n).slice(0, 8);
    list.textContent = '';
    scored.forEach(({ x }) => {
      const li = document.createElement('li'), a = document.createElement('a'), b = document.createElement('b'), s = document.createElement('small');
      a.href = x.u; b.textContent = x.t; s.textContent = x.p + ': ' + x.d; a.append(b, s); li.append(a); list.append(li);
      a.addEventListener('click', () => find.close());
    });
    if (!scored.length) list.innerHTML = '<li><a>Nothing matches. Try a shorter word.</a></li>';
    on = 0; mark();
  };
  const mark = () => $$('a', list).forEach((a, i) => { a.classList.toggle('on', i === on); if (i === on) a.scrollIntoView({ block: 'nearest' }); });
  const openFind = () => { if (!find.open) { find.showModal(); box.value = ''; results(); box.focus(); } };
  $('#search').addEventListener('click', openFind);
  box.addEventListener('input', results);
  find.addEventListener('click', (e) => { if (e.target === find) find.close(); });
  box.addEventListener('keydown', (e) => {
    const all = $$('a[href]', list);
    if (e.key === 'ArrowDown') { on = Math.min(on + 1, all.length - 1); mark(); e.preventDefault(); }
    if (e.key === 'ArrowUp') { on = Math.max(on - 1, 0); mark(); e.preventDefault(); }
    if (e.key === 'Enter' && all[on]) { find.close(); location.href = all[on].href; }
  });
  addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openFind(); }
    if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); openFind(); }
  });

  // Reading progress and back to top
  const bar = $('.progress'), up = $('.up');
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (max > 0 ? (scrollY / max) * 100 : 0) + '%';
    up.classList.toggle('on', scrollY > 700);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  up.addEventListener('click', () => scrollTo({ top: 0 }));

  const seen = new IntersectionObserver((all) => all.forEach((x) => {
    if (x.isIntersecting) { x.target.classList.add('seen'); seen.unobserve(x.target); }
  }), { threshold: 0.08 });
  $$('.reveal').forEach((el) => seen.observe(el));

  // Tabs, with arrow keys
  $$('[role=tablist]').forEach((tl) => {
    const tabs = $$('[role=tab]', tl);
    const pick = (t) => tabs.forEach((x) => {
      const sel = x === t; x.setAttribute('aria-selected', sel); x.tabIndex = sel ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !sel;
    });
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => pick(t));
      t.addEventListener('keydown', (e) => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; pick(n); n.focus(); }
      });
    });
  });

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
  $$('[data-fill]').forEach((m) => setTimeout(() => m.style.setProperty('--w', m.dataset.fill), 500));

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

  // Demonstration: raise the whole target, then release one stage at a time
  const demo = $('#demo');
  if (demo) {
    const goal = 900, part = 300;
    let raised = 0, paid = 0;
    const money = (n) => 'USD ' + n.toLocaleString('en-US');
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
      const done = paid / part, full = raised >= goal;
      $('#held').textContent = money(raised - paid);
      $('#paid').textContent = money(paid);
      $('#bar').style.setProperty('--w', (raised / goal) * 100 + '%');
      $('#raised').textContent = money(raised) + ' of ' + money(goal);
      $$('.stone', demo).forEach((s, i) => {
        const released = i < done, now = full && i === done;
        s.classList.toggle('done', released); s.classList.toggle('now', now);
        $('span', s).textContent = released ? 'Released' : now ? 'Proof in review' : 'Locked';
      });
      give.disabled = full;
      prove.disabled = !(full && done < 3);
    };
    give.addEventListener('click', () => {
      raised = Math.min(goal, raised + 150); coin('#pipe1'); setTimeout(() => hit('#vault'), 700);
      say.textContent = raised >= goal
        ? 'Target reached. The owner can now send proof for stage 1.'
        : 'Held in escrow. No stage is paid until the whole target is raised.';
      paint();
    });
    prove.addEventListener('click', () => {
      paid += part; coin('#pipe2'); setTimeout(() => hit('#owner'), 700);
      say.textContent = paid >= goal ? 'Every stage was proved and paid. The campaign is complete.' : 'Only this stage is paid. The next one needs its own proof.';
      paint();
    });
    again.addEventListener('click', () => { raised = paid = 0; say.textContent = 'Press "Contribute" to begin.'; paint(); });
    paint();
  }

  // Scam quiz
  const quiz = $('#quiz');
  if (quiz) {
    const cases = [
      ['"Pay a small processing fee today and I will push your campaign to the top."', true, 'There is no fee to apply or to be featured by paying a person. Report it.'],
      ['"Your stage 2 proof is in review. We will notify you in the app when it is decided."', false, 'This is how it should work: proof is reviewed and you hear about it inside the app.'],
      ['"Send the money straight to my number so the campaign does not take a cut."', true, 'Money sent outside the platform has no escrow and no refund.'],
      ['"I am from support. Read me the code that was just sent to your phone."', true, 'Nobody needs your sign-in code. Never share it, not even with staff.'],
    ];
    let i = 0, right = 0;
    const q = $('blockquote', quiz), why = $('.why', quiz), next = $('#next'), answers = $$('[data-a]', quiz);
    const show = () => { q.textContent = cases[i][0]; why.textContent = 'Question ' + (i + 1) + ' of ' + cases.length + '.'; answers.forEach((b) => { b.disabled = false; }); next.hidden = true; };
    answers.forEach((b) => b.addEventListener('click', () => {
      const ok = (b.dataset.a === 'scam') === cases[i][1]; if (ok) right++;
      why.textContent = (ok ? 'Correct. ' : 'Not quite. ') + cases[i][2];
      answers.forEach((x) => { x.disabled = true; });
      next.hidden = false; next.textContent = i === cases.length - 1 ? 'See your score' : 'Next';
    }));
    next.addEventListener('click', () => {
      if (i < cases.length - 1) { i++; show(); return; }
      if (next.textContent === 'Start over') { i = 0; right = 0; show(); return; }
      q.textContent = 'You got ' + right + ' of ' + cases.length + ' right.'; why.textContent = 'When in doubt, do not pay and do not share codes.'; next.textContent = 'Start over';
    });
    show();
  }

  // Campaign planner
  const plan = $('#planner');
  if (plan) {
    const f = (id) => $('#' + id), rows = f('rows');
    const money = (c) => 'USD ' + (c / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const cents = (v) => Math.max(0, Math.round((parseFloat(v) || 0) * 100));
    const addRow = (title = '', amount = '') => {
      const d = document.createElement('div'); d.className = 'mrow';
      d.innerHTML = '<label class="field"><input class="mt" placeholder="What this stage pays for" aria-label="Stage name" maxlength="120"></label><label class="field"><input class="ma" type="number" min="1" step="0.01" placeholder="USD" aria-label="Stage amount in US dollars"></label><button type="button" aria-label="Remove this stage">&times;</button>';
      $('.mt', d).value = title; $('.ma', d).value = amount;
      $('button', d).addEventListener('click', () => { if (rows.children.length > 1) { d.remove(); draw(); } });
      rows.append(d);
    };
    const data = () => ({
      type: f('type').value, title: f('title').value, category: f('category').value, creditor: f('creditor').value, days: f('days').value,
      stages: $$('.mrow', rows).map((r) => [$('.mt', r).value, $('.ma', r).value]),
    });
    const draw = () => {
      const d = data(), debt = d.type === 'DEBT';
      f('creditor-field').hidden = !debt;
      const total = d.stages.reduce((a, s) => a + cents(s[1]), 0);
      f('p-type').textContent = (debt ? 'Debt' : 'Project') + ', ' + f('category').selectedOptions[0].textContent;
      f('p-title').textContent = d.title.trim() || 'Your campaign title';
      f('p-total').textContent = money(total);
      f('p-days').textContent = d.days ? d.days + ' day deadline' : 'No deadline';
      const list = f('p-stages'); list.textContent = '';
      d.stages.forEach((s, i) => {
        const row = document.createElement('div'); row.className = 'stone';
        const mark = document.createElement('i'), name = document.createTextNode(s[0].trim() || 'Stage ' + (i + 1)), amt = document.createElement('span');
        amt.textContent = money(cents(s[1])); row.append(mark, name, amt); list.append(row);
      });
      const bad = [];
      if (!d.title.trim()) bad.push('Add a title.');
      if (debt && !d.creditor.trim()) bad.push('Say who the debt is owed to.');
      if (d.stages.some((s) => !s[0].trim() || cents(s[1]) < 100)) bad.push('Every stage needs a name and at least USD 1.00.');
      if (d.days && (d.days < 1 || d.days > 365 || d.days % 1)) bad.push('The deadline must be from 1 to 365 days.');
      const out = f('issues'); out.textContent = '';
      bad.forEach((b) => { const li = document.createElement('li'); li.textContent = b; out.append(li); });
      f('ready').hidden = bad.length > 0;
      keep.set('bf-plan', JSON.stringify(d));
    };
    const load = (d) => {
      ['type', 'title', 'category', 'creditor', 'days'].forEach((k) => { if (d[k] !== undefined) f(k).value = d[k]; });
      rows.textContent = ''; (d.stages.length ? d.stages : [['', '']]).forEach((s) => addRow(s[0], s[1])); draw();
    };
    const blank = { type: 'PROJECT', title: '', category: 'BUSINESS', creditor: '', days: '60', stages: [['', ''], ['', ''], ['', '']] };
    let saved = null;
    try { saved = JSON.parse(keep.get('bf-plan')); } catch { saved = null; }
    load(saved && Array.isArray(saved.stages) ? saved : blank);
    plan.addEventListener('input', draw);
    plan.addEventListener('submit', (e) => e.preventDefault());
    f('add').addEventListener('click', () => { addRow(); draw(); });
    f('example').addEventListener('click', () => load({ type: 'PROJECT', title: 'A cold room for our fish market', category: 'BUSINESS', creditor: '', days: '90', stages: [['Buy the cooling unit', '1200'], ['Build and insulate the room', '800'], ['Solar power', '400']] }));
    f('clear').addEventListener('click', () => load(blank));
    f('print').addEventListener('click', () => print());
    f('copy').addEventListener('click', async () => {
      const text = [f('p-title').textContent, f('p-type').textContent, 'Target: ' + f('p-total').textContent, f('p-days').textContent,
        ...$$('#p-stages .stone').map((s, i) => (i + 1) + '. ' + s.childNodes[1].textContent + ': ' + s.lastChild.textContent)].join('\n');
      try { await navigator.clipboard.writeText(text); f('copy').textContent = 'Copied'; } catch { f('copy').textContent = 'Copy is blocked here'; }
      setTimeout(() => { f('copy').textContent = 'Copy plan'; }, 1600);
    });
  }

  // Readiness checklist
  const checks = $$('#checklist input');
  if (checks.length) {
    let ticked = [];
    try { ticked = JSON.parse(keep.get('bf-checks')) || []; } catch { ticked = []; }
    const count = () => {
      const n = checks.filter((c) => c.checked).length;
      $('#score').textContent = n + ' of ' + checks.length + ' ready';
      $('#checkbar').style.setProperty('--w', (n / checks.length) * 100 + '%');
      keep.set('bf-checks', JSON.stringify(checks.map((c) => c.checked)));
    };
    checks.forEach((c, i) => { c.checked = !!ticked[i]; c.addEventListener('change', count); });
    count();
  }

  // Filtering the questions
  const filter = $('#filter');
  if (filter) filter.addEventListener('input', () => {
    const q = filter.value.trim().toLowerCase(); let any = false;
    $$('.faq details').forEach((d) => { const hit = d.textContent.toLowerCase().includes(q); d.hidden = !hit; d.open = !!q && hit; any = any || hit; });
    $$('.faq h2').forEach((h) => { let n = h.nextElementSibling, shown = false; while (n && n.tagName === 'DETAILS') { shown = shown || !n.hidden; n = n.nextElementSibling; } h.hidden = !shown; });
    $('#none').hidden = any;
  });

  // Downloads
  const links = window.BRIGHTFORTH_DOWNLOADS;
  if (links && $('.plats')) {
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
