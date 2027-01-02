(function () {
  'use strict';
  const N = window.Naprzeciwko; if (!N) return;
  const { p, raster, obrazek, blask, spij, spokoj } = N.pedzel, C = N.pedzel.K, sala = document.getElementById('naprzeciwko'), tu = () => sala.classList.contains('tu') && sala.classList.contains('kotwica');
  const OW = 44, PIETER = 10, KAB = 27, teraz = () => performance.now(), miedzy = (v, a, b) => Math.max(a, Math.min(b, v)), losowo = (a, b) => a + Math.random() * (b - a), plotno = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, pedzel = c => c.getContext('2d', { willReadFrequently: true });
  const ziarno = z => () => (z = (z * 1664525 + 1013904223) >>> 0) / 4294967296;
  let U = null, K = null;
  function uklad(U) {
    const a = Math.round(U.glowna.a), b = Math.round(U.glowna.b), moje = o => o.sz === U.glowna, R = U.rzedy.map(r => r.filter(o => moje(o) && o.w === OW)), X = []; let m = R[0].length, F = 0; U.klatka = null;
    for (; m; m--) { F = b - a - m * OW - 14; if (F >= 3 * Math.min(m, 2) + 5 * Math.max(0, m - 2) - 4) break; } if (!m) return;
    const S = F - 4 >= 6 * (m + 1) ? 18 : 14; F -= S - 14; const k = miedzy(Math.floor(F / (m + 1)), 3, 10), w = Math.max(5, k + 1); let x = a + Math.floor((F - k * Math.min(m, 2) - w * Math.max(0, m - 2)) / 2);
    for (let i = 0; i < m - 1; i++) { X.push(x); x += OW + (i < m - 2 ? w : k); } const sr = x + S / 2; U.klatka = { x: x, w: S, sr: sr, gora: U.dach + 8, dol: U.grunt - 48, lewo: Math.min(8, m > 1 ? k - 2 : x - a), prawo: Math.min(8, k - 2) }; X.push(x + S + k);
    U.wejscie.x = sr - 17; const daszek = [sr - 22, sr + 25], lewy = m > 2 ? X[m - 3] + OW : a; U.szczeliny = m < 2 ? [{ x: daszek[1], w: 8 }] : daszek[0] - lewy > 9 ? [{ x: lewy, w: daszek[0] - lewy }] : [];
    U.rzedy = U.rzedy.map((r, j) => {
      let L = R[Math.min(j, PIETER - 1)].slice(-m).map((o, i) => j < PIETER ? Object.assign(o, { x: X[i] }) : Object.assign({}, o, { x: i === m - 1 ? Math.max(X[i], daszek[1] + (m < 2 ? 9 : 0)) : X[i], y: U.y0 + PIETER * U.pietro + 4, rz: j }));
      if (j === PIETER) L = L.filter((o, i) => i !== m - 2 && b - o.x > 27);
      L.forEach(o => { o.cale = o.x >= 2 && o.x + OW <= U.w - 2; }); return r.filter(o => !moje(o)).concat(L).sort((p, q) => p.x - q.x);
    }); U.okna = [].concat(...U.rzedy);
  }
  const strop = j => U.y0 + j * U.pietro - 5;
  const podloga = v => { const j = miedzy(Math.floor(v), 0, PIETER - 1), y = n => n < PIETER ? strop(n + 1) : U.grunt - 6; return Math.round(y(j) + (y(j + 1) - y(j)) * (v - j)); };
  function mur(g, U1) {
    U = U1; K = U.klatka; SZYBY = {}; nary = null; if (!K) return; N.ktos.kiedy = Infinity; const D = U.dach, x = K.sr - 13, X = U.wejscie.x, Y = U.wejscie.y, z = U.zima, sx = Math.round(U.glowna.b - 64) - 2;
    g.clearRect(sx, D - 8, 29, 8); if (z) p(g, 'z', sx, D - 1, 29, 1);
    p(g, '#0c1222', x - 1, D - 14, 28, 14); p(g, '#18233f', x, D - 13, 26, 13); p(g, '#24375f', x, D - 13, 1, 13); p(g, z ? 'z' : '#3b4a70', x - 2, D - 15, 30, 1); p(g, z ? 'y' : '#0c1222', x - 2, D - 14, 30, 1); [x + 2, x + 21].forEach(k => { for (let i = 0; i < 4; i++) p(g, '#0a0f1c', k, D - 10 + i * 2, 3, 1); }); maszyna(g, podloga(v()));
    p(g, '#0a0f1c', X - 1, Y + 5, 36, 42); p(g, '#2a3860', X, Y + 6, 34, 41); p(g, 'b', X + 2, Y + 7, 30, 38); [[X + 3, 6], [X + 11, 12], [X + 25, 6]].forEach(q => blask(g, X + 17, Y + 12, 34, ['k', 'j', 'h', 'g', 'f'], q[0], Y + 9, q[1], 32));
    for (let i = 0; i < 6; i++) { p(g, 'd', X + 3 + i, Y + 38 - i * 4, 6 - i, 1); p(g, 'e', X + 3 + i, Y + 39 - i * 4, 6 - i, 3); p(g, 'b', X + 3 + i, Y + 27 - i * 4, 1, 3); }
    for (let i = 0; i < 8; i++) { p(g, 'B', X + 25 + i % 2 * 3, Y + 24 + (i >> 1) * 4, 2, 3); p(g, 'D', X + 25 + i % 2 * 3, Y + 24 + (i >> 1) * 4, 2, 1); } p(g, 'l', X + 25, Y + 12, 5, 5); p(g, 'I', X + 26, Y + 13, 3, 1); for (let i = 0; i < 5; i += 2) p(g, 'l', X + 25 + i, Y + 17, 1, 2);
    p(g, 'b', X + 2, Y + 41, 30, 4); p(g, 'd', X + 11, Y + 42, 12, 1); p(g, 't', X + 10, Y + 24, 1, 7); p(g, 'C', X + 32, Y + 23, 3, 9); p(g, 'G', X + 33, Y + 24); [27, 29].forEach(d => p(g, 'A', X + 33, Y + d)); p(g, 'b', X + 14, Y + 5, 6, 1); p(g, 'l', X + 15, Y + 6, 4, 2); p(g, '#3a4a6e', X - 2, U.grunt - 3, 38, 1); p(g, '#24304e', X - 2, U.grunt - 2, 38, 2);
  }
  let SZYBY = {}; const SZKLO = 'defghijkl';
  function szyby(j, sw) {
    const kl = j + ':' + sw; if (SZYBY[kl]) return SZYBY[kl]; const P = U.pietro, R = Math.floor((P - 3) / 4), D = P - 4 * R, n = (K.w - 2) / 4, c = SZYBY[kl] = plotno(K.w, P), g = pedzel(c), los = ziarno(j * 97 + 5);
    p(g, sw ? 'd' : '#0b1122', 0, 0, K.w, P); p(g, '#24417a', 0, 0, K.w, 1); p(g, C.w, 0, 1, K.w, D - 2);
    for (let r = 0; r < R; r++) for (let i = 0; i < n; i++) {
      const h = Math.floor(r * 2 / R), f = r * 2 / R - h, schod = Math.abs(i - ((h + j) % 2 ? f : 1 - f) * (n - 1)) < .51, x = 1 + i * 4, y = D + r * 4, q = los();
      if (sw) { const s = miedzy(Math.round((1.08 - Math.hypot((i - (n - 1) / 2) * 4.4, r * 4) / P - (schod ? .4 : 0)) * 8 - (sw === 1 ? 3 : 0) + (q > .88 ? -1 : 0)), 0, 8); p(g, SZKLO[s], x, y, 3, 3); p(g, SZKLO[Math.min(8, s + 1)], x, y); p(g, SZKLO[Math.max(0, s - 1)], x + 2, y + 2); }
      else { p(g, C.w, x, y, 3, 3); if (q > .72) p(g, C.x, x, y); }
    }
    if (!sw) p(g, 'q', 2 + 4 * (n - 1), D + 4 * (R - 5) + 1); p(g, '#2b4270', 0, D, 1, P - D); p(g, '#0a0f1c', K.w - 1, 0, 1, P); return c;
  }
  function poswiata(g, j) {
    const y0 = strop(j) + 3, h = U.pietro - 3; for (let y = y0; y < Math.min(y0 + h, K.dol); y++) if (y > K.gora) for (let d = 0; d < Math.max(K.lewo, K.prawo); d++) { const a = Math.pow(1 - d / 9, 1.5) * .9; if (d < K.lewo && raster(K.x - 1 - d, y, a)) p(g, d < 3 ? 'e' : 'd', K.x - 1 - d, y); if (d < K.prawo && raster(K.x + K.w + d, y, a)) p(g, d < 3 ? 'e' : 'd', K.x + K.w + d, y); }
  }
  const LUDZIE = {
    pies: [obrazek('...III......', '...III......', '...iii......', '...iib......', '..IIII......', '..4444......', '.444445.....', '.444445.....', '.4444i5.b...', '.44444nbbb..', '.444445.bbd.', '..44445.bbbb', '..b..b..bbbb', '..b..b..bbbb', '..bb.bb.b.bb'), obrazek('...III......', '...III......', '...iii......', '...iib......', '..IIII......', '..4444......', '.444445.....', '.444445.....', '.4444i5.b...', '.44444nbbb..', '.444445.bbd.', '..44445.bbb.', '..b..b..bbbb', '..b..b..bbb.', '..bb.bb.b.bb')],
    choinka: [obrazek('.....4......', '....444.....', '.....4......', '....434.....', '...44444....', '....343.....', '...44444....', 'yyy3444433..', 'yy44444444..', 'iii.44344...', 'iib4444444..', '.xx3444443..', 'xxx44444444.', 'xxxii434444.', 'xxx444444434', '.xx.4444444.', '.xx44444444.', '..b...dd....', '..b.b.dd....', '..bbbbdd....')],
    roslina: [obrazek('..5...6.....', '.555.666..5.', '55.55.66.555', '5..555.6555.', '.66.55655..5', '6666.555.66.', '66..5556666.', '....55566.66', '.55555555..6', '55.iib5.55..', '...iii...5..', '..HHHHH.....', '..HHHppppp..', '.HHHiipppi..', '.HHHHHppp...', '..HHHH......', '..b..b......', '..b..b......', '..bb.bb.....')],
    obraz: [obrazek('....ddd.....', '...ddddd....', '...diiid....', '...ibibi....', 'tttttttttttt', 'tssssssssssu', 'tsrrrrrrrrsu', 'tsrrkkrrrrsu', 'ts44rr444rsu', 'ts4444444ssu', 'tsxxxxxxxxsu', 'tssssssssssu', 'uuuuuuuuuuuu', '....w..w....', '....w..w....', '....ww.ww...')],
    wozek: [obrazek('..HHH.......', '.HHHHH......', '..DiD.......', '..iib....66.', '..CCC....6l.', '.CCCCC..6l..', '.CCCCC.IlIlI', '.CCCiibbIlIl', '.CCCCC.IlIlI', '.CCCCC.lIlIl', '.CCCCC.IlIlI', '..b..b.lIlIl', '..b..b.b...b', '..bb.bb.bb..')],
    sasiedzi: [obrazek('..bbb.......', '..bbb.......', '..bii..uuu..', '..iii..uuu..', '...w...iib..', '.wwww..iii..', '.wwww..EEE..', 'wwwww.EEEEE.', 'wwwww.EEEEE.', 'wiwww.EEEEi.', 'wwwww.EEEEE.', '.wwww.EEEEE.', '.wwww..E.E..', '.b..b..b.b..', '.b..b..b.b..', '.bb.bb.bb.bb'), obrazek('..bbb.......', '..bbb.......', '..iib..uuu..', '..iii..uuu..', '...w...bii..', '.wwww..iii..', '.wwww..EEE..', 'wwwww.EEEEE.', 'wwwww.EEEEE.', 'wiwww.EEEEi.', 'wwwww.EEEEE.', '.wwww.EEEEE.', '.wwww..E.E..', '.b..b..b.b..', '.b..b..b.b..', '.bb.bb.bb.bb')],
  };
  const NOC = N.noc || {}, PASAZEROWIE = NOC.winda || {}, NA_DOL = ['pies'].concat(Object.keys(PASAZEROWIE.naDol || {}), 'obraz', 'sasiedzi'), DO_GORY = (N.pora.swieta ? ['choinka'] : []).concat(Object.keys(PASAZEROWIE.doGory || {}), 'wozek', 'roslina');
  Object.assign(LUDZIE, PASAZEROWIE.naDol, PASAZEROWIE.doGory); if (NOC.pieszy && NOC.pieszy.winda) LUDZIE.pies = NOC.pieszy.winda;
  const ktos = { kto: 'pies', x: 0, hop: 0, kl: 0, dokad: PIETER, etap: '', t: 0, nr: [1, 0] };
  function kabina(g, y) {
    const w = Math.min(16, K.w), W = w - 2, wx = K.sr - W / 2, t = y - KAB; p(g, '0', wx - 1, t, w, KAB); p(g, 'A', wx + 2, t - 1, W - 4, 1);
    for (let i = 1; i < KAB - 2; i++) for (let j = 0; j < W; j++) p(g, i > 13 ? (j % 4 === 3 ? 'e' : raster(wx + j, t + i, (i - 13) / 13) ? 'f' : 'g') : raster(wx + j, t + i, i / 13 * .8 - .1 + (j === 0 || j === W - 1 ? .3 : 0)) ? 'j' : 'k', wx + j, t + i);
    p(g, 'l', wx + 2, t + 1, W - 4, 2); p(g, 't', wx, t + 13, W, 1); p(g, 'C', wx + W - 2, t + 6, 2, 5); p(g, 'I', wx + W - 2, t + 7); p(g, 'l', wx + W - 2, t + 9); p(g, 'd', wx, y - 2, W, 1);
    if (ktos.kto) { const L = LUDZIE[ktos.kto], o = L[ktos.kl % L.length]; g.save(); g.beginPath(); g.rect(wx, t + 1, W, KAB); g.clip(); g.drawImage(o, K.sr - 6 + ktos.x, y - 2 - o.height - ktos.hop); g.restore(); }
  }
  const KOLO = Array.from({ length: 8 }, (_, n) => { const c = plotno(9, 9), g = pedzel(c); for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const d = Math.hypot(x - 4, y - 4); if (d < 4.4) p(g, d > 3.4 ? 'b' : 'd', x, y); } for (let i = 0; i < 3; i++) { const a = (n / 24 + i / 3) * 6.283; p(g, 'j', Math.round(4 + Math.cos(a) * 2.3), Math.round(4 + Math.sin(a) * 2.3)); } p(g, 't', 4, 4); return c; });
  function maszyna(g, y) {
    const X = K.sr - 7, Y = U.dach - 12; p(g, '#0a0f1c', X, Y, 14, 11); p(g, 'g', X + 1, Y + 1, 12, 9); p(g, 'h', X + 1, Y + 1, 12, 5); p(g, 'j', X + 1, Y + 1, 12, 2); g.drawImage(KOLO[(y >> 1) % 8], X + 3, Y + 1);
  }
  function hol(g) {
    const X = U.wejscie.x + 11, Y = U.wejscie.y + 10, jest = v() > PIETER - .4; if (drzwi && jest) { g.save(); g.beginPath(); g.rect(X, Y - 1, 12, 32); g.clip(); kabina(g, podloga(PIETER)); g.restore(); } const w = [6, 3, 0][drzwi];
    if (w) [X, X + 12 - w].forEach((x, i) => { p(g, 'C', x, Y + 4, w, 27); p(g, i ? 'B' : 'D', i ? x + w - 1 : x, Y + 4, 1, 27); p(g, 'A', i ? x : x + w - 1, Y + 4, 1, 27); if (w > 3) p(g, jest ? 'k' : 'A', x + 2, Y + 9, 2, 9); }); p(g, 'A', X, Y + 3, 12, 1); p(g, jest ? 'u' : 'I', X + 5, Y + 1, 2, 1);
  }
  function fasada(g, U1, X0, Y0, W0, H0) {
    if (!K || U1 !== U) return; const y = podloga(v()), Y1 = Y0 + H0, X1 = X0 + W0; if (Y0 < U.dach && X0 < K.sr + 7 && X1 > K.sr - 7) maszyna(g, y); if (Y1 > U.wejscie.y && X0 < K.sr + 6 && X1 > K.sr - 6) hol(g);
    if (X0 >= K.x + K.w + 8 || X1 <= K.x - 8 || Y0 >= K.dol || Y1 <= K.gora) return; const J = []; for (let j = 0; j <= PIETER; j++) if (strop(j) < Y1 && strop(j) + U.pietro > Y0) J.push(j); J.forEach(j => { if (L[j].sw === 2) poswiata(g, j); });
    g.save(); g.beginPath(); g.rect(K.x, K.gora, K.w, K.dol - K.gora); g.clip(); J.forEach(j => g.drawImage(szyby(j, L[j].sw), K.x, strop(j)));
    [K.x + 4, K.x + K.w - 6].forEach(x => p(g, '0', x, K.gora, 1, y - KAB - K.gora)); kabina(g, y);
    J.forEach(j => { const Y = strop(j); p(g, L[j].sw ? '#5b6c98' : '#24417a', K.x, Y, K.w, 1); p(g, C.w, K.x, Y + 1, K.w, 1); p(g, '#0a0f1c', K.x, Y + 2, K.w, 1); }); g.restore();
  }
  let f = 0, cel = 0, proba = 0, kier = 1, bylo = 0, jedzie = false, drzwi = 0, drzwiT = 0, stoiOd = 0, zegar = 0, ost = 0, nary = null, uzyta = false, zacheta = 0, ileZachet = 0, mruga = false, ostZyj = -1e9;
  const L = Array.from({ length: PIETER + 1 }, (_, j) => ({ sw: j % PIETER ? 0 : 2, kroki: null, t: 0, byl: -1e9 })), v = () => miedzy(f + proba, 0, PIETER), ruszone = () => uzyta || N.przewijal;
  const POL = [.04, .1, .17, .25, .33, .4, .46, .5], ZACHETA = [...Array(16).fill(0), ...POL, ...Array(18).fill(.5), ...POL.slice(0, -1).reverse(), 0], MRUGA = '000111100011111111111111' + '111000111100011111' + '11111111';
  function krok(t) {
    if (!K) return false; const dt = miedzy(t - ost, 1, 120), od = spokoj.matches || !tu(); ost = t; let zyje = false;
    if (od) { f = cel; proba = 0; zacheta = 0; mruga = false; }
    else if (f !== cel) { const r = cel - f, a = Math.abs(r), w = (jedzie ? 1 / 55 : a > 1 ? 1 / 130 : miedzy(a * .34 + .012, 0, .16) / 60) * dt; f = a <= w ? cel : f + Math.sign(r) * w; zyje = true; }
    if (zacheta) { const i = Math.floor((t - zacheta) / 60); if (ruszone() || N.s) { f = v(); proba = 0; zacheta = 0; mruga = false; } else if (i >= ZACHETA.length) { proba = 0; zacheta = 0; mruga = false; } else { proba = ZACHETA[i]; mruga = MRUGA[i] === '0'; } zyje = true; }
    const w = v(), y = podloga(w), stoi = f === cel && !jedzie && !zacheta; if (!stoi) stoiOd = t;
    for (let j = 0; j < PIETER; j++) {
      const o = L[j], s = o.sw, kr = Math.sign(cel - f), blisko = Math.abs(w - j) < .62 || kr && (j - w) * kr > 0 && Math.abs(w - j) < 1.1 && (jedzie || (cel - j) * kr > -.5) || zacheta && j === 1 && proba > .2; if (blisko) o.byl = t; const chce = t - o.byl < 640;
      if (od) { o.kroki = null; o.sw = blisko ? 2 : 0; } else if (chce && !o.sw && !o.kroki) { o.kroki = [1, 0, 1, 2]; o.t = 0; } else if (!chce && o.sw && !o.kroki) { o.kroki = [1, 0]; o.t = 0; }
      if (o.kroki && t >= o.t) { o.sw = o.kroki.shift(); o.t = t + 58; if (!o.kroki.length) o.kroki = null; } if (o.kroki || o.sw && !blisko) zyje = true; if (o.sw !== s) N.odmaluj(K.x - 8, strop(j), K.w + 16, U.pietro);
    }
    if (y !== nary) { const a = nary === null ? y : nary; N.odmaluj(K.x, Math.min(a, y) - KAB - 1, K.w, Math.abs(a - y) + KAB + 1); N.odmaluj(K.sr - 7, U.dach - 12, 14, 11); nary = y; }
    const ma = w === PIETER && !jedzie ? 2 : 0; if (drzwi !== ma) { zyje = true; if (od || t - drzwiT > 95) { drzwi = od ? ma : drzwi + Math.sign(ma - drzwi); drzwiT = t; holOdNowa(); } } else if (w > PIETER - 1 && !stoi) holOdNowa();
    if (!od) pasazer(t, w, stoi); kasetaNa(w); return zyje;
  }
  const holOdNowa = () => N.odmaluj(U.wejscie.x + 10, U.wejscie.y + 8, 14, 34), kabinaOdNowa = () => { const y = podloga(v()); if (y < U.grunt - 20) N.odmaluj(K.x, y - KAB, K.w, KAB); else holOdNowa(); };
  function pasazer(t, w, stoi) {
    const o = ktos, nast = () => { const d = w === PIETER, T = d ? DO_GORY : NA_DOL, i = d ? 1 : 0; o.kto = T[o.nr[i]++ % T.length]; o.dokad = d ? 0 : PIETER; };
    if (N.ktos.x === null) N.ktos.kiedy = Infinity;
    if (!stoi) { if (o.etap) { if (!o.kto) nast(); o.x = 0; o.etap = ''; kabinaOdNowa(); } return; }
    if (!o.etap) { if (w === o.dokad && t - stoiOd > 900 && (w !== PIETER || drzwi === 2)) { o.etap = 'wysiada'; o.t = t; } return; } if (t < o.t) return;
    if (o.etap === 'wysiada') { if (w === PIETER && o.kto === 'pies') { o.kto = null; N.ktos.x = U.wejscie.x + 12; N.ktos.stoi = 0; N.odmaluj(U.wejscie.x + 10, U.grunt - 17, 32, 18); } else { o.x += 2; if (o.x > 11) o.kto = null; } o.t = t + 110; if (!o.kto) { o.etap = 'pusto'; o.t = t + 2400; } }
    else if (o.etap === 'pusto') { nast(); o.x = -12; o.etap = 'wsiada'; o.t = t + 110; } else { o.x = Math.min(0, o.x + 2); o.t = t + 110; if (!o.x) o.etap = ''; }
    kabinaOdNowa();
  }
  function tik() { zegar = 0; const zyje = krok(teraz()); N.pokaz(); if (zyje || ktos.etap) zegar = setTimeout(tik, 60); }
  const obudz = () => { if (!zegar) zegar = setTimeout(tik, 60); };
  function przewin(d) {
    const s = d.postep * PIETER; if (s !== bylo) { kier = Math.sign(s - bylo); bylo = s; } jedzie = d.rusza; if (!d.rusza) dok = null; if (!U || !K) return;
    const n = miedzy(kier > 0 ? Math.ceil(s - .2) : Math.floor(s + .2), s > .15 ? 1 : 0, s < 9.85 ? 9 : PIETER); cel = !d.rusza ? n : kier > 0 ? Math.max(s, f) : Math.min(s, f);
    if (Math.abs(cel - f) > 3 && !d.rusza) f = cel - Math.sign(cel - f) * 1.4; krok(teraz()); if (!spokoj.matches && tu()) obudz();
  }
  function zyj(t) {
    if (t - ostZyj > 1500) { stoiOd = t; kiedyZacheta = t + 1500; kiedyRuch = t + 900; } ostZyj = t; if (!K || !tu()) return 400;
    if (!ruszone() && !zacheta && t > kiedyZacheta && f === 0 && cel === 0) { zacheta = t; kiedyZacheta = t + 3000 + (++ileZachet < 6 ? 2400 : 9000); obudz(); }
    if (t > kiedyRuch && ktos.kto && !ktos.etap && LUDZIE[ktos.kto].length > 1) { ktos.kl++; kiedyRuch = t + (ktos.kto === 'pies' ? losowo(260, 900) : ktos.kl % 2 ? losowo(900, 1600) : losowo(2600, 5200)); kabinaOdNowa(); }
    if (f === ktos.dokad && !ktos.etap) obudz(); return 240;
  }
  let kiedyZacheta = 0, kiedyRuch = 0;
  const BRAZ = '#0c110e #170e09 #28180f #3c2415 #55321b #734624 #935f31 #b17d45 #c99a60 #dcb67e'.split(' '), SNIEDZ = '#161f19 #21322a #2c4636 #3d5e48'.split(' '), BAKELIT = '#0a0706 #170e09 #241710 #35231a #4c3529 #6e5443 #a18a75 #e2d3bb'.split(' ');
  function odbitka(w, h, jaki) {
    const c = plotno(w, h), g = pedzel(c), im = g.createImageData(w, h); for (let y = 0, n = 0; y < h; y++) for (let x = 0; x < w; x++, n += 4) { const q = jaki(x, y); if (!q) continue; const i = Math.floor(q[1]), k = parseInt(q[0][miedzy(i + (raster(x, y, q[1] - i) ? 1 : 0), 0, q[0].length - 1)].slice(1), 16); im.data[n] = k >> 16; im.data[n + 1] = k >> 8 & 255; im.data[n + 2] = k & 255; im.data[n + 3] = 255; } g.putImageData(im, 0, 0); return c;
  }
  const S = Array.from({ length: 4096 }, ziarno(77)), gl = t => t * t * (3 - 2 * t);
  const szum = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), a = gl(x - X), b = gl(y - Y), k = (i, j) => S[(X + i) * 57 + (Y + j) * 131 & 4095]; return (k(0, 0) * (1 - a) + k(1, 0) * a) * (1 - b) + (k(0, 1) * (1 - a) + k(1, 1) * a) * b; };
  const swiatlo = (x, y, d) => (-x * .6 - y * .8) / (d || 1);
  function plyta(w, h, q, jest, farba) {
    return odbitka(w, h, (x, y) => { const X = (x + .5) / q, Y = (y + .5) / q; if (!jest(X, Y)) return null; const o = 1.3 / q, b = 3.4 / q, na = (a, c) => X + a > 0 && X + a < 100 && Y + c > 0 && Y + c < h / q && jest(X + a, Y + c);
      const k = !na(-o, 0) || !na(o, 0) || !na(0, -o) || !na(0, o) ? -1 : !na(-b, 0) || !na(0, -b) ? 2 : !na(b, 0) || !na(0, b) ? 1 : 0; return farba(X, Y, k); });
  }
  const wOknie = (X, Y, [ox, oy, ow, oh]) => Math.max(ox - X, X - ox - ow, oy - Y, Y - oy - oh);
  function odlew(w, h, q, G) {
    const H = h / q, jest = (X, Y) => Math.abs(X - 50) < (Y < 7 ? 24 : Y < 14 ? 36 : 50), sr = (G.srodki[0] + G.srodki[1]) / 2, [ox, , ow] = G.okno;
    return plyta(w, h, q, jest, (X, Y, kant) => {
      if (kant < 0) return [BRAZ, 0]; let v = 4.2 + .9 * (.5 - Y / H) + (szum(X / 9, Y / 9) - .5) * 1.9 + (szum(X * .7, Y * .7) - .5) * .9; if (kant) return [BRAZ, kant === 2 ? 8.4 : 2];
      const wo = wOknie(X, Y, G.okno); if (wo < 0) return [BRAZ, 0]; const gora = Math.max(ox - X, G.okno[1] - Y) > Math.max(X - ox - ow, Y - G.okno[1] - G.okno[3]); if (wo < 2) return [BRAZ, gora ? 1.2 : 8.6]; if (wo < 5.2) return [BRAZ, gora ? 7.4 : 2.6];
      if (Y < G.okno[1] - 6 && Y > 3) { const a = Math.atan2(X - 50, G.okno[1] + 6 - Y), n = a / .27, d = Math.abs(n - Math.round(n)); if (Math.abs(X - 50) < (Y < 15 ? 32 : 43)) v = d < .2 ? 8 : d > .42 ? 2 : 4.6; }
      const pas = Math.min(X - 6, 94 - X); if (Y > 20 && Y < H - 10 && pas > -1.6 && pas < 1.6) v = pas < 0 === X < 50 ? 2 : 7.2; if (Y > H - 12 && Y < H - 8.8 && pas > 0) v = Y < H - 10.4 ? 2 : 7.2;
      for (const gy of G.srodki) { const a = X - 50, b = Y - gy, d = Math.hypot(a, b) - G.r, s = swiatlo(a, b, d + G.r); if (d < 1) return [BRAZ, 0]; if (d < 6) { const z = Math.round(Math.atan2(b, a) * 14 / Math.PI * 1.15) & 1; return [BRAZ, d < 2.4 ? 3 - 2 * s : 5.4 + 2.6 * s + (z ? 1 : -1.6)]; } if (d < 8) v = 2; }
      if (Math.abs(Y - sr) < 1.6 && Math.abs(X - 50) < 33) v = Math.abs(X - 50) < 4 ? 8.4 : Y < sr ? 1.6 : 7.4; if (Math.abs(X - 50) + Math.abs(Y - sr) < 4.6) v = X + Y < 50 + sr ? 8.6 : 6;
      const brud = szum(X / 6 + 30, Y / 6 + 8) + (Math.min(X, 100 - X) < 14 ? .16 : -.25); if (brud > .84 && v < 5) return [SNIEDZ, 1.2 + (brud - .84) * 9];
      return [BRAZ, v];
    });
  }
  function galka(w, h, q, G, i, stan) {
    const [x0, y0] = G.guziki[i], gy = G.srodki[i], w2 = stan === 'wcisniety';
    return odbitka(w, h, (x, y) => { const a = (x + .5) / q + x0 - 50, b = (y + .5) / q + y0 - gy - (w2 ? 1.5 : 0), r = Math.hypot(a, b) / (G.r - (w2 ? 1.5 : 0)), s = swiatlo(a, b, r * G.r); if (r > 1) return null;
      if (r > .93) return [BAKELIT, .2]; if (r > .66) return [BAKELIT, w2 ? .5 + .6 * s : 1.5 + (s > .5 ? 2.6 * s : .6 * s)]; if (r > .58) return [BAKELIT, 0]; const n = Math.max(0, s * r * .95 + .5); return [BAKELIT, w2 ? .6 + .7 * n : n > 1 ? 5.6 : .6 + 3.6 * n * n]; });
  }
  let kas = null, dok = null, trzyma = null;
  const [WINDA, WYZEJ, NIZEJ, NAPIETRZE, PARTER] = (sala.dataset.winda || 'winda|piętro wyżej|piętro niżej|piętro|parter').split('|');
  const NAPISY = (sala.dataset.windaNapisy || (window.T || String)('w górę|w dół')).split('|');
  function zbudujKasete() {
    const d = document.createElement('div'); d.className = 'winda'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', WINDA);
    d.innerHTML = '<canvas class="beben" aria-hidden="true"></canvas>' + ['g', 'd'].map((k, i) => '<button type="button" class="guzik-windy ' + k + '"><span aria-hidden="true">' + NAPISY[i] + '</span></button>').join('') + '<span class="tylko-czytnik" role="status"></span>';
    const [g, n] = d.querySelectorAll('button'); g.setAttribute('aria-label', WYZEJ); n.setAttribute('aria-label', NIZEJ); kas = { el: d, beben: d.querySelector('.beben'), pasek: null, guziki: [g, n], stan: d.querySelector('[role=status]'), n: -1, sw: '-', koniec: '-' };
    [[g, -1], [n, 1]].forEach(([b, k]) => {
      b.addEventListener('pointerdown', e => { if (e.button) return; if (e.pointerType === 'mouse') b.setPointerCapture(e.pointerId); wcisnij(k, b, e); });
      b.addEventListener('pointermove', e => { if (!trzyma || !trzyma.palec) return; if (trzyma.jazda) e.stopPropagation(); else if (Math.abs(e.clientY - trzyma.y) > 6) pusc(true); });
      b.addEventListener('pointerup', () => pusc()); b.addEventListener('pointercancel', () => pusc(true)); b.addEventListener('blur', () => pusc(true));
      b.addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); if (!e.repeat) wcisnij(k, b); }); b.addEventListener('keyup', e => { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); pusc(); });
      b.addEventListener('click', e => { if (!e.detail) pietro(k); });
    });
    d.addEventListener('contextmenu', e => e.preventDefault());
  }
  const OBROT = 1.35, SKRAJ = .9;
  function nawinTasme() {
    const w = kas.beben.width, c = Math.round(kas.beben.height * OBROT / SKRAJ / 2), T = kas.pasek = plotno(w, c * (PIETER + 1)), g = pedzel(T); g.fillStyle = '#28180f'; g.font = '700 ' + Math.round(c * 1.2) + 'px ' + getComputedStyle(kas.el).fontFamily; g.textAlign = 'center'; const m = g.measureText('0'), y = (c + m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2; for (let i = 0; i <= PIETER; i++) g.fillText(PIETER - i || 'P', w / 2, Math.round(c * i + y));
  }
  function obrocBeben(n) {
    const c = kas.beben, w = c.width, h = c.height, g = pedzel(c), C = kas.pasek.height / (PIETER + 1); g.fillStyle = '#f6e6c4'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y++) { const a = Math.asin(((y + .5) / h * 2 - 1) * SKRAJ), k = Math.cos(a), s = (n + .5 + a / OBROT) * C, d = Math.max(1, 1 / k); g.drawImage(kas.pasek, 0, s - d / 2, w, d, 0, y, w, 1); g.fillStyle = k < .52 ? 'rgb(66 32 10 / .74)' : k < .66 ? 'rgb(104 58 18 / .5)' : k < .8 ? 'rgb(150 100 30 / .26)' : k < .9 ? 'rgb(168 122 34 / .1)' : 'transparent'; g.fillRect(0, y, w, 1); }
  }
  function pietro(k) {
    uzyta = true; const s = dok === null ? cel : dok; dok = miedzy(k > 0 ? Math.floor(s + .01) + 1 : Math.ceil(s - .01) - 1, 0, PIETER); N.doPietra(PIETER - dok); obudz();
  }
  function wcisnij(k, b, e) {
    pusc(true); const palec = !!e && e.pointerType !== 'mouse'; trzyma = { k: k, b: b, palec: palec, y: e ? e.clientY : 0, jazda: false, czas: setTimeout(dalej, 430) }; b.classList.add('wcisniety'); if (!palec) pietro(k);
  }
  function dalej() {
    const q = trzyma; if (!q) return; uzyta = q.jazda = true; dok = miedzy((dok === null ? cel : dok) + q.k * .19, 0, PIETER); N.przewin(dok / PIETER, { ms: 70 }); obudz(); q.czas = setTimeout(dalej, 60);
  }
  function pusc(nic) {
    const q = trzyma; if (!q) return; trzyma = null; clearTimeout(q.czas); setTimeout(() => { if (!trzyma || trzyma.b !== q.b) q.b.classList.remove('wcisniety'); }, 110); if (q.jazda) { dok = q.k > 0 ? Math.ceil((dok === null ? cel : dok) - .05) : Math.floor((dok === null ? cel : dok) + .05); N.doPietra(PIETER - dok); } else if (q.palec && !nic) pietro(q.k);
  }
  function kasetaNa(w) {
    if (!kas) return; const n = Math.round(w * 4) / 4, sw = zacheta ? mruga ? '' : 'd' : jedzie || f !== cel ? kier < 0 ? 'g' : 'd' : '', k = N.postep < .001 ? 0 : N.postep > .999 ? 1 : ''; if (n !== kas.n) { kas.n = n; obrocBeben(n); }
    if (sw !== kas.sw) { kas.sw = sw; kas.el.dataset.swieci = sw; } if (k !== kas.koniec) { kas.koniec = k; kas.guziki.forEach((b, i) => b.setAttribute('aria-disabled', i === k)); } if (uzyta && f === cel && !jedzie) { const s = w === PIETER ? PARTER : NAPIETRZE + ' ' + (PIETER - w); if (kas.stan.textContent !== s) kas.stan.textContent = s; }
  }
  function uloz(U1, M) {
    U = U1; K = U.klatka; if (!K) { if (kas) kas.el.remove(); return; } if (!kas) zbudujKasete(); if (!kas.el.parentNode) M.naSzybie.append(kas.el); const X = U.px, dpr = devicePixelRatio || 1, c = Math.max(1, Math.round(1.2 * dpr)) / dpr, w = Math.round(miedzy(U.pion ? 16.7 * X : 23 * X, 50, U.pion ? 84 : 108) / c), q = w / 100, j = q * c;
    const G = U.pion ? { H: 274, okno: [15, 27, 70, 40], r: 25, guziki: [[9, 73, 82, 94], [9, 171, 82, 94]], srodki: [106, 232] } : { H: 262, okno: [18, 32, 64, 42], r: 24, guziki: [[13, 82, 74, 79], [13, 165, 74, 79]], srodki: [109, 217] }, h = Math.round(G.H * q), e = kas.el, st = (n, o) => Object.assign(n.style, o), P = v => Math.round(v * dpr) / dpr + 'px';
    e.querySelectorAll('canvas:not(.beben)').forEach(n => n.remove()); const o = odlew(w, h, q, G); e.prepend(o); e.style.setProperty('--ksztalt', 'url(' + o.toDataURL() + ')'); e.style.setProperty('--j', j + 'px'); e.style.setProperty('--pismo', U.pion ? 23 : 18); st(e, { width: w * c + 'px', height: h * c + 'px', left: P(U.pion ? innerWidth - w * c - 2 : Math.min(innerWidth - w * c - 8, Math.round(U.glowna.b) * X + (33 * X - w * c) / 2)), top: P(U.pion ? innerHeight - h * c - 66 : miedzy(innerHeight * .5 - h * c * .42, 112, innerHeight - h * c - 84)) });
    const [ox, oy, ow, oh] = G.okno, m = 3, b = kas.beben; b.width = Math.round((ow - 2 * m) * j * dpr); b.height = Math.round((oh - 2 * m) * j * dpr); st(b, { left: P((ox + m) * j), top: P((oy + m) * j), width: b.width / dpr + 'px', height: b.height / dpr + 'px' }); nawinTasme(); document.fonts.ready.then(() => { if (!kas) return; nawinTasme(); obrocBeben(Math.max(0, kas.n)); });
    kas.guziki.forEach((b, i) => { const [x, y, sz, wy] = G.guziki[i], gw = Math.round(sz * q), gh = Math.round(wy * q); b.prepend(galka(gw, gh, q, G, i, ''), galka(gw, gh, q, G, i, 'wcisniety')); st(b, { width: gw * c + 'px', height: gh * c + 'px', left: P(Math.round(x * q) * c), top: P(Math.round(y * q) * c) }); });
    kas.n = -1; krok(teraz());
  }
  function wylacz() { pusc(true); clearTimeout(zegar); zegar = 0; N.ktos.kiedy = 0; U = K = kas = null; }
  const blokowa = sala.querySelector('.z-blokiem'), lista = sala.querySelector('.szyba'), naKlatce = e => { if (!K || !tu() || e.target.closest('a, button, .winda')) return null; const x = (e.clientX - (+blokowa.dataset.dx || 0)) / U.px, y = e.clientY / U.px + N.s, pod = podloga(v()); if (y > U.wejscie.y ? y < U.grunt && Math.abs(x - K.sr) < 17 : y > K.gora && x >= K.x && x < K.x + K.w) return { j: miedzy(Math.floor((y - strop(0)) / U.pietro), 0, PIETER), kabina: y > pod - KAB && y < pod }; return null; };
  async function podskok() { if (spokoj.matches || ktos.hop) return; for (const h of [1, 2, 1, 0, 1, 0]) { ktos.hop = h; ktos.kl++; kabinaOdNowa(); N.pokaz(); await spij(90); } }
  sala.addEventListener('click', e => { const q = naKlatce(e); if (!q) return; if (q.kabina) { podskok(); return; } uzyta = true; dok = q.j; N.doPietra(PIETER - q.j); obudz(); });
  sala.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && naKlatce(e)) lista.style.cursor = 'pointer'; });
  N.znak('winda', { uklad: uklad, mur: mur, fasada: fasada, uloz: uloz, przewin: przewin, zyj: zyj, wylacz: wylacz });
})();
