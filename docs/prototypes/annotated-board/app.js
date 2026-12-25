import { Chess } from 'https://cdn.jsdelivr.net/npm/chess.js@1.4.0/dist/esm/chess.js';
{
  const $ = (s, r = document) => r.querySelector(s),
    $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
    );
  const S = {
    line: [],
    i: 0,
    flip: false,
    sel: null,
    lv: 4,
    sort: 0,
    all: false,
    more: false,
    extra: 'some',
    pics: true,
    tab: 'moves',
    home: 1,
    kind: 0,
    free: false,
    paste: '',
    stars: new Map(),
    f: { side: '', style: '', fam: '', n: 12 },
    arrows: true,
    pr: null,
    peek: null,
  };
  let POS = new Map(),
    WORDS = new Map(),
    PCS = {},
    NAMES = [],
    BR = [],
    BD = null,
    rows = [],
    hot = null,
    art = null,
    held = null,
    THUMBS = new Map();
  const LEVELS = ['Under 1400', '1400 to 1800', '1800 to 2200', '2200 and over', 'All ratings'];
  const key = (f) => f.split(' ').slice(0, 4).join(' ');
  const at = (n, line = S.line) => {
    const g = new Chess();
    line.slice(0, n).forEach((s) => g.move(s));
    return g;
  };
  const num = (p, san) => `${(p >> 1) + 1}${p % 2 ? '...' : '.'}${san}`;
  const lv = (a) => {
    if (S.lv < 4) return a[S.lv] || null;
    const t = [0, 0, 0];
    a.forEach((v) => v && v.forEach((n, i) => (t[i] += n)));
    return t[0] ? t : null;
  };
  const pc = (a, b) => Math.round((100 * a) / b);
  const root = document.documentElement,
    big = () => !root.classList.contains('phone'),
    sc = () => (root.classList.contains('frame') ? $('#app') : document.scrollingElement);
  /* the phone has its own order: board and controls stay put, the rest scrolls under them. "frame" shows it on a computer. */
  const small = matchMedia('(max-width:899px)');
  let frame = false;
  function fit() {
    root.classList.toggle('phone', small.matches || frame);
    root.classList.toggle('frame', frame && !small.matches);
    /* a real phone has no room for the prototype's own switches: they go in its menu */
    (small.matches ? $('.proto>div') : $('#tools')).prepend($('#ver'));
  }
  const hold = () => {
    if (!big()) sc().scrollTop = Math.min(sc().scrollTop, 48);
  }; /* never move the board */
  fit();
  const side = (p) => (p % 2 ? 'Black' : 'White');
  const count = (n) =>
    n >= 1e6
      ? `${(n / 1e6).toFixed(n < 1e7 ? 1 : 0)} million`
      : n >= 1e4
        ? `${Math.round(n / 1e3)},000`
        : n.toLocaleString('en-GB');

  /* ---------- the board ---------- */
  const xy = (q) => {
    const x = q.charCodeAt(0) - 97,
      y = 8 - q[1];
    return S.flip ? [7 - x, 7 - y] : [x, y];
  };
  const put = (q) => {
    const [x, y] = xy(q);
    return `transform:translate(${x * 100}%,${y * 100}%)`;
  };
  let ids = new Map(),
    uid = 0;
  const shown = () => (S.pr ? S.pr.g : S.peek ? S.peek : at(S.i));
  function board(moved) {
    const g = shown(),
      B = $('#board'),
      now = new Map(),
      next = new Map(),
      left = new Map(ids),
      last = g.history({ verbose: true }).at(-1);
    g.board()
      .flat()
      .forEach((p) => p && now.set(p.square, p.color + p.type.toUpperCase()));
    for (const [q, c] of now)
      if (left.get(q)?.c === c) {
        next.set(q, left.get(q));
        left.delete(q);
      }
    for (const [q, c] of now) {
      if (next.has(q)) continue;
      let f =
        moved?.to === q && left.has(moved.from)
          ? moved.from
          : [...left].find(([, o]) => o.c === c)?.[0];
      next.set(q, { c, id: f ? left.get(f).id : ++uid });
      if (f) left.delete(f);
    }
    $$('#board>:not(.pc):not(svg)').forEach((e) => e.remove());
    let u = '';
    if (last)
      u += `<div class="sq" style="${put(last.from)}"></div><div class="sq" style="${put(last.to)}"></div>`;
    if (S.sel) {
      u += `<div class="sel" style="${put(S.sel)}"></div>`;
      g.moves({ square: S.sel, verbose: true }).forEach(
        (m) =>
          (u += `<div class="${m.captured ? 'cap' : 'dot'}" style="${put(m.to)};z-index:4"></div>`)
      );
    }
    for (let k = 0; k < 8; k++) {
      const c = ['#8a5f3c', '#f3e2c4'];
      u += `<div class="co" style="top:${k * 12.5}%;color:${c[k % 2]}">${S.flip ? k + 1 : 8 - k}</div><div class="co" style="left:${k * 12.5}%;top:87.5%;display:flex;align-items:flex-end;justify-content:flex-end;color:${c[1 - (k % 2)]}">${(S.flip ? 'hgfedcba' : 'abcdefgh')[k]}</div>`;
    }
    B.insertAdjacentHTML('afterbegin', u);
    const have = new Map($$('#board .pc').map((e) => [+e.dataset.id, e]));
    for (const [q, o] of next) {
      let e = have.get(o.id);
      if (!e) {
        e = document.createElement('div');
        e.className = 'pc';
        e.dataset.id = o.id;
        e.innerHTML = PCS[o.c];
        B.append(e);
      } else have.delete(o.id);
      e.classList.remove('live');
      e.style.cssText = put(q);
    }
    have.forEach((e) => e.remove());
    ids = next;
    draw();
  }
  /* What is drawn on it: the usual next moves in dark ink, or a plan in green. Never both. */
  function arrow(from, to, w, col) {
    const [a, b] = xy(from),
      [c, d] = xy(to),
      L = Math.hypot(c - a, d - b),
      ux = (c - a) / L,
      uy = (d - b) / L,
      h = Math.max(0.17, w * 1.05 + 0.08);
    const ex = c + 0.5 - ux * 0.1,
      ey = d + 0.5 - uy * 0.1,
      bx = ex - ux * h * 1.5,
      by = ey - uy * h * 1.5;
    return `<path d="M${a + 0.5 + ux * 0.3} ${b + 0.5 + uy * 0.3}L${bx} ${by}" stroke="${col}" stroke-width="${w}"/><path fill="${col}" d="M${ex} ${ey}L${bx - uy * h} ${by + ux * h}L${bx + uy * h} ${by - ux * h}Z"/>`;
  }
  function draw() {
    $$('#board>svg').forEach((e) => e.remove());
    let under = '',
      over = '';
    if (art) {
      (art.h || []).forEach((q) => {
        const [x, y] = xy(q);
        under += `<rect x="${x}" y="${y}" width="1" height="1" fill="#6f8a3e" opacity=".55"/>`;
      });
      (art.b || []).forEach(
        (m) =>
          (over += `<g opacity=".45">${arrow(m.slice(0, 2), m.slice(2, 4), 0.13, '#5f7a2e')}</g>`)
      );
      (art.a || []).forEach((m) => (over += arrow(m.slice(0, 2), m.slice(2, 4), 0.15, '#5f7a2e')));
      (art.r || []).forEach((q) => {
        const [x, y] = xy(q);
        over += `<circle cx="${x + 0.5}" cy="${y + 0.5}" r=".45" fill="none" stroke="#5f7a2e" stroke-width=".07"/>`;
      });
    } else if (S.arrows && (!S.pr || S.pr.done) && !S.peek && !S.sel) {
      const on = {};
      let list = rows.filter((r) => r.p >= 3).slice(0, 5);
      const h = rows.find((r) => r.san === hot);
      if (h && !list.includes(h)) list = [...list, h];
      [...list]
        .reverse()
        .forEach(
          (r) =>
            (under += `<g class="mv ${r.san === hot ? 'on' : ''}">${arrow(r.from, r.to, 0.05 + r.p * 0.0036, '#33261b')}</g>`)
        );
      const g = at(S.i);
      list.forEach((r) => {
        const [x, y] = xy(r.to),
          k = (on[r.to] = (on[r.to] || 0) + 1) - 1,
          full = g.get(r.to),
          t = r.p < 1 ? '<1%' : r.p + '%',
          w = 0.2 + t.length * 0.125;
        const X = full ? x + 1 - w / 2 - 0.02 : x + 0.5,
          Y = (full ? y + 0.16 : y + 0.5) + k * 0.32;
        over += `<g class="tag ${r.san === hot ? 'on' : ''}"><rect x="${X - w / 2}" y="${Y - 0.155}" width="${w}" height=".31" rx=".06" fill="#33261b"/><text x="${X}" y="${Y + 0.078}" text-anchor="middle" font-size=".225" font-weight="700" style="font-family:var(--text)" fill="#f6ead3">${t}</text></g>`;
      });
    }
    const cls = hot && !art ? 'hot' : '';
    $('#board').insertAdjacentHTML(
      'beforeend',
      `<svg class="art ${cls}" viewBox="0 0 8 8">${under}</svg><svg class="tags ${cls}" viewBox="0 0 8 8">${over}</svg>`
    );
  }
  const point = (e) => {
    const r = $('#board').getBoundingClientRect();
    let x = Math.floor(((e.clientX - r.left) / r.width) * 8),
      y = Math.floor(((e.clientY - r.top) / r.height) * 8);
    if (x < 0 || y < 0 || x > 7 || y > 7) return null;
    if (S.flip) {
      x = 7 - x;
      y = 7 - y;
    }
    return 'abcdefgh'[x] + (8 - y);
  };
  let drag = null;
  $('#board').onpointerdown = (e) => {
    if (S.pr?.done) {
      const w = S.pr.ways.filter((w) => w.to === point(e));
      if (w.length === 1) learn(w[0]);
      return;
    }
    if (S.pr?.wait) return;
    S.peek = null;
    const q = point(e),
      g = shown();
    if (!q) return;
    const p = g.get(q);
    if (S.sel && S.sel !== q && move(S.sel, q)) return;
    if (p?.color === g.turn()) {
      const was = S.sel === q;
      S.sel = q;
      art = held = null;
      board();
      drag = {
        q,
        was,
        x: e.clientX,
        y: e.clientY,
        el: $(`#board .pc[data-id="${ids.get(q).id}"]`),
      };
      $('#board').setPointerCapture(e.pointerId);
    } else if (S.sel) {
      S.sel = null;
      board();
    } else if (S.arrows && !S.pr) {
      const r = rows
        .filter((r) => r.p >= 3)
        .slice(0, 5)
        .filter((r) => r.to === q);
      if (r.length === 1) move(r[0].from, q);
    }
  };
  $('#board').onpointermove = (e) => {
    if (!drag) {
      if (e.pointerType === 'mouse' && !S.pr && !art && !S.sel) {
        const q = point(e);
        warm(rows.slice(0, 5).find((r) => r.to === q && r.p >= 3)?.san || null);
      }
      return;
    }
    if (!drag.on && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
    drag.on = true;
    const r = $('#board').getBoundingClientRect(),
      c = r.width / 16;
    drag.el.classList.add('live');
    drag.el.style.transform = `translate(${e.clientX - r.left - c}px,${e.clientY - r.top - c}px)`;
  };
  $('#board').onpointerleave = () => drag || warm(null);
  $('#board').onpointerup = (e) => {
    const d = drag;
    drag = null;
    if (!d) return;
    if (d.on) {
      const q = point(e);
      if (!q || q === d.q || !move(d.q, q)) {
        S.sel = null;
        board();
      }
    } else if (d.was) {
      S.sel = null;
      board();
    }
  };
  $('#board').onpointercancel = () => {
    drag = null;
    S.sel = null;
    board();
  };
  function move(from, to) {
    const m = shown()
      .moves({ square: from, verbose: true })
      .find((m) => m.to === to && (!m.promotion || m.promotion === 'q'));
    if (!m) return false;
    S.sel = null;
    S.pr ? answer(m) : play(m);
    return true;
  }
  function play(m) {
    if (S.line[S.i] !== m.san) S.line = [...S.line.slice(0, S.i), m.san];
    S.i++;
    clear();
    show(m);
  }
  let run = 0;
  function reset() {
    run++;
    S.line = [];
    S.i = 0;
    S.flip = S.free = false;
    S.pr = null;
    S.paste = '';
    clear();
    show();
    sc().scrollTop = 0;
  }
  function go(n) {
    S.i = Math.max(0, Math.min(S.line.length, n));
    clear();
    show();
  }
  const clear = () => {
    S.sel = S.peek = hot = art = held = null;
    S.all = false;
  };
  async function open(line, flip) {
    const me = ++run;
    if (atHome()) $('#page').innerHTML = '';
    root.classList.remove('gallery', 'blank');
    if (!big()) sc().scrollTop = 0;
    S.line = line.slice();
    S.i = 0;
    S.pr = null;
    clear();
    S.flip = !!flip;
    const quick = matchMedia('(prefers-reduced-motion:reduce)').matches;
    for (let i = 1; i <= line.length; i++) {
      S.peek = at(i);
      rows = [];
      board();
      await new Promise((r) => setTimeout(r, quick ? 0 : 170));
      if (me !== run) return;
    }
    S.i = line.length;
    S.peek = null;
    show();
  }
  function warm(san) {
    if (hot === san) return;
    hot = san;
    draw();
    $$('.mvs .r').forEach((e) => e.classList.toggle('on', e.dataset.san === san));
  }

  /* ---------- what we know about a position ---------- */
  const rec = (n) => POS.get(key(at(n).fen()));
  const word = (n) => WORDS.get(key(at(n).fen()));
  const good = (n) => (n && !/\d\.|\.\.\./.test(n) ? n : '');
  const split = (n) => {
    const i = n.indexOf(': ');
    return i < 0 ? [n, ''] : [n.slice(0, i), n.slice(i + 2)];
  };
  function nextMoves(r, at0 = S.i) {
    const s = r && lv(r.s);
    if (!s) return [];
    const g = at(at0),
      here = titleAt(at0);
    return r.m
      .map((m) => {
        const v = lv(m.slice(1));
        if (!v) return null;
        const h = new Chess(g.fen()),
          d = h.move(m[0]),
          k = POS.get(key(h.fen()));
        let n = good(k?.n);
        if (n) {
          const [f, x] = split(n);
          const [hf, hx] = split(here),
            eq = (a, b) => a.replace(/Defence/g, 'Defense') === b.replace(/Defence/g, 'Defense');
          n =
            eq(n, here) || (eq(f, hf) && !x)
              ? ''
              : eq(f, hf)
                ? hx && x.startsWith(hx + ', ')
                  ? x.slice(hx.length + 2)
                  : x
                : n;
        }
        return {
          san: m[0],
          from: d.from,
          to: d.to,
          p: pc(v[0], s[0]),
          g: v[0],
          win: v[0] < 100 ? null : pc(at0 % 2 ? v[0] - v[1] - v[2] : v[1], v[0]),
          n,
        };
      })
      .filter(Boolean)
      .sort((a, b) => b.g - a.g);
  }
  const titleAt = (n) => {
    for (; n > 0; n--) {
      const t = good(rec(n)?.n);
      if (t) return t;
    }
    return '';
  };
  const aboutAt = (n) => {
    const w = word(n),
      r = rec(n);
    return [w?.d || r?.d || '', w?.o || (w?.d ? '' : r?.o) || ''];
  };
  function plansAt(n) {
    const w = word(n);
    if (w?.p)
      return w.p.map(([s, t]) => [
        s,
        t
          .split(/(\{[^}]+\})/)
          .filter(Boolean)
          .map((x) => {
            const m = x.match(/^\{([^>]+)>(.+)\}$/);
            return m ? { t: m[1], a: [m[2]] } : x;
          }),
      ]);
    return rec(n)?.q || [];
  }

  /* ---------- the page ---------- */
  /* option 3, phones only: a smaller board with the openings to swipe through under it */
  const both = () => S.home === 3 && !big();
  const atHome = () => S.home === 2 && !S.line.length && !S.free;
  function show(m) {
    root.classList.remove('drill', 'ended');
    root.classList.toggle('blank', !S.i);
    root.classList.toggle('both', both());
    root.classList.toggle('gallery', atHome());
    $('#seek').before($('.find'));
    $('#reset').classList.toggle('off', !S.line.length && !S.free);
    if (atHome()) {
      rows = [];
      $('#home').innerHTML = gallery();
      if (big()) $('#home .slot').append($('.find'));
      if (m !== 0) {
        $('#home').scrollTop = 0;
        sc().scrollTop = 0;
      }
      try {
        history.replaceState(null, '', location.pathname + location.search);
      } catch {}
      return;
    }
    const r = rec(S.i);
    rows = nextMoves(r);
    board(m);
    strip();
    $('#page').innerHTML = S.i ? opening(r) : start();
    $('#page').className = S.i ? '' : 'start';
    chip();
    const more = $('[data-more]'),
      lead = $('.about p');
    if (more && !S.more && !$('.about .rest') && lead.scrollHeight <= lead.clientHeight + 2)
      more.remove();
    if (m !== 0) big() ? ($('#page').scrollTop = 0) : hold();
    const h = S.line
      .slice(0, S.i)
      .map((s) => s.replace(/[+#]/g, '').replace('=', ''))
      .join('-');
    try {
      history.replaceState(
        null,
        '',
        h ? '#' + h + (S.flip ? '-black' : '') : location.pathname + location.search
      );
    } catch {}
  }
  function strip() {
    const P = $('#prac');
    P.textContent = S.pr ? 'Stop' : 'Practice';
    P.classList.toggle('off', S.pr ? !!S.pr.done : S.i < (S.flip ? 2 : 1) || !rec(S.i));
    P.disabled = P.classList.contains('off');
    $('#back').disabled = S.pr ? true : !S.i;
    $('#fwd').disabled = S.pr ? true : S.i >= S.line.length;
    $('#line').innerHTML = S.pr
      ? big()
        ? 'From memory'
        : S.line
            .slice(0, S.pr.was)
            .map(
              (s, p) =>
                `${p % 2 ? '' : `<span>${(p >> 1) + 1}.</span> `}${p < S.pr.n ? `<b class="${p === S.pr.n - 1 ? 'on' : ''}">${esc(s)}</b>` : '<i></i>'} `
            )
            .join('')
      : S.line.length
        ? S.line
            .map(
              (s, p) =>
                `${p % 2 ? '' : `<span>${(p >> 1) + 1}.</span>`}<button data-go="${p + 1}" class="${p + 1 === S.i ? 'on' : p >= S.i ? 'next' : ''}">${esc(s)}</button> `
            )
            .join('')
        : `${big() ? 'Make a move, or click an arrow' : 'Make a move, or tap an arrow'}`;
    const on = $('#line .on');
    if (on) {
      const L = $('#line'),
        r = on.getBoundingClientRect(),
        b = L.getBoundingClientRect();
      L.scrollLeft += r.right - b.right + 12;
    }
  }
  function opening(r) {
    let ni = S.i;
    while (ni && !rec(ni)?.n) ni--;
    const [fam, vari] = split(titleAt(S.i) || 'Your own line'),
      same = ni === S.i,
      s = r && lv(r.s);
    const [d, more] = aboutAt(ni),
      f = rec(ni)?.f;
    const own1 = S.stars.has(S.line.slice(0, ni).join(' '));
    let h = `<div class="ttl"><h1>${esc(fam)}${vari ? `: <i>${esc(vari)}</i>` : ''}</h1>${ni ? `<button data-star="${ni}" aria-pressed="${own1}" aria-label="Star this opening" title="${own1 ? 'Starred' : 'Star this opening'}">${STAR}</button>` : ''}</div><!--t--><div class="about ${S.more ? 'open' : ''}"><p>${esc(d)}</p>${more ? `<p class="rest">${esc(more)}</p>` : ''}<div class="ways">${d ? `<button data-more aria-expanded="${S.more}">${S.more ? 'Show less' : 'Read more'}</button>` : '<span></span>'}${big() && s && s[0] >= 100 ? rating() : ''}</div></div>`;
    if (!s || s[0] < 100) {
      let o = 1;
      while (o < S.i && lv(rec(o)?.s || [])?.[0] >= 100) o++;
      const off = num(o - 1, S.line[o - 1]);
      h += `<section class="part out"><h2>Out of book</h2><p>We've no numbers after ${esc(off)}. Carry on if you like, or try one of the alternatives.</p></section>${moves(
        lv(rec(o - 1)?.s || []) || [0],
        nextMoves(rec(o - 1), o - 1).filter((x) => x.san !== S.line[o - 1]),
        o - 1
      )}`;
    } else {
      const w = pc(s[1], s[0]),
        b = pc(s[0] - s[1] - s[2], s[0]);
      h += `<div class="res"><div class="bar" role="img" aria-label="White wins ${w}%, draws ${100 - w - b}%, Black wins ${b}%"><span style="flex:${w} 0 0;background:var(--w)">White wins ${w}%</span><span style="flex:${100 - w - b} 0 0;background:var(--d);padding:0"></span><span style="flex:${b} 0 0;background:var(--b)">Black wins ${b}%</span></div></div>`;
      if (!S.extra) h += moves(s);
    }
    const kinds = [
      plansAt(ni).length && 'plans',
      rec(ni)?.v?.length && 'videos',
      rec(ni)?.c?.length && 'studies',
    ].filter(Boolean);
    const full = f
      ? `<p class="full"><a target="_blank" rel="noopener" href="https://openingbook.xyz/opening/${encodeURIComponent(f)}">${esc(vari || fam)}: the full page</a>${kinds.length && !(S.extra && s && s[0] >= 100) ? `<small>With ${esc(new Intl.ListFormat('en-GB').format(kinds))}</small>` : ''}</p>`
      : '';
    if (!S.extra || !s || s[0] < 100) return h + full;
    /* version B: plans, videos and studies take the place of the moves, in the same rows */
    const n = rec(ni) || {},
      g = at(S.i),
      own = S.flip ? 'black' : 'white',
      cap = (x) => x[0].toUpperCase() + x.slice(1);
    const plans = plansAt(ni)
      .map(([sd, parts]) => [
        sd === 'white' || sd === 'black' ? sd : 'both',
        parts.map((x) => {
          if (typeof x === 'string') return x;
          const p = x.a?.[0] || x.b?.[0],
            c = p && g.get(p.slice(0, 2));
          return same || !p || (c && c.color === (sd === 'black' ? 'b' : 'w')) ? x : x.t;
        }),
      ])
      .sort((a, b) => (b[0] === own) - (a[0] === own) || (a[0] === 'both') - (b[0] === 'both'));
    const known = s && s[0] >= 100,
      tabs = [
        ['moves', 'Next moves', known],
        ['plans', 'Plans', plans.length],
        ['watch', 'Watch', n.v?.length],
        ['study', 'Study', n.c?.length],
      ].filter((t) => S.extra === 'on' || t[0] === 'moves' || t[0] === 'plans'),
      tab = tabs.find((t) => t[0] === S.tab)?.[2]
        ? S.tab
        : known
          ? 'moves'
          : tabs.find((t) => t[2])?.[0];
    const link = (u, a, b, c, pic = '') =>
      `<a class="r lk ${pic && 'has'}" target="_blank" rel="noopener" href="${esc(u)}">${pic}<span>${esc(a)}</span><span>${esc(b)}</span><span class="n">${esc(c)}${u.includes('youtube') ? '' : '<em> likes</em>'}</span></a>`;
    const top = (t, a, b) =>
      `<div class="top lk"><h2>${esc(t)}</h2><span>${a}</span><span>${b}</span></div>`;
    const bar = `<div class="tabs" role="tablist">${tabs.map(([k, t, ok]) => `<button role="tab" data-tab="${k}" aria-selected="${k === tab}" ${ok ? '' : 'disabled'}>${t}</button>`).join('')}</div>`;
    /* on a phone the tabs come first, and only Next moves carries the overview and results */
    h = big() ? h + bar : bar + (tab === 'moves' ? h : h.slice(0, h.indexOf('<!--t-->')));
    const more1 = [n.v?.length && 'videos', n.c?.length && 'Lichess studies'].filter(Boolean),
      door =
        S.extra === 'some' && f
          ? `<a class="btn door" target="_blank" rel="noopener" href="https://openingbook.xyz/opening/${encodeURIComponent(f)}">Study the ${esc(vari || fam)}<small>${more1.length ? `Its own page, with ${more1.join(' and ')}` : 'Its own page'}</small></a>`
          : '';
    if (tab === 'moves')
      h +=
        moves(s) +
        door +
        (both() ? `<section class="others"><h2>Other openings</h2>${swipe()}</section>` : '');
    if (tab === 'plans')
      h += `<section class="part mvs"><div class="top pl"><h2>What each side is aiming for</h2><span>${big() ? 'Point at' : 'Tap'} a plan to draw it</span></div>${plans.map(([sd, t], i) => `<div class="r plan ${plans[i - 1]?.[0] === sd ? 'same' : ''}" data-plan='${esc(JSON.stringify(t.filter((x) => x.t)))}'><b>${sd === 'both' ? 'Both' : cap(sd)}</b><p>${t.map((x) => (typeof x === 'string' ? esc(x) : `<u tabindex="0" data-art='${esc(JSON.stringify(x))}'>${esc(x.t)}</u>`)).join('')}</p></div>`).join('')}</section>`;
    if (tab === 'watch')
      h += `<section class="part mvs">${top('Videos', 'Channel', 'Length')}${n.v
        .slice(0, 5)
        .map((v) =>
          link(
            'https://www.youtube.com/watch?v=' + v[0],
            v[1].replace(/\s*[\u23b8|].*$/, ''),
            v[2],
            Math.round(v[3] / 60) + ' min',
            thumb(v[0])
          )
        )
        .join('')}</section>`;
    if (tab === 'study')
      h += `<section class="part mvs">${top('Lichess studies', 'Author', 'Likes')}${n.c
        .slice(0, 5)
        .map((c) => link(c[1], c[0], c[2], (c[3] || 0).toLocaleString('en-GB')))
        .join('')}</section>`;
    if (tab === 'plans') h += door;
    return h + (door ? '' : full);
  }
  /* the pictures come in sheets of 4 by 6, made by build-thumbs.py; a video without one keeps the space */
  const thumb = (id) => {
    if (!S.pics || !THUMBS.size) return '';
    const n = THUMBS.get(id),
      c = n % 24;
    return `<i class="pic" ${n == null ? '' : `style="background-image:url(thumbs-${(n / 24) | 0}.jpg);background-position:${((c % 4) * 100) / 3}% ${(c >> 2) * 20}%"`}></i>`;
  };
  const rating = () =>
    `<label class="rate">Player rating <select id="lv">${LEVELS.map((l, i) => `<option value="${i}" ${i === S.lv ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`;
  const chev = (on) =>
    `<svg viewBox="0 0 12 16" aria-hidden="true">${on ? '<path d="M6 3v10M2 9l4 4 4-4"/>' : '<path d="M3 6l3-3 3 3M3 10l3 3 3-3"/>'}</svg>`;
  function moves(s, list = rows, n = S.i) {
    if (!list.length) return '';
    const alt = n !== S.i,
      sd = side(n),
      R = [...list],
      cut = S.all ? 12 : 5;
    if (S.sort)
      R.sort(
        (a, b) => (b.p >= 1) - (a.p >= 1) || (b.win ?? -1) - (a.win ?? -1)
      ); /* a move hardly anyone plays never tops the list */
    const head = (i, t) =>
      `<button data-sort="${i}" aria-pressed="${S.sort === i}" title="Sort by ${i ? 'wins' : 'most played'}">${t}${chev(S.sort === i)}</button>`;
    return (
      `<section class="part mvs s${S.sort}"><div class="top"><h2>${alt ? 'Most popular moves' : n ? `What ${sd} plays next` : 'How games begin'}</h2>${head(0, 'Played')}${head(1, `<span class="long">${sd} wins</span><span class="short">Wins</span>`)}</div>` +
      R.slice(0, cut)
        .map(
          (r) =>
            `<button class="r" data-san="${esc(r.san)}" ${alt ? `data-alt="${n}"` : ''}><b>${esc(num(n, r.san))}</b><span class="why">${esc(r.n)}</span><span class="n">${r.p < 1 ? '&lt;1' : r.p}%</span><span class="n">${r.win == null ? '' : r.win + '%'}</span></button>`
        )
        .join('') +
      `<div class="foot"><span>From ${count(s[0])} Lichess games</span>${big() || alt ? '' : rating()}${R.length > 5 ? `<button data-all>${S.all ? 'Show fewer' : `Show ${R.length - cut} more`}</button>` : ''}</div></section>`
    );
  }

  /* ---------- the first page ---------- */
  const STAR =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21 7 14.2 2 9.3l6.9-1z"/></svg>';
  /* title, what it means, the site's own style tag behind it, then two each: as White, against 1.e4, against 1.d4 */
  const KINDS = [
    [
      'Attack from the start',
      "Go for the king early. Yours won't be safe either.",
      'character:sharp',
      [
        ['Jobava System', 'd4 d5 Nc3 Nf6 Bf4'],
        ['Italian Game: Knight Attack', 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5'],
      ],
      [
        ['Sicilian Defense', 'e4 c5'],
        ['Pirc Defense', 'e4 d6'],
      ],
      [
        ['Dutch Defense', 'd4 f5'],
        ['Benoni Defense', 'd4 Nf6 c4 c5'],
      ],
    ],
    [
      'Keep it solid',
      'Hard to crack, and fewer nasty surprises.',
      'character:solid',
      [
        ['London System', 'd4 d5 Bf4'],
        ['Four Knights Game', 'e4 e5 Nf3 Nc6 Nc3 Nf6'],
      ],
      [
        ['Caro-Kann Defense', 'e4 c6'],
        ['French Defense', 'e4 e6'],
      ],
      [
        ['Slav Defense', 'd4 d5 c4 c6'],
        ['Old Indian Defense', 'd4 d6 c4'],
      ],
    ],
    [
      'Play the classics',
      'Get your pieces out, castle and fight for the centre.',
      '',
      [
        ['Italian Game', 'e4 e5 Nf3 Nc6 Bc4'],
        ["Queen's Gambit", 'd4 d5 c4'],
      ],
      [
        ["King's Pawn Game", 'e4 e5'],
        ["Petrov's Defense", 'e4 e5 Nf3 Nf6'],
      ],
      [
        ["Queen's Gambit Declined", 'd4 d5 c4 e6'],
        ['Nimzo-Indian Defense', 'd4 Nf6 c4 e6 Nc3 Bb4'],
      ],
    ],
    [
      'Let them build, then hit back',
      'Give them the centre, then go after it.',
      '',
      [
        ['Réti Opening', 'Nf3 d5 c4'],
        ["King's Indian Attack", 'Nf3 d5 g3'],
      ],
      [
        ['Modern Defense', 'e4 g6'],
        ['Alekhine Defense', 'e4 Nf6'],
      ],
      [
        ["King's Indian Defense", 'd4 Nf6 c4 g6 Nc3 Bg7'],
        ['Grünfeld Defense', 'd4 Nf6 c4 g6 Nc3 d5'],
      ],
    ],
    [
      'Risk a pawn',
      'Give up a pawn to get your pieces out fast.',
      'gambit',
      [
        ["King's Gambit", 'e4 e5 f4'],
        ['Scotch Gambit', 'e4 e5 Nf3 Nc6 d4 exd4 Bc4'],
      ],
      [
        ['Stafford Gambit', 'e4 e5 Nf3 Nf6 Nxe5 Nc6'],
        ['Elephant Gambit', 'e4 e5 Nf3 d5'],
      ],
      [
        ['Benko Gambit', 'd4 Nf6 c4 c5 d5 b5'],
        ['Englund Gambit', 'd4 e5'],
      ],
    ],
  ];
  const SIDES = [
    ['', 'Any side'],
    ['w', 'As White'],
    ['e', 'Against 1.e4'],
    ['d', 'Against 1.d4'],
  ];
  function mini(line, flip) {
    const g = at(99, line.split(' '));
    let o = '';
    for (let y = 0; y < 8; y++)
      for (let x = 0; x < 8; x++)
        if ((x + y) % 2) o += `<path d="M${x * 45} ${y * 45}h45v45h-45z"/>`;
    return `<svg viewBox="0 0 360 360" aria-hidden="true"><path fill="#edd6b0" d="M0 0h360v360H0z"/><g fill="#b88762">${o}</g>${g
      .board()
      .flat()
      .filter(Boolean)
      .map((p) => {
        let x = p.square.charCodeAt(0) - 97,
          y = 8 - p.square[1];
        if (flip) {
          x = 7 - x;
          y = 7 - y;
        }
        return `<use href="#${p.color + p.type.toUpperCase()}" x="${x * 45}" y="${y * 45}" width="45" height="45"/>`;
      })
      .join('')}</svg>`;
  }
  const tile = (n, l, flip, sub = '') =>
    `<button class="tile" data-line="${l}" data-flip="${flip ? 1 : ''}">${mini(l, flip)}<span>${esc(n)}</span>${sub ? `<small>${esc(sub)}</small>` : ''}</button>`;
  const has = (b, g) => !g || b.g.some((x) => x === g || x.startsWith(g + ':'));
  const found$ = () =>
    BR.filter(
      (b) => (!S.f.side || b.s === S.f.side) && has(b, S.f.style) && (!S.f.fam || b.f === S.f.fam)
    );
  const busy = () => S.f.side || S.f.style || S.f.fam;
  const seeAll = (g) =>
    g ? `<button data-style="${g}">See all ${BR.filter((b) => has(b, g)).length}</button>` : '';
  function filters() {
    const o = (list, v) =>
      list
        .map(([k, t]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${esc(t)}</option>`)
        .join('');
    const st = [
        ['', 'Any style'],
        ['gambit', 'Gambit'],
        ...Object.entries(BD.styles).filter(([k]) => !k.startsWith('gambit')),
      ],
      fa = [
        ['', 'Any family'],
        ...Object.entries(BD.fams).sort((a, b) => a[1].localeCompare(b[1])),
      ];
    return `<div class="filters"><select data-f="side" aria-label="Side" class="${S.f.side && 'set'}">${o(SIDES, S.f.side)}</select><select data-f="style" aria-label="Style" class="${S.f.style && 'set'}">${o(st, S.f.style)}</select><select data-f="fam" aria-label="Family" class="${S.f.fam && 'set'}">${o(fa, S.f.fam)}</select>${busy() ? '<button data-clear>Clear</button>' : ''}</div>`;
  }
  function results() {
    const R = found$(),
      n = S.f.n;
    const what = BD.about[S.f.style];
    return `<div class="found"><p>${R.length ? `${R.length} opening${R.length > 1 ? 's' : ''}, most played first.` : 'No openings match all of those. Try clearing one.'}${what ? ` ${esc(what)}` : ''}</p><div class="tiles">${R.slice(
      0,
      n
    )
      .map((b) => tile(b.n, b.l, b.s === 'e' || b.s === 'd', `${count(b.t)} games`))
      .join(
        ''
      )}</div>${R.length > n ? `<button class="btn" data-morefound>Show more</button>` : ''}</div>`;
  }
  const starred = () =>
    S.stars.size
      ? `<section class="mine"><h2>Your repertoire</h2><div class="tiles">${[...S.stars].map(([l, [n, f]]) => tile(n, l, f)).join('')}</div></section>`
      : '';
  const paste = () =>
    S.paste
      ? `<div class="paste"><textarea id="pgn" rows="4" aria-label="Paste a game" placeholder="1. e4 e5 2. Nf3 Nc6 3. Bc4"></textarea>${S.paste === 'bad' ? '<p>Those moves could not be read. Paste them like this: 1. e4 e5 2. Nf3.</p>' : ''}<div><button class="btn" data-read>Find the opening</button><button data-paste>Cancel</button></div></div>`
      : '';
  const links = (x = '') =>
    `<div class="links">${x}<button data-lucky>Surprise me</button><button data-paste>Paste a game</button></div>${paste()}`;
  const shelf = () => {
    const [, , g, ...c] = KINDS[S.kind];
    return `<div class="tiles">${c.flatMap((o, i) => o.filter(([, l]) => l !== S.line.join(' ')).map((x) => tile(...x, i, SIDES[i + 1][1]))).join('')}${seeAll(g)}</div>`;
  };
  const swipe = () =>
    `<div class="chips" role="group" aria-label="Kind of opening">${KINDS.map(([t], i) => `<button data-kind="${i}" aria-pressed="${i === S.kind}">${t}</button>`).join('')}</div><section class="shelf">${shelf()}</section>`;
  /* bring the chosen kind into view without moving the page */
  const chip = () => {
    const x = $('.chips [aria-pressed=true]');
    if (x) x.parentNode.scrollLeft = x.offsetLeft - 16;
  };
  /* option 1: the board is the home page, and this sits beside it */
  function start() {
    const first = `${big() ? `<div class="ways"><span></span>${rating()}</div>` : ''}${moves(lv(rec(0).s) || [0])}`;
    if (S.home === 2)
      return `<h1>Play your own moves</h1><p>Move a piece, or start with one of these.</p>${first}<p class="full"><button data-reset>Back to all openings</button></p>`;
    if (both())
      return `<div class="ask"><h1>Which opening shall we learn?</h1><button data-browse>See all</button></div>${swipe()}${starred()}${links()}${first}`;
    return `<h1>Which opening shall we learn?</h1><p>Make a move and see where it leads, or pick an opening that suits you.</p>${links()}${starred()}${filters()}${busy() ? results() : `<div class="kinds"><span class="hd hd0"></span><span class="hd">As White</span><span class="hd">Against 1.e4</span><span class="hd">Against 1.d4</span>${KINDS.map(([t, d, g, ...c]) => `<div class="kind"><h2>${t}</h2><p>${d}</p>${seeAll(g)}</div>${c.map((o, i) => tile(...o[0], i)).join('')}`).join('')}</div>${first}`}`;
  }
  /* option 2: browse first, and the board opens when you choose something */
  function gallery() {
    return `<div class="wrap"><div class="hero"><h1>Which opening shall we learn?</h1><p>Pick one that suits you and we'll play it through.</p><div class="slot">${big() ? '' : '<button class="field" data-seek>Find an opening</button>'}</div>${links('<button data-free>Play on the board</button>')}</div>${starred()}${filters()}${
      busy()
        ? results()
        : `<div class="cols"><span></span><div><span>As White</span><span>Against 1.e4</span><span>Against 1.d4</span></div></div>${KINDS.map(([t, d, g, ...c]) => `<section class="shelf"><div class="kind"><h2>${t}</h2><p>${d}</p>${seeAll(g)}</div><div class="tiles">${c.flatMap((o, i) => o.map((x) => tile(...x, i, SIDES[i + 1][1]))).join('')}</div></section>`).join('')}`
    }</div>`;
  }

  /* ---------- practice: cover the page, then write it back in ---------- */
  function practise() {
    S.pr = {
      n: 0,
      g: new Chess(),
      miss: 0,
      was: S.i,
      slip: [],
      msg: `You are ${S.flip ? 'Black' : 'White'}. ${S.flip ? '' : 'What do you play first?'}`,
    };
    clear();
    page();
    board();
    reply();
  }
  function page() {
    const P = S.pr;
    root.classList.add('drill');
    strip();
    $('#page').className = 'mem';
    const cell = (p) =>
      p >= P.was
        ? '<span></span>'
        : p < P.n
          ? `<b>${esc(S.line[p])}</b>`
          : '<span class="gap"></span>';
    const sheet = `<div class="sheet"><span></span><span>White</span><span>Black</span>${Array.from({ length: Math.ceil(P.was / 2) }, (_, k) => `<span>${k + 1}</span>${cell(2 * k)}${cell(2 * k + 1)}`).join('')}</div>`,
      say = `<p class="say" aria-live="polite">${esc(P.msg)}</p>`,
      name = esc(titleAt(P.was));
    root.classList.toggle('ended', !!P.done);
    $('#page').innerHTML = P.learn
      ? `<h1>${name}</h1>${say}${sheet}<div class="go">${P.n < P.was ? '' : '<button class="btn" data-practise>Now you try</button><button data-again>Show me again</button>'}</div>`
      : P.done
        ? `<h1>End of the line${P.ways.length ? '. Where next?' : ''}</h1>${say}${P.ways.length ? `<div class="ways-on">${P.ways.map(wayOn).join('')}</div>` : '<p>That’s as far as this one goes. Go again, or pick another opening.</p>'}${sheet}<div class="go"><button data-quit>Back to the opening</button><button data-practise>Go again</button></div>`
        : `<h1>From memory</h1><p class="soft">${name}</p>${sheet}${say}<div class="go"><button data-tell>Show me the move</button></div>`;
    hold();
  }
  const mine = () => S.pr.n % 2 === (S.flip ? 1 : 0);
  function reply() {
    const P = S.pr;
    if (P.n >= P.was) {
      P.done = true;
      P.msg = `${titleAt(P.was)}${P.slip.length ? `. Have another look at ${P.slip.join(' and ')}` : ', and you didn’t miss a move'}.`;
      P.ways = waysOn();
      rows = P.ways.filter((w) => w.to);
      page();
      draw();
      return;
    }
    if (mine()) return;
    P.wait = true;
    setTimeout(() => {
      if (S.pr !== P) return;
      const m = P.g.move(S.line[P.n]);
      P.n++;
      P.wait = false;
      P.msg = `${side(P.n - 1)} plays ${num(P.n - 1, m.san)}. Your move.`;
      page();
      board(m);
      reply();
    }, 480);
  }
  function answer(m) {
    const P = S.pr,
      want = S.line[P.n];
    if (m.san === want) {
      P.g.move(want);
      P.n++;
      P.miss = 0;
      art = null;
      P.msg = '';
      page();
      board(m);
      reply();
      return;
    }
    P.miss++;
    const n = num(P.n, want);
    if (!P.slip.includes(n)) P.slip.push(n);
    P.msg =
      P.miss > 1
        ? `It's ${n}. Play it on the board.`
        : `${m.san} isn't in this line. Have another go.`;
    if (P.miss > 1) tell();
    page();
    board();
  }
  function tell() {
    const m = new Chess(S.pr.g.fen()).move(S.line[S.pr.n]);
    art = { a: [m.from + m.to] };
  }

  /* ---------- the end of a line: named lines that go on from it (#311) ---------- */
  const ours = (p) => p % 2 === (S.flip ? 1 : 0);
  const known = (line) => POS.get(key(at(99, line).fen()));
  /* the popular moves from here that lead to a named position. Ours must also score within 10 points of the best */
  function popular(line, least) {
    const r = known(line),
      s = r && lv(r.s);
    if (!s || s[0] < 500) return [];
    const L = r.m
      .map(([san, ...a]) => {
        const v = lv(a);
        if (!v) return null;
        const won = line.length % 2 ? v[0] - v[1] - v[2] : v[1];
        return { san, share: v[0] / s[0], score: (won + v[2] / 2) / v[0] };
      })
      .filter((m) => m && m.share >= least);
    const best = Math.max(...L.map((m) => m.score));
    return L.filter(
      (m) => (!ours(line.length) || best - m.score <= 0.1) && known([...line, m.san])?.n
    ).sort((a, b) => b.share - a.share);
  }
  /* play the most popular named moves until the line is worth practising: two to six more */
  function carry(from, m) {
    let line = [...from, m.san];
    while (line.length < from.length + 6) {
      if (line.length >= Math.max(8, from.length + 2)) break;
      const next = popular(line, 0.15)[0];
      if (!next) break;
      line = [...line, next.san];
    }
    let name = '';
    for (let n = line.length; n && !name; n--) name = good(known(line.slice(0, n))?.n);
    const fresh = line.filter((_, p) => p > from.length - 1 && ours(p)).length;
    return { ...m, from0: from.length, line, name, fresh };
  }
  function waysOn() {
    const now = S.line.slice(0, S.pr.was),
      g = at(now.length);
    let what = null;
    /* and one move they might have played instead, the latest first */
    for (let p = now.length - 1; p > 1 && !what; p--)
      if (!ours(p))
        what = popular(now.slice(0, p), 0.1)
          .filter((m) => m.san !== now[p])
          .map((m) => ({ ...carry(now.slice(0, p), m), not: now[p] }))
          .find((w) => w.fresh > 1);
    const on = popular(now, 0.15)
      .map((m) => carry(now, m))
      .filter((w) => w.fresh)
      .slice(0, what ? 2 : 3)
      .map((w) => {
        const d = new Chess(g.fen()).move(w.san);
        return { ...w, from: d.from, to: d.to, p: Math.round(w.share * 100) };
      });
    return what ? [...on, what] : on;
  }
  const wayOn = (w, i) => {
    const them = S.flip ? 'White' : 'Black',
      m = `<b>${esc(num(w.from0, w.san))}</b>`;
    return `<button data-way="${i}"><span>${w.not ? `What if ${them} plays ${m}, not ${esc(num(w.from0, w.not))}?` : ours(w.from0) ? `You play ${m}` : `If ${them} plays ${m}`} <i>${Math.round(w.share * 100)}%${S.lv < 4 ? ' at your level' : ' of games'}</i></span><strong>${w.name === titleAt(S.pr.was) ? 'Further into the ' : ''}${esc(w.name)}</strong></button>`;
  };
  /* a line can't be remembered before it has been seen: play the new moves, then ask for all of it */
  function learn(w) {
    run++;
    clear();
    S.line = w.line;
    S.i = w.line.length;
    const P = (S.pr = { learn: w, n: w.from0, g: at(w.from0), was: S.i, wait: true, slip: [] });
    const text = w.line
      .slice(w.from0)
      .map((s, i) => (i && (w.from0 + i) % 2 ? s : num(w.from0 + i, s)))
      .join(' ');
    P.msg = `Here's how it goes on: ${text}.`;
    page();
    board();
    const step = () => {
      if (S.pr !== P) return;
      const m = P.g.move(S.line[P.n++]);
      page();
      board(m);
      if (P.n < P.was) setTimeout(step, 900);
    };
    setTimeout(step, 900);
  }

  /* ---------- pointing, clicking, keys ---------- */
  const page$ = $('#page'),
    home$ = $('#home');
  page$.onclick = home$.onclick = (e) => {
    const t = (s) => e.target.closest(s);
    let x;
    if ((x = t('[data-go]'))) go(+x.dataset.go);
    else if ((x = t('[data-alt]'))) {
      S.line = [...S.line.slice(0, +x.dataset.alt), x.dataset.san];
      go(S.line.length);
    } else if ((x = t('[data-tab]'))) {
      S.tab = x.dataset.tab;
      art = held = null;
      show(0);
      if (!big()) sc().scrollTop = 48;
    } else if ((x = t('button.r'))) {
      const r = rows.find((r) => r.san === x.dataset.san);
      move(r.from, r.to);
    } else if (t('[data-more]') || (!big() && t('.about') && $('[data-more]'))) {
      S.more = !S.more;
      show(0);
    } else if (t('[data-all]')) {
      S.all = !S.all;
      show(0);
    } else if ((x = t('[data-sort]'))) {
      S.sort = +x.dataset.sort;
      show(0);
    } else if (t('[data-reset]')) reset();
    else if (t('[data-seek]')) find(true);
    else if (t('[data-free]')) {
      S.free = true;
      show();
    } else if (t('[data-lucky]')) {
      const N = BR.slice(0, 250),
        b = N[Math.floor(Math.random() * N.length)];
      open(b.l.split(' '), b.s === 'e' || b.s === 'd');
    } else if (t('[data-paste]')) {
      S.paste = S.paste ? '' : 'on';
      show(0);
      $('#pgn')?.focus();
    } else if (t('[data-read]')) {
      const text = $('#pgn').value,
        g = new Chess();
      try {
        g.loadPgn(text);
      } catch {}
      const h = g.history();
      if (!h.length) {
        S.paste = 'bad';
        show(0);
        $('#pgn').value = text;
        $('#pgn').focus();
        return;
      }
      S.line = h;
      S.paste = '';
      let n = Math.min(h.length, 40);
      while (n > 1 && !good(rec(n)?.n)) n--;
      go(n);
      if (!big()) sc().scrollTop = 0;
    } else if ((x = t('[data-star]'))) {
      const n = +x.dataset.star,
        k = S.line.slice(0, n).join(' ');
      S.stars.has(k) ? S.stars.delete(k) : S.stars.set(k, [titleAt(n), S.flip]);
      show(0);
    } else if (t('[data-browse]')) find(true, false);
    else if ((x = t('[data-style]'))) {
      S.f = { side: '', style: x.dataset.style, fam: '', n: 12 };
      if (both()) return find(true, false);
      show(0);
      toFilters();
    } else if (t('[data-clear]')) {
      S.f = { side: '', style: '', fam: '', n: 12 };
      show(0);
    } else if (t('[data-morefound]')) {
      S.f.n += 24;
      show(0);
    } else if ((x = t('.tile'))) open(x.dataset.line.split(' '), x.dataset.flip);
    else if ((x = t('[data-kind]'))) {
      S.kind = +x.dataset.kind;
      $$('.chips button').forEach((b) => b.setAttribute('aria-pressed', b === x));
      $('.chips + .shelf').innerHTML = shelf();
      chip();
    } else if ((x = t('[data-way]'))) learn(S.pr.ways[x.dataset.way]);
    else if (t('[data-again]')) learn(S.pr.learn);
    else if (t('[data-practise]')) practise();
    else if (t('[data-quit]')) {
      S.pr = null;
      clear();
      show();
    } else if (t('[data-tell]')) {
      S.pr.miss = 2;
      const n = num(S.pr.n, S.line[S.pr.n]);
      if (!S.pr.slip.includes(n)) S.pr.slip.push(n);
      S.pr.msg = `It's ${n}.`;
      tell();
      page();
      board();
    } else if ((x = t('[data-art],.plan'))) {
      const same = held === x;
      held = same ? null : x;
      ink(same ? null : x);
    }
  };
  function ink(x) {
    $$('.plan.on').forEach((e) => e.classList.remove('on'));
    if (!x) art = null;
    else if (x.dataset.art) art = JSON.parse(x.dataset.art);
    else {
      const P = JSON.parse(x.dataset.plan);
      x.classList.add('on');
      art = P.length
        ? {
            a: P.flatMap((p) => p.a || []),
            b: P.flatMap((p) => p.b || []),
            h: P.flatMap((p) => p.h || []),
            r: P.flatMap((p) => p.r || []),
          }
        : null;
    }
    draw();
  }
  let last = '';
  page$.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || S.pr) return;
    const spot = e.clientX + ',' + e.clientY;
    if (spot === last) return;
    last = spot;
    const r = e.target.closest('button.r');
    warm(r?.dataset.san || null);
    const p = e.target.closest('[data-art]') || e.target.closest('.plan');
    if (p !== page$.over) {
      page$.over = p;
      ink(p || held);
    }
    const k = e.target.closest('.tile');
    if (k !== (page$.tile || null) && !S.i) {
      page$.tile = k;
      S.peek = k ? at(99, k.dataset.line.split(' ')) : null;
      S.flip = !!k?.dataset.flip;
      board();
    }
  });
  page$.addEventListener('pointerleave', () => {
    warm(null);
    page$.over = null;
    if (!S.pr) ink(held);
    if (page$.tile) {
      page$.tile = null;
      if (!S.i && S.peek) {
        S.peek = null;
        S.flip = false;
        board();
      }
    }
  });
  page$.addEventListener('focusin', (e) => {
    const r = e.target.closest('.r');
    if (r && r.matches(':focus-visible')) warm(r.dataset.san);
  });
  page$.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.matches('u')) e.target.click();
  });
  const toFilters = () =>
    $(atHome() ? '#home .filters' : '#page .filters')?.scrollIntoView({ block: 'start' });
  for (const el of [page$, home$])
    el.addEventListener('change', (e) => {
      const f = e.target.dataset.f;
      if (f) {
        S.f[f] = e.target.value;
        S.f.n = 12;
        show(0);
        $(`[data-f=${f}]`, el).focus({ preventScroll: true });
      }
      if (e.target.id === 'lv') {
        S.lv = +e.target.value;
        show(0);
        $('#lv')?.focus();
      }
    });
  $('#line').onclick = (e) => {
    const b = e.target.closest('[data-go]');
    if (b) go(+b.dataset.go);
  };
  $('#reset').onclick = reset;
  $$('[data-home]').forEach(
    (a) =>
      (a.onclick = (e) => {
        e.preventDefault();
        reset();
      })
  );
  $('#prac').onclick = () => {
    if (S.pr) {
      S.pr = null;
      clear();
      show();
    } else practise();
  };
  $('#back').onclick = () => go(S.i - 1);
  $('#fwd').onclick = () => go(S.i + 1);
  $('#flip').onclick = () => {
    S.flip = !S.flip;
    S.pr ? board() : show();
  };
  $('#arrows').onclick = () => {
    S.arrows = !S.arrows;
    $('#arrows').setAttribute('aria-pressed', S.arrows);
    draw();
  };
  const setHome = (n) => {
    S.home = n;
    $$('#ver button').forEach((x) => x.setAttribute('aria-pressed', +x.dataset.v === n));
  };
  if (!big()) setHome(3);
  $('#ver').onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    setHome(+b.dataset.v);
    $('.proto').open = false;
    find(false);
    reset();
  };
  $('#tabs').onchange = (e) => {
    S.extra = e.target.value === 'off' ? '' : e.target.value;
    S.pr || show(0);
  };
  $('#pics').onchange = (e) => {
    S.pics = e.target.value === 'on';
    S.pr || show(0);
  };
  const redo = () => {
    find(false);
    fit();
    if (S.pr) {
      page();
      board();
    } else show(0);
  };
  small.onchange = redo;
  $('#scr').onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    frame = b.dataset.s === 'phone';
    setHome(frame ? 3 : 1);
    $$('#scr button').forEach((x) => x.setAttribute('aria-pressed', x === b));
    redo();
  };
  for (const k of ['look', 'font'])
    $('#' + k).onchange = (e) => {
      document.documentElement.dataset[k] = e.target.value;
    };
  addEventListener('pointerdown', (e) => {
    if (!e.target.closest('.proto')) $('.proto').open = false;
  });
  addEventListener('keydown', (e) => {
    if (/INPUT|SELECT/.test(e.target.tagName) || S.pr) return;
    if (e.key === 'ArrowLeft') go(S.i - 1);
    if (e.key === 'ArrowRight') go(S.i + 1);
    if (e.key === 'Escape') {
      held = null;
      ink(null);
    }
  });
  const hits = $('#hits');
  let found = [];
  /* typing: someone tapped the box to write in it, so bring the keyboard up. Browsing leaves it down */
  function find(on, typing = true) {
    root.classList.toggle('finding', on);
    $('#q').value = '';
    hits.hidden = true;
    if (on) {
      sc().scrollTop = 0;
      if (typing) $('#q').focus();
      $('#q').oninput({ target: $('#q') });
    }
  }
  $('#seek').onclick = () => find(true);
  $('#unseek').onclick = () => find(false);
  $('#q').oninput = (e) => {
    const q = e.target.value.toLowerCase().trim(),
      flat = (s) =>
        s
          .toLowerCase()
          .replace(/[’']/g, '')
          .replace('defence', 'defense')
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '');
    const f = flat(q);
    if (both() && root.classList.contains('finding')) return browse(q.length < 2 ? '' : f, flat);
    const idea = q.length < 2 && root.classList.contains('finding');
    found = idea
      ? KINDS.flatMap(([, , , ...c]) => c.map(([[n, l]]) => ({ n, l: l.split(' ') })))
      : q.length < 2
        ? []
        : NAMES.filter((r) => flat(r.n).includes(f))
            .sort((a, b) => flat(b.n).startsWith(f) - flat(a.n).startsWith(f) || b.t - a.t)
            .slice(0, 7);
    hits.hidden = q.length < 2 && !idea;
    hits.innerHTML =
      (idea ? '<p class="soft">Openings to try</p>' : '') +
      (found.length
        ? found
            .map(
              (r, i) =>
                `<button data-i="${i}" class="${i || idea ? '' : 'on'}">${esc(r.n)}</button>`
            )
            .join('')
        : '<p class="soft">No opening with that name.</p>');
  };
  /* Home 3: every opening, most played first, to filter or to type into. Neither needs the other */
  function browse(f, flat) {
    const all = (busy() || !f ? found$() : NAMES)
      .filter((r) => !f || flat(r.n).includes(f))
      .sort((a, b) => (f ? flat(b.n).startsWith(f) - flat(a.n).startsWith(f) : 0) || b.t - a.t);
    found = all
      .slice(0, S.f.n + 12)
      .map((r) => ({ ...r, l: typeof r.l === 'string' ? r.l.split(' ') : r.l }));
    hits.hidden = false;
    hits.innerHTML = `${filters()}<p class="soft">${all.length ? `${all.length} opening${all.length > 1 ? 's' : ''}, most played first` : 'Nothing by that name. Try fewer letters, or clear a filter.'}</p>${found
      .map(
        (r, i) =>
          `<button class="hit" data-i="${i}">${mini(r.l.join(' '), blacks(r))}<span>${esc(r.n)}<small>${count(r.t)} games</small></span></button>`
      )
      .join(
        ''
      )}${all.length > found.length ? '<button class="btn" data-morefound>Show more</button>' : ''}`;
  }
  const again = () => $('#q').oninput({ target: $('#q') });
  hits.addEventListener('change', (e) => {
    S.f = { ...S.f, [e.target.dataset.f]: e.target.value, n: 12 };
    again();
  });
  /* whose side the board is seen from */
  const blacks = (r) =>
    r.s === 'e' || r.s === 'd'
      ? true
      : /defen[sc]e|sicilian/i.test(split(r.n)[0]) || (r.l.length % 2 === 0 && r.l.length < 3);
  const pick = (r) => {
    if (!r) return;
    find(false);
    $('#q').blur();
    open(r.l, blacks(r));
  };
  hits.onclick = (e) => {
    if (e.target.closest('[data-clear]')) S.f = { side: '', style: '', fam: '', n: 12 };
    else if (e.target.closest('[data-morefound]')) S.f.n += 24;
    else return pick(found[e.target.closest('button')?.dataset.i]);
    again();
  };
  $('#q').onkeydown = (e) => {
    if (e.key === 'Enter' && e.target.value.trim().length > 1) pick(found[0]);
    if (e.key === 'Escape') find(false);
  };
  addEventListener('pointerdown', (e) => {
    if (!e.target.closest('.find') && !root.classList.contains('finding')) hits.hidden = true;
  });

  document.fonts?.addEventListener('loadingdone', () => strip());
  /* ---------- load ---------- */
  fetch('thumbs.json')
    .then((r) => r.json())
    .then((ids) => {
      ids.forEach((id, n) => THUMBS.set(id, n));
      if (S.tab === 'watch' && !S.pr && POS.size) show(0);
    })
    .catch(() => {}); /* not built: the list goes without pictures */
  try {
    const [P, W, C, B] = await Promise.all(
      ['positions.json', 'words.json', 'pieces.json', 'browse.json'].map((f) =>
        fetch(f).then((r) => r.json())
      )
    );
    P.forEach((p) => POS.set(p.k, p));
    C.forEach((c) => (PCS[c.k] = c.v));
    W.forEach((w) => WORDS.set(key(at(99, w.l ? w.l.split(' ') : []).fen()), w));
    const best = new Map();
    P.forEach((p) => {
      if (!good(p.n) || !p.l) return;
      p.t = p.s.reduce((t, v) => t + (v ? v[0] : 0), 0);
      const o = best.get(p.n);
      if (!o || p.t > o.t) best.set(p.n, p);
    });
    NAMES = [...best.values()];
    BD = B;
    BR = B.items.map(([k, f, g, s]) => {
      const p = POS.get(k);
      return { f, g, s, n: p.n, l: p.l.join(' '), t: p.s.reduce((t, v) => t + (v ? v[0] : 0), 0) };
    });
    const box = document.createElement('div');
    box.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    box.innerHTML = `<svg>${C.map((c) => c.v.replace(/<svg[^>]*>/, `<symbol id="${c.k}" viewBox="0 0 45 45">`).replace('</svg>', '</symbol>')).join('')}</svg>`;
    document.body.append(box);
    const h = decodeURIComponent(location.hash.slice(1)).split('-').join('-');
    let toks = h ? h.replace(/O-O-O/g, 'OOO').replace(/O-O/g, 'OO').split('-') : [];
    if (toks.at(-1) === 'black') {
      S.flip = true;
      toks.pop();
    }
    const g = new Chess();
    for (const t of toks) {
      const m = g.moves().find((m) => m.replace(/[+#=]/g, '').replace(/-/g, '') === t);
      if (!m) break;
      g.move(m);
      S.line.push(m);
    }
    S.i = S.line.length;
    show();
  } catch (e) {
    $('#page').innerHTML = `<p>The openings didn't load. Reload the page to try again.</p>`;
    console.error(e);
  }
}
