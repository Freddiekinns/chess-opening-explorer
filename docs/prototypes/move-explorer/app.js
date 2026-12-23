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
  const S = {
    line: [],
    i: 0,
    lv: 4,
    flip: false,
    sel: null,
    pr: null,
    arrow: null,
    all: false,
    sort: 'played',
    cmp: false,
    met: 'played',
    cols: null,
    focus: null,
    lay: null,
    tab: 's-moves',
  };
  let POS = new Map(),
    PCS = {},
    MAS = new Map(),
    NAMES = [],
    busy = false,
    ref = null;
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
    $('#board svg.arrow')?.remove();
    const A = S.arrow ? [].concat(S.arrow) : [];
    if (!A.length) return;
    $('#board').insertAdjacentHTML(
      'beforeend',
      `<svg class="arrow" viewBox="0 0 8 8" style="z-index:3">${A.map((a) => {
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
        return `<path d="M${X} ${Y}L${ex - ux * 0.2} ${ey - uy * 0.2}" stroke="#6f8a3e" stroke-width=".16" stroke-linecap="round" opacity=".92"/><path d="M${ex + ux * 0.12} ${ey + uy * 0.12}L${ex - ux * 0.25 - uy * w} ${ey - uy * 0.25 + ux * w}L${ex - ux * 0.25 + uy * w} ${ey - uy * 0.25 - ux * w}Z" fill="#6f8a3e"/>`;
      }).join('')}</svg>`
    );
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
    ref = null;
  };
  function play(sans, mv) {
    if (S.line.slice(S.i, S.i + sans.length).join() !== sans.join())
      S.line = [...S.line.slice(0, S.i), ...sans];
    S.i += sans.length;
    clear();
    draw(mv, 'step');
  }
  const go = (n) => {
    S.i = Math.max(0, Math.min(S.line.length, n));
    clear();
    draw(null, 'step');
  };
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
      await new Promise((r) =>
        setTimeout(r, matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 130)
      );
    }
    busy = false;
    $('#panel').scrollTop = 0;
    draw(null, 'step');
  }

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
          v,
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
  const short = (n, p) => {
    if (!n || n === p || /\d\.\S/.test(n) || (p && n === p.split(': ')[0])) return '';
    const i = n.indexOf(': ');
    return p && i > 0 && n.slice(0, i) === p.split(': ')[0]
      ? n.slice(i + 2).replace((p.split(': ')[1] || '\0') + ', ', '')
      : n;
  };
  const cell = (x) => (x == null ? '–' : x > 0 && x < 0.01 ? '<1%' : Math.round(100 * x) + '%');

  /* ---- what the last move means ---- */
  function meaning(h) {
    if (!S.i) return '';
    const ply = S.i - 1,
      san = S.line[ply],
      pr = recAt(ply),
      m = pr?.m.find((m) => m[0] === san),
      s = pr && at4(pr.s, S.lv),
      v = m && at4(m.slice(1), S.lv),
      me = sideOf(ply),
      mv = `<b>${esc(num(ply, san))}</b>`,
      big = innerWidth >= 960;
    if (!v || !s) return h.rec ? `${mv} is rarely played here.` : '';
    let t = `${mv} is played in ${cell(v[0] / s[0])} of games`;
    if (v[0] < ENOUGH * 3) return t + '.';
    const own = h.rec && at4(h.rec.s, S.lv);
    if (h.rec?.x || !own) return t + '.';
    const w = wins(own, ply),
      a = wins(s, ply),
      near = Math.abs(w - a) < 0.015;
    if (!big) return `${t}. ${me} wins ${cell(w)}${near ? '' : ` (average ${cell(a)})`}.`;
    return `${t}. ${me} wins ${cell(w)} after it, ${near ? 'about average for this point in the game' : `${w > a ? 'better' : 'worse'} than the ${cell(a)} average for all moves here`}.`;
  }
  function result(h) {
    const s = h.rec && at4(h.rec.s, S.lv);
    if (!s || s[0] < ENOUGH) return '';
    const w = pct(s[1], s[0]),
      b = pct(s[0] - s[1] - s[2], s[0]);
    return `<div class="res" role="img" aria-label="White wins ${w}%, Black wins ${b}%"><span style="flex:${s[1]}">White wins ${w}%</span><span style="flex:${s[2]}"></span><span style="flex:${s[0] - s[1] - s[2]}">Black wins ${b}%</span></div>`;
  }

  /* ---- the map ---- */
  const level = () =>
    `<span class="lv"><select id="lv" aria-label="Whose games">${[4, 0, 1, 2, 3].map((i) => `<option value="${i}"${i === S.lv ? ' selected' : ''}>${LV[i]}</option>`).join('')}</select><svg viewBox="0 0 10 6"><path d="M1 1l4 4 4-4"/></svg></span>`;
  let geo = null,
    last = {};
  const many = (n) =>
    n >= 1e6
      ? (n / 1e6).toFixed(n < 1e7 ? 1 : 0) + 'M'
      : n >= 1e3
        ? Math.round(n / 1e3) + 'k'
        : n + '';
  const isBig = () => innerWidth >= 960;
  const lay = () => S.lay || (isBig() ? 'scroll' : 'tabs'); // a computer has room for one column; a phone gets one part at a time
  const mode = () => S.cols || (isBig() ? 'focus' : 'one'); // 'one' next moves, 'focus' replies to one move, 'two' every reply
  const wdl = (v) =>
    `<i class="wdl">${[v[1], v[2], v[0] - v[1] - v[2]].map((x) => `<u style="flex:${x}"></u>`).join('')}</i>`;
  const verdict = (h) => {
    const R = rows(h.g, h.rec, S.lv, S.i),
      T = R.filter((r) => r.share >= 0.03 && r.win != null).sort((a, b) => b.win - a.win)[0];
    return !S.i || !T || T === R[0] || R[0].win == null || T.win - R[0].win < 0.015
      ? ''
      : `<p class="say vd">Most played: <b>${esc(num(S.i, R[0].san))}</b>. Wins most: <b>${esc(num(S.i, T.san))}</b>${T.share < 0.1 ? ', though few play it' : ''}.</p>`;
  };
  const dull = (n) => !n || /\d\.\s?\S/.test(n);
  const aheadOf = new Map();
  function ahead(r, cur) {
    // a move with no name of its own: which named opening does it usually reach?
    const k = key(r.c.fen()) + S.lv + cur;
    if (aheadOf.has(k)) return aheadOf.get(k);
    let best = null;
    (function walk(g, p, d, ply) {
      for (const x of rows(g, POS.get(key(g.fen())), S.lv, ply).slice(0, 3)) {
        const q = p * x.share;
        if (q < 0.12) continue;
        if (!dull(x.name) && x.name !== cur && short(x.name, cur)) {
          if (!best || q > best.q) best = { q, n: short(x.name, cur) };
        } else if (d < 3) walk(x.c, q, d + 1, ply + 1);
      }
    })(r.c, 1, 1, S.i + 1);
    aheadOf.set(k, best?.n || '');
    return best?.n || '';
  }
  function repliesTo(r, h, g) {
    // the second column, opening out of one row
    const Q = rows(r.c, POS.get(key(r.c.fen())), S.lv, S.i + 1),
      n = g.m === 'two' ? 2 : Math.min(5, Q.length),
      H = g.m === 'two' ? g.rh / 2 : Math.min(50, g.rh);
    const L = Q.slice(0, n),
      tall = L.length * H,
      y0 =
        g.m === 'two'
          ? r.y - g.rh / 2 + (L.length === 1 ? g.rh / 4 : 0)
          : Math.max(g.top, Math.min(r.y - tall / 2, Math.max(g.top, g.H - tall)));
    let out = '',
      flows = [];
    L.forEach((q, j) => {
      const y = y0 + j * H,
        nm = short(q.name, r.name || h.nm?.n);
      out += `<button class="rep${g.m === 'focus' ? ' big' : ''}" data-path="${esc(r.san + ' ' + q.san)}" data-f="${esc(r.san + ' ' + q.san)}" style="left:${g.x3}px;top:${y}px;width:${g.c2}px;height:${H - 1}px"><i>${cell(q.share)}</i><span><b>${esc(num(S.i + 1, q.san))}</b>${nm ? `<small>${esc(nm)}</small>` : ''}</span></button>`;
      flows.push({
        k: r.san + ' ' + q.san,
        two: 1,
        share: q.share,
        from: r.san,
        y0: r.y,
        y: y + H / 2,
      });
    });
    if (!L.length && g.m === 'focus')
      out = `<p class="rep none" style="left:${g.x3}px;top:${r.y - 20}px;width:${g.c2}px">Too few games to show replies.</p>`;
    return { out, flows };
  }
  function map(h, step) {
    let R = rows(h.g, h.rec, S.lv, S.i);
    if (!R.length) return stop(h);
    const big = isBig(),
      m = big ? mode() : mode() === 'one' ? 'one' : 'two',
      W = $('#panel').clientWidth - 24,
      rh = big ? 54 : 46,
      top = 30,
      r1 = big ? (m === 'one' ? 96 : 64) : 26,
      me = sideOf(S.i),
      you = sideOf(S.i + 1);
    const c1 = !big || m === 'one' ? W - r1 : Math.round((W - r1) * 0.58),
      r2 = 46,
      x3 = r1 + c1 + r2,
      c2 = W - x3;
    const cut = S.all ? R.length : Math.min(R.length, R.length === 6 ? 6 : 5),
      more = R.length - cut;
    let V = R.slice(0, cut);
    const T = R.filter((r) => r.share >= 0.03 && r.win != null).sort((a, b) => b.win - a.win)[0],
      best = T && (T === R[0] || T.win - (R[0].win ?? 0) >= 0.015) ? T.win : -9;
    if (best > 0 && S.i && !V.includes(T)) V = [...V.slice(0, -1), T]; // never name a winner that is hidden under 'more moves'
    if (S.sort === 'wins')
      V = [...R]
        .filter((r) => r.share >= 0.02 || S.all)
        .sort((a, b) => (b.win ?? -1) - (a.win ?? -1))
        .slice(0, cut);
    const n = V.length + (more > 0 ? 1 : 0),
      H = top + n * rh;
    let out = '',
      flows = [];
    geo = {
      m,
      big,
      rh,
      top,
      r1,
      x2: r1 + c1,
      r2,
      x3,
      c2,
      H,
      T: Math.min(big ? 170 : 130, n * rh * 0.62),
      mid: top + (n * rh) / 2,
      V,
      h,
    };
    if (!V.some((r) => r.san === S.focus)) S.focus = V[0].san;
    V.forEach((r, i) => {
      const y = top + i * rh;
      r.y = y + rh / 2;
      let nm = short(r.name, h.nm?.n),
        to = '';
      if (!nm && S.i) {
        to = ahead(r, h.nm?.n || '');
      }
      const then =
        !big && m === 'two'
          ? rows(r.c, POS.get(key(r.c.fen())), S.lv, S.i + 1)
              .slice(0, 2)
              .map((q) => `${esc(q.san)} ${cell(q.share)}`)
              .join(', ')
          : '';
      const sub = then ? `then ${then}` : nm ? esc(nm) : to ? `leads to ${esc(to)}` : '';
      out += `<button class="mrow ${m}${m === 'focus' && r.san === S.focus ? ' at' : ''}" data-play="${esc(r.san)}" data-a="${r.from}${r.to}" data-f="${esc(r.san)}" style="left:${r1}px;top:${y}px;width:${c1}px;height:${rh}px" aria-label="${esc(num(S.i, r.san))} ${esc(nm)}, played in ${cell(r.share)}, ${many(r.n)} games, ${me} wins ${cell(r.win)}"><span class="pl">${cell(r.share)}<small>${many(r.n)}</small></span><span class="t"><b>${esc(num(S.i, r.san))}</b>${sub ? `<small>${sub}</small>` : ''}</span><span class="wn${r.win === best ? ' hi' : ''}">${r.win == null ? '–' : `<span>${cell(r.win)}</span>${wdl(r.v)}`}</span></button>`;
      flows.push({ k: r.san, share: r.share, y: r.y });
    });
    if (more > 0) {
      const o = R.filter((r) => !V.includes(r)).reduce((t, r) => t + r.share, 0),
        y = top + V.length * rh;
      out += `<button class="mrow ${m}" id="all" style="left:${r1}px;top:${y}px;width:${c1}px;height:${rh}px"><span class="pl">${cell(o)}</span><span class="t">${more} more move${more > 1 ? 's' : ''}</span><span></span></button>`;
      flows.push({ k: '+', share: o, y: y + rh / 2 });
    }
    let second = '';
    if (big && m !== 'one') {
      for (const r of m === 'two' ? V : V.filter((r) => r.san === S.focus)) {
        const q = repliesTo(r, h, geo);
        second += q.out;
        flows.push(...q.flows);
      }
    }
    geo.flows = flows;
    return `<div class="map ${m}${step ? ' step' : ''}" style="height:${H}px"><svg class="flow" width="100%" height="${H}"></svg>
 <div class="mhd" style="left:${r1 + 8}px"><button data-sort="played" aria-pressed="${S.sort === 'played'}">Played</button></div>${big ? '' : `<div class="mhd mid" style="left:${r1 + 58}px">${level()}</div>`}<div class="mhd rt" style="right:${W - r1 - c1}px"><button data-sort="wins" aria-pressed="${S.sort === 'wins'}">${me} wins</button></div>
 ${big && m !== 'one' ? `<div class="mhd" style="left:${x3}px" id="reply">${replyHead(you)}</div>` : ''}${out}<div id="second">${second}</div></div>`;
  }
  const replyHead = (you) =>
    mode() === 'focus' ? `Then ${you}, after ${esc(num(S.i, S.focus))}` : `Then ${you}`;
  function point(san) {
    // open the replies to another move without redrawing the page
    if (!geo || geo.m !== 'focus' || S.focus === san) return;
    const r = geo.V.find((r) => r.san === san);
    if (!r) return;
    S.focus = san;
    const q = repliesTo(r, geo.h, geo);
    $('#second').innerHTML = q.out;
    geo.flows = [...geo.flows.filter((f) => !f.two), ...q.flows];
    $('#reply').innerHTML = replyHead(sideOf(S.i + 1));
    $$('.mrow').forEach((e) => e.classList.toggle('at', e.dataset.play === san));
    flow();
  }
  function flow(from) {
    // draw the branches; when the level changes, let them swell or shrink
    const el = $('svg.flow');
    if (!el || !geo) return;
    const { flows, r1, x2, x3, T, mid, m, rh } = geo,
      now = Object.fromEntries(flows.map((f) => [f.k, f.share]));
    const paint = (t) => {
      const sh = (f) =>
        from && from[f.k] != null ? from[f.k] + (f.share - from[f.k]) * t : f.share;
      const one = flows.filter((f) => !f.two),
        tot = one.reduce((a, f) => a + Math.max(1.5, sh(f) * T), 0),
        F = m === 'focus' ? rh - 10 : 18;
      let y = mid - tot / 2;
      const off = {};
      el.innerHTML =
        `<rect x="0" y="${mid - tot / 2}" width="4" height="${tot}" rx="2" fill="#b3ada4"/>` +
        flows
          .map((f) => {
            let xa, xb, y0, w;
            if (f.two) {
              w = Math.max(1.2, sh(f) * F);
              const b = (off[f.from] ??= f.y0 - F / 2);
              y0 = b + w / 2;
              off[f.from] = b + w;
              xa = x2;
              xb = x3 - 4;
            } else {
              w = Math.max(1.5, sh(f) * T);
              y0 = y + w / 2;
              y += w;
              xa = 4;
              xb = r1;
            }
            const e = Math.min(w, f.two ? (m === 'focus' ? 34 : 16) : rh - 12) / 2,
              c = (xa + xb) / 2,
              q = w / 2;
            return `<path class="${f.two ? 'two' : ''}${m === 'focus' && f.k === S.focus ? ' at' : ''}" data-f="${esc(f.k)}" d="M${xa} ${y0 - q}C${c} ${y0 - q} ${c} ${f.y - e} ${xb} ${f.y - e}L${xb} ${f.y + e}C${c} ${f.y + e} ${c} ${y0 + q} ${xa} ${y0 + q}Z"/>`;
          })
          .join('');
    };
    if (from && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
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
    last = now;
  }
  function compare(h) {
    const R = rows(h.g, h.rec, 4, S.i).slice(0, 6),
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
    return `<div style="margin:6px 0"><span class="seg"><button data-met="played" aria-pressed="${S.met === 'played'}">Played</button><button data-met="wins" aria-pressed="${S.met === 'wins'}">${me} wins</button></span></div>
 <table class="cmp"><tr><th></th>${L.map((i) => `<th scope="col">${innerWidth < 480 ? LV[i].replace('Intermediate', 'Inter.').replace('Advanced', 'Adv.') : LV[i]}</th>`).join('')}</tr>${R.map(
   (r) => {
     const X = L.map((i) => val(r.san, i)),
       mx = Math.max(...X.filter((x) => x != null));
     return `<tr><td><button data-play="${esc(r.san)}" data-a="${r.from}${r.to}">${esc(num(S.i, r.san))}</button></td>${X.map((x) => `<td><div style="${S.met === 'played' ? `background:rgba(212,207,199,${Math.min(0.34, (x || 0) * 0.55).toFixed(3)})` : x === mx ? 'font-weight:700' : 'color:var(--soft)'}">${cell(x)}</div></td>`).join('')}</tr>`;
   }
 ).join('')}</table>`;
  }
  function stop(h) {
    let j = S.i;
    while (j > 0 && !(recAt(j) && at4(recAt(j).s, S.lv))) j--;
    return `<div class="stop"><h2>Our numbers stop here</h2><p>Too few games reach this position to say what comes next. ${h.nm ? 'The plans below still apply to the opening you came from. ' : ''}Keep playing, or go back to where most games are.</p><div class="act"><button class="btn" data-go="${j}">Back to ${j ? esc(num(j - 1, S.line[j - 1])) : 'the start'}</button><a class="btn" target="_blank" rel="noopener" href="https://lichess.org/analysis/${esc(h.g.fen().replace(/ /g, '_'))}">Carry on at Lichess</a></div></div>`;
  }

  /* ---- reading ---- */
  const from = (h) =>
    h.ni < S.i ? `<small>from ${esc(num(h.ni - 1, S.line[h.ni - 1]))}</small>` : '';
  function idea(h) {
    if (!h.nm?.d) return '';
    const p = h.nm.d.match(/^(.*?[^\d.\s][.!?])\s+(?=[A-Z'"])(.*)$/s);
    return `<section id="s-overview"><h2>Overview${from(h)}</h2><p class="lead">${esc(p ? p[1] : h.nm.d)}</p>${p ? `<p class="rest">${esc(p[2])}</p>` : ''}</section>`;
  }
  function plans(h) {
    const Q = h.nm?.q;
    if (!Q?.length) return '';
    const G = { white: [], black: [], general: [] };
    Q.forEach((q, i) => G[q[0]].push([q[1], i]));
    const seg = (s, i, j) => {
      if (typeof s === 'string') return esc(s);
      const a = s.slice(1),
        ok = a.length && h.g.get(a[0].slice(0, 2));
      return ok
        ? `<button class="ref" data-r="${i}-${j}" data-ar="${a.join(' ')}" aria-pressed="${ref === i + '-' + j}">${esc(s[0])}</button>`
        : esc(s[0]);
    };
    const cap = (S2) =>
      typeof S2[0] === 'string' && (S2 = [S2[0].replace(/^both sides:\s*/i, ''), ...S2.slice(1)])[0]
        ? [S2[0].charAt(0).toUpperCase() + S2[0].slice(1), ...S2.slice(1)]
        : S2;
    const col = (k, t, ic) =>
      G[k].length
        ? `<div class="side"><h3>${ic ? PCS[ic] : ''}${t}</h3>${G[k]
            .map(
              ([s, i]) =>
                `<p>${cap(s)
                  .map((x, j) => seg(x, i, j))
                  .join('')}</p>`
            )
            .join('')}</div>`
        : '';
    const c = [col('white', 'White', 'wK'), col('black', 'Black', 'bK')];
    if (S.flip) c.reverse();
    const n = c.filter(Boolean).length;
    return `<section id="s-plans"><h2>Common plans${from(h)}</h2>${Q.some((q) => q[1].some((s) => s[1])) ? `<p class="sub" style="margin:-6px 0 12px">${matchMedia('(hover:hover)').matches ? 'Point at' : 'Tap'} an underlined move to see it on the board.</p>` : ''}<div class="sides${n < 2 ? ' one' : ''}">${c.join('')}</div>${G.general.length ? `<div style="margin-top:22px">${col('general', 'Both sides')}</div>` : ''}</section>`;
  }
  const len = (s) =>
    s
      ? `${s >= 3600 ? Math.floor(s / 3600) + ':' + String(Math.floor((s % 3600) / 60)).padStart(2, '0') : Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
      : '';
  const videos = (h) =>
    h.nm?.v?.length
      ? `<section id="s-videos"><h2>Videos${from(h)}</h2><div class="vids">${h.nm.v.map((v) => `<a class="video" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${encodeURIComponent(v[0])}"><span class="pic"><svg class="pl" viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg><i>${len(v[3])}</i></span><span><b>${esc(v[1])}</b><small>${esc(v[2])}</small></span></a>`).join('')}</div></section>`
      : '';
  const mini = (f) => {
    let o = '';
    f.split(' ')[0]
      .split('/')
      .forEach((r, y) => {
        let x = 0;
        for (const c of r)
          if (+c) x += +c;
          else {
            const X = S.flip ? 7 - x : x,
              Y = S.flip ? 7 - y : y;
            o += `<span class="pc" style="left:${X * 12.5}%;top:${Y * 12.5}%">${PCS[(c < 'a' ? 'w' : 'b') + c.toUpperCase()]}</span>`;
            x++;
          }
      });
    return `<div class="mini" aria-hidden="true">${o}</div>`;
  };
  const studies = (h) =>
    h.nm?.c?.length
      ? `<section id="s-studies"><h2>Studies${from(h)}</h2><div class="studies">${h.nm.c.map((c) => `<a target="_blank" rel="noopener" href="${esc(c[1])}"><b>${esc(c[0])}</b><small>${esc(c[2])} on Lichess, ${many(c[3])} likes</small></a>`).join('')}</div></section>`
      : '';
  function masters(h) {
    const m = MAS.get(key(h.g.fen()));
    if (!m?.length) return '';
    const N = (n) => esc(n.split(',')[0]);
    return `<section id="s-who"><h2>Master games</h2>${m.map((g) => `<div class="gm">${N(g[0])} – ${N(g[1])}<span>${g[2] === 'white' ? '1–0' : g[2] === 'black' ? '0–1' : '½–½'}</span><span>${+g[3]}</span></div>`).join('')}</section>`;
  }
  const full = (h) =>
    h.nm?.f
      ? `<p style="margin-top:34px"><a class="btn" target="_blank" rel="noopener" href="https://openingbook.xyz/opening/${encodeURIComponent(h.nm.f)}">Open the ${esc(h.nm.n.split(': ').at(-1))} page</a></p>`
      : '';
  const STARTS = [
    ['Italian Game', 'e4 e5 Nf3 Nc6 Bc4'],
    ['Sicilian Najdorf', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6', 1],
    ['Caro-Kann', 'e4 c6', 1],
    ['Queen’s Gambit', 'd4 d5 c4'],
    ['King’s Indian', 'd4 Nf6 c4 g6 Nc3 Bg7', 1],
    ['Ruy Lopez', 'e4 e5 Nf3 Nc6 Bb5'],
    ['London System', 'd4 d5 Bf4'],
  ];

  const quick = (h) => {
    const R = rows(h.g, h.rec, S.lv, S.i).slice(0, isBig() ? 5 : 4);
    return R.length
      ? `<div class="quick"><span>${sideOf(S.i)} plays</span>${R.map((r) => `<button data-play="${esc(r.san)}" data-a="${r.from}${r.to}"><b>${esc(r.san)}</b> ${cell(r.share)}</button>`).join('')}</div>`
      : '';
  };
  function view(h, step) {
    const has = h.rec && rows(h.g, h.rec, S.lv, S.i).length,
      me = sideOf(S.i),
      x = h.rec?.x;
    const parts = [
      ['s-overview', 'Overview', idea(h)],
      ['s-plans', 'Plans', plans(h)],
      ['s-videos', 'Videos', videos(h)],
      ['s-studies', 'Studies', studies(h)],
      ['s-who', 'Master games', masters(h)],
    ].filter((p) => p[2]);
    const jump =
      S.i && parts.length
        ? `<nav class="jump" aria-label="On this page"><button data-to="s-moves">Moves</button>${parts.map((p) => `<button data-to="${p[0]}">${p[1]}</button>`).join('')}</nav>${lay() === 'scroll' && isBig() ? `<div class="follow">${quick(h)}</div>` : ''}`
        : '';
    const past = h.nm && h.ni < S.i;
    const headg = !S.i
      ? `<div class="home"><h1 class="name">Explore openings by playing them</h1><p class="say">Move a piece, or start from one of these.</p><div class="starts">${STARTS.slice(
          0,
          6
        )
          .map((s, i) => {
            const g = new Chess();
            s[1].split(' ').forEach((m) => g.move(m));
            return `<button data-st="${i}">${mini(g.fen())}<b>${s[0]}</b></button>`;
          })
          .join('')}</div></div>`
      : `<h1 class="name">${h.nm ? split(h.nm.n) : esc(num(S.i - 1, S.line[S.i - 1]))}</h1>`;
    const note =
      S.i && !isBig()
        ? `${result(h)}<p class="say">${meaning(h)}${past ? ` Named up to ${esc(num(h.ni - 1, S.line[h.ni - 1]))}.` : ''}</p>`
        : '';
    const tabs = lay() === 'tabs' && S.i,
      on = tabs ? (parts.some((p) => p[0] === S.tab) ? S.tab : 's-moves') : '';
    if (tabs && on !== 's-moves')
      return headg + jump + quick(h) + parts.find((p) => p[0] === on)[2] + full(h);
    return (
      headg +
      jump +
      `<div id="s-moves">${note}${has ? `<div class="th${innerWidth < 960 && !S.cmp ? ' phonehide' : ''}"><h2>${S.i ? `${me}’s next move` : 'How games begin'}</h2>${S.cmp || innerWidth < 960 ? '' : level()}</div>${S.cmp ? compare(h) : innerWidth >= 960 ? verdict(h) + map(h, step) : map(h, step) + verdict(h)}<div class="th" style="margin-top:4px"><button class="link" id="compare" aria-pressed="${S.cmp}">${S.cmp ? 'Back to the map' : 'Compare levels'}</button></div>` : stop(h)}${x && has ? '<p class="sub">Prototype note: figures here come from a small 2021 sample.</p>' : ''}</div>` +
      (tabs ? '' : parts.map((p) => p[2]).join('')) +
      full(h)
    );
  }

  /* ---- practice ---- */
  const runs = {};
  function practise() {
    if (!S.flip && !S.asked) {
      const h = here();
      if (h.nm && h.ni % 2 === 0) {
        S.flip = true;
        S.back = true;
      }
    }
    S.asked = true;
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
      } else p.msg = `${m.san} leaves this line. Try another.`;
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
  function vPractise() {
    const p = S.pr,
      mine = p.line.map((_, i) => i).filter((i) => i % 2 === p.side),
      miss = mine.filter((i) => p.marks[i] === 'miss'),
      n = miss.length;
    const bars = `<div class="steps" aria-hidden="true">${mine.map((i) => `<i class="${p.marks[i] || ''}"></i>`).join('')}</div>`;
    if (p.done)
      return `<h1 class="pname">${p.clean ? 'You remembered it all' : `${n === 1 ? 'One move' : n + ' moves'} to go over`}</h1>${bars}<p>${p.clean ? (p.runs > 1 ? `${p.runs} clean runs in a row.` : 'Play it again to make it stick.') : `You missed ${miss.map((i) => esc(num(i, p.line[i]))).join(', ')}.`}</p><div class="act"><button class="btn go" id="out">Back to exploring</button><button class="btn" id="again">Go again</button></div>`;
    return `<h1 class="pname">Play it from memory</h1>${bars}<p>${p.msg ? esc(p.msg) : busy ? '&nbsp;' : p.at <= p.side ? `Play ${sideOf(p.side)}’s moves from memory. ${sideOf(p.side + 1)} replies for you.` : `What does ${sideOf(p.side)} play now?`}</p><div class="act"><button class="btn" id="out">Stop</button><button class="btn" id="swap">Play the other side</button></div>`;
  }

  /* ---- draw ---- */
  function strip() {
    const pr = S.pr,
      line = pr ? pr.line.slice(0, pr.at) : S.line,
      cur = pr ? pr.at : S.i;
    $('#moves').innerHTML = line.length
      ? line
          .map(
            (s, i) =>
              (i % 2 ? '' : `<span>${(i >> 1) + 1}.</span>`) +
              `<button data-go="${i + 1}"${i + 1 === cur ? ' aria-current="step"' : ''}>${esc(s)}</button>`
          )
          .join('')
      : `<span style="padding:0">${pr ? '' : 'White to move'}</span>`;
    const c = $('#moves [aria-current]');
    if (c)
      $('#moves').scrollLeft = c.offsetLeft - $('#moves').clientWidth / 2 - $('#moves').offsetLeft;
    $('#practise').hidden = !!pr || S.i < 2;
    $('#back').disabled = !!pr || !S.i;
    $('#start').disabled = !!pr || !S.i;
    $('#fwd').disabled = !!pr || S.i >= S.line.length;
    $('#flip').disabled = !!pr;
  }
  const spy = () => {
    if (lay() === 'tabs') return S.i && $('#' + S.tab) ? S.tab : 's-moves';
    const P = $('#panel'),
      t = P.getBoundingClientRect().top + (isBig() ? 120 : 70);
    if (S.at && $('#' + S.at)) return S.at;
    let at = 's-moves';
    for (const s of $$('#panel section[id]')) if (s.getBoundingClientRect().top <= t) at = s.id;
    if (P.scrollTop > 40 && P.scrollTop + P.clientHeight >= P.scrollHeight - 4)
      at = $$('#panel section[id]').at(-1)?.id || at;
    return at;
  };
  const mark = () => {
    const a = spy();
    $$('.jump button').forEach((b) =>
      b.dataset.to === a
        ? b.setAttribute('aria-current', 'true')
        : b.removeAttribute('aria-current')
    );
    const f = $('.follow'),
      m = $('.map') || $('.cmp');
    if (f)
      f.classList.toggle(
        'on',
        !!m && m.getBoundingClientRect().bottom < $('#panel').getBoundingClientRect().top + 110
      );
  };
  function draw(mv, how) {
    board(mv);
    const P = $('#panel'),
      h = here(),
      was = how === 'step' ? spy() : null,
      wasTop =
        was && was !== 's-moves' ? document.getElementById(was).getBoundingClientRect().top : 0;
    P.innerHTML = S.pr ? vPractise() : view(h, how === 'step');
    if (how === 'step' && lay() === 'tabs') P.scrollTop = 0;
    else if (how === 'step') {
      const s = was !== 's-moves' && document.getElementById(was);
      P.scrollTop = s ? P.scrollTop + s.getBoundingClientRect().top - wasTop : 0;
    }
    $('#now').innerHTML =
      S.i && isBig() && !S.pr
        ? `${result(h)}<p class="say">${meaning(h)}${h.nm && h.ni < S.i ? ` Named up to ${esc(num(h.ni - 1, S.line[h.ni - 1]))}.` : ''}</p>`
        : '';
    $('#crumb').innerHTML = h.nm
      ? split(h.nm.n)
      : S.i
        ? esc(num(S.i - 1, S.line[S.i - 1]))
        : 'Explore';
    if (!S.pr) flow(how === 'level' ? last : null);
    strip();
    mark();
  }
  const light = (k) =>
    $$('svg.flow path').forEach((p) =>
      p.classList.toggle('on', !!k && (p.dataset.f === k || k.startsWith(p.dataset.f + ' ')))
    );
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || !POS.size) return;
    const d = b.dataset;
    if (busy && b.id !== 'out') return;
    if (d.play) play([d.play]);
    else if (d.path) play(d.path.split(' '));
    else if (d.st) jumpTo(STARTS[d.st][1].split(' '));
    else if (d.hit) {
      const n = NAMES[d.hit];
      $('#q').value = '';
      hits();
      $('.find').classList.remove('open');
      jumpTo(n.line);
    } else if (d.to && lay() === 'tabs') {
      S.tab = d.to;
      clear();
      draw();
      $('#panel').scrollTop = 0;
    } else if (d.lay) {
      S.lay = d.lay;
      S.tab = 's-moves';
      draw();
      $('#panel').scrollTop = 0;
      opts();
    } else if (d.to) {
      S.at = d.to;
      const s = document.getElementById(d.to);
      d.to === 's-moves'
        ? $('#panel').scrollTo({ top: 0, behavior: 'auto' })
        : s?.scrollIntoView({ behavior: 'auto', block: 'start' });
    } else if (d.ar) {
      const on = ref !== d.r;
      ref = on ? d.r : null;
      S.arrow = on ? d.ar.split(' ').map((a) => ({ from: a.slice(0, 2), to: a.slice(2) })) : null;
      arrow();
      $$('.ref').forEach((r) => r.setAttribute('aria-pressed', r.dataset.r === ref));
    } else if (d.cols) {
      S.cols = d.cols;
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
        case 'start':
          S.tab = 's-moves';
          S.at = null;
          go(0);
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
        case 'compare':
          S.cmp = !S.cmp;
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
          S.asked = false;
          if (S.back) {
            S.flip = false;
            S.back = false;
          }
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
    if (e.target.id === 'lv') {
      S.lv = +e.target.value;
      draw(null, 'level');
      $('#lv')?.focus();
    }
  });
  // the prototype's own switches, not part of the design
  function opts(show) {
    const o = $('#opts');
    if (show !== undefined) {
      o.hidden = !show;
      $('#vers').setAttribute('aria-expanded', show);
    }
    const seg = (k, L, v) =>
      `<span class="seg">${L.map(([a, t]) => `<button data-${k}="${a}" aria-pressed="${v === a}">${t}</button>`).join('')}</span>`;
    o.innerHTML = `<p>Map</p>${
      isBig()
        ? seg(
            'cols',
            [
              ['one', 'Next move'],
              ['focus', 'Its replies'],
              ['two', 'All replies'],
            ],
            mode()
          )
        : seg(
            'cols',
            [
              ['one', 'Next move'],
              ['two', 'With replies'],
            ],
            mode() === 'one' ? 'one' : 'two'
          )
    }<p>Page</p>${seg(
      'lay',
      [
        ['scroll', 'One column'],
        ['tabs', 'Tabs'],
      ],
      lay()
    )}`;
    history.replaceState(null, '', '#map=' + mode() + '&page=' + lay());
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
            `<button data-hit="${i}">${esc(NAMES[i].n)}<small>${esc(NAMES[i].line.map((s, j) => (j % 2 ? '' : (j >> 1) + 1 + '.') + s).join(' '))}</small></button>`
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
  $('#panel').addEventListener('scroll', mark, { passive: true });
  for (const t of ['wheel', 'touchmove'])
    $('#panel').addEventListener(
      t,
      () => {
        S.at = null;
      },
      { passive: true }
    );
  let aim,
    px = 0,
    py = 0;
  if (matchMedia('(hover:hover)').matches) {
    $('#panel').addEventListener('pointerover', (e) => {
      const b = e.target.closest('.mrow[data-play]');
      const dx = e.clientX - px,
        dy = Math.abs(e.clientY - py);
      px = e.clientX;
      py = e.clientY;
      clearTimeout(aim);
      if (b) aim = setTimeout(() => point(b.dataset.play), dx > 2 && dx > dy * 0.5 ? 320 : 90);
    });
    $('#panel').addEventListener('pointermove', (e) => {
      if (Math.abs(e.clientX - px) + Math.abs(e.clientY - py) > 24) {
        px = e.clientX;
        py = e.clientY;
      }
    });
    $('#panel').addEventListener('pointerover', (e) => {
      if (S.pr) return;
      const r = e.target.closest('[data-ar]'),
        a = e.target.closest('[data-a]'),
        f = e.target.closest('button[data-f]');
      light(f?.dataset.f);
      if (r)
        S.arrow = r.dataset.ar.split(' ').map((a) => ({ from: a.slice(0, 2), to: a.slice(2) }));
      else if (a) S.arrow = { from: a.dataset.a.slice(0, 2), to: a.dataset.a.slice(2) };
      else if (!ref) S.arrow = null;
      arrow();
    });
    $('#panel').addEventListener('pointerleave', () => {
      light();
      if (!S.pr && !ref) {
        S.arrow = null;
        arrow();
      }
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      $('#hits').hidden = true;
      $('.find').classList.remove('open');
    }
    if (S.pr || busy || /SELECT|INPUT/.test(e.target.tagName)) return;
    if (e.key === 'ArrowLeft') go(S.i - 1);
    if (e.key === 'ArrowRight') go(S.i + 1);
  });
  $('#panel').addEventListener('focusin', (e) => {
    const b = e.target.closest('.mrow[data-play]');
    if (b && b.matches(':focus-visible')) point(b.dataset.play);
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
      const q = new URLSearchParams(location.hash.slice(1));
      if (['one', 'focus', 'two'].includes(q.get('map'))) S.cols = q.get('map');
      if (['tabs', 'scroll'].includes(q.get('page'))) S.lay = q.get('page');
      window.explorer = {
        S,
        NAMES,
        draw,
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
    .catch(() => {
      $('#load').textContent = "The board didn't load. Refresh to try again.";
    });
}
