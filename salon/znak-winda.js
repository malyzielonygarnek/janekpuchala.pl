/* Znak przewijania „winda”: między kolumnami okien biegnie klatka schodowa z luksferów, a w niej jeździ zapalona winda z kimś w środku.
   Kabina jest zawsze tam, gdzie patrzysz: gdy blok stoi na samej górze, na dziesiątym piętrze, a nad ulicą na parterze, za szybą drzwi. Światło na klatce zapala się piętro po piętrze i za windą gaśnie.
   Po naszej stronie, na ramie okna, wisi mosiężna kaseta jak w starej windzie: bęben z numerem piętra i dwa guziki ze strzałkami. Świeci ta, w którą stronę jest jeszcze coś do zobaczenia.
   Zanim ktokolwiek przewinie, winda sama rusza o pół piętra w dół i wraca, a strzałka mruga.
   Wybiera go klasa „znak-winda” na #naprzeciwko albo adres index.html?znak=winda#naprzeciwko. Style: sale/naprzeciwko/znak-winda.css, słowa dla czytnika ekranu: tresc/strona.txt, dział [na warsztacie]. Co woła ten plik i kiedy, mówi opis na górze naprzeciwko.js.
   Kto jedzie, zależy też od pory roku: plik pory dokłada pasażerów polem winda, a ktoś z psem jest w kabinie ubrany tak samo jak na ulicy (pole pieszy; opis na górze pora.js). Choinka jeździ tylko w święta.
   Miara jazdy to piętra liczone od góry: 0 to dziesiąte, 10 to parter, ułamek znaczy, że kabina jest w drodze. */
