// Repeatable playtest. Same players, same questions, any version of the page.
// For each question: how many taps to get there, is the answer on screen without
// scrolling, how far down is it, and how much else is on screen competing with it.
window.playtest = async (version, enter) => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const $ = (s) => document.querySelector(s),
    $$ = (s) => [...document.querySelectorAll(s)];
  const vis = (e) => e && e.offsetParent !== null && e.getClientRects().length;
  let taps = 0;
  const tap = async (e) => {
    if (!e) return false;
    e.click();
    taps++;
    await wait(60);
    return true;
  };
  const moves = async (line) => {
    // tap listed moves; the board is one drag, counted as 2 taps
    for (const m of line.split(' ')) {
      let b = $$(`[data-play="${CSS.escape(m)}"],[data-path="${CSS.escape(m)}"]`).find(vis);
      if (!b) {
        const t = $('.jump [data-to=moves]');
        if (vis(t)) await tap(t);
        b = $$(`[data-play="${CSS.escape(m)}"],[data-path="${CSS.escape(m)}"]`).find(vis);
      }
      if (!b && $('#all')) {
        await tap($('#all'));
        b = $$(`[data-play="${CSS.escape(m)}"],[data-path="${CSS.escape(m)}"]`).find(vis);
      }
      if (b) await tap(b);
      else return `stuck at ${m}`;
    }
    return 'ok';
  };
  const reset = async () => {
    $('.jump [data-to=moves]')?.click();
    $('#moves [data-go="0"]')?.click();
    $('main').scrollTop = 0;
    await wait(80);
    if (enter) enter();
    await wait(80);
    taps = 0;
  };
  const find = (re) => {
    // smallest visible element holding the answer
    let best = null;
    for (const e of $$('main *,header *'))
      if (vis(e) && !/SCRIPT|OPTION|SELECT/.test(e.tagName) && re.test(e.textContent)) {
        const better =
          !best ||
          (where(e).seen !== where(best).seen
            ? where(e).seen
            : e.textContent.length < best.textContent.length);
        if (better) best = e;
      }
    return best;
  };
  const where = (e) => {
    if (!e) return { seen: false, down: null };
    const r = e.getBoundingClientRect(),
      floor =
        $('nav.tabsbar') && vis($('nav.tabsbar'))
          ? $('nav.tabsbar').getBoundingClientRect().top
          : innerHeight;
    return {
      seen: r.top >= 0 && r.top + Math.min(r.height, 20) <= floor,
      down: Math.max(0, Math.round(r.top + Math.min(r.height, 20) - floor)),
    };
  };
  const out = [];
  const ask = (who, q, e, note) => out.push({ who, q, taps, ...where(e), note });
  const openTab = async (t) => {
    const b = $(`.jump [data-to=${t}]`);
    if (vis(b)) {
      await tap(b);
      await wait(700);
    }
  };
  const PLANS = /^Common plans$/;

  // Sam, new, plays 1.e4 Nf3 Bc4 by habit
  await reset();
  let r = await moves('e4 e5 Nf3 Nc6 Bc4');
  ask('Sam', 'What is this called?', find(/^Italian Game/), r);
  ask('Sam', 'What will they play next?', find(/3\.\.\.\s?Bc5|^Bc5/));
  await openTab('plans');
  ask('Sam', 'What am I trying to do?', find(PLANS));
  // Priya, 1500, meets the Caro-Kann a lot
  await reset();
  r = await moves('e4 c6 d4 d5');
  ask('Priya', 'What are my choices?', find(/3\.\s?exd5|^exd5/), r);
  ask('Priya', 'Which move wins most?', find(/^(White|Black) wins$/));
  ask('Priya', 'How does each move score?', $$('.mrow .wn').find(vis));
  // Tom, browsing for something fun
  await reset();
  if ($('.jump [data-to=index]')) await tap($('.jump [data-to=index]'));
  ask('Tom', 'Somewhere to start without knowing a move', $$('.ix button').find(vis));
  // Fred-like: learn the King's Indian, watch, practise
  await reset();
  r = await moves('d4 Nf6 c4 g6 Nc3 Bg7');
  ask('Kim', 'Which opening?', find(/^King's Indian/), r);
  await openTab('videos');
  ask('Kim', 'A video', $$('.vid,.video').find(vis));
  if (!where($('#practise')).seen) {
    await tap($('.jump [data-to=board]'));
    await wait(700);
  }
  ask('Kim', 'Practise it', $('#practise'));
  // Lee, opponent went off script
  await reset();
  r = await moves('e4 e5 Nf3 Nc6 Bc4 h6 d4');
  ask('Lee', 'Am I still in something?', find(/^Italian Game/), r);
  ask('Lee', 'What usually happens now?', find(/4\.\.\.\s?exd4|^exd4/));
  // Lee again, and nobody plays this
  await reset();
  window.explorer.jump({ line: 'e4 c5 Nf3 d6 h4 Nf6'.split(' ') });
  await wait(80);
  ask('Lee', 'What was odd, and what is normal?', find(/is rare here\. Most players choose/));
  // Kim again, reading the plans while playing on: do both stay in view?
  await reset();
  await moves('d4 Nf6 c4 g6');
  await openTab('plans');
  taps = 0;
  let kept = 0,
    next = 0,
    steps = 0;
  for (const m of ['Nc3', 'Bg7', 'e4', 'd6']) {
    const near = $$('.mrow[data-play="' + m + '"]').find((e) => vis(e) && where(e).seen);
    if (near) {
      next++;
      await tap(near);
    } else {
      // play it on the board, which is always there: two taps
      const e = window.explorer;
      e.S.line = [...e.S.line.slice(0, e.S.i), m];
      e.S.i++;
      e.draw(null, 'on');
      taps += 2;
      await wait(60);
    }
    steps++;
    if ($$('.plan,.lead').some((e) => vis(e) && where(e).seen)) kept++;
  }
  out.push({
    who: 'Kim',
    q:
      'Read plans while playing on: next move in view ' +
      next +
      '/' +
      steps +
      ', plans in view ' +
      kept +
      '/' +
      steps,
    taps,
    seen: kept === steps,
  });
  // Ana, strong, wants levels compared
  await reset();
  r = await moves('e4 c5 Nf3 d6');
  const level = async (value) => {
    $('#lv').value = value;
    $('#lv').dispatchEvent(new Event('change', { bubbles: true }));
    taps += 2;
    await wait(80);
  };
  if (!$('#lv')) await tap($('.jump [data-to=moves]'));
  await level('cmp');
  ask('Ana', 'Beginner against expert', find(/^Expert/), r);
  await level('4');
  const words = () =>
    $$('main *').filter(
      (e) =>
        vis(e) &&
        !e.children.length &&
        e.textContent.trim() &&
        !e.closest('#board') &&
        where(e).seen &&
        !/OPTION/.test(e.tagName)
    ).length;
  await reset();
  await moves('e4 c6 d4 d5');
  return {
    version,
    size: innerWidth + 'x' + innerHeight,
    onScreen: words(),
    pageLength: Math.max(
      $('main').scrollHeight,
      $('#panel').scrollHeight,
      document.documentElement.scrollHeight
    ),
    sideways: document.documentElement.scrollWidth > innerWidth,
    out: out.map(
      (o) =>
        `${o.who} | ${o.q} | ${o.taps} taps | ${o.seen ? 'on screen' : o.down == null ? 'NOT FOUND' : o.down + 'px down'}${o.note && o.note !== 'ok' ? ' | ' + o.note : ''}`
    ),
  };
};

// Over the most played openings: does each part fit, and is any name cut short?
window.fill = async (count = 60) => {
  const { NAMES, jump, layout } = window.explorer,
    tab = (to) => document.querySelector(`.jump [data-to=${to}]:not(:disabled)`),
    tabbed = layout() !== 'below',
    got = {},
    cut = new Set();
  const top = [...NAMES]
    .filter((n) => n.line.length > 1)
    .sort((a, b) => b.g - a.g)
    .slice(0, count);
  let rows = 0;
  for (const n of top) {
    tab('moves')?.click();
    jump(n);
    for (const e of document.querySelectorAll('.mrow .t small:not(.then),.rep small')) {
      rows++;
      if (e.scrollHeight > e.clientHeight + 2 || e.scrollWidth > e.clientWidth + 1)
        cut.add(e.textContent);
    }
    const page = document.querySelector('main').clientHeight,
      note = (k, e) => (got[k] ??= []).push(e.scrollHeight / (tabbed ? e.clientHeight : page));
    if (tabbed)
      for (const t of ['moves', 'plans', 'videos', 'studies']) {
        if (!tab(t)) continue;
        tab(t).click();
        note(t, document.querySelector('#panel'));
      }
    else {
      note('board and explorer', document.querySelector('#panel'));
      const main = document.querySelector('main');
      note('whole page', main);
    }
  }
  const mid = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
  return {
    names: `${cut.size} of ${rows} names cut short${cut.size ? ': ' + [...cut].slice(0, 4).join(' / ') : ''}`,
    parts: Object.fromEntries(
      Object.entries(got).map(([k, v]) => [
        k,
        `typically ${mid(v).toFixed(1)} screens, longest ${Math.max(...v).toFixed(1)}`,
      ])
    ),
  };
};
