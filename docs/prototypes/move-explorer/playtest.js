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
        const t = $('[data-to=s-moves]');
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
    $('[data-to=s-moves]')?.click();
    $('#start').click();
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
    const b = $(`[data-tab=${t}]`) || $(`[data-to=${t === 'learn' ? 's-plans' : 's-videos'}]`);
    if (vis(b)) {
      await tap(b);
      await wait(700);
    }
  };

  // Sam, new, plays 1.e4 Nf3 Bc4 by habit
  await reset();
  let r = await moves('e4 e5 Nf3 Nc6 Bc4');
  ask('Sam', 'What is this called?', find(/^Italian Game/), r);
  ask('Sam', 'What will they play next?', find(/3\.\.\.\s?Bc5|^Bc5/));
  await openTab('learn');
  ask(
    'Sam',
    'What am I trying to do?',
    find(/^(Plans(from .*)?$|What each side|White's plan|For White)/)
  );
  // Priya, 1500, meets the Caro-Kann a lot
  await reset();
  r = await moves('e4 c6 d4 d5');
  ask('Priya', 'What are my choices?', find(/3\.\s?exd5|^exd5/), r);
  ask('Priya', 'Which move wins most?', find(/^(White|Black) wins$/));
  ask('Priya', 'How does it score?', find(/^(Results from here|White wins \d+%)/));
  // Tom, browsing for something fun
  await reset();
  ask(
    'Tom',
    'Somewhere to start without knowing a move',
    find(/^(Move a piece, or start from|Try one|Start from|Well-known openings|Jump to)/)
  );
  // Fred-like: learn the King's Indian, watch, practise
  await reset();
  r = await moves('d4 Nf6 c4 g6 Nc3 Bg7');
  ask('Kim', 'Which opening?', find(/^King's Indian/), r);
  await openTab('watch');
  ask('Kim', 'A video', $$('.vid,.video').find(vis));
  ask('Kim', 'Practise it', $('#practise'));
  // Lee, opponent went off script
  await reset();
  r = await moves('e4 e5 Nf3 Nc6 Bc4 h6 d4');
  ask('Lee', 'Am I still in something?', find(/^Italian Game/), r);
  ask('Lee', 'What usually happens now?', find(/4\.\.\.\s?exd4|^exd4/));
  // Kim again, reading the plans while playing on: do both stay in view?
  await reset();
  await moves('d4 Nf6 c4 g6');
  await openTab('learn');
  taps = 0;
  let kept = 0,
    next = 0,
    steps = 0;
  for (const m of ['Nc3', 'Bg7', 'e4', 'd6']) {
    const near = $$('.quick [data-play="' + m + '"],.mrow[data-play="' + m + '"]').find(
      (e) => vis(e) && where(e).seen
    );
    if (near) {
      next++;
      await tap(near);
    } else {
      const b = $('[data-play="' + m + '"]');
      if (b) {
        b.click();
        taps += 2;
        await wait(60);
      }
    }
    steps++;
    if (where(find(/^(Common plans|Plans)( ?from .*)?$/)).seen) kept++;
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
  const m = $('[data-to=s-moves]');
  if (!$('#compare') && m) await tap(m);
  const cmp = $('#compare');
  if (vis(cmp)) await tap(cmp);
  ask('Ana', 'Beginner against expert', find(/^Expert/), r);
  $('#compare')?.getAttribute('aria-pressed') === 'true' && $('#compare').click();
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
    pageLength: Math.max($('#panel').scrollHeight, document.documentElement.scrollHeight),
    sideways: document.documentElement.scrollWidth > innerWidth,
    out: out.map(
      (o) =>
        `${o.who} | ${o.q} | ${o.taps} taps | ${o.seen ? 'on screen' : o.down == null ? 'NOT FOUND' : o.down + 'px down'}${o.note && o.note !== 'ok' ? ' | ' + o.note : ''}`
    ),
  };
};

// How much of the column each part fills, over the most played openings.
// Tells you what a tab would look like: too long to fit, or mostly empty.
window.fill = async (count = 60) => {
  const { NAMES, S, jump, draw } = window.explorer,
    was = S.lay,
    P = document.querySelector('#panel'),
    got = {};
  S.lay = 'scroll';
  const top = [...NAMES]
    .filter((n) => n.line.length > 1)
    .sort((a, b) => b.g - a.g)
    .slice(0, count);
  let whole = 0;
  for (const n of top) {
    jump(n);
    const room = P.clientHeight - (document.querySelector('.jump')?.offsetHeight || 0);
    whole += P.scrollHeight / P.clientHeight;
    for (const id of ['s-moves', 's-overview', 's-plans', 's-videos', 's-studies', 's-who']) {
      const e = document.getElementById(id);
      (got[id] ??= []).push(e ? e.offsetHeight / room : null);
    }
  }
  S.lay = was;
  draw();
  const mid = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
  return {
    screens: +(whole / top.length).toFixed(1),
    parts: Object.fromEntries(
      Object.entries(got).map(([k, v]) => {
        const f = v.filter((x) => x != null);
        return [
          k,
          f.length +
            '/' +
            v.length +
            ' have it, typically fills ' +
            Math.round(mid(f) * 100) +
            '%, fits without scrolling in ' +
            Math.round((f.filter((x) => x <= 1).length / f.length) * 100) +
            '%',
        ];
      })
    ),
  };
};