(function () {
  'use strict';
  const N = window.Naprzeciwko; if (!N) return;
  const { p, raster, obrazek, blask, spij, spokoj } = N.pedzel, C = N.pedzel.K, sala = document.getElementById('naprzeciwko'), tu = () => sala.classList.contains('tu') && sala.classList.contains('kotwica');
  const OW = 44, PIETER = 10, KAB = 27, teraz = () => performance.now(), miedzy = (v, a, b) => Math.max(a, Math.min(b, v)), losowo = (a, b) => a + Math.random() * (b - a), plotno = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, pedzel = c => c.getContext('2d', { willReadFrequently: true });      // bez karty graficznej, tak jak reszta bloku: inaczej pierwsze zjechanie na dół zacina się na czytaniu z niej
  const ziarno = z => () => (z = (z * 1664525 + 1013904223) >>> 0) / 4294967296;      // ten sam los przy każdym odświeżeniu: blok i blacha nie zmieniają się między wizytami
  let U = null, K = null;                        // układ bloku i klatka w nim: x i w razem z krawędziami, sr środek, gora i dol: gdzie luksfery się kończą, lewo i prawo: ile muru jest do sąsiednich okien

  // ------------------------------------------------------------ układ: klatka staje przed ostatnią kolumną okien, a pod nią są drzwi do bloku. Okna tylko się rozsuwają, żadne piętro nie traci sąsiadów
  function uklad(U) {
    const a = Math.round(U.glowna.a), b = Math.round(U.glowna.b), moje = o => o.sz === U.glowna, R = U.rzedy.map(r => r.filter(o => moje(o) && o.w === OW)), X = []; let m = R[0].length, F = 0; U.klatka = null;
    for (; m; m--) { F = b - a - m * OW - 14; if (F >= 3 * Math.min(m, 2) + 5 * Math.max(0, m - 2) - 4) break; } if (!m) return;      // na najwęższej szybie ramy skrajnych okien chowają się o dwa piksele za naszą framugą
    const S = F - 4 >= 6 * (m + 1) ? 18 : 14; F -= S - 14; const k = miedzy(Math.floor(F / (m + 1)), 3, 10), w = Math.max(5, k + 1); let x = a + Math.floor((F - k * Math.min(m, 2) - w * Math.max(0, m - 2)) / 2);      // trzy albo cztery luksfery w rzędzie
    for (let i = 0; i < m - 1; i++) { X.push(x); x += OW + (i < m - 2 ? w : k); } const sr = x + S / 2; U.klatka = { x: x, w: S, sr: sr, gora: U.dach + 8, dol: U.grunt - 48, lewo: Math.min(8, m > 1 ? k - 2 : x - a), prawo: Math.min(8, k - 2) }; X.push(x + S + k);
    U.wejscie.x = sr - 17; const daszek = [sr - 22, sr + 25], lewy = m > 2 ? X[m - 3] + OW : a; U.szczeliny = m < 2 ? [{ x: daszek[1], w: 8 }] : daszek[0] - lewy > 9 ? [{ x: lewy, w: daszek[0] - lewy }] : [];      // latarnia ma miejsce z lewej strony drzwi, a gdy na szybie mieści się jedna kolumna okien, z prawej
    U.rzedy = U.rzedy.map((r, j) => {
      let L = R[Math.min(j, PIETER - 1)].slice(-m).map((o, i) => j < PIETER ? Object.assign(o, { x: X[i] }) : Object.assign({}, o, { x: i === m - 1 ? Math.max(X[i], daszek[1] + (m < 2 ? 9 : 0)) : X[i], y: U.y0 + PIETER * U.pietro + 4, rz: j }));
      if (j === PIETER) L = L.filter((o, i) => i !== m - 2 && b - o.x > 27);      // na parterze drzwi potrzebują więcej miejsca niż klatka nad nimi
      L.forEach(o => { o.cale = o.x >= 2 && o.x + OW <= U.w - 2; }); return r.filter(o => !moje(o)).concat(L).sort((p, q) => p.x - q.x);
    }); U.okna = [].concat(...U.rzedy);
  }
  const strop = j => U.y0 + j * U.pietro - 5;    // gdzie zaczyna się piętro j razem ze stropem nad nim
  const podloga = v => { const j = miedzy(Math.floor(v), 0, PIETER - 1), y = n => n < PIETER ? strop(n + 1) : U.grunt - 6; return Math.round(y(j) + (y(j + 1) - y(j)) * (v - j)); };      // na czym stoi kabina: na stropie niższego piętra, a na parterze na podłodze holu

  // ------------------------------------------------------------ to, co stałe: maszynownia na dachu i drzwi, za którymi widać hol
  function mur(g, U1) {
    U = U1; K = U.klatka; SZYBY = {}; nary = null; if (!K) return; N.ktos.kiedy = Infinity; const D = U.dach, x = K.sr - 13, X = U.wejscie.x, Y = U.wejscie.y, z = U.zima, sx = Math.round(U.glowna.b - 64) - 2;      // na spacer z psem wychodzi się prosto z windy, więc na ulicy nikt nie zjawia się sam
    g.clearRect(sx, D - 8, 29, 8); if (z) p(g, 'z', sx, D - 1, 29, 1);      // dawna maszynownia stała kawałek obok
    p(g, '#0c1222', x - 1, D - 14, 28, 14); p(g, '#18233f', x, D - 13, 26, 13); p(g, '#24375f', x, D - 13, 1, 13); p(g, z ? 'z' : '#3b4a70', x - 2, D - 15, 30, 1); p(g, z ? 'y' : '#0c1222', x - 2, D - 14, 30, 1); [x + 2, x + 21].forEach(k => { for (let i = 0; i < 4; i++) p(g, '#0a0f1c', k, D - 10 + i * 2, 3, 1); }); maszyna(g, podloga(v()));
    // drzwi: węższe szyby po bokach, w środku jedno szerokie skrzydło, żeby było widać windę
    p(g, '#0a0f1c', X - 1, Y + 5, 36, 42); p(g, '#2a3860', X, Y + 6, 34, 41); p(g, 'b', X + 2, Y + 7, 30, 38); [[X + 3, 6], [X + 11, 12], [X + 25, 6]].forEach(q => blask(g, X + 17, Y + 12, 34, ['k', 'j', 'h', 'g', 'f'], q[0], Y + 9, q[1], 32));
    for (let i = 0; i < 6; i++) { p(g, 'd', X + 3 + i, Y + 38 - i * 4, 6 - i, 1); p(g, 'e', X + 3 + i, Y + 39 - i * 4, 6 - i, 3); p(g, 'b', X + 3 + i, Y + 27 - i * 4, 1, 3); }      // schody w górę
    for (let i = 0; i < 8; i++) { p(g, 'B', X + 25 + i % 2 * 3, Y + 24 + (i >> 1) * 4, 2, 3); p(g, 'D', X + 25 + i % 2 * 3, Y + 24 + (i >> 1) * 4, 2, 1); } p(g, 'l', X + 25, Y + 12, 5, 5); p(g, 'I', X + 26, Y + 13, 3, 1); for (let i = 0; i < 5; i += 2) p(g, 'l', X + 25 + i, Y + 17, 1, 2);      // skrzynki na listy, a na szybie ogłoszenie z paskami, jak u nas na drzwiach
    p(g, 'b', X + 2, Y + 41, 30, 4); p(g, 'd', X + 11, Y + 42, 12, 1); p(g, 't', X + 10, Y + 24, 1, 7); p(g, 'C', X + 32, Y + 23, 3, 9); p(g, 'G', X + 33, Y + 24); [27, 29].forEach(d => p(g, 'A', X + 33, Y + d)); p(g, 'b', X + 14, Y + 5, 6, 1); p(g, 'l', X + 15, Y + 6, 4, 2); p(g, '#3a4a6e', X - 2, U.grunt - 3, 38, 1); p(g, '#24304e', X - 2, U.grunt - 2, 38, 2);
  }

  // ------------------------------------------------------------ jedno piętro klatki: 0 ciemno, 1 świetlówka mruga, 2 świeci. Za szkłem widać schody w zygzak, a po ciemku tylko pomarańczowy ognik przy włączniku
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
  function poswiata(g, j) {                      // światło klatki na murze obok, z samego rastra, jak wokół okien. Na sąsiednie ramy nie wchodzi
    const y0 = strop(j) + 3, h = U.pietro - 3; for (let y = y0; y < Math.min(y0 + h, K.dol); y++) if (y > K.gora) for (let d = 0; d < Math.max(K.lewo, K.prawo); d++) { const a = Math.pow(1 - d / 9, 1.5) * .9; if (d < K.lewo && raster(K.x - 1 - d, y, a)) p(g, d < 3 ? 'e' : 'd', K.x - 1 - d, y); if (d < K.prawo && raster(K.x + K.w + d, y, a)) p(g, d < 3 ? 'e' : 'd', K.x + K.w + d, y); }
  }

  // ------------------------------------------------------------ kto jedzie: 12 pikseli szerokości, ostatni wiersz to stopy. Druga klatka to drobny ruch
  const LUDZIE = {
    pies: [obrazek('...III......', '...III......', '...iii......', '...iib......', '..IIII......', '..4444......', '.444445.....', '.444445.....', '.4444i5.b...', '.44444nbbb..', '.444445.bbd.', '..44445.bbbb', '..b..b..bbbb', '..b..b..bbbb', '..bb.bb.b.bb'), obrazek('...III......', '...III......', '...iii......', '...iib......', '..IIII......', '..4444......', '.444445.....', '.444445.....', '.4444i5.b...', '.44444nbbb..', '.444445.bbd.', '..44445.bbb.', '..b..b..bbbb', '..b..b..bbb.', '..bb.bb.b.bb')],
    choinka: [obrazek('.....4......', '....444.....', '.....4......', '....434.....', '...44444....', '....343.....', '...44444....', 'yyy3444433..', 'yy44444444..', 'iii.44344...', 'iib4444444..', '.xx3444443..', 'xxx44444444.', 'xxxii434444.', 'xxx444444434', '.xx.4444444.', '.xx44444444.', '..b...dd....', '..b.b.dd....', '..bbbbdd....')],
    roslina: [obrazek('..5...6.....', '.555.666..5.', '55.55.66.555', '5..555.6555.', '.66.55655..5', '6666.555.66.', '66..5556666.', '....55566.66', '.55555555..6', '55.iib5.55..', '...iii...5..', '..HHHHH.....', '..HHHppppp..', '.HHHiipppi..', '.HHHHHppp...', '..HHHH......', '..b..b......', '..b..b......', '..bb.bb.....')],
    obraz: [obrazek('....ddd.....', '...ddddd....', '...diiid....', '...ibibi....', 'tttttttttttt', 'tssssssssssu', 'tsrrrrrrrrsu', 'tsrrkkrrrrsu', 'ts44rr444rsu', 'ts4444444ssu', 'tsxxxxxxxxsu', 'tssssssssssu', 'uuuuuuuuuuuu', '....w..w....', '....w..w....', '....ww.ww...')],
    wozek: [obrazek('..HHH.......', '.HHHHH......', '..DiD.......', '..iib....66.', '..CCC....6l.', '.CCCCC..6l..', '.CCCCC.IlIlI', '.CCCiibbIlIl', '.CCCCC.IlIlI', '.CCCCC.lIlIl', '.CCCCC.IlIlI', '..b..b.lIlIl', '..b..b.b...b', '..bb.bb.bb..')],
    sasiedzi: [obrazek('..bbb.......', '..bbb.......', '..bii..uuu..', '..iii..uuu..', '...w...iib..', '.wwww..iii..', '.wwww..EEE..', 'wwwww.EEEEE.', 'wwwww.EEEEE.', 'wiwww.EEEEi.', 'wwwww.EEEEE.', '.wwww.EEEEE.', '.wwww..E.E..', '.b..b..b.b..', '.b..b..b.b..', '.bb.bb.bb.bb'), obrazek('..bbb.......', '..bbb.......', '..iib..uuu..', '..iii..uuu..', '...w...bii..', '.wwww..iii..', '.wwww..EEE..', 'wwwww.EEEEE.', 'wwwww.EEEEE.', 'wiwww.EEEEi.', 'wwwww.EEEEE.', '.wwww.EEEEE.', '.wwww..E.E..', '.b..b..b.b..', '.b..b..b.b..', '.bb.bb.bb.bb')],
  };
  const NOC = N.noc || {}, PASAZEROWIE = NOC.winda || {}, NA_DOL = ['pies'].concat(Object.keys(PASAZEROWIE.naDol || {}), 'obraz', 'sasiedzi'), DO_GORY = (N.pora.swieta ? ['choinka'] : []).concat(Object.keys(PASAZEROWIE.doGory || {}), 'wozek', 'roslina');      // kto zjeżdża, a kto wraca. Każdy wysiada na końcu trasy, więc każda jazda to ktoś inny. Pora roku dokłada swoich
  Object.assign(LUDZIE, PASAZEROWIE.naDol, PASAZEROWIE.doGory); if (NOC.pieszy && NOC.pieszy.winda) LUDZIE.pies = NOC.pieszy.winda;      // kto wyprowadza psa, jest ubrany tak samo jak potem na ulicy
  const ktos = { kto: 'pies', x: 0, hop: 0, kl: 0, dokad: PIETER, etap: '', t: 0, nr: [1, 0] };      // x: ile kroków od swojego miejsca, hop: podskok, kl: klatka ruchu, dokad: gdzie wysiada, etap: wysiada, pusto albo wsiada

  function kabina(g, y) {                        // y: na czym stoi. U góry jasny laminat, pod poręczą boazeria, na suficie mleczna lampa
    const w = Math.min(16, K.w), W = w - 2, wx = K.sr - W / 2, t = y - KAB; p(g, '0', wx - 1, t, w, KAB); p(g, 'A', wx + 2, t - 1, W - 4, 1);
    for (let i = 1; i < KAB - 2; i++) for (let j = 0; j < W; j++) p(g, i > 13 ? (j % 4 === 3 ? 'e' : raster(wx + j, t + i, (i - 13) / 13) ? 'f' : 'g') : raster(wx + j, t + i, i / 13 * .8 - .1 + (j === 0 || j === W - 1 ? .3 : 0)) ? 'j' : 'k', wx + j, t + i);
    p(g, 'l', wx + 2, t + 1, W - 4, 2); p(g, 't', wx, t + 13, W, 1); p(g, 'C', wx + W - 2, t + 6, 2, 5); p(g, 'I', wx + W - 2, t + 7); p(g, 'l', wx + W - 2, t + 9); p(g, 'd', wx, y - 2, W, 1);
    if (ktos.kto) { const L = LUDZIE[ktos.kto], o = L[ktos.kl % L.length]; g.save(); g.beginPath(); g.rect(wx, t + 1, W, KAB); g.clip(); g.drawImage(o, K.sr - 6 + ktos.x, y - 2 - o.height - ktos.hop); g.restore(); }
  }
  const KOLO = Array.from({ length: 8 }, (_, n) => { const c = plotno(9, 9), g = pedzel(c); for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const d = Math.hypot(x - 4, y - 4); if (d < 4.4) p(g, d > 3.4 ? 'b' : 'd', x, y); } for (let i = 0; i < 3; i++) { const a = (n / 24 + i / 3) * 6.283; p(g, 'j', Math.round(4 + Math.cos(a) * 2.3), Math.round(4 + Math.sin(a) * 2.3)); } p(g, 't', 4, 4); return c; });
  function maszyna(g, y) {                       // okienko maszynowni: koło linowe z trzema otworami kręci się razem z windą
    const X = K.sr - 7, Y = U.dach - 12; p(g, '#0a0f1c', X, Y, 14, 11); p(g, 'g', X + 1, Y + 1, 12, 9); p(g, 'h', X + 1, Y + 1, 12, 5); p(g, 'j', X + 1, Y + 1, 12, 2); g.drawImage(KOLO[(y >> 1) % 8], X + 3, Y + 1);
  }
  function hol(g) {                              // parter: za szybą drzwi stoją drzwi windy z wąskimi okienkami. Gdy kabina zjedzie, okienka się rozświetlą, a potem drzwi się rozsuną
    const X = U.wejscie.x + 11, Y = U.wejscie.y + 10, jest = v() > PIETER - .4; if (drzwi && jest) { g.save(); g.beginPath(); g.rect(X, Y - 1, 12, 32); g.clip(); kabina(g, podloga(PIETER)); g.restore(); } const w = [6, 3, 0][drzwi];
    if (w) [X, X + 12 - w].forEach((x, i) => { p(g, 'C', x, Y + 4, w, 27); p(g, i ? 'B' : 'D', i ? x + w - 1 : x, Y + 4, 1, 27); p(g, 'A', i ? x : x + w - 1, Y + 4, 1, 27); if (w > 3) p(g, jest ? 'k' : 'A', x + 2, Y + 9, 2, 9); }); p(g, 'A', X, Y + 3, 12, 1); p(g, jest ? 'u' : 'I', X + 5, Y + 1, 2, 1);
  }

  function fasada(g, U1, X0, Y0, W0, H0) {       // cała klatka od nowa, ale tylko te piętra, które wchodzą w odmalowywany kawałek
    if (!K || U1 !== U) return; const y = podloga(v()), Y1 = Y0 + H0, X1 = X0 + W0; if (Y0 < U.dach && X0 < K.sr + 7 && X1 > K.sr - 7) maszyna(g, y); if (Y1 > U.wejscie.y && X0 < K.sr + 6 && X1 > K.sr - 6) hol(g);
    if (X0 >= K.x + K.w + 8 || X1 <= K.x - 8 || Y0 >= K.dol || Y1 <= K.gora) return; const J = []; for (let j = 0; j <= PIETER; j++) if (strop(j) < Y1 && strop(j) + U.pietro > Y0) J.push(j); J.forEach(j => { if (L[j].sw === 2) poswiata(g, j); });
    g.save(); g.beginPath(); g.rect(K.x, K.gora, K.w, K.dol - K.gora); g.clip(); J.forEach(j => g.drawImage(szyby(j, L[j].sw), K.x, strop(j)));
    [K.x + 4, K.x + K.w - 6].forEach(x => p(g, '0', x, K.gora, 1, y - KAB - K.gora)); kabina(g, y);      // liny biegną w fugach, więc nie przecinają luksferów
    J.forEach(j => { const Y = strop(j); p(g, L[j].sw ? '#5b6c98' : '#24417a', K.x, Y, K.w, 1); p(g, C.w, K.x, Y + 1, K.w, 1); p(g, '#0a0f1c', K.x, Y + 2, K.w, 1); }); g.restore();      // stropy są przed kabiną, więc winda jedzie za szkłem, a nie po murze
  }

  // ------------------------------------------------------------ jazda: gdy przewijasz, kabina trzyma się miejsca, na które patrzysz. Gdy blok stanie, dojeżdża do najbliższego piętra w tę samą stronę
  let f = 0, cel = 0, proba = 0, kier = 1, bylo = 0, jedzie = false, drzwi = 0, drzwiT = 0, stoiOd = 0, zegar = 0, ost = 0, nary = null, uzyta = false, zacheta = 0, ileZachet = 0, mruga = false, ostZyj = -1e9;      // f: gdzie jest kabina, proba: o ile wychyla się sama, zanim ktoś przewinie
  const L = Array.from({ length: PIETER + 1 }, (_, j) => ({ sw: j % PIETER ? 0 : 2, kroki: null, t: 0, byl: -1e9 })), v = () => miedzy(f + proba, 0, PIETER), ruszone = () => uzyta || N.przewijal;      // światła na piętrach; nad drzwiami do bloku pali się zawsze
  // zachęta, krok co 60 ms: strzałka mruga, winda zjeżdża o pół piętra, tam strzałka mruga jeszcze raz, i powrót
  const POL = [.04, .1, .17, .25, .33, .4, .46, .5], ZACHETA = [...Array(16).fill(0), ...POL, ...Array(18).fill(.5), ...POL.slice(0, -1).reverse(), 0], MRUGA = '000111100011111111111111' + '111000111100011111' + '11111111';
  function krok(t) {                             // jeden krok wszystkiego, co się rusza. Oddaje prawdę, dopóki jest co ruszać
    if (!K) return false; const dt = miedzy(t - ost, 1, 120), od = spokoj.matches || !tu(); ost = t; let zyje = false;
    if (od) { f = cel; proba = 0; zacheta = 0; mruga = false; }
    else if (f !== cel) { const r = cel - f, a = Math.abs(r), w = (jedzie ? 1 / 55 : a > 1 ? 1 / 130 : miedzy(a * .34 + .012, 0, .16) / 60) * dt; f = a <= w ? cel : f + Math.sign(r) * w; zyje = true; }
    if (zacheta) { const i = Math.floor((t - zacheta) / 60); if (ruszone() || N.s) { f = v(); proba = 0; zacheta = 0; mruga = false; } else if (i >= ZACHETA.length) { proba = 0; zacheta = 0; mruga = false; } else { proba = ZACHETA[i]; mruga = MRUGA[i] === '0'; } zyje = true; }
    const w = v(), y = podloga(w), stoi = f === cel && !jedzie && !zacheta; if (!stoi) stoiOd = t;
    for (let j = 0; j < PIETER; j++) {           // światło zapala się tuż przed windą, a gaśnie chwilę za nią, jak na automat
      const o = L[j], s = o.sw, kr = Math.sign(cel - f), blisko = Math.abs(w - j) < .62 || kr && (j - w) * kr > 0 && Math.abs(w - j) < 1.1 && (jedzie || (cel - j) * kr > -.5) || zacheta && j === 1 && proba > .2; if (blisko) o.byl = t; const chce = t - o.byl < 640;
      if (od) { o.kroki = null; o.sw = blisko ? 2 : 0; } else if (chce && !o.sw && !o.kroki) { o.kroki = [1, 0, 1, 2]; o.t = 0; } else if (!chce && o.sw && !o.kroki) { o.kroki = [1, 0]; o.t = 0; }
      if (o.kroki && t >= o.t) { o.sw = o.kroki.shift(); o.t = t + 58; if (!o.kroki.length) o.kroki = null; } if (o.kroki || o.sw && !blisko) zyje = true; if (o.sw !== s) N.odmaluj(K.x - 8, strop(j), K.w + 16, U.pietro);
    }
    if (y !== nary) { const a = nary === null ? y : nary; N.odmaluj(K.x, Math.min(a, y) - KAB - 1, K.w, Math.abs(a - y) + KAB + 1); N.odmaluj(K.sr - 7, U.dach - 12, 14, 11); nary = y; }
    const ma = w === PIETER && !jedzie ? 2 : 0; if (drzwi !== ma) { zyje = true; if (od || t - drzwiT > 95) { drzwi = od ? ma : drzwi + Math.sign(ma - drzwi); drzwiT = t; holOdNowa(); } } else if (w > PIETER - 1 && !stoi) holOdNowa();
    if (!od) pasazer(t, w, stoi); kasetaNa(w); return zyje;
  }
  const holOdNowa = () => N.odmaluj(U.wejscie.x + 10, U.wejscie.y + 8, 14, 34), kabinaOdNowa = () => { const y = podloga(v()); if (y < U.grunt - 20) N.odmaluj(K.x, y - KAB, K.w, KAB); else holOdNowa(); };
  function pasazer(t, w, stoi) {                 // na końcu trasy ktoś wysiada, a po chwili wsiada ktoś inny. Kto wyprowadza psa, wychodzi prosto w śnieg
    const o = ktos, nast = () => { const d = w === PIETER, T = d ? DO_GORY : NA_DOL, i = d ? 1 : 0; o.kto = T[o.nr[i]++ % T.length]; o.dokad = d ? 0 : PIETER; };
    if (N.ktos.x === null) N.ktos.kiedy = Infinity;
    if (!stoi) { if (o.etap) { if (!o.kto) nast(); o.x = 0; o.etap = ''; kabinaOdNowa(); } return; }      // winda rusza: kto miał wsiąść, już jest w środku
    if (!o.etap) { if (w === o.dokad && t - stoiOd > 900 && (w !== PIETER || drzwi === 2)) { o.etap = 'wysiada'; o.t = t; } return; } if (t < o.t) return;
    if (o.etap === 'wysiada') { if (w === PIETER && o.kto === 'pies') { o.kto = null; N.ktos.x = U.wejscie.x + 12; N.ktos.stoi = 0; N.odmaluj(U.wejscie.x + 10, U.grunt - 17, 32, 18); } else { o.x += 2; if (o.x > 11) o.kto = null; } o.t = t + 110; if (!o.kto) { o.etap = 'pusto'; o.t = t + 2400; } }
    else if (o.etap === 'pusto') { nast(); o.x = -12; o.etap = 'wsiada'; o.t = t + 110; } else { o.x = Math.min(0, o.x + 2); o.t = t + 110; if (!o.x) o.etap = ''; }
    kabinaOdNowa();
  }
  function tik() { zegar = 0; const zyje = krok(teraz()); N.pokaz(); if (zyje || ktos.etap) zegar = setTimeout(tik, 60); }
  const obudz = () => { if (!zegar) zegar = setTimeout(tik, 60); };
  function przewin(d) {
    const s = d.postep * PIETER; if (s !== bylo) { kier = Math.sign(s - bylo); bylo = s; } jedzie = d.rusza; if (!d.rusza) dok = null; if (!U || !K) return;
    const n = miedzy(kier > 0 ? Math.ceil(s - .2) : Math.floor(s + .2), s > .15 ? 1 : 0, s < 9.85 ? 9 : PIETER); cel = !d.rusza ? n : kier > 0 ? Math.max(s, f) : Math.min(s, f);      // winda nie cofa się, gdy przewijasz dalej w tę samą stronę, a na parterze i na dziesiątym staje dopiero wtedy, gdy blok naprawdę się kończy
    if (Math.abs(cel - f) > 3 && !d.rusza) f = cel - Math.sign(cel - f) * 1.4; krok(teraz()); if (!spokoj.matches && tu()) obudz();
  }
  function zyj(t) {                              // zachęta, dopóki nikt nie przewinął, potem coraz rzadziej, i drobne ruchy pasażerów
    if (t - ostZyj > 1500) { stoiOd = t; kiedyZacheta = t + 1500; kiedyRuch = t + 900; } ostZyj = t; if (!K || !tu()) return 400;
    if (!ruszone() && !zacheta && t > kiedyZacheta && f === 0 && cel === 0) { zacheta = t; kiedyZacheta = t + 3000 + (++ileZachet < 6 ? 2400 : 9000); obudz(); }
    if (t > kiedyRuch && ktos.kto && !ktos.etap && LUDZIE[ktos.kto].length > 1) { ktos.kl++; kiedyRuch = t + (ktos.kto === 'pies' ? losowo(260, 900) : ktos.kl % 2 ? losowo(900, 1600) : losowo(2600, 5200)); kabinaOdNowa(); }
    if (f === ktos.dokad && !ktos.etap) obudz(); return 240;
  }
  let kiedyZacheta = 0, kiedyRuch = 0;

  // ------------------------------------------------------------ kaseta: wytarta mosiężna blacha, dwie śrubki, bęben z numerem i dwa bakelitowe guziki. Miary w setnych częściach jej szerokości. Ziarno jest drobniejsze niż piksel salonu, bo tę rzecz bierze się do ręki
  const MOSIADZ = '#28180f #3f2912 #5b3e15 #785418 #93691d #ad8126 #c59632 #d9aa38 #e7bf48 #f3d162 #fae496 #fdf6e2'.split(' '), BAKELIT = '#0a0706 #170e09 #241710 #35231a #4c3529 #6e5443 #a18a75 #e2d3bb'.split(' '), ZAR = '#170e09 #341a0a #5c300f #8a4c16 #bd7623 #e8a93c'.split(' ');
  function odbitka(w, h, jaki) {                 // jaki(x, y) oddaje [kolory, odcień] albo nic. Odcień między dwoma kolorami to raster, tak jak wszędzie w salonie
    const c = plotno(w, h), g = pedzel(c), im = g.createImageData(w, h); for (let y = 0, n = 0; y < h; y++) for (let x = 0; x < w; x++, n += 4) { const q = jaki(x, y); if (!q) continue; const i = Math.floor(q[1]), k = parseInt(q[0][miedzy(i + (raster(x, y, q[1] - i) ? 1 : 0), 0, q[0].length - 1)].slice(1), 16); im.data[n] = k >> 16; im.data[n + 1] = k >> 8 & 255; im.data[n + 2] = k & 255; im.data[n + 3] = 255; } g.putImageData(im, 0, 0); return c;
  }
  function blacha(w, h, q, G) {                  // trzy odbitki tej samej blachy: bez światła, ze światłem górnej strzałki i dolnej. Strzałka mruga, więc mosiądz wokół niej też. Następne trzy są na chwilę, gdy ktoś zgasi lampę w pokoju
    const S = Array.from({ length: 4096 }, ziarno(77)), gl = t => t * t * (3 - 2 * t), szum = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), a = gl(x - X), b = gl(y - Y), k = (i, j) => S[(X + i) * 57 + (Y + j) * 131 & 4095]; return (k(0, 0) * (1 - a) + k(1, 0) * a) * (1 - b) + (k(0, 1) * (1 - a) + k(1, 1) * a) * b; };
    const V = new Float32Array(w * h).fill(-1), M = new Uint8Array(w * h), H = h / q, L = G.guziki, [ox, oy, ow, oh] = G.okno, swiatlo = (x, y, d) => (-x * .6 - y * .8) / (d || 1);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const X = (x + .5) / q, Y = (y + .5) / q, dx = Math.max(7 - X, X - 93, 0), dy = Math.max(7 - Y, Y - H + 7, 0), rog = Math.hypot(dx, dy), e = dx && dy ? 7 - rog : Math.min(X, 100 - X, Y, H - Y), i = y * w + x; if (e <= 0) continue; let v = 5.6 + 1.1 * (.5 - Y / H) + (szum(X * .6, Y * .03) - .5) * 1.7 + (szum(X / 15 + 9, Y / 15) - .5) * 3.2;
      const pat = Math.max(0, 1 - (e - 4) / 20); v -= pat * pat * (1.3 + 4.4 * szum(X / 7, Y / 7 + 40));      // brud zbiera się przy krawędziach
      L.forEach(gy => { const d = Math.hypot(X - 50, Y - gy) - G.r - 4; if (d > 0) v += Math.max(0, 1 - d / 15) * (1.4 + 1.8 * szum(X / 5 + 20, Y / 5)); if (d > 0 && d < Math.max(1.6, 1.3 / q)) v = 2; });      // a przy guzikach palce wytarły go do jasnego
      if (e < 4.2) v = (dx && dy ? swiatlo(X < 50 ? -dx : dx, Y < H / 2 ? -dy : dy, rog) > 0 : Math.min(X, Y) < Math.min(100 - X, H - Y)) ? 9.4 : 3; M[i] = 1; if (e < 2) { v = 0; M[i] = 0; }
      const wo = Math.max(ox - X, X - ox - ow, oy - Y, Y - oy - oh); if (wo < 0) { v = 0; M[i] = 0; } else if (wo < 1.7) v = X > ox + ow || Y > oy + oh ? 10 : 2.4;
      L.forEach(gy => { const a = X - 50, b = Y - gy, d = Math.hypot(a, b) - G.r; if (d < 0) { v = .6; M[i] = 0; } else if (d < 4) v = 6.2 + 4.6 * swiatlo(a, b, d + G.r) * (d < 1.4 ? -1 : 1); });
      G.sruby.forEach(([sx, sy, kat]) => { const a = X - sx, b = Y - sy, d = Math.hypot(a, b), s = a * Math.sin(kat) - b * Math.cos(kat); if (d < 9.5 && d > 6.6) v -= 1.6; if (d < 6.6) v = d > 5.4 ? 1.2 : Math.abs(s) < 1.1 ? .4 : s > 0 && s < 2.4 ? 9.6 : 6.8 + 3 * swiatlo(a, b, 6.6); });
      V[i] = v;
    }
    const r = ziarno(12); for (let n = 0; n < 26; n++) { let X = r() * w, Y = r() * h; const kat = n % 3 ? (r() - .5) * .9 : 1.2 + r() * .7, dl = (5 + r() * 15) * q, moc = r() < .6 ? 2.3 : -1.9; for (let k = 0; k < dl; k++) { const i = Math.floor(Y) * w + Math.floor(X); if (X >= 0 && X < w && Y >= 0 && Y < h && M[i] && V[i] > 3.2) V[i] += moc * (1 - k / dl * .6); X += Math.cos(kat); Y += Math.sin(kat); } }      // rysy od kluczy
    return [[0, .84], [L[0], .84], [L[1], .84], [0, .4], [L[0], .4], [L[1], .4]].map(([gy, moc]) => odbitka(w, h, (x, y) => { const i = y * w + x; if (V[i] < 0) return null; const d = gy ? Math.hypot((x + .5) / q - 50, (y + .5) / q - gy) - G.r : 99; return [MOSIADZ, V[i] * moc + (M[i] && d < 38 ? Math.pow(1 - Math.max(0, d) / 38, 1.6) * 4.6 : 0)]; }));
  }
  function bakelit(D, pali) {                    // czarna kopułka z odblaskiem okna, a gdy pod strzałką pali się żarówka, bakelit prześwituje na rudo
    return odbitka(D, D, (x, y) => { const a = (x + .5) / D * 2 - 1, b = (y + .5) / D * 2 - 1, r = Math.hypot(a, b); if (r > 1) return null; const s = (-a * .6 - b * .8) / (r || 1), n = Math.max(0, s * r * .75 + Math.sqrt(1 - r * r * .8) * .66); return [pali && r < .8 ? ZAR : BAKELIT, r > .92 ? .2 : pali && r < .8 ? .5 + 4.1 * Math.pow(1 - r / .8, .8) : r > .72 && r < .85 && s > .8 ? 6 : .2 + 3.6 * n * n]; });
  }

  let kas = null, dok = null, trzyma = null;     // kaseta, piętro, na które jedzie się z jej guzika, i guzik trzymany w tej chwili
  const [WINDA, WYZEJ, NIZEJ, NAPIETRZE, PARTER] = (sala.dataset.winda || 'winda|piętro wyżej|piętro niżej|piętro|parter').split('|');
  function zbudujKasete() {
    const d = document.createElement('div'); d.className = 'winda'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', WINDA);
    d.innerHTML = '<canvas class="beben" aria-hidden="true"></canvas>' + ['g', 'd'].map(k => '<button type="button" class="guzik-windy ' + k + '"><svg viewBox="0 0 24 26" aria-hidden="true"><path d="M8.6 1.6h6.8v10.6h6.4L12 24.6 2.2 12.2h6.4z"/></svg></button>').join('') + '<span class="tylko-czytnik" role="status"></span>';
    const [g, n] = d.querySelectorAll('button'); g.setAttribute('aria-label', WYZEJ); n.setAttribute('aria-label', NIZEJ); kas = { el: d, beben: d.querySelector('.beben'), pasek: null, guziki: [g, n], stan: d.querySelector('[role=status]'), n: -1, sw: '-', koniec: '-' };
    [[g, -1], [n, 1]].forEach(([b, k]) => {      // myszka i klawiatura naciskają od razu, a palec dopiero, gdy puści: może to być początek przewijania
      b.addEventListener('pointerdown', e => { if (e.button) return; if (e.pointerType === 'mouse') b.setPointerCapture(e.pointerId); wcisnij(k, b, e); });
      b.addEventListener('pointermove', e => { if (!trzyma || !trzyma.palec) return; if (trzyma.jazda) e.stopPropagation(); else if (Math.abs(e.clientY - trzyma.y) > 6) pusc(true); });
      b.addEventListener('pointerup', () => pusc()); b.addEventListener('pointercancel', () => pusc(true)); b.addEventListener('blur', () => pusc(true));
      b.addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); if (!e.repeat) wcisnij(k, b); }); b.addEventListener('keyup', e => { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); pusc(); });
      b.addEventListener('click', e => { if (!e.detail) pietro(k); });      // czytnik ekranu klika bez palca i bez klawisza
    });
    d.addEventListener('contextmenu', e => e.preventDefault());
  }
  // bęben: numery są na taśmie, a widać je na walcu, więc ku górze i dołowi spłaszczają się i ciemnieją. OBROT to kąt między dwoma numerami, SKRAJ: jak daleko w bok walca sięga okienko
  const OBROT = 1.35, SKRAJ = .9;
  function nawinTasme() {
    const w = kas.beben.width, c = Math.round(kas.beben.height * OBROT / SKRAJ / 2), T = kas.pasek = plotno(w, c * (PIETER + 1)), g = pedzel(T); g.fillStyle = '#28180f'; g.font = '700 ' + Math.round(c * 1.2) + 'px ' + getComputedStyle(kas.el).fontFamily; g.textAlign = 'center'; const m = g.measureText('0'), y = (c + m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2; for (let i = 0; i <= PIETER; i++) g.fillText(PIETER - i || 'P', w / 2, Math.round(c * i + y));
  }
  function obrocBeben(n) {
    const c = kas.beben, w = c.width, h = c.height, g = pedzel(c), C = kas.pasek.height / (PIETER + 1); g.fillStyle = '#f6e6c4'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y++) { const a = Math.asin(((y + .5) / h * 2 - 1) * SKRAJ), k = Math.cos(a), s = (n + .5 + a / OBROT) * C, d = Math.max(1, 1 / k); g.drawImage(kas.pasek, 0, s - d / 2, w, d, 0, y, w, 1); g.fillStyle = k < .52 ? 'rgb(66 32 10 / .74)' : k < .66 ? 'rgb(104 58 18 / .5)' : k < .8 ? 'rgb(150 100 30 / .26)' : k < .9 ? 'rgb(168 122 34 / .1)' : 'transparent'; g.fillRect(0, y, w, 1); }
  }
  function pietro(k) {                           // o jedno piętro dalej od tego, na którym winda stoi albo na które już jedzie
    uzyta = true; const s = dok === null ? cel : dok; dok = miedzy(k > 0 ? Math.floor(s + .01) + 1 : Math.ceil(s - .01) - 1, 0, PIETER); N.doPietra(PIETER - dok); obudz();
  }
  function wcisnij(k, b, e) {
    pusc(true); const palec = !!e && e.pointerType !== 'mouse'; trzyma = { k: k, b: b, palec: palec, y: e ? e.clientY : 0, jazda: false, czas: setTimeout(dalej, 430) }; b.classList.add('wcisniety'); if (!palec) pietro(k);
  }
  function dalej() {                             // przytrzymany guzik: winda jedzie równo i nie staje na piętrach
    const q = trzyma; if (!q) return; uzyta = q.jazda = true; dok = miedzy((dok === null ? cel : dok) + q.k * .19, 0, PIETER); N.przewin(dok / PIETER, { ms: 70 }); obudz(); q.czas = setTimeout(dalej, 60);
  }
  function pusc(nic) {
    const q = trzyma; if (!q) return; trzyma = null; clearTimeout(q.czas); setTimeout(() => { if (!trzyma || trzyma.b !== q.b) q.b.classList.remove('wcisniety'); }, 110); if (q.jazda) { dok = q.k > 0 ? Math.ceil((dok === null ? cel : dok) - .05) : Math.floor((dok === null ? cel : dok) + .05); N.doPietra(PIETER - dok); } else if (q.palec && !nic) pietro(q.k);
  }
  function kasetaNa(w) {                         // bęben jest połączony z windą, więc obraca się razem z nią, po ćwierć piętra. Świeci strzałka w stronę, w którą jest jeszcze co oglądać, a w drodze ta, w którą jedziesz
    if (!kas) return; const n = Math.round(w * 4) / 4, sw = zacheta && mruga ? '' : N.postep > .999 || (jedzie || f !== cel) && kier < 0 && N.postep > 0 ? 'g' : 'd', k = N.postep < .001 ? 0 : N.postep > .999 ? 1 : ''; if (n !== kas.n) { kas.n = n; obrocBeben(n); }
    if (sw !== kas.sw) { kas.sw = sw; kas.el.dataset.swieci = sw; } if (k !== kas.koniec) { kas.koniec = k; kas.guziki.forEach((b, i) => b.setAttribute('aria-disabled', i === k)); } if (uzyta && f === cel && !jedzie) { const s = w === PIETER ? PARTER : NAPIETRZE + ' ' + (PIETER - w); if (kas.stan.textContent !== s) kas.stan.textContent = s; }
  }
  function uloz(U1, M) {                         // kaseta wisi na drewnianej ramie po prawej, a na telefonie przy prawym brzegu, pod kciukiem
    U = U1; K = U.klatka; if (!K) { if (kas) kas.el.remove(); return; } if (!kas) zbudujKasete(); if (!kas.el.parentNode) M.naSzybie.append(kas.el); const X = U.px, dpr = devicePixelRatio || 1, c = Math.max(1, Math.round(1.2 * dpr)) / dpr, w = Math.round(miedzy(U.pion ? 16.7 * X : 23 * X, 50, U.pion ? 84 : 108) / c), q = w / 100, j = q * c;
    const G = U.pion ? { r: 35, okno: [13, 27, 74, 47], guziki: [119, 206], sruby: [[50, 13.5, .5], [50, 260.5, 2.1]], H: 274 } : { r: 27, okno: [18, 28, 64, 45], guziki: [111, 180], sruby: [[50, 14, .5], [50, 229, 2.1]], H: 243 }, h = Math.round(G.H * q), e = kas.el, st = (n, o) => Object.assign(n.style, o), P = v => Math.round(v * dpr) / dpr + 'px';
    e.querySelectorAll('canvas:not(.beben)').forEach(n => n.remove()); e.prepend(...blacha(w, h, q, G)); st(e, { width: w * c + 'px', height: h * c + 'px', left: P(U.pion ? innerWidth - w * c - 2 : Math.min(innerWidth - w * c - 8, Math.round(U.glowna.b) * X + (33 * X - w * c) / 2)), top: P(U.pion ? innerHeight - h * c - 66 : miedzy(innerHeight * .5 - h * c * .42, 112, innerHeight - h * c - 84)) });
    const [ox, oy, ow, oh] = G.okno, m = 3, b = kas.beben; b.width = Math.round((ow - 2 * m) * j * dpr); b.height = Math.round((oh - 2 * m) * j * dpr); st(b, { left: P((ox + m) * j), top: P((oy + m) * j), width: b.width / dpr + 'px', height: b.height / dpr + 'px' }); nawinTasme(); document.fonts.ready.then(() => { if (!kas) return; nawinTasme(); obrocBeben(Math.max(0, kas.n)); });      // krój może dojechać później
    const D = Math.round(2 * G.r * q); kas.guziki.forEach((b, i) => { b.prepend(bakelit(D, false), bakelit(D, true)); st(b, { width: D * c + 'px', height: D * c + 'px', left: P(50 * j - D * c / 2), top: P(G.guziki[i] * j - D * c / 2) }); }); kas.n = -1; krok(teraz());
  }
  function wylacz() { pusc(true); clearTimeout(zegar); zegar = 0; N.ktos.kiedy = 0; U = K = kas = null; }

  // klik w klatkę wzywa windę na to piętro, a ty jedziesz z nią. Klik w drzwi do bloku zwozi na parter, a zaczepiony pasażer podskakuje
  const blokowa = sala.querySelector('.z-blokiem'), lista = sala.querySelector('.szyba'), naKlatce = e => { if (!K || !tu() || e.target.closest('a, button, .winda')) return null; const x = (e.clientX - (+blokowa.dataset.dx || 0)) / U.px, y = e.clientY / U.px + N.s, pod = podloga(v()); if (y > U.wejscie.y ? y < U.grunt && Math.abs(x - K.sr) < 17 : y > K.gora && x >= K.x && x < K.x + K.w) return { j: miedzy(Math.floor((y - strop(0)) / U.pietro), 0, PIETER), kabina: y > pod - KAB && y < pod }; return null; };
  async function podskok() { if (spokoj.matches || ktos.hop) return; for (const h of [1, 2, 1, 0, 1, 0]) { ktos.hop = h; ktos.kl++; kabinaOdNowa(); N.pokaz(); await spij(90); } }
  sala.addEventListener('click', e => { const q = naKlatce(e); if (!q) return; if (q.kabina) { podskok(); return; } uzyta = true; dok = q.j; N.doPietra(PIETER - q.j); obudz(); });
  sala.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && naKlatce(e)) lista.style.cursor = 'pointer'; });

  N.znak('winda', { uklad: uklad, mur: mur, fasada: fasada, uloz: uloz, przewin: przewin, zyj: zyj, wylacz: wylacz });
})();
