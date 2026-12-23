import { Chess } from 'https://cdn.jsdelivr.net/npm/chess.js@1.4.0/dist/esm/chess.js';
{
  const $ = (s) => document.querySelector(s),
    $$ = (s) => [...document.querySelectorAll(s)];
  const esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
    );
  const LV = ['Beginner', 'Intermediate', 'Advanced', 'Expert', 'All levels'];
  const RATED = ['under 1400', '1400–1800', '1800–2200', '2200 and over'];
  const S = {
    line: [],
    i: 0,
    lv: 4,
    flip: false,
    sel: null,
    pr: null, // practice in progress
    arrow: null,
    all: false, // 'more moves' opened
    sort: 'played',
    cmp: false, // the levels table instead of the branches
    met: 'played',
    focus: null, // the move whose replies are open (one column only)
    tabs: true, // computer: tabs beside the board, or everything underneath it
    tab: 'moves', // tabs: the part you chose
    now: 'moves', // tabs: the part showing, when this position lacks the one you chose
  };
  let POS = new Map(),
    PCS = {},
    MAS = new Map(),
    NAMES = [],
    busy = false,
    pin = null,
    quiet = true;
  const key = (f) => f.split(' ').slice(0, 4).join(' ');
  const game = (n) => {
    const g = new Chess();
    for (const s of S.line.slice(0, n)) g.move(s);
    return g;
  };
  const recAt = (n) => POS.get(key(game(n).fen()));
  const num = (ply, san) => `${(ply >> 1) + 1}${ply % 2 ? '...' : '.'}${san}`;
  const pct = (a, b) => (b ? Math.round((100 * a) / b) : 0);
  const child = (g, san) => {
    const h = new Chess(g.fen());
    h.move(san);
    return h;
  };
  // one level, or every level added together
  const at4 = (a, lv) => {
    if (lv < 4) return a[lv] || null;
    const t = [0, 0, 0];
    for (const v of a)
      if (v) {
        t[0] += v[0];
        t[1] += v[1];
        t[2] += v[2];
      }
    return t[0] ? t : null;
  };
  const sideOf = (ply) => (ply % 2 ? 'Black' : 'White');
  const wins = (v, ply) => (v ? (ply % 2 ? v[0] - v[1] - v[2] : v[1]) / v[0] : null);
  const ENOUGH = 100;

  /* ---- board ---- */
  const xy = (q) => {
    let x = q.charCodeAt(0) - 97,
      y = 8 - q[1];
    return S.flip ? [7 - x, 7 - y] : [x, y];
  };
  const at = (q) => {
    const [x, y] = xy(q);
    return `transform:translate(${x * 100}%,${y * 100}%)`;
  };
  let ids = new Map(),
    uid = 0;
  function board(moved) {
    const g = S.pr ? S.pr.g : game(S.i),
      B = $('#board'),
      now = new Map();
    const h = g.history({ verbose: true }).at(-1);
    const next = new Map();
    for (const r of g.board())
      for (const p of r || []) if (p) now.set(p.square, p.color + p.type.toUpperCase());
    const left = new Map(ids);
    for (const [q, c] of now) {
      const o = left.get(q);
      if (o && o.c === c) {
        next.set(q, o);
        left.delete(q);
      }
    }
    for (const [q, c] of now) {
      if (next.has(q)) continue;
      let f = null;
      if (moved && moved.to === q && left.get(moved.from)) f = moved.from;
      else
        for (const [k, o] of left)
          if (o.c === c) {
            f = k;
            break;
          }
      if (f) {
        next.set(q, { c, id: left.get(f).id });
        left.delete(f);
      } else next.set(q, { c, id: ++uid });
    }
    B.querySelectorAll(':scope>:not(.pc)').forEach((e) => e.remove());
    const have = new Map($$('#board .pc').map((e) => [+e.dataset.id, e]));
    let under = '';
    if (h)
      under += `<div class="sq" style="${at(h.from)}"></div><div class="sq" style="${at(h.to)}"></div>`;
    if (S.pr?.bad) under += `<div class="no" style="${at(S.pr.bad)}"></div>`;
    if (S.sel) {
      under += `<div class="sel" style="${at(S.sel)}"></div>`;
      for (const m of g.moves({ square: S.sel, verbose: true }))
        under += `<div class="${m.captured ? 'cap' : 'dot'}" style="${at(m.to)}"></div>`;
    }
    for (let k = 0; k < 8; k++) {
      const f = S.flip ? 'hgfedcba'[k] : 'abcdefgh'[k],
        r = S.flip ? k + 1 : 8 - k;
      under += `<div class="co" style="left:0;top:${k * 12.5}%;color:${k % 2 ? '#edd6b0' : '#8a5f3c'}">${r}</div><div class="co" style="left:${k * 12.5}%;top:87.5%;display:flex;align-items:flex-end;justify-content:flex-end;color:${k % 2 ? '#8a5f3c' : '#edd6b0'}">${f}</div>`;
    }
    B.insertAdjacentHTML('afterbegin', under);
    for (const [q, o] of next) {
      let e = have.get(o.id);
      if (!e) {
        e = document.createElement('div');
        e.className = 'pc';
        e.dataset.id = o.id;
        B.append(e);
      } else have.delete(o.id);
      if (e.dataset.c !== o.c) {
        e.innerHTML = PCS[o.c] || '';
        e.dataset.c = o.c;
        const s = e.querySelector('svg');
        if (s) {
          s.removeAttribute('width');
          s.removeAttribute('height');
          if (!s.getAttribute('viewBox')) s.setAttribute('viewBox', '0 0 45 45');
        }
      }
      e.classList.remove('live');
      const [x, y] = xy(q);
      e.style.transform = `translate(${x * 100}%,${y * 100}%)`;
      e.style.zIndex = 1;
    }
    have.forEach((e) => e.remove());
    ids = next;
    arrow();
  }

  function arrow() {
    $$('svg.arrow').forEach((e) => e.remove());
    const A = S.arrow ? [].concat(S.arrow) : [];
    if (!A.length) return;
    const art = `<svg class="arrow" viewBox="0 0 8 8" style="z-index:3">${A.map((a) => {
      if (a.sq) {
        const [x, y] = xy(a.sq);
        return a.ring
          ? `<circle cx="${x + 0.5}" cy="${y + 0.5}" r=".45" fill="none" stroke="#6f8a3e" stroke-width=".08"/>`
          : `<rect x="${x}" y="${y}" width="1" height="1" fill="#6f8a3e" opacity=".6"/>`;
      }
      const [x1, y1] = xy(a.from),
        [x2, y2] = xy(a.to),
        X = x1 + 0.5,
        Y = y1 + 0.5,
        dx = x2 - x1,
        dy = y2 - y1,
        L = Math.hypot(dx, dy) || 1,
        ux = dx / L,
        uy = dy / L,
        ex = x2 + 0.5 - ux * 0.28,
        ey = y2 + 0.5 - uy * 0.28,
        w = 0.18;
      return `<g opacity="${a.dim ? 0.45 : 1}"><path d="M${X} ${Y}L${ex - ux * 0.2} ${ey - uy * 0.2}" stroke="#6f8a3e" stroke-width=".16" stroke-linecap="round" opacity=".92"/><path d="M${ex + ux * 0.12} ${ey + uy * 0.12}L${ex - ux * 0.25 - uy * w} ${ey - uy * 0.25 + ux * w}L${ex - ux * 0.25 + uy * w} ${ey - uy * 0.25 - ux * w}Z" fill="#6f8a3e"/></g>`;
    }).join('')}</svg>`;
    $$('#board,.pboard').forEach((e) => e.insertAdjacentHTML('beforeend', art));
  }
  const sqAt = (e) => {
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
  $('#board').addEventListener('pointerdown', (e) => {
    if (busy) return;
    const q = sqAt(e),
      g = S.pr ? S.pr.g : game(S.i);
    if (!q || S.pr?.done) return;
    const p = g.get(q);
    if (S.sel && S.sel !== q && tryMove(S.sel, q)) return;
    if (p && p.color === g.turn()) {
      const was = S.sel === q;
      S.sel = q;
      S.arrow = null;
      board();
      const o = ids.get(q);
      drag = {
        q,
        was,
        el: $(`#board .pc[data-id="${o.id}"]`),
        x: e.clientX,
        y: e.clientY,
        on: false,
      };
      $('#board').setPointerCapture(e.pointerId);
    } else if (S.sel) {
      S.sel = null;
      board();
    }
  });
  $('#board').addEventListener('pointermove', (e) => {
    if (!drag) return;
    if (!drag.on && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
    drag.on = true;
    const r = $('#board').getBoundingClientRect(),
      c = r.width / 8;
    drag.el.classList.add('live');
    drag.el.style.zIndex = 9;
    drag.el.style.transform = `translate(${e.clientX - r.left - c / 2}px,${e.clientY - r.top - c / 2}px)`;
  });
  const drop = (e) => {
    if (!drag) return;
    const d = drag;
    drag = null;
    if (d.on) {
      const q = sqAt(e);
      if (!q || q === d.q || !tryMove(d.q, q)) {
        S.sel = null;
        board();
      }
    } else if (d.was) {
      S.sel = null;
      board();
    }
  };
  $('#board').addEventListener('pointerup', drop);
  $('#board').addEventListener('pointercancel', () => {
    drag = null;
    S.sel = null;
    board();
  });
  function tryMove(from, to) {
    const g = S.pr ? S.pr.g : game(S.i),
      m = g
        .moves({ square: from, verbose: true })
        .find((m) => m.to === to && (!m.promotion || m.promotion === 'q'));
    if (!m) return false;
    S.sel = null;
    if (S.pr) answer(m);
    else play([m.san], m);
    return true;
  }

  const clear = () => {
    S.sel = null;
    S.arrow = null;
    S.all = false;
    pin = null;
  };
  function play(sans, mv) {
    if (S.line.slice(S.i, S.i + sans.length).join() !== sans.join())
      S.line = [...S.line.slice(0, S.i), ...sans];
    S.i += sans.length;
    clear();
    draw(mv, 'on');
  }
  const go = (n) => {
    const was = S.i;
    S.i = Math.max(0, Math.min(S.line.length, n));
    clear();
    draw(null, S.i < was ? 'back' : 'on');
  };
  const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  async function jumpTo(line, flip) {
    // play an opening out, so you see how it is reached
    S.line = line.slice();
    S.i = 0;
    clear();
    if (flip != null) S.flip = flip;
    busy = true;
    board();
    for (let i = 1; i <= line.length; i++) {
      S.i = i;
      board();
      strip();
      await new Promise((r) => setTimeout(r, still() ? 0 : 130));
    }
    busy = false;
    S.tab = 'moves';
    draw(null, 'on');
    scroller().scrollTop = 0;
  }

  /* ---- which layout ---- */
  const isBig = () => innerWidth >= 960;
  const layout = () => (!isBig() ? 'phone' : S.tabs ? 'beside' : 'below');
  const scroller = () => $(layout() === 'below' ? 'main' : '#panel');

  /* ---- what we know here ---- */
  function here() {
    const g = game(S.i),
      rec = recAt(S.i);
    let ni = S.i,
      nm = null;
    for (; ni > 0; ni--) {
      const r = recAt(ni);
      if (r && !r.x && r.n) {
        nm = r;
        break;
      }
    }
    return { g, rec, nm, ni };
  }
  function rows(g, rec, lv, ply) {
    const s = rec && at4(rec.s, lv);
    if (!s) return [];
    return rec.m
      .map((m) => {
        const v = at4(m.slice(1), lv);
        if (!v) return null;
        const c = child(g, m[0]),
          r = POS.get(key(c.fen())),
          h = c.history({ verbose: true })[0];
        return {
          san: m[0],
          share: v[0] / s[0],
          n: v[0],
          win: v[0] >= ENOUGH ? wins(v, ply) : null,
          name: r && !r.x ? r.n : '',
          c,
          from: h.from,
          to: h.to,
        };
      })
      .filter(Boolean)
      .sort((a, b) => b.share - a.share);
  }
  const split = (n) => {
    n = n.replace(/: \d+\.\s?\S.*$/, '');
    const i = n.indexOf(': ');
    return i < 0 ? esc(n) : esc(n.slice(0, i)) + ': <em>' + esc(n.slice(i + 2)) + '</em>';
  };
  // only the part of a name that is new from here
  const short = (n, p) => {
    if (!n || n === p || /\d\.\S/.test(n)) return '';
    if (!p) return n;
    const [f, v] = n.split(': '),
      [pf, pv] = p.split(': '),
      root = (x) => x.replace(/ (Defense|Defence|Game|Opening|Attack)$/, '');
    if (root(f) !== root(pf)) return n;
    if (!v) return '';
    const said = (pv || '').split(', ');
    return v
      .split(', ')
      .filter((x) => !said.includes(x))
      .join(', ');
  };
  const cell = (x) => (x == null ? '–' : x > 0 && x < 0.01 ? '<1%' : Math.round(100 * x) + '%');
  const num0 = (i) => esc(num(i, S.line[i]));

  /* ---- under the board: the result, and a word only when it is unusual ---- */
  const GAP = 0.03;
  function result(h) {
    const s = h.rec && at4(h.rec.s, S.lv),
      R = $('#res'),
      ok = !!s && s[0] >= ENOUGH;
    R.classList.toggle('off', !ok || !S.i || !!S.pr);
    if (ok) {
      const w = pct(s[1], s[0]),
        b = pct(s[0] - s[1] - s[2], s[0]);
      R.title = `White wins ${w}%, draws ${100 - w - b}%, Black wins ${b}%`;
      R.setAttribute('aria-label', R.title);
      R.innerHTML ||= '<span></span><span></span><span></span>';
      [s[1], s[2], s[0] - s[1] - s[2]].forEach((x, i) => (R.children[i].style.flexGrow = x / s[0]));
      R.children[0].textContent = `White wins ${w}%`;
      R.children[2].textContent = `Black wins ${b}%`;
    }
    $('#note').innerHTML = S.pr ? '' : remark(h, s);
  }
  function remark(h, own) {
    if (!S.i || !own || own[0] < ENOUGH * 3 || h.rec.x) return '';
    const ply = S.i - 1,
      was = recAt(ply),
      s = was && at4(was.s, S.lv);
    if (!s) return '';
    const w = wins(own, ply),
      a = wins(s, ply);
    if (Math.abs(w - a) < GAP) return '';
    return `${sideOf(ply)} wins ${cell(w)} after <b>${num0(ply)}</b>. The average here is ${cell(a)}.`;
  }

  /* ---- the branches ---- */
  const levels = () =>
    `<span class="lv"><span>${S.cmp ? 'Compare levels' : LV[S.lv]}</span><svg viewBox="0 0 10 6"><path d="M1 1l4 4 4-4"/></svg><select id="lv" aria-label="Whose games">${[4, 0, 1, 2, 3].map((i) => `<option value="${i}"${i === S.lv && !S.cmp ? ' selected' : ''}>${LV[i]}${RATED[i] ? `, ${RATED[i]}` : ''}</option>`).join('')}<option value="cmp"${S.cmp ? ' selected' : ''}>Compare levels</option></select></span>`;
  const dull = (n) => !n || /\d\.\s?\S/.test(n);
  const aheadOf = new Map();
  function ahead(r, cur) {
    // a move with no name of its own: the opening it reaches often enough to mention
    const k = key(r.c.fen()) + S.lv + cur;
    if (aheadOf.has(k)) return aheadOf.get(k);
    let best = null;
    (function walk(g, p, d, ply) {
      for (const x of rows(g, POS.get(key(g.fen())), S.lv, ply).slice(0, 3)) {
        const q = p * x.share;
        if (q <= 0.5) continue;
        const s = short(x.name, cur);
        if (!dull(x.name) && s && !/^Main Line/.test(s)) {
          if (!best || q > best.q) best = { q, n: s };
        } else if (d < 3) walk(x.c, q, d + 1, ply + 1);
      }
    })(r.c, 1, 1, S.i + 1);
    aheadOf.set(k, best?.n || '');
    return best?.n || '';
  }
  const replies = (r) => rows(r.c, POS.get(key(r.c.fen())), S.lv, S.i + 1);
  const room = () => {
    const e = $('#moves-part'),
      c = getComputedStyle(e);
    return e.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight);
  };
  let geo = null,
    last = {};
  function map(h) {
    const kind = layout(),
      cur = h.nm?.n || '',
      me = sideOf(S.i),
      W = room();
    let R = rows(h.g, h.rec, S.lv, S.i);
    // bold: scores best outright, and clearly better than the usual move
    const [first, next] = R.filter((r) => r.share >= 0.03 && r.win != null).sort(
        (a, b) => b.win - a.win
      ),
      usual = R.find((r) => r !== first && r.share >= 0.03),
      best =
        first && next && pct(first.win, 1) > pct(next.win, 1) && first.win - usual.win >= GAP
          ? first
          : null;
    if (S.sort === 'wins') {
      const common = R.filter((r) => r.share >= 0.02);
      R = [
        ...common.sort((a, b) => (b.win ?? -1) - (a.win ?? -1)),
        ...R.filter((r) => r.share < 0.02),
      ];
    }
    // beside the board, as many moves as fit there
    const tall = $('.top').clientHeight - $('#moves-part').offsetTop - 100,
      fit = kind === 'phone' ? 5 : Math.max(3, Math.min(5, Math.floor((tall - 30) / 46) - 1)),
      known = Math.max(2, R.filter((r) => r.share >= 0.01).length), // the rest go under 'more'
      cut = S.all ? R.length : Math.min(R.length <= fit + 1 ? R.length : fit, known);
    let V = R.slice(0, cut);
    if (S.sort === 'played' && best && !V.includes(best)) V = [...V.slice(0, -1), best]; // never hide the move that scores best
    const rest = R.filter((r) => !V.includes(r)),
      other = rest.reduce((t, r) => t + r.share, 0),
      n = V.length + (rest.length ? 1 : 0);
    // A branch is as thick where it arrives as where it leaves, and a row grows with it.
    const top = 30,
      base = kind === 'phone' ? 44 : 46,
      spare = kind === 'phone' ? 0 : Math.max(0, tall - top - n * base),
      K = kind === 'phone' ? 24 : Math.max(60, Math.min(320, spare)),
      grow = kind === 'phone' ? 0 : K,
      gut = kind === 'phone' ? 34 : 60,
      two = kind !== 'phone' && W >= 560,
      c1 = two ? Math.round((W - gut) * 0.55) : W - gut,
      x3 = gut + c1 + 44;
    if (!V.some((r) => r.san === S.focus)) S.focus = V[0].san;
    let y = top,
      out = '';
    const flows = [];
    V.forEach((r) => {
      const nm = short(r.name, cur),
        to = !nm && S.i ? ahead(r, cur) : '',
        long = (nm || 'often ' + to).length * 7.2 > c1 - (kind === 'phone' ? 120 : 134),
        hgt = Math.max(long ? 68 : 0, Math.round(base + r.share * grow)),
        then =
          !two && hgt >= (long ? 104 : 88)
            ? replies(r)
                .slice(0, 3)
                .map((q, i) => (i ? esc(q.san) : esc(num(S.i + 1, q.san))))
                .join(', ')
            : '';
      r.y = y + hgt / 2;
      out += `<button class="mrow${two && r.san === S.focus ? ' at' : ''}" data-play="${esc(r.san)}" data-a="${r.from}${r.to}" data-f="${esc(r.san)}" style="left:${gut}px;top:${y}px;width:${c1}px;height:${hgt}px" title="${r.n.toLocaleString('en-GB')} games" aria-label="${esc(num(S.i, r.san))} ${esc(nm)}, played in ${cell(r.share)} of games, ${me} wins ${cell(r.win)}"><span class="pl">${cell(r.share)}</span><span class="t"><b>${esc(num(S.i, r.san))}</b>${nm ? `<small>${esc(nm)}</small>` : to ? `<small>often ${esc(to)}</small>` : ''}${then ? `<small class="then">then ${then}</small>` : ''}</span><span class="wn${r === best ? ' hi' : ''}">${cell(r.win)}</span></button>`;
      flows.push({ k: r.san, share: r.share, y: r.y });
      y += hgt;
    });
    if (rest.length) {
      const hgt = base;
      out += `<button class="mrow more" id="all" style="left:${gut}px;top:${y}px;width:${c1}px;height:${hgt}px"><span class="pl">${cell(other)}</span><span class="t">${rest.length} more move${rest.length > 1 ? 's' : ''}</span><span></span></button>`;
      flows.push({ k: '+', share: other, y: y + hgt / 2 });
      y += hgt;
    }
    geo = { kind, gut, K, top, H: y, V, h, x2: gut + c1, x3, c2: W - x3, one: flows };
    const second = two ? openReplies(V.find((r) => r.san === S.focus)) : '';
    return `<div class="map ${kind}" style="height:${y}px"><svg class="flow" width="100%" height="${y}" aria-hidden="true"></svg>
<div class="mhd" style="left:${gut + 8}px"><button data-sort="played" aria-pressed="${S.sort === 'played'}">Played${S.sort === 'played' ? DOWN : ''}</button></div>${kind === 'phone' ? `<div class="mhd" style="left:${gut + 88}px">${levels()}</div>` : ''}<div class="mhd rt" style="right:${W - gut - c1 + 8}px"><button data-sort="wins" aria-pressed="${S.sort === 'wins'}">${me} wins${S.sort === 'wins' ? DOWN : ''}</button></div>${two ? `<div class="mhd" style="left:${x3}px" id="replyhead">${replyHead()}</div>` : ''}${out}<div id="second">${second}</div></div>`;
  }
  const DOWN =
    '<svg class="down" viewBox="0 0 10 12" aria-hidden="true"><path d="M5 1v10M1.5 7.5L5 11l3.5-3.5"/></svg>';
  const replyHead = () => `${sideOf(S.i + 1)} replies to ${esc(num(S.i, S.focus))}`;
  function openReplies(r) {
    const Q = replies(r)
        .filter((q, i) => !i || q.share >= 0.02)
        .slice(0, 5),
      { x3, c2, top, h } = geo,
      named = (q) => short(q.name, r.name || h.nm?.n),
      // a long name gets the lines it needs; if they can't all fit, show fewer
      tall = (q) => 46 + 18 * Math.min(2, Math.floor((named(q).length * 8.4) / (c2 - 60))),
      sum = () => Q.reduce((t, q) => t + tall(q), 0);
    while (Q.length > 2 && sum() > geo.H - top + 20) Q.pop();
    const all = sum();
    geo.two = [];
    if (!Q.length)
      return `<p class="rep none" style="left:${x3}px;top:${r.y - 20}px;width:${c2}px">Too few games to show replies.</p>`;
    const y0 = Math.max(top, Math.min(r.y - all / 2, Math.max(top, geo.H - all)));
    let next = y0;
    return Q.map((q) => {
      const y = next,
        H = tall(q),
        nm = named(q);
      next += H;
      geo.two.push({ k: r.san + ' ' + q.san, share: q.share, y: y + H / 2, y0: r.y });
      return `<button class="rep" data-a="${r.from}${r.to} ${q.from}${q.to}" data-path="${esc(r.san + ' ' + q.san)}" data-san="${esc(q.san)}" data-f="${esc(r.san + ' ' + q.san)}" style="left:${x3}px;top:${y}px;width:${c2}px;height:${H}px"><i>${cell(q.share)}</i><span><b>${esc(num(S.i + 1, q.san))}</b>${nm ? `<small>${esc(nm)}</small>` : ''}</span></button>`;
    }).join('');
  }
  function point(san) {
    // open the replies to another move without redrawing the page
    if (!$('#replyhead') || S.focus === san) return;
    const r = geo.V.find((r) => r.san === san);
    if (!r) return;
    S.focus = san;
    $('#second').innerHTML = openReplies(r);
    $('#replyhead').innerHTML = replyHead();
    $$('.mrow').forEach((e) => e.classList.toggle('at', e.dataset.play === san));
    flow();
  }
  // Sideways from the board on a computer; down from the board, like a river, on a phone.
  function flow(from) {
    const el = $('svg.flow');
    if (!el || !geo) return;
    const { kind, one, gut, K, x2, x3 } = geo;
    const paint = (t) => {
      const sh = (f) => (from?.[f.k] != null ? from[f.k] + (f.share - from[f.k]) * t : f.share),
        wide = (f, k, least = 1.5) => Math.max(least, sh(f) * k),
        path = (f, d, c = '') =>
          `<path class="${c}${geo.two && f.k === S.focus ? ' at' : ''}" data-f="${esc(f.k)}" d="${d}"/>`;
      let o = '';
      if (kind === 'phone') {
        let x = gut - 6 - one.reduce((a, f) => a + wide(f, K), 0);
        x = Math.max(0, x);
        for (const f of [...one].reverse()) {
          const w = wide(f, K),
            r = Math.max(2, gut - x - w),
            b = f.y + w / 2;
          o += path(
            f,
            `M${x} 0H${x + w}V${b - w - r}Q${x + w} ${b - w} ${x + w + r} ${b - w}H${gut + 2}V${b}H${x + w + r}Q${x} ${b} ${x} ${b - w - r}Z`
          );
          x += w;
        }
      } else {
        const tot = one.reduce((a, f) => a + wide(f, K), 0),
          ribbon = (xa, xb, ya, yb, w) => {
            const c = (xa + xb) / 2,
              q = w / 2;
            return `M${xa} ${ya - q}C${c} ${ya - q} ${c} ${yb - q} ${xb} ${yb - q}V${yb + q}C${c} ${yb + q} ${c} ${ya + q} ${xa} ${ya + q}Z`;
          };
        let y = Math.max(geo.top, (geo.top + geo.H) / 2 - tot / 2);
        for (const f of one) {
          const w = wide(f, K);
          o += path(f, ribbon(0, gut, y + w / 2, f.y, w));
          y += w;
        }
        if (geo.two?.length) {
          const all = geo.two.reduce((a, f) => a + wide(f, 40, 1.2), 0);
          let b = geo.two[0].y0 - all / 2;
          for (const f of geo.two) {
            const w = wide(f, 40, 1.2);
            o += path(f, ribbon(x2, x3 - 4, b + w / 2, f.y, w), 'two');
            b += w;
          }
        }
      }
      el.innerHTML = o;
    };
    if (from && !still()) {
      const t0 = performance.now();
      const f = (n) => {
        if (!el.isConnected) return;
        const t = Math.min(1, (n - t0) / 320);
        paint(1 - (1 - t) ** 3);
        if (t < 1) requestAnimationFrame(f);
      };
      paint(0);
      requestAnimationFrame(f);
    } else paint(1);
    last = Object.fromEntries(one.map((f) => [f.k, f.share]));
  }
  function compare(h) {
    const R = rows(h.g, h.rec, 4, S.i).slice(0, 7),
      me = sideOf(S.i),
      L = [0, 1, 2, 3].filter((i) => h.rec.s[i]?.[0] >= ENOUGH);
    const val = (san, i) => {
      const v = h.rec.m.find((m) => m[0] === san)[i + 1];
      return S.met === 'played'
        ? (v ? v[0] : 0) / h.rec.s[i][0]
        : v && v[0] >= ENOUGH
          ? wins(v, S.i)
          : null;
    };
    const tight = room() < 460;
    return `<div class="cmphd"><button data-met="played" aria-pressed="${S.met === 'played'}">Played</button><button data-met="wins" aria-pressed="${S.met === 'wins'}">${me} wins</button>${layout() === 'phone' ? levels() : ''}</div>
<table class="cmp"><tr><th></th>${L.map((i) => `<th scope="col"${tight ? ` aria-label="${LV[i]}"` : ''}>${tight ? LV[i].replace('Intermediate', 'Inter.').replace('Advanced', 'Adv.') : LV[i]}</th>`).join('')}</tr>${R.map(
      (r) =>
        `<tr><th scope="row"><button data-play="${esc(r.san)}" data-a="${r.from}${r.to}">${esc(num(S.i, r.san))}</button></th>${L.map(
          (i) => val(r.san, i)
        )
          .map(
            (x) =>
              `<td${S.met === 'played' ? ` style="background:rgba(212,207,199,${Math.min(0.32, (x || 0) * 0.5).toFixed(3)})"` : ''}>${cell(x)}</td>`
          )
          .join('')}</tr>`
    ).join('')}</table>`;
  }
  // the usual plans of the side to move that start with a move they can play now
  function stillOn(h) {
    if (!h.nm?.q || (h.rec && rows(h.g, h.rec, S.lv, S.i).length)) return [];
    const legal = new Set(h.g.moves({ verbose: true }).map((m) => m.from + m.to));
    return h.nm.q
      .map((q) => q)
      .filter(([side, parts]) => {
        const first = parts.find((x) => typeof x !== 'string');
        return side === sideOf(S.i).toLowerCase() && first && legal.has(first.a[0]);
      })
      .slice(0, 3);
  }
  function stop(h) {
    // off our numbers: say what was unusual and what most people do instead
    let j = S.i;
    while (j > 0 && !(recAt(j) && rows(game(j), recAt(j), S.lv, j).length)) j--;
    const top = rows(game(j), recAt(j), S.lv, j),
      did = top.find((r) => r.san === S.line[j]),
      usual = top.find((r) => r.san !== S.line[j]);
    const say =
      did && did.share >= 0.03
        ? `Too few games go past <b>${num0(j)}</b> to say what comes next.`
        : `<b>${num0(j)}</b> is rare here. Most players choose <b>${esc(num(j, usual.san))}</b>.`;
    const on = stillOn(h);
    return `<div class="stop"><h2>Our numbers stop here</h2><p>${say}</p>${on.length ? `<div class="side"><h2>Common plans for ${sideOf(S.i)}</h2>${on.map((q, i) => plan(q[1], 'on-' + q[0] + i)).join('')}</div>` : ''}<div class="act"><button class="btn" data-go="${j}">Back to ${j ? num0(j - 1) : 'the start'}</button><a class="btn" target="_blank" rel="noopener" href="https://lichess.org/analysis/${esc(h.g.fen().replace(/ /g, '_'))}">Analyse on Lichess</a></div></div>`;
  }
  function drawMoves(h, how, tap) {
    const P = $('#moves-part'),
      has = h.rec && rows(h.g, h.rec, S.lv, S.i).length;
    const old = new Map(),
      box = P.getBoundingClientRect();
    if (how === 'on' && tap && !still())
      for (const e of P.querySelectorAll('.rep[data-san]')) {
        const r = e.getBoundingClientRect();
        if (e.dataset.path.startsWith(tap + ' '))
          old.set(e.dataset.san, [r.left - box.left, r.top - box.top]);
      }
    const chosen =
      how === 'on' && tap && !still() && P.querySelector(`.mrow[data-play="${CSS.escape(tap)}"]`);
    const ghost = chosen && layout() !== 'phone' ? chosen.cloneNode(true) : null;
    const gist =
      layout() === 'phone' &&
      has &&
      !S.cmp &&
      h.ni === S.i &&
      h.nm?.d?.match(/^.*?\.(?=\s+[A-Z]|$)/)?.[0];
    const all = has && at4(h.rec.s, S.cmp ? 4 : S.lv)[0];
    P.innerHTML = `${gist ? `<p class="gist">${esc(gist)}</p>` : ''}${layout() === 'phone' || !has ? '' : `<div class="th"><h2>${sideOf(S.i)} to play</h2>${has ? levels() : ''}</div>`}${!has ? stop(h) : S.cmp ? compare(h) : map(h)}${!has ? '' : `<p class="fine">${h.rec.x ? 'Prototype: these figures come from a small 2021 sample.' : `From ${big(all)} rated Lichess games.`}</p>`}`;
    if (!has || S.cmp) return;
    flow(how === 'level' ? last : null);
    if (!how || how === 'level' || still()) return;
    // The step: the move you chose goes back towards the board, and its replies take its place.
    const M = P.querySelector('.map'),
      ease = 'cubic-bezier(.2,.8,.2,1)',
      dir = how === 'on' ? 1 : -1;
    if (ghost) {
      ghost.removeAttribute('data-play');
      ghost.setAttribute('aria-hidden', 'true');
      ghost.classList.add('ghost');
      M.append(ghost);
      ghost
        .animate([{ opacity: 1 }, { opacity: 0, transform: `translateX(-${geo.gut + 40}px)` }], {
          duration: 220,
          fill: 'forwards',
          easing: ease,
        })
        .finished.catch(() => {});
      setTimeout(() => ghost.remove(), 240);
    }
    $('svg.flow').animate(
      dir > 0
        ? layout() === 'phone'
          ? [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0)' }]
          : [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }]
        : [{ opacity: 0 }, { opacity: 1 }],
      { duration: 340, easing: ease }
    );
    M.querySelectorAll('.mrow:not(.ghost),.rep').forEach((e) => {
      const was = e.classList.contains('mrow') && old.get(e.dataset.play),
        r = e.getBoundingClientRect(),
        b = P.getBoundingClientRect();
      e.animate(
        was
          ? [
              {
                transform: `translate(${was[0] - (r.left - b.left)}px,${was[1] - (r.top - b.top)}px)`,
              },
              { transform: 'none' },
            ]
          : [
              { opacity: 0, transform: `translateX(${dir * 20}px)` },
              { opacity: 1, transform: 'none' },
            ],
        {
          duration: was ? 340 : 280,
          easing: ease,
          delay: e.classList.contains('rep') ? 160 : 0, // after the moves have taken their place
          fill: 'backwards',
        }
      );
    });
  }

  /* ---- the page beside it ---- */
  const INDEX = [
    [
      'As White',
      [
        ['Italian Game', 'e4 e5 Nf3 Nc6 Bc4'],
        ['Ruy Lopez', 'e4 e5 Nf3 Nc6 Bb5'],
        ['Queen’s Gambit', 'd4 d5 c4'],
        ['London System', 'd4 d5 Bf4'],
      ],
    ],
    [
      'As Black against 1.e4',
      [
        ['Sicilian Defense', 'e4 c5'],
        ['Caro-Kann Defense', 'e4 c6'],
        ['French Defense', 'e4 e6'],
        ['Scandinavian Defense', 'e4 d5'],
      ],
    ],
    [
      'As Black against 1.d4',
      [
        ['King’s Indian Defense', 'd4 Nf6 c4 g6 Nc3 Bg7'],
        ['Nimzo-Indian Defense', 'd4 Nf6 c4 e6 Nc3 Bb4'],
        ['Slav Defense', 'd4 d5 c4 c6'],
        ['Queen’s Gambit Declined', 'd4 d5 c4 e6'],
      ],
    ],
  ];
  const lineText = (L) => L.map((s, j) => (j % 2 ? s : (j >> 1) + 1 + '.' + s)).join(' ');
  const index = () =>
    `<div class="rhead"><h1 class="name">Explore openings by playing them</h1><p class="lead">Move a piece, or choose an opening to see it played out.</p></div><div class="rbody" id="s-index">${INDEX.map(
      ([t, L], i) =>
        `<section class="ix"><h2>${t}</h2>${L.map(([n, l], j) => `<button data-ix="${i}-${j}"><b>${esc(n)}</b><span>${esc(lineText(l.split(' ')))}</span></button>`).join('')}</section>`
    ).join('')}</div>`;
  const SHOW =
    '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="2" y="2" width="12" height="12" rx="1.5"/><path d="M2 2h6v6H2zM8 8h6v6H8z"/></svg>';
  // what each plan, and each move or square named in it, draws
  const REFS = new Map();
  const pinned = () => pin && $(`.plan[data-pin="${pin}"],.ref[data-pin="${pin}"]`);
  function plan(parts, id) {
    const p = [...parts];
    if (typeof p[0] === 'string') p[0] = p[0].replace(/^both sides:\s*/i, '');
    if (p[0] === '') p.shift();
    if (typeof p[0] === 'string') p[0] = p[0].charAt(0).toUpperCase() + p[0].slice(1);
    const refs = p.filter((x) => typeof x !== 'string');
    REFS.set(id, refs);
    const text = p
      .map((x, i) => {
        if (typeof x === 'string') return esc(x);
        REFS.set(id + '.' + i, [x]);
        const how = x.k ? ' area' : /[a-z]{4,}/.test(x.t) ? ' words' : '';
        return `<button class="ref${how}" data-pin="${id}.${i}" aria-pressed="false">${esc(x.t)}</button>`;
      })
      .join('');
    return refs.length
      ? `<div class="plan" data-pin="${id}" data-ar><p>${text}</p>${refs.length > 1 ? `<button class="show" data-pin="${id}" aria-pressed="false" aria-label="Show the whole plan on the board">${SHOW}</button>` : ''}</div>`
      : `<div class="plan"><p>${text}</p></div>`;
  }
  const HINT = () =>
    matchMedia('(hover:hover)').matches
      ? 'Point at a plan, or one underlined move, to see it on the board'
      : 'Tap an underlined move to see it on the board';
  function plans(h) {
    const Q = h.nm?.q;
    if (!Q?.length) return '';
    const G = { white: [], black: [], general: [] };
    Q.forEach((q) => G[q[0]].push(q[1]));
    const all = [
      ['white', 'White'],
      ['black', 'Black'],
      ['general', 'Both sides'],
    ]
      .map(([k, t]) =>
        G[k].length
          ? `<div class="side ${k}"><h3>${t}</h3>${G[k].map((p, i) => plan(p, k + i)).join('')}</div>`
          : ''
      )
      .join('');
    const text = `<h2>Common plans</h2><p class="hint" aria-live="polite">${HINT()}</p>${all}`;
    // underneath, the big board has scrolled away, so the plans bring their own
    return `<section id="s-plans">${layout() === 'below' ? `<button class="diagram" data-to="board" aria-label="Back to the board"><span class="pboard"></span><small></small></button><div class="pcols">${text}</div>` : text}</section>`;
  }
  const len = (s) =>
    s
      ? `${s >= 3600 ? Math.floor(s / 3600) + ':' + String(Math.floor((s % 3600) / 60)).padStart(2, '0') : Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
      : '';
  const videos = (h) =>
    h.nm?.v?.length
      ? `<section id="s-videos"><h2>Videos</h2><div class="grid">${h.nm.v.map((v) => `<a class="video" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${encodeURIComponent(v[0])}"><img alt="" src="https://i.ytimg.com/vi/${encodeURIComponent(v[0])}/mqdefault.jpg" width="128" height="72"><span><b>${esc(v[1])}</b><small>${esc(v[2])}, ${len(v[3])}</small></span></a>`).join('')}</div></section>`
      : '';
  const big = (n) =>
    n >= 1e6
      ? `${(n / 1e6).toFixed(n < 1e7 ? 1 : 0)} million`
      : (n >= 1e4 ? Math.round(n / 1e3) * 1e3 : n).toLocaleString('en-GB');
  const many = (n) => (n >= 1e3 ? Math.round(n / 1e3) + 'k' : n + '');
  const studies = (h) =>
    h.nm?.c?.length
      ? `<section id="s-studies"><h2>Studies</h2><div class="grid">${h.nm.c.map((c) => `<a class="study" target="_blank" rel="noopener" href="${esc(c[1])}"><b>${esc(c[0])}</b><small>${esc(c[2])} on Lichess, ${many(c[3])} likes</small></a>`).join('')}</div></section>`
      : '';
  function masters(h) {
    const seen = new Set(),
      m = MAS.get(key(h.g.fen()))?.filter((g) => !seen.has(g.join()) && seen.add(g.join()));
    if (!m?.length) return '';
    const N = (n) => esc(n.split(',')[0]);
    return `<section id="s-who"><h2>Master games</h2>${m
      .slice(0, 3)
      .map(
        (g) =>
          `<div class="gm"><span>${N(g[0])} – ${N(g[1])}</span><span>${g[2] === 'white' ? '1–0' : g[2] === 'black' ? '0–1' : '½–½'}</span><span>${+g[3]}</span></div>`
      )
      .join('')}</section>`;
  }
  const pageName = (n) => {
    const [f, v] = n.split(': '),
      l = (v || '').split(', ').at(-1);
    return !l || /\d\.\s?\S/.test(l) || l.length < 6 ? f : l;
  };
  const full = (h) =>
    h.nm?.f
      ? `<p class="full"><a target="_blank" rel="noopener" href="https://openingbook.xyz/opening/${encodeURIComponent(h.nm.f)}">Open the full page for the ${esc(pageName(h.nm.n))}</a></p>`
      : '';
  const PARTS = [
    ['plans', 'Plans'],
    ['videos', 'Videos'],
    ['studies', 'Studies'],
  ];
  const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="Z"/></svg>';
  const stuck = () =>
    !!$('.jump') &&
    $('.jump').getBoundingClientRect().top <= $('main').getBoundingClientRect().top + 1;
  const ORDER = ['plans', 'videos', 'studies', 'who'];
  // that part, or the one before it when this position has none
  const nearest = (k) => {
    const have = ORDER.filter((x) => $('#s-' + x));
    return have.filter((x) => ORDER.indexOf(x) <= ORDER.indexOf(k)).at(-1) || have[0];
  };
  // enough room at the end for the last part to reach the bar
  function tail() {
    const body = $('#read .rbody'),
      end = $$('#read section').at(-1);
    if (!body || !end) return;
    body.style.paddingBottom = '0px';
    const under = body.getBoundingClientRect().bottom - end.getBoundingClientRect().top;
    body.style.paddingBottom = Math.max(0, $('main').clientHeight - 50 - under) + 'px';
  }
  function small(g) {
    const e = $('.pboard');
    if (!e) return;
    const h = g.history({ verbose: true }).at(-1);
    e.innerHTML =
      (h ? [h.from, h.to] : []).map((q) => `<div class="sq" style="${at(q)}"></div>`).join('') +
      g
        .board()
        .flat()
        .filter(Boolean)
        .map(
          (p) =>
            `<div class="pc" style="${at(p.square)}">${(PCS[p.color + p.type.toUpperCase()] || '').replace(/(<svg[^>]*?) width="[^"]*" height="[^"]*"/, '$1')}</div>`
        )
        .join('');
    e.querySelectorAll('svg').forEach((s) => {
      s.removeAttribute('width');
      s.removeAttribute('height');
      if (!s.getAttribute('viewBox')) s.setAttribute('viewBox', '0 0 45 45');
    });
    arrow();
  }
  let shown = '';
  function drawRead(h) {
    const el = $('#read'),
      phone = layout() === 'phone',
      below = layout() === 'below',
      now = [
        h.nm ? h.nm.k : S.i ? 'none' : 'start',
        layout(),
        below ? '' : S.tab,
        stillOn(h).length,
        MAS.has(key(h.g.fen())) ? S.i : '',
      ].join();
    const past = h.nm && h.ni < S.i;
    if (now !== shown) {
      const B = { plans: plans(h), videos: videos(h), studies: studies(h), who: masters(h) };
      const tab = S.i && B[S.tab] ? S.tab : 'moves';
      S.now = phone && !S.i && S.tab !== 'moves' ? 'index' : tab;
      const parts = !below ? PARTS : [...PARTS, ...(B.who ? [['who', 'Master games']] : [])],
        items = parts
          .map(([k, t]) => `<button data-to="${k}"${B[k] ? '' : ' disabled'}>${t}</button>`)
          .join('');
      const nav = S.i
        ? `<nav class="jump" aria-label="${below ? 'On this page' : 'Parts of the page'}">${below ? '' : '<button data-to="moves">Moves</button>'}${items}${!below ? '' : `${h.nm ? `<button class="more-on" data-to="${ORDER.find((k) => B[k]) || 'plans'}"><span></span>${DOWN}</button>` : ''}<span class="stay"></span>`}</nav>`
        : phone
          ? `<nav class="jump"><button data-to="moves">Moves</button><button data-to="index">Openings</button></nav>`
          : '';
      const headg = `<div class="rhead"><h1 class="name">${h.nm ? split(h.nm.n) : S.i ? num0(S.i - 1) : ''}</h1><p class="past"></p>${h.nm?.d ? `<p class="lead">${esc(h.nm.d)}</p>` : ''}</div>`;
      const spot = below && spy(),
        spotTop = spot ? $('#s-' + spot)?.getBoundingClientRect().top : null,
        low = below && stuck();
      $('#head').innerHTML = phone ? '' : S.i ? headg : index();
      if (!S.i) el.innerHTML = phone ? nav + index() : '';
      else if (!below) {
        el.innerHTML =
          nav +
          (tab === 'moves'
            ? ''
            : tab === 'plans'
              ? `${phone ? headg : ''}<div class="rbody">${B.plans}${B.who}${full(h)}</div>`
              : `<div class="rbody">${B[tab]}${full(h)}</div>`);
      } else
        el.innerHTML =
          nav + `<div class="rbody">${B.plans}${B.videos}${B.studies}${B.who}${full(h)}</div>`;
      if (below) tail();
      el.querySelectorAll('.video img').forEach((i) => (i.onerror = () => i.remove()));
      const near = spotTop != null && nearest(spot),
        same = near && $('#s-' + near);
      if (near !== spot) S.at = null;
      if (!below) scroller().scrollTop = 0;
      else if (same) scroller().scrollTop += same.getBoundingClientRect().top - spotTop;
      else if (low) scroller().scrollTop = el.offsetTop;
      if (shown && !still())
        $$('#head .rhead,#read .rhead,#read .rbody').forEach((e) =>
          e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200 })
        );
      shown = now;
    }
    const p = $('.past');
    if (p)
      p.innerHTML = past ? `From <b>${num0(h.ni - 1)}</b>, the last move here with a name.` : '';
    $$('#read .plan[data-ar]').forEach((b) => {
      const moves = REFS.get(b.dataset.pin).some((x) => x.a.length),
        spent = moves && !arrowsOf(b).some((a) => a.to);
      b.classList.toggle('mute', spent);
      b.hidden = !!past && spent; // its moves have been played since the text was written
      b.querySelectorAll('.ref').forEach((r) => (r.disabled = !arrowsOf(r).length));
    });
    // the bar keeps the position with you once the board has gone
    const stay = $('.stay');
    if (stay)
      stay.innerHTML = `<b>${h.nm ? split(h.nm.n) : num0(S.i - 1)}</b><button data-go="${S.i - 1}" aria-label="Back one move">${ARROW.replace('Z', 'M15 5l-7 7 7 7')}</button><span>${num0(S.i - 1)}</span><button data-go="${S.i + 1}" aria-label="Forward one move"${S.i < S.line.length ? '' : ' disabled'}>${ARROW.replace('Z', 'M9 5l7 7-7 7')}</button><button data-to="board">Back to the board</button>`;
    const more = $('.more-on');
    if (more) more.firstChild.textContent = `More on the ${pageName(h.nm.n)}`;
    small(h.g);
    if ($('.diagram')) $('.diagram small').textContent = `After ${num(S.i - 1, S.line[S.i - 1])}`;
    $('#moves-part').hidden = !below && S.now !== 'moves' && S.now !== '';
    if ($('#moves-part').hidden) $('#moves-part').innerHTML = '';
  }
  // a plan's arrows, without any whose piece has since moved
  function arrowsOf(b) {
    const g = game(S.i),
      id = b.dataset.pin,
      refs = REFS.get(id) || [],
      one = b.classList.contains('ref'),
      ends = new Set(),
      side = new Map(),
      out = [],
      add = (a, faint) => {
        const from = a.slice(0, 2),
          to = a.slice(2);
        if (!g.get(from) && !ends.has(from)) return;
        ends.add(to);
        side.set(to, g.get(from)?.color || side.get(from));
        if (out.some((o) => o.from === from && o.to === to)) return;
        const theirs =
          /white|black/.test(id) && !id.includes(side.get(to) === 'w' ? 'white' : 'black');
        out.push({ from, to, dim: faint || (!one && theirs) });
      };
    for (const x of refs) {
      // on its own, a move shows the ones it follows, fainter, as the opening page does
      if (one) (x.b || []).forEach((a) => add(a, true));
      x.a.forEach((a) => add(a, one && x.l && !x.b));
      (x.h || []).forEach((q) => out.unshift({ sq: q }));
      (x.r || []).forEach((q) => g.get(q) && out.push({ sq: q, ring: true }));
    }
    return out;
  }
  // phone: the board follows the plan you are reading
  function follow() {
    if (layout() !== 'phone' || S.tab !== 'plans' || !S.i || S.pr) return;
    const P = $('#panel').getBoundingClientRect(),
      L = $$('.plan[data-ar]:not(.mute)'),
      eye = P.top + 40 + (P.height - 40) * 0.5;
    let b = pinned();
    b ||= L.filter(
      (e) => e.getBoundingClientRect().top < eye && e.getBoundingClientRect().bottom > P.top + 44
    ).at(-1);
    if (!b && $('#panel').scrollTop < 30) b = L[0];
    lit(b);
  }
  function lit(b) {
    $$('.plan.lit,.ref.lit').forEach((e) => e !== b && e.classList.remove('lit'));
    b?.classList.add('lit');
    S.arrow = b ? arrowsOf(b) : null;
    arrow();
    const hint = $('.hint'),
      ref = b?.classList.contains('ref') && REFS.get(b.dataset.pin)[0];
    // the same sentence the opening page puts under its diagram
    if (hint) hint.textContent = ref ? ref.d : HINT();
  }

  /* ---- practice ---- */
  const runs = {};
  function practise() {
    // practise the side that named the opening, unless the board is already turned
    if (S.wasFlip == null) {
      const h = here();
      S.wasFlip = S.flip;
      if (h.nm && h.ni % 2 === 0) S.flip = true;
    }
    const side = S.flip ? 1 : 0;
    if (S.i < 1 + side) return;
    S.pr = {
      line: S.line.slice(0, S.i),
      side,
      g: new Chess(),
      at: 0,
      miss: 0,
      marks: [],
      bad: null,
      msg: '',
      done: false,
    };
    clear();
    draw();
    reply();
  }
  function reply() {
    const p = S.pr;
    if (!p) return;
    if (p.at >= p.line.length) return finish();
    if (p.at % 2 !== p.side) {
      busy = true;
      setTimeout(() => {
        busy = false;
        if (S.pr !== p) return;
        const m = p.g.move(p.line[p.at]);
        p.at++;
        draw(m);
        reply();
      }, 420);
    } else draw();
  }
  function answer(m) {
    const p = S.pr,
      want = p.line[p.at];
    if (m.san === want) {
      p.g.move(want);
      p.marks[p.at] = p.miss ? 'miss' : 'ok';
      p.at++;
      p.miss = 0;
      p.bad = null;
      p.msg = '';
      S.arrow = null;
      draw(m);
      reply();
    } else {
      p.miss++;
      p.bad = m.to;
      if (p.miss > 1) {
        const w = new Chess(p.g.fen()).move(want);
        S.arrow = { from: w.from, to: w.to };
        p.msg = `It was ${num(p.at, want)}. Play it to carry on.`;
      } else p.msg = `${num(p.at, m.san)} leaves this line. Try another.`;
      draw();
    }
  }
  function finish() {
    const p = S.pr;
    p.done = true;
    p.clean = !p.marks.includes('miss');
    const k = p.line.join(' ') + p.side;
    runs[k] = p.clean ? (runs[k] || 0) + 1 : 0;
    p.runs = runs[k];
    draw();
  }
  const practising = () => {
    const h = here();
    return h.nm ? `${h.nm.n.replace(/: \d+\.\s?\S.*$/, '')}, ` : '';
  };
  function vPractise() {
    const p = S.pr,
      mine = p.line.map((_, i) => i).filter((i) => i % 2 === p.side),
      miss = mine.filter((i) => p.marks[i] === 'miss'),
      n = miss.length;
    if (p.done)
      return `<div class="prac"><h1 class="name">${p.clean ? 'That’s the line' : `${n === 1 ? 'One move' : n + ' moves'} to go over`}</h1><p>${p.clean ? (p.runs > 1 ? `${p.runs} clean runs in a row.` : 'No mistakes.') : `You missed ${miss.map((i) => esc(num(i, p.line[i]))).join(', ')}.`}</p><div class="act"><button class="btn go" id="out">Back to exploring</button><button class="btn" id="again">Go again</button></div></div>`;
    return `<div class="prac"><h1 class="name">Play ${sideOf(p.side)}’s moves from memory</h1><p>${p.msg ? esc(p.msg) : p.at <= p.side ? `${practising()}${mine.length} moves. ${sideOf(p.side + 1)} replies for you.` : `${(p.at >> 1) + 1}${p.side ? '...' : '.'} What does ${sideOf(p.side)} play?`}</p><div class="act"><button class="btn" id="out">Stop</button><button class="btn" id="swap">Play ${sideOf(p.side + 1)} instead</button></div></div>`;
  }

  /* ---- draw ---- */
  function strip() {
    const pr = S.pr,
      line = pr ? pr.line.slice(0, pr.at) : S.line,
      cur = pr ? pr.at : S.i,
      M = $('#moves');
    M.innerHTML = line.length
      ? (pr ? '' : `<button data-go="0"${cur ? '' : ' aria-current="step"'}>Start</button>`) +
        line
          .map(
            (s, i) =>
              (i % 2 ? '' : `<span>${(i >> 1) + 1}.</span>`) +
              `<button data-go="${i + 1}"${pr?.marks[i] === 'miss' ? ' class="miss"' : ''}${i + 1 === cur ? ' aria-current="step"' : ''}>${esc(s)}</button>`
          )
          .join('')
      : `<span class="turn">${pr ? '' : 'White to move'}</span>`;
    $('#practise').hidden = !!pr || S.i < 4 || !recAt(S.i); // nothing to learn from a line nobody plays
    const c = M.querySelector('[aria-current]');
    if (c) M.scrollLeft = c.offsetLeft + c.offsetWidth / 2 - M.clientWidth / 2;
    M.classList.toggle('cut', M.scrollLeft > 4);
    $('#back').disabled = !!pr || !S.i;
    $('#fwd').disabled = !!pr || S.i >= S.line.length;
    $('#flip').disabled = !!pr;
  }
  const spy = () => {
    if (layout() !== 'below') return S.now;
    if (S.at && $('#s-' + S.at)) return S.at;
    const P = scroller(),
      t = P.getBoundingClientRect().top + 130;
    let at = '';
    for (const e of $$('#read section')) if (e.getBoundingClientRect().top <= t) at = e.id.slice(2);
    if (P.scrollTop > 40 && P.scrollTop + P.clientHeight >= P.scrollHeight - 4)
      at = $$('#read section').at(-1)?.id.slice(2) || at;
    return at;
  };
  let lastTop = 0,
    settled = 0;
  const mark = () => {
    const a = spy();
    document.body.classList.toggle('stuck', layout() === 'below' && stuck());
    $$('.jump button').forEach((b) =>
      b.dataset.to === a
        ? b.setAttribute('aria-current', 'true')
        : b.removeAttribute('aria-current')
    );
    // a phone gives the menu's space to whatever you are reading
    const t = $('#panel').scrollTop;
    if (layout() !== 'phone') $('#app').classList.remove('deep');
    else if (t <= 30) $('#app').classList.remove('deep');
    else if (Math.abs(t - lastTop) > 6 && performance.now() > settled) {
      const deep = t > lastTop;
      // hiding the menu makes the page taller, which can itself scroll it: don't answer that
      if (deep !== $('#app').classList.contains('deep')) settled = performance.now() + 300;
      $('#app').classList.toggle('deep', deep);
    }
    lastTop = t;
    follow();
  };
  function draw(mv, how) {
    const h = here(),
      tap = how === 'on' ? S.line[S.i - 1] : null;
    const reading =
      layout() === 'phone' &&
      S.tab === 'plans' &&
      $('#s-plans')?.getBoundingClientRect().top < $('#panel').getBoundingClientRect().top + 90;
    quiet = true;
    board(mv);
    document.body.dataset.lay = layout();
    const home = scroller();
    if ($('#read').parentElement !== home) home.append($('#read'));
    document.body.classList.toggle('practising', !!S.pr);
    if (S.pr) {
      shown = '';
      $('#read').innerHTML = '';
      $('#head').innerHTML = '';
      if (isBig()) $('main').scrollTop = 0;
      $('#moves-part').hidden = false;
      $('#moves-part').innerHTML = vPractise();
    } else {
      if (S.i && S.tab === 'index') S.tab = 'moves';
      drawRead(h);
      result(h);
      if (!$('#moves-part').hidden) drawMoves(h, how, tap);
      if (layout() === 'phone' && how && how !== 'level') {
        const plans = reading && $('#s-plans');
        $('#panel').scrollTop = plans ? plans.offsetTop - 50 : 0;
      }
    }
    if (S.pr) result(h);
    $('#crumb').innerHTML = h.nm ? split(h.nm.n) : S.i ? num0(S.i - 1) : 'Explore';
    strip();
    if (pin && !S.pr) {
      const b = pinned();
      if (!b) pin = null;
      press();
      lit(b);
    }
    mark();
    address();
  }
  const press = () =>
    $$('button[data-pin]').forEach((r) => r.setAttribute('aria-pressed', r.dataset.pin === pin));
  // refresh, or send the address to someone, and the position is still there
  function address() {
    if (S.pr) return;
    const p = [];
    if (!S.tabs) p.push('content=scroll');
    if (S.i) p.push('line=' + S.line.slice(0, S.i).map(encodeURIComponent).join('_'));
    if (S.flip) p.push('side=black');
    try {
      history.replaceState(null, '', p.length ? '#' + p.join('&') : location.pathname);
    } catch {
      // a sandboxed page may not change its address
    }
  }
  function fromAddress() {
    const p = new URLSearchParams(location.hash.slice(1)),
      g = new Chess();
    S.tabs = p.get('content') !== 'scroll';
    S.flip = p.get('side') === 'black';
    try {
      for (const m of (p.get('line') || '').split('_').filter(Boolean)) S.line.push(g.move(m).san);
    } catch {
      // stop at the first move that isn't one
    }
    S.i = S.line.length;
  }
  const light = (k) =>
    $$('svg.flow path').forEach((p) =>
      p.classList.toggle('on', !!k && (p.dataset.f === k || k.startsWith(p.dataset.f + ' ')))
    );
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button,a,.plan[data-ar]');
    if (!b || b.matches('a') || !POS.size) return;
    const d = b.dataset;
    if (busy && b.id !== 'out') return;
    if (d.play) play([d.play]);
    else if (d.path) play(d.path.split(' '));
    else if (d.ix) {
      const [i, j] = d.ix.split('-');
      jumpTo(INDEX[i][1][j][1].split(' '), i > 0);
    } else if (d.hit) {
      const n = NAMES[d.hit];
      $('#q').value = '';
      hits();
      $('.find').classList.remove('open');
      jumpTo(n.line);
    } else if (d.to) {
      if (layout() !== 'below') {
        S.tab = d.to;
        clear();
        draw();
        $('#panel').scrollTop = 0;
        $('#app').classList.remove('deep');
      } else {
        const top = (y) => $('main').scrollTo({ top: y, behavior: still() ? 'auto' : 'smooth' });
        if (d.to === 'board') {
          S.at = null;
          top(0);
        } else {
          S.at = d.to;
          top($('#read').offsetTop + $('#s-' + d.to).offsetTop - 50);
        }
        mark();
      }
    } else if (d.pin) {
      pin = pin === d.pin ? null : d.pin;
      press();
      lit(pinned());
    } else if (d.lay) {
      S.tabs = d.lay === 'tabs';
      $('main').scrollTop = 0;
      shown = '';
      draw();
      opts();
    } else if (d.sort) {
      S.sort = d.sort;
      draw();
    } else if (d.met) {
      S.met = d.met;
      draw();
    } else if (d.go && !S.pr) go(+d.go);
    else
      switch (b.id) {
        case 'back':
          go(S.i - 1);
          break;
        case 'fwd':
          go(S.i + 1);
          break;
        case 'flip':
          S.flip = !S.flip;
          S.sel = null;
          draw();
          break;
        case 'all':
          S.all = true;
          draw();
          break;
        case 'practise':
        case 'again':
          practise();
          break;
        case 'swap':
          S.flip = !S.flip;
          S.pr = null;
          practise();
          break;
        case 'out':
          S.pr = null;
          busy = false;
          S.flip = S.wasFlip;
          S.wasFlip = null;
          clear();
          draw();
          break;
        case 'vers':
          opts(!!$('#opts').hidden);
          break;
        case 'findbtn':
          $('.find').classList.toggle('open');
          $('#q').focus();
      }
  });
  document.addEventListener('change', (e) => {
    if (e.target.id !== 'lv') return;
    S.cmp = e.target.value === 'cmp';
    if (!S.cmp) S.lv = +e.target.value;
    draw(null, 'level');
    $('#lv')?.focus();
  });
  // the prototype's own switch, not part of the design
  function opts(show) {
    const o = $('#opts');
    if (show !== undefined) {
      o.hidden = !show;
      $('#vers').setAttribute('aria-expanded', show);
    }
    o.innerHTML = `<p>Plans, videos and studies</p><span class="seg">${[
      ['tabs', 'Tabs'],
      ['scroll', 'Underneath'],
    ]
      .map(
        ([a, t]) =>
          `<button data-lay="${a}" aria-pressed="${S.tabs === (a === 'tabs')}">${t}</button>`
      )
      .join(
        ''
      )}</span><p>Text</p><span class="about">32 well-known positions have new sample writing. The rest is today’s text with the filler cut.</span>`;
  }
  function hits() {
    const q = $('#q').value.trim().toLowerCase().replace(/[’']/g, ''),
      H = $('#hits');
    if (q.length < 2) {
      H.hidden = true;
      return;
    }
    const w = q.split(/\s+/),
      L = [];
    for (let i = 0; i < NAMES.length && L.length < 200; i++)
      if (w.every((x) => NAMES[i].s.includes(x))) L.push(i);
    L.sort(
      (a, b) => NAMES[b].s.startsWith(q) - NAMES[a].s.startsWith(q) || NAMES[b].g - NAMES[a].g
    );
    H.innerHTML =
      L.slice(0, 6)
        .map(
          (i) =>
            `<button data-hit="${i}">${esc(NAMES[i].n)}<small>${esc(lineText(NAMES[i].line))}</small></button>`
        )
        .join('') || '<p>No opening by that name here.</p>';
    H.hidden = false;
  }
  $('#q').addEventListener('input', hits);
  document.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('.find')) {
      $('#hits').hidden = true;
      $('.find').classList.remove('open');
    }
    if (!e.target.closest('.vers') && !$('#opts').hidden) opts(false);
  });
  // once a jump has landed, the bar goes back to following where you are
  $('main').addEventListener('scrollend', () => (S.at = null));
  for (const id of ['#panel', 'main']) {
    $(id).addEventListener('scroll', mark, { passive: true });
    for (const t of ['wheel', 'touchmove'])
      $(id).addEventListener(t, () => (S.at = null), { passive: true });
  }
  if (matchMedia('(hover:hover)').matches) {
    // A page that changes under a resting pointer has not been pointed at. Wait for it to move.
    let aim,
      x0 = null,
      y0 = 0,
      px = 0,
      py = 0;
    const over = (el, dx = 0, dy = 1) => {
      if (S.pr) return;
      const row = el.closest('.mrow[data-play]'),
        plan = el.closest('.ref:enabled') || el.closest('.plan[data-ar]'),
        a = el.closest('[data-a]');
      clearTimeout(aim);
      // moving right, towards the replies, should not open the rows you cross
      if (row) aim = setTimeout(() => point(row.dataset.play), dx > 2 && dx > dy * 0.5 ? 320 : 90);
      light(el.closest('button[data-f]')?.dataset.f);
      // as on the opening page, reading across the text doesn't flicker the board
      if (plan) aim = setTimeout(() => lit(plan), 150);
      else if (a) {
        lit(null);
        S.arrow = a.dataset.a
          .split(' ')
          .map((m, i, all) => ({ from: m.slice(0, 2), to: m.slice(2), dim: i < all.length - 1 }));
        arrow();
      } else lit(pinned());
    };
    $('main').addEventListener('pointermove', (e) => {
      if (quiet) {
        x0 ??= e.clientX + (y0 = e.clientY) * 0;
        if (Math.hypot(e.clientX - x0, e.clientY - y0) < 5) return;
        quiet = false;
        x0 = null;
        over(e.target);
      }
    });
    $('main').addEventListener('pointerover', (e) => {
      const dx = e.clientX - px,
        dy = Math.abs(e.clientY - py);
      px = e.clientX;
      py = e.clientY;
      if (!quiet) over(e.target, dx, dy);
    });
    $('main').addEventListener('pointerleave', () => {
      clearTimeout(aim);
      light();
      if (!S.pr) lit(pinned());
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      $('#hits').hidden = true;
      $('.find').classList.remove('open');
      if (pin) {
        pin = null;
        press();
        lit(null);
      }
    }
    if (S.pr || busy || /SELECT|INPUT/.test(e.target.tagName)) return;
    if (e.key === 'ArrowLeft') go(S.i - 1);
    if (e.key === 'ArrowRight') go(S.i + 1);
  });
  $('main').addEventListener('focusin', (e) => {
    if (!e.target.matches(':focus-visible')) return;
    const b = e.target.closest('.mrow[data-play]'),
      p = e.target.closest('.ref') || e.target.closest('.plan[data-ar]');
    if (b) point(b.dataset.play);
    if (p) lit(p);
  });
  let rz;
  addEventListener('resize', () => {
    clearTimeout(rz);
    rz = setTimeout(() => POS.size && !busy && draw(), 120);
  });
  Promise.all(
    ['positions', 'pieces', 'masters'].map((f) =>
      fetch(f + '.json').then((r) => {
        if (!r.ok) throw Error(f);
        return r.json();
      })
    )
  )
    .then(([a, b, c]) => {
      for (const r of a) {
        POS.set(r.k, r);
        if (r.l && r.n)
          NAMES.push({
            n: r.n,
            s: r.n.toLowerCase().replace(/[’']/g, ''),
            line: r.l,
            g: at4(r.s, 4)?.[0] || 0,
          });
      }
      for (const p of b) PCS[p.k] = p.v;
      for (const m of c) MAS.set(m.k, m.g);
      fromAddress();
      $('#load')?.remove();
      window.explorer = {
        S,
        NAMES,
        draw,
        layout,
        jump: (n) => {
          S.line = n.line.slice();
          S.i = S.line.length;
          S.all = false;
          S.focus = null;
          draw();
        },
      };
      draw();
    })
    .catch((e) => {
      console.error(e);
      $('#moves-part').innerHTML =
        '<p class="load">The board didn\'t load. Refresh to try again.</p>';
      $('#load')?.remove();
    });
}
