/* Zima po świętach: to, co za oknem jest tylko od 7 stycznia do 20 marca. Śnieg i bałwana ma fundament (naprzeciwko.js), a co można tu wpisać, mówi opis na górze pora.js. Od 6 grudnia do 6 stycznia ten plik się nie wczytuje: wtedy są święta z sasiedzi.js.

   KTO TU MIESZKA (piętro od dachu, tak jak w polach glowna i boczna na końcu pliku)
     narty        0   ferie za tydzień
     zimaSmok     5   przebranie jest małe, ale cień na ścianie to już prawdziwy smok. Do ostatków na podłodze leży konfetti, a potem karnawał się kończy i tylko przebrania nikt nie zdejmuje
     zimaPaczki   5   tłusty czwartek, jeden dzień w roku
     zimaLyzwy    7   białe łyżwy kapią do miski, a na komodzie śpi rudy kot. To ten sam, który chodzi po parapetach, więc nigdy nie ma go w dwóch miejscach
     zimaKarmnik 10   karmnik był dla sikorek, ale wcisnął się do niego gołąb. Wypłoszony czeka na latarni
     zimaSlonce   8   w lewej szybie: ktoś rysuje palcem słońce na zaparowanej szybie, a 13 i 14 lutego serce
   PODGLĄD: index.html?dzien=2027-01-20#naprzeciwko (zwykły zimowy dzień), 2027-02-04 (tłusty czwartek), 2027-02-14 (walentynki). Wszystko naraz: narzedzia/plansza-sasiadow.html?tylko=zima */
Pora.wpisz('zima', function (N) {
  'use strict';
  const { p, obrazek, raster } = N;

  // ------------------------------------------------------------ co jest tylko w swoje dni. Liczą się od 7 stycznia (0), a karnawał i tłusty czwartek chodzą za Wielkanocą (algorytm Gaussa)
  const ROK = N.pora.data.getFullYear(), nr = (m, d) => (Date.UTC(ROK, m - 1, d) - Date.UTC(ROK, 0, 7)) / 864e5, DZIS = N.pora.dzien, plansza = N.pora.wszystkie;
  const A = (19 * (ROK % 19) + 24) % 30, B = (2 * (ROK % 4) + 4 * (ROK % 7) + 6 * A + 5) % 7, WIELKANOC = nr(3, 22 + A + B - (B === 6 && (A === 29 || A === 28 && ROK % 19 > 10) ? 7 : 0));
  const KARNAWAL = DZIS <= WIELKANOC - 47, PACZKI = DZIS === WIELKANOC - 52, WALENTYNKI = DZIS === nr(2, 13) || DZIS === nr(2, 14), GROMNICZNA = nr(2, 2);

  // ------------------------------------------------------------ gołąb wypłoszony z karmnika: jeśli obok okna stoi latarnia, siada na niej i patrzy, jak sikorka je
  const STOI = ['..CCC.......', '.CDCCC......', '.CqqCC......', 'lCq0CCx.....', '.CCCCxx.....', '..xFxxCCC...', '..xxCCCCCC..', '..DCCDDDCCC.', '...DCCDDBCBB', '....CCCCC.BB', '.....I.I....'], NA_LATARNI = [STOI, STOI.map((r, y) => y < 5 ? '.' + r.slice(0, -1) : r)].map(w => obrazek(...w)); let widoczny = null;
  const naLatarni = () => { const U = N.U(), o = U && U.okna.find(o => o.typ === 'zimaKarmnik' && o.s.lot === 3), l = o && U.lampy.find(l => Math.abs(l[0] - o.x - 56) < 24 && Math.abs(l[1] - o.y) < 20); return l ? [l[0] - 5, l[1] - 13, o.s.srodek & 1] : null; };
  const przysiadz = () => { const q = naLatarni(), r = q || widoczny; if (r && String(q) !== String(widoczny)) N.odmaluj(r[0], r[1], 14, 14); widoczny = q; };

  return {
    sceny(S) {
      const { scena, blask, kolo, kontur, linia, sciana, cien, lampaStoi, lampaWisi, rameczka, podloga, wklej, licz, cykl, graj, zmien } = S;
      const plama = (g, k, W) => { for (let y = 0; y < 32; y++) { const X = []; W.forEach(([a, b], i) => { const [c, d] = W[(i + 1) % W.length]; if (b <= y + .5 !== d <= y + .5) X.push(a + (y + .5 - b) * (c - a) / (d - b)); }); X.sort((a, b) => a - b); for (let i = 0; i < X.length; i += 2) { const l = Math.round(X[i]), r = Math.round(X[i + 1]); if (r > l) p(g, k, l, y, r - l, 1); } } };      // wielokąt bez rozmytych brzegów
      const odNowa = (...L) => zmien(s => L.forEach(k => { delete s[k]; }));      // gdy ktoś zgasi światło w pół gestu, po zapaleniu wszystko jest na swoim miejscu

      // ferie dopiero za tydzień, ale narty trzeba przymierzyć już dziś
      const NARCIARZ = kontur(obrazek('....ll.......', '...xxxx......', '..xxxxxx.....', '..yyyyyy.....', '..bqqqqqq....', '..ccqqqq.....', '...ccccc.....', '...IIIII.....', '..IIbbbb.....', '.IbbbbbbbbbC.', '.bbbbbbbbbcC.', '.bbbbbbb..C..', '.bbbbbbb..C..', '..bbbbbbb.C..', '..bbbbbbbb...', '..bbbb.bbbb..', '...bbbb.bbb..', '....bbb.bbb..', '...bbb..bbb..', '...CCC.CCC...'), 1, -1, 'g', 19);
      scena('narty', {
        opis: 'ferie za tydzień', oczy: [[12, 13]], klatki: [{ pochyl: 0 }, { pochyl: 1 }, { pochyl: 2 }, { lezy: 1 }], chwilowe: ['lezy'],
        rysuj(g, s) {
          const d = (s.pochyl || 0) - 1; sciana(g, ['k', 'j', 'h', 'g', 'f', 'e'], 8, 7, 38); podloga(g, 27); cien(g, 12, 13, 32, .84); lampaStoi(g, 5, 2, 27);
          rameczka(g, 27, 3, 11, 9, 'y'); [[29, 9, 3], [32, 7, 5], [34, 9, 3]].forEach(q => { for (let i = 0; i < q[2]; i++) p(g, i < 2 ? 'l' : 'x', q[0] + 1 - i, q[1] - 2 + i, 1 + 2 * i, 1); }); p(g, 'd', 27, 11, 11, 1);      // na ścianie góry
          p(g, 'H', 2, 29, 36, 3); p(g, 'n', 2, 31, 36, 1); for (let x = 3; x < 38; x += 4) p(g, 't', x, 30, 2, 1);
          if (s.lezy) { linia(g, 'I', 12, 27, 25, 9); linia(g, 'I', 13, 27, 26, 9); p(g, 'I', 26, 7, 1, 2); linia(g, 'x', 26, 27, 14, 9); linia(g, 'x', 27, 27, 15, 9); p(g, 'x', 13, 7, 1, 2); p(g, 'b', 10, 24, 17, 5); p(g, 'g', 11, 24, 15, 1); p(g, 'c', 5, 23, 6, 5); p(g, 'q', 6, 24, 4, 2); p(g, 'b', 4, 23, 2, 4); p(g, 'x', 31, 26, 6, 3); p(g, 'l', 30, 27, 2, 2); [[8, 17], [12, 15], [4, 18]].forEach(q => p(g, 'u', q[0], q[1], 2, 1)); return; }
          wklej(g, NARCIARZ, 10 + d, 8 + (d ? 1 : 0)); linia(g, 'C', 20 + d, 18, 17 - d, 29); linia(g, 'x', 3, 28, 33, 28); p(g, 'y', 6, 28, 18, 1); p(g, 'x', 34, 27); p(g, 'x', 35, 26); linia(g, 'I', 1, 30, 31, 30); p(g, 'r', 5, 30, 18, 1); p(g, 'I', 32, 29); p(g, 'I', 33, 28);
        },
        ruch: [cykl('pochyl', [1, 700], [2, 420], [1, 220], [0, 420], [1, 220], [2, 420], [1, [2600, 5200]])],
        klik: { gasi: o => graj(o, [[{ lezy: 1 }, 2200], [{ lezy: 0 }, 0]]), zapala: odNowa('lezy') },      // pierwszy klik: przewraca się, drugi gasi światło
      });

      // przebranie jest małe, ale cień ma już prawdziwego smoka. A gdy dmuchnie w trąbkę, smok zieje ogniem
      const SMOCZEK = [
        ['....u.......', '..555u......', '.55555......', '5l05555u....', '55555555....', 'l.lgff555...', '..gggf455u..', '...gf4455...', '..44444555..', '.4447745555.', '4.47777455u.', '..477774455.', '..4777744555', '...4444..555', '...44.44..55', '..444444....'],
        ['....u.......', '..555u......', '.55555......', '5l05555u....', '55555555....', 'l.lgff555...', '4.gggf455u..', '44.gf4455...', '.4444444555.', '..447745555.', '..47777455u.', '..477774455.', '..4777744555', '...4444..555', '..44..44..55', '.444..444...'],
      ], MALY = SMOCZEK.map(w => obrazek(...w)), FOSFOR = obrazek(...SMOCZEK[0].map((r, y) => (y === 3 ? r.replace('l0', 'll') : r).replace(/[^ul7]/g, '.').replace(/7/g, '5').replace(/[ul]/g, '7')));
      const CIEN = obrazek(
        '..................dd......d....',
        '...............dddd......ddd...',
        '............ddddd..dd...dddd..d',
        '.dd......dddddd.dddd...ddddddd.',
        'dddd..dddddddddddd....dddddddd.',
        'dddddddddd..dddddd.d..dddddddd.',
        'dddddddddddddddddddd.ddddddddd.',
        '.ddddddddddddddddddd.dddddddddd',
        '.d..d..d..ddddddddd..dddddddddd',
        '..........ddddddddd.dddddddddd.',
        '..........dddddddd.dddd.dddd.dd',
        '..........ddddddd..dd...dd....d',
        '..........ddddddd.ddd...d.....d',
        '..........dddddddd..d..........',
        '..........ddddddddd.d..........',
        '...........dddddddddd..........',
        '...........dddddddddd..........',
        '...........dddddddddd..........',
        '..........dddddddddddd.........',
        '....d.d...dddddddddddd.........',
        '....dddd.dddddddddddddd........',
        '.....dddddddddddddddddd........',
        '......ddddddddddddddddd........',
        '........dddddddddddddddd.......',
        '.......ddddddddddddddddd.......',
        '.......ddddddddddddddddd.......',
        '......dddddddddddddddddd.......',
        '......dddddddddddddddddd.......'), ZUCHWA = obrazek('..d..d.....', 'dddddddddd.', '.dddddddddd', '...dddddddd'), OKO = obrazek('uu...', '.u0uu', '..uu.');
      const OGIEN = [null, obrazek('pq.', 'qrq', 'pq.'), obrazek('.p.qp.', 'pqqqqp', '.qrrqq', 'pqqqqp', '.p.qp.'), obrazek('.p..p....', 'p.pqqp...', '.pqqqqpp.', 'pqqrrqqqp', '.pqrrrrqq', 'pqqrrqqqp', '.pqqqqpp.', 'p.pqqp...', '.p..p....')], ZIEJE = [[1, 110], [2, 110], [3, 900], [2, 100], [1, 100]];
      scena('zimaSmok', {
        opis: 'mały smok, wielki cień', oczy: [[28, 19, 'l', 2]], klatki: [{ ryk: 0 }, { ryk: 1 }, { ogien: 3, ryk: 1 }], chwilowe: ['ogien'],
        rysuj(g, s) {
          const f = s.ogien || 0, r = s.ryk || f ? 1 : 0, n = [0, 3, 6, 9][f]; sciana(g, ['k', 'j', 'i', 'h', 'g', 'f'], 35, 21, 56); wklej(g, CIEN, 9, 0); wklej(g, ZUCHWA, 9, r ? 11 : 9); podloga(g, 28); cien(g, 28, 16, 50, .42);
          if (f) wklej(g, OGIEN[f], 9 - OGIEN[f].width, 10 - (OGIEN[f].height >> 1)); if (KARNAWAL) [[3, 29, 'I'], [8, 30, 'u'], [13, 29, 'F'], [19, 30, 'E'], [34, 30, 'u']].forEach(q => p(g, q[2], q[0], q[1]));      // konfetti
          kolo(g, 'l', 38, 22, 2); p(g, 'b', 38, 25, 1, 3); p(g, 'b', 36, 28, 4, 1); wklej(g, MALY[r], 25, 13);
          if (f) { for (let i = 0; i < n; i++) p(g, i % 4 < 2 ? 'I' : 'u', 26 - i, 19, 1, 2); p(g, 'E', 25 - n, 18, 1, 4); } else { p(g, 'I', 24, 19, 2, 2); p(g, 'u', 24, 20); }
        },
        noc(g, s) { S.dawne.ciemne(g, { r: 0 }); wklej(g, FOSFOR, 25, 13); if (s.oczy) { wklej(g, OKO, 13, 3); [9, 11, 13, 15, 17].forEach(x => p(g, 'x', x, 8, 1, 1 + x % 4 % 3)); } },      // przebranie trochę świeci po ciemku. Lampa zgasła, więc cienia już nie ma, a jednak przez chwilę ktoś stamtąd patrzy
        ruch: [cykl('ryk', [1, 620], [0, 420], [1, 620], [0, [2400, 5200]]), cykl('ogien', [0, [9000, 16000]], ...ZIEJE)], klik: { gasi: o => graj(o, [...ZIEJE, [0, 0]].map(([n, ms]) => [{ ogien: n }, ms])), zapala: odNowa('ogien') },
      });

      // łyżwy wyschną do rana, bo kapią prosto do miski, a na komodzie śpi rudy kot. To ten sam, który wieczorem chodzi po parapetach: wtedy zostaje po nim sam kocyk
      const LYZWA = ['.......jjjiD', '......lxkkjiD', '......xkkkjiD', '......lxkkjiD', '......xkkkjiD', '....lkkkkkjiD', '..lkkkkkkkjiD', '.lkkkkkkkkjiD', '.jjjjjjjjjiDD', '.ddddd...dddd', '..C.C.....C..', 'C.C.C.....C..', '.zzzzzzzzzzzz'], NIZEJ = obrazek(...LYZWA), WYZEJ = obrazek(...LYZWA.map(r => r.replace(/./g, k => ({ l: 'k', k: 'j', j: 'i', i: 'h', D: 'C', z: 'y', C: 'B' })[k] || k)));
      const RUDY = ['..p...p..............', '..pp.pp....ppppp.....', '..pppppp.ppoppoppp...', '.ppppppppppoppopppp..', '.pnnppnnppppoppopppp.', '.ppplqlpppppoppoppppp', '..pllllppppppppppppop', '..ppp.ppp..pppp..pppo', '..pp...pp...ppp....pp', '..ll...ll...ll.....pp'], KOT = obrazek(...RUDY), KOT_W_NOCY = kontur(obrazek(...RUDY.map(r => r.replace(/[a-z]/g, '0'))), 0, -1, 'w');
      const REKAWICZKA = obrazek('.llll.', '.DlDl.', '.xxxx.', 'xyxxxx', 'x.xyxx', '..xxxx', '..xxx.'), kocur = () => { const n = window.Naprzeciwko; return n && n.sasiedzi ? n.sasiedzi.stan().kocur : { x: null }; }, naSpacerze = () => kocur().x === null ? 0 : 1;
      scena('zimaLyzwy', {
        opis: 'łyżwy schną, kot też', oczy: [[21, 10, 'u', 4]], klatki: [{ kropla: 0 }, { kropla: 2, ogon: 1 }, { psoci: 1 }, { psoci: 2 }, { psoci: 3, wmisce: 1 }, { wyszedl: 1, wmisce: 1 }], chwilowe: ['psoci', 'wyszedl'],
        rysuj(g, s) {
          const k = s.psoci || 0, d = s.kropla || 0; sciana(g, ['j', 'h', 'g', 'f', 'e', 'd'], 24, 7, 32); podloga(g, 28); cien(g, 23, 10, 29, .9); lampaWisi(g, 24, 0, 'n', 'o');
          p(g, 'k', 11, 0, 1, 2); wklej(g, WYZEJ, 3, 1); linia(g, 'l', 7, 0, 7, 13); wklej(g, NIZEJ, 0, 13);
          p(g, 'f', 17, 16, 23, 1); p(g, 'c', 18, 17, 22, 12); p(g, 'b', 18, 17, 1, 12); [[18, 4], [23, 4]].forEach(([y, h]) => { p(g, 'd', 20, y, 19, h); p(g, 'e', 20, y, 19, 1); [25, 33].forEach(x => p(g, 't', x, y + 2, 2, 1)); }); p(g, 'b', 18, 28, 2, 1); p(g, 'b', 38, 28, 2, 1);      // komoda
          if (s.wyszedl) { p(g, 'H', 22, 14, 6, 1); p(g, 'H', 34, 14, 5, 1); p(g, 'H', 22, 15, 17, 1); p(g, 'I', 27, 15, 7, 1); } else { p(g, 'H', 21, 15, 19, 1); wklej(g, KOT, 19, 6); (s.ogon ? [[39, 16], [38, 17], [37, 18], [36, 18]] : [[39, 16], [39, 17], [39, 18], [38, 19]]).forEach(q => p(g, 'p', q[0], q[1])); if (k) [20, 24].forEach(x => { p(g, 'u', x, 9, 3, 2); p(g, '0', x + (k < 3 ? 0 : 1), 9, 1, 2); }); if (k === 1 || k === 2) { p(g, 'p', 18, 13, 4, 2); p(g, 'l', 17, 13, 2, 2); } }
          if (!s.wmisce && k < 2) wklej(g, REKAWICZKA, 13, 12); if (k === 2) wklej(g, REKAWICZKA, 13, 19);
          if (d) p(g, 'z', d < 4 ? 3 : 9, 25 + ((d - 1) % 3 >> 1), 1, 1 + (d - 1) % 3);
          if (s.wmisce) { p(g, 'x', 9, 26, 5, 2); p(g, 'y', 10, 26); p(g, 'l', 13, 25, 2, 3); } p(g, 'x', 1, 27, 15, 1); p(g, 'D', 2, 28, 13, 2); p(g, 'C', 2, 30, 13, 1); p(g, 'B', 3, 31, 11, 1); if (k === 3) [[6, 24], [8, 22], [12, 21], [16, 23], [17, 25]].forEach(q => p(g, 'z', q[0], q[1], 1, 2));
        },
        noc(g, s) { S.dawne.ciemne(g, { r: 0 }); p(g, 'x', 17, 16, 23, 1); p(g, 'w', 18, 17, 1, 12); [18, 23].forEach(y => p(g, 'w', 20, y, 19, 1)); [[4, 13], [1, 25]].forEach(q => p(g, 'z', q[0], q[1], 12, 1)); if (s.wyszedl) s.oczy = 0; else wklej(g, KOT_W_NOCY, 19, 6); },      // gdy kot jest na spacerze, nikt z ciemności nie patrzy
        ruch: [cykl('kropla', [1, 110], [2, 110], [3, 110], [0, [900, 2200]], [4, 110], [5, 110], [6, 110], [0, [700, 1800]]), cykl('ogon', [1, 460], [0, 240], [1, 460], [0, [3200, 7600]]), L => {
          const o = L[0], k = kocur(), t = S.teraz(), G = N.U().glowna; if (t - (o.tu || 0) > 1500) { o.lezy = 0; if (k.x !== null && (k.x < G.a + 18 || k.x > G.b - 18)) { const x = k.x; k.x = null; N.odmaluj(x - 10, k.y - 14, 21, 18); } } o.tu = t;      // ktoś dopiero tu dojechał, a kot właśnie wychodził: jednak zostaje
          o.s.wyszedl = naSpacerze(); o.lezy = o.s.wyszedl ? 0 : (o.lezy || 0) + 1; if (!o.s.wyszedl && o.lezy < 40) k.kiedy = Math.max(k.kiedy, t + 900); return 420;      // gdy na niego patrzysz, leży co najmniej siedemnaście sekund, zanim znowu wyjdzie
        }],
        klik: { gasi: o => { if (naSpacerze() || o.s.wmisce) { S.gasnij(o); return; } kocur().kiedy = Math.max(kocur().kiedy, S.teraz() + 5000); graj(o, [[{ psoci: 1 }, 900], [{ psoci: 2 }, 130], [{ psoci: 3, wmisce: 1 }, 1900], [{ psoci: 0 }, 0]]); }, zapala: odNowa('psoci', 'wmisce') },      // patrzy na ciebie i strąca rękawiczkę do miski. Drugi klik gasi światło, a po zapaleniu rękawiczka znowu schnie
      });
      // słońce na zaparowanej szybie. Palec ściera parę, więc w kreskach widać światło z pokoju. W walentynki powstaje serce
      const rozmyj = (o, k) => { const w = o.width, h = o.height, d = o.getContext('2d').getImageData(0, 0, w, h).data, c = obrazek(...Array(h).fill('.'.repeat(w + 2))), g = c.getContext('2d'); for (let y = 0; y < h; y++) for (let x = 0; x < w + 2; x++) { let n = 0; for (let j = -1; j < 2; j++) for (let i = -2; i < 1; i++) { const X = x + i, Y = Math.min(h - 1, y + j); if (X >= 0 && X < w && Y >= 0 && d[(Y * w + X) * 4 + 3]) n++; } if (raster(x, y, n / 8)) p(g, k, x, y); } return c; };      // kształt za mgłą: brzeg rozsypuje się w raster
      const DZIECKO = rozmyj(obrazek('.....ccccc.......', '...ccccccccc.....', '..ccccccccccc....', '..cccccccccccccc.', '..ccccccccccccccc', '.ccccccccccc..ccc', 'cccccccccccc...cc', '.ccccccccccc...cc', '..ccccccccc....cc', '..cccccccc.....c.', '....ccccc........', '.....cccc........', '...ccccccccc.....', '..ccccccccccc....', '.ccccccccccccc...', '.ccccccccccccc...', '.cccccccccccccc..', 'ccccccccccccccc..', 'ccccccccccccccc..'), 'c');
      const szron = g => { for (let y = 18; y < 32; y++) for (let x = 0; x < 40; x++) { const a = Math.max(1 - Math.hypot(x, 32 - y) / 13, 1 - Math.hypot(40 - x, 32 - y) / 9); if (a > 0 && raster(x, y, a * .9)) p(g, a > .55 ? 'z' : 'y', x, y); } }, kreski = (g, L, k) => L.forEach(q => { for (let i = 1; i < q.length; i++) linia(g, k, ...q[i - 1], ...q[i]); });
      const SLONCE = { opis: 'słońce na zaparowanej szybie', kreski: [[[13, 7], [16, 8], [18, 10], [18, 13]], [[18, 13], [17, 16], [14, 17], [12, 17]], [[12, 17], [9, 16], [8, 13]], [[8, 13], [8, 10], [10, 8], [13, 7]], [[13, 4], [13, 1]], [[7, 6], [5, 4]], [[5, 12], [2, 12]], [[7, 18], [5, 20]], [[13, 20], [13, 23]], [[19, 18], [21, 20]], [[19, 6], [21, 4]], [[21, 12], [24, 12]]], usmiech: [[[11, 10], [11, 11]], [[15, 10], [15, 11]], [[10, 13], [12, 15], [14, 15], [16, 13]]], cieknie: [[10, 17, 5], [15, 17, 8], [13, 24, 3]] };
      const SERCE = { opis: 'ta sama szyba w walentynki', kreski: [[[13, 9], [11, 6], [8, 6], [6, 8]], [[6, 8], [6, 11], [8, 15]], [[8, 15], [13, 20]], [[13, 20], [18, 15]], [[18, 15], [20, 11], [20, 8]], [[20, 8], [18, 6], [15, 6], [13, 9]], [[2, 19], [6, 16]], [[1, 16], [2, 19], [5, 20]], [[20, 7], [24, 4]], [[21, 3], [24, 4], [23, 7]]], usmiech: [[[10, 10], [10, 11]], [[16, 10], [16, 11]], [[10, 14], [12, 16], [14, 16], [16, 14]]], cieknie: [[8, 16, 4], [13, 21, 6], [18, 16, 3]] };
      const naSzybie = R => { const CALY = R.kreski.length, narysowane = s => R.kreski.slice(0, Math.min(CALY, s.etap)).concat(R.usmiech.slice(0, s.usmiech || 0)); return {      // etap: ile kresek już jest, o jeden więcej to chwila spokoju, a o dwa: szyba zachodzi parą
        opis: R.opis, oczy: [[27, 14]], klatki: [{ etap: CALY + 1 }, { etap: 3 }, { etap: 8 }, { etap: CALY + 2 }, { etap: CALY + 1, usmiech: 3 }], start: { etap: CALY + 1 }, chwilowe: ['palec'],
        rysuj(g, s) {
          const n = s.etap, L = narysowane(s), K = L[L.length - 1], P = n <= CALY && K || s.palec ? K[K.length - 1] : null, X = 20 + (P ? Math.round((P[0] - 13) * .3) : 2);      // P: gdzie jest palec
          blask(g, 24, 6, 38, ['h', 'g', 'f', 'e', 'd']); p(g, 'rgb(145 139 125 / .22)', 0, 0, 40, 32); wklej(g, DZIECKO, X, 13); if (P) [0, 1, 2].forEach(i => linia(g, 'c', X + 3, 25 + i, P[0] + 1, P[1] + i)); szron(g);
          kreski(g, L, n > CALY + 1 ? 'h' : 'u'); if (P) p(g, 'h', P[0], P[1], 2, 2); if (n === CALY + 1) R.cieknie.forEach(q => { p(g, 't', q[0], q[1], 1, q[2]); p(g, 'l', q[0], q[1] + q[2]); });
        },
        noc(g, s) { S.dawne.ciemne(g, { r: 0 }); kreski(g, narysowane(s), 'y'); },      // rysunek widać także po ciemku
        ruch: [L => { const s = L[0].s; s.etap = (s.etap + 1) % (CALY + 3); if (!s.etap) s.usmiech = 0; return !s.etap ? 1800 : s.etap < 5 ? 320 : s.etap <= CALY ? 480 : s.etap > CALY + 1 ? 1100 : [9000, 13000]; }],
        klik: { gasi: o => graj(o, [[{ etap: CALY + 1, usmiech: 1, palec: 1 }, 260], [{ usmiech: 2 }, 260], [{ usmiech: 3 }, 420], [{ palec: 0 }, 2600]]), zapala: odNowa('palec') },      // pierwszy klik: dorysowuje uśmiech
      }; };
      scena('zimaSlonce', naSzybie(WALENTYNKI && !plansza ? SERCE : SLONCE)); if (plansza) scena('zimaSerce', naSzybie(SERCE));      // na stronie jest zawsze jedno z nich

      // karmnik na parapecie był dla sikorek. Stoi po naszej stronie szyby, więc po ciemku rama okna zostaje za nim
      const GOLAB = obrazek(
        '.........CCCCCC.......',
        '.......CCCCCCCCCC.....',
        '......CCCCCCCCCCCC....',
        '.....CCCCCCCCCCCCCC...',
        '.....CCDDDDDCCCCCCCC..',
        '....CCCDDDDDDDCCCCCCC.',
        '.CCCCCCDDDDDDBDDBCCCCC',
        'CCCCCCCCDDDDBDDBDCCCBB',
        'DCCCCCCCCDDBDDBDCCCBBB',
        '.DDCCCCCCCCBCCBCCCCBB0',
        '...DDDDCCCCCCCCCCC....'), GLOWA = obrazek('..DDCC..', '.DDCCCC.', '.CqqCCC.', 'lCq0CCC.', '0lCCCCxx', '..CCCxxx', '..xFxxxx', '.xxxxxx.');
      const SPI = kontur(obrazek('.........wwwwww.......', '.......wwwwwwwwww.....', '......wwwwwwwwwwww....', '.....wwwwwwwwwwwwww...', '....wwwwwwwwwwwwwwww..', '...wwwwwwwwwwwwwwwwww.', '..wwwwwwwwwwwvwwvwwwww', '.wwwwwwwwwwwvwwvwwwwvv', '.wwwwwwwwwwvwwvwwwwvvv', '..wwwwwwwwwwwwwwwwwvv.', '....wwwwwwwwwwwwww....'), 0, -1, 'y');
      const LECI = obrazek('.......BB.......', '......CCCB......', '.....CCCCCB.....', '.....CCCCCC.....', '.BBB.CCCCCC.....', 'BqBBBCCCCCCC....', 'lBBxxxCCCCCCC...', '0.xxxCCCCCCCCBB.', '...CCCCDDDCCCBBB', '....DCCCCCCCBBB0', '......DDCC......');
      const SIKORKA = obrazek('..000....', '.00000...', '00ll0....', '.0ll0y...', '..uu0yx..', '..uuuyxx.', '..uuuuyxx', '...uu..xx', '...0.0...'), SIKORKA_SPI = obrazek('.000..', '0CC00.', 'ssC0w.', 'ssssww', '.sss.w');
      const WPATRZONY = kontur(S.lustro(obrazek('...aaaaa..', '..aaaaaaa.', '.aaaaaaaa.', '.cccaaaaa.', '.ccccaaaa.', 'cccccaaa..', '.cccccaa..', '..cccc....', '...ccc....', '..bbbbbb..', '.bbbbbbbbb', 'bbbbbbbbbb', 'bbbbbbbbbb', 'bbbbbbbbbb', 'bbbbbbbbbb', 'bbbbbbbbbb', 'bbbbbbbbbb', 'bbbbbbbbbb')), 1, -1, 'g', 12);
      function domek(g, k, w_srodku) {           // k: cień, światło na deskach, dach, śnieg i jego spód. w_srodku() rysuje to, co siedzi za słupkami
        p(g, k[0], 4, 27, 25, 2); p(g, k[1], 4, 26, 25, 1); p(g, k[0], 15, 29, 3, 3); w_srodku(); [8, 23].forEach(x => { p(g, k[1], x, 14, 1, 12); p(g, k[0], x + 1, 14, 1, 12); });
        plama(g, k[2], [[16, 4], [30, 13], [30, 15], [2, 15], [2, 13]]); for (let i = 0; i < 15; i++) { const y = 4 + Math.round(i * .64); [16 - i, 16 + i].forEach(x => { p(g, k[3], x, y - 1, 1, 2); p(g, k[4], x, y + 1); }); }
      }
      const naPrawo = (g, f) => { g.save(); g.translate(40, 0); g.scale(-1, 1); f(); g.restore(); };      // ptaki i karmnik są narysowane dziobem w lewo, a stoją dziobem w prawo, w stronę latarni
      scena('zimaKarmnik', {
        opis: 'karmnik był dla sikorek', oczy: [[33, 19, 'q', 1]], klatki: [{ dziobie: 0 }, { dziobie: 1, hop: 1 }, { lot: 1 }, { lot: 2 }, { lot: 3, srodek: 1 }], chwilowe: ['lot', 'srodek'],
        rysuj(g, s) {
          const l = s.lot || 0, d = s.dziobie ? 2 : 0; sciana(g, ['j', 'i', 'h', 'g', 'f', 'e'], 14, 8, 42); cien(g, 17, 12, 34, .8); lampaWisi(g, 10, 0, '4', '5'); wklej(g, WPATRZONY, 0, 13 - (l ? 1 : 0));
          naPrawo(g, () => {
            domek(g, ['c', 'g', 'd', 'l', 'z'], () => {
              [10, 13, 17, 20, 26].forEach((x, i) => p(g, 't', x, 25 - i % 2, 1 + i % 2, 1)); if (l < 2) { const x = l ? -4 : 1; wklej(g, GOLAB, x + 2, 15); wklej(g, GLOWA, x - 1, 15 + d); }      // wypełnia cały domek, głowa i ogon już się nie mieszczą
              if (s.srodek) wklej(g, SIKORKA, 12, s.srodek > 1 ? 18 : 17);
            });
            if (l === 2) wklej(g, LECI, -5, 9); if (l > 1) [[4, 17], [1, 21], [7, 23]].forEach((q, i) => p(g, i % 2 ? 'C' : 'D', q[0] + (l - 2), q[1] + (l - 2) * 2, 2, 1)); if (!s.srodek) wklej(g, SIKORKA, s.hop ? 2 : 5, s.hop ? 2 : 0);
          });
        },
        noc(g, s) { S.dawne.ciemne(g, { r: 0 }); naPrawo(g, () => { domek(g, ['0', 'w', '0', 'z', 'y'], () => { if (s.lot !== 3) wklej(g, SPI, 3, 15); }); wklej(g, SIKORKA_SPI, 6, 4); }); g.beginPath(); [[0, 0, 19, 32], [21, 0, 19, 32], [19, 0, 2, 4], [19, 29, 2, 3]].forEach(q => g.rect(...q)); g.clip(); },      // oba ptaki śpią. Przycięcie na końcu chowa ramę okna za karmnikiem
        ruch: [cykl('dziobie', [1, 200], [0, 240], [1, 200], [0, 240], [1, 200], [0, [2200, 5200]]), cykl('hop', [1, [1800, 3600]], [0, [3400, 7000]])],
        klik: { gasi: o => graj(o, [[1, 0, 150], [2, 0, 170], [3, 1, 500], [3, 2, 230], [3, 1, 300], [3, 2, 230], [3, 1, 300], [3, 2, 230], [3, 1, 1000], [2, 0, 170], [1, 0, 150], [0, 0, 0]].map(([lot, srodek, ms]) => [s => { Object.assign(s, { lot: lot, srodek: srodek, dziobie: 0 }); przysiadz(); }, ms])), zapala: odNowa('lot', 'srodek') },      // spłoszony wyskakuje jak korek, sikorka ma wreszcie obiad, ale on zawsze wraca
      });

      // tłusty czwartek. Guzik nie wytrzymał, a po ciemku widać już tylko lukier, który dalej żuje
      const PACZEK = obrazek('..kllk...', '.kllllkh.', 'hklklqkhg', 'hhhhhhggf', 'jjjjjiiih', '.ggggfff.', '..ffffe..'), KESY = [null, obrazek('.kllk.', 'kllqkh', 'jjjjii', '.gfff.'), obrazek('.kl...', 'klI...', 'jjII..', '.gf...')], GORA = [[13, 17], [22, 17], [31, 17], [18, 11], [27, 11], [22, 5]];
      const ZJADL = kontur(obrazek('....aaaaa......', '...aaaaaaa.....', '...aaaacccc....', '...aaaccccc....', '...aaacccccc...', '....acccccc....', '.....ccccc.....', '....bbccc......', '...bllllbb.....', '..bblllbbbb....', '..bbblbbbbbbb..', '.bbbbbbbbbbbbb.', '.bbbbbbbbbbbbbb', '.bbbbbbbbbbbbbb', '.bbbbbbbbbbbbbb', '.bbbbbbbbbbbbb.', '..bbbbbbbbbbb..', '..bbbbbbbbbb...'), 1, -1, 'g'), lukier = (g, z) => { p(g, 'l', 8, 12, 4, z ? 1 : 3); if (z) p(g, 'l', 9, 13, 2, 1); else p(g, 'n', 9, 13, 2, 1); };
      if (PACZKI || plansza) scena('zimaPaczki', {
        opis: 'tłusty czwartek', oczy: [[8, 9, 'l', 3]], klatki: [{ ile: 6 }, { ile: 5, siega: 1 }, { ile: 4, kes: 1 }, { ile: 4, kes: 2, zuje: 1 }, { guzik: 1 }, { guzik: 3 }], start: { ile: 6 }, chwilowe: ['guzik', 'siega', 'kes', 'zuje'],
        rysuj(g, s) {
          const n = s.ile === undefined ? 6 : s.ile, G = s.guzik || 0, q = GORA[n - 1]; blask(g, 27, 8, 36, ['6', '5', '4', '3', '2', '1']); cien(g, 26, 11, 32, .8, 1); lampaWisi(g, 27 + (G > 3 ? 1 : 0), 0, 'p', 'q'); wklej(g, ZJADL, 0, 7); lukier(g, s.zuje);
          p(g, 'g', 0, 25, 40, 1); p(g, 'e', 0, 26, 40, 2); p(g, 'd', 0, 28, 40, 4); p(g, 'D', 13, 24, 27, 1); GORA.slice(0, n).forEach(q => wklej(g, PACZEK, q[0], q[1])); if (G < 1) p(g, 't', 13, 19); p(g, 't', 14, 22);
          if (s.siega && q) { [0, 1, 2].forEach(i => linia(g, i ? 'b' : 'g', 7, 18 + i, q[0], q[1] + 2 + i)); p(g, 'c', q[0], q[1] + 2, 2, 3); } if (s.kes) { linia(g, 'g', 6, 19, 12, 16); linia(g, 'b', 6, 20, 12, 17); linia(g, 'b', 6, 21, 12, 18); wklej(g, KESY[s.kes], 11, 12); p(g, 'c', 12, 15, 3, 2); }
          if (G) { const t = [[15, 17], [18, 12], [21, 7], [24, 4]][G - 1]; p(g, 'u', t[0], t[1], 2, 2); if (G > 1) p(g, 't', t[0] - 2, t[1] + 2); }
        },
        noc(g, s) { S.dawne.ciemne(g, { r: 0 }); lukier(g, s.zuje); GORA.slice(0, s.ile).forEach(q => { p(g, 'x', q[0] + 2, q[1], 4, 1); p(g, 'w', q[0] + 1, q[1] + 1, 6, 1); }); },
        ruch: [L => { const o = L[0], s = o.s, i = o.i = ((o.i || 0) + 1) % 5; if (i === 1 && !s.ile) { s.ile = 6; o.i = 0; return 3000; } if (i === 2) s.ile--; s.siega = i === 1 ? 1 : 0; s.kes = i === 2 ? 1 : i === 3 ? 2 : 0; return [[2600, 4200], 420, 1000, 1100, 700][i]; }, licz('zuje', 2, 340)],      // sięga, gryzie, żuje. Gdy talerz jest pusty, ktoś donosi następny
        klik: { gasi: o => graj(o, [[{ guzik: 1 }, 100], [{ guzik: 2 }, 80], [{ guzik: 3 }, 80], [{ guzik: 4 }, 220], [{ jest: false, guzik: 0, siega: 0, kes: 0, zuje: 1 }, 320], ...[0, 1, 0, 1, 0, 1, 0].map(z => [{ zuje: z }, 320])]), zapala: zmien(s => { s.guzik = 0; s.ile = Math.max(0, s.ile - 2); }) },      // guzik trafia w lampę. Kiedy znowu jest jasno, brakuje dwóch
      });
    },
    // kto gdzie mieszka: na piętrze dalej jedno mocne okno, więc każdy nowy zajmuje miejsce kogoś, kto wraca wiosną. W tłusty czwartek smok ustępuje pączkom
    glowna: { 0: 'narty:0|1', 5: (PACZKI ? 'zimaPaczki' : 'zimaSmok') + ':1|1', 7: 'zimaLyzwy:0', 10: 'czeka:1|1 zimaKarmnik:0' },
    boczna: { 1: 'teleskop:1', 8: 'zimaSlonce:0' },      // teleskop zostaje tam, gdzie był w święta
    czekaja: ['zimaSlonce', 'zimaKarmnik', 'zimaLyzwy'],      // na telefonie nie mają swojego okna, więc zapalają światło w ciemnych

    // ------------------------------------------------------------ winda: łysa choinka jedzie w dół tylko do Matki Boskiej Gromnicznej, potem na narty rusza ten, kto przymierzał je na dziesiątym piętrze
    winda: {
      naDol: Object.assign({}, DZIS <= GROMNICZNA || plansza ? { zimaChoinka: [['.4......', '....4.44'], ['...4....', '.4..4.44']].map(I => obrazek('.......b....', '.......b....', '......bbb...', '.....b.b.b..', '......bbb...', '.....b.b.b..', '....b..b..b.', '......bbb...', 'yyy..b.b.b..', 'yyy.b..b..b.', 'iii...bbb...', 'iib..b.b.b..', '.xx.b..b..b.', 'xxxb..bbb..b', 'xxxiiib.b...', 'xxx..b.b.b..', '.xx.b..b..b.', '.xx....b....', '.bb.' + I[0].slice(0, 3) + 'b' + I[0].slice(4), '.bbb' + I[1].slice(0, 3) + 'b' + I[1].slice(4))) } : {},
        DZIS > GROMNICZNA || plansza ? { zimaNarty: [obrazek('.......x..I.', '........x..I', '...ll...x..I', '..xxxx..x..I', '.xxxxxx.x..I', '.yyyyyy.x..I', '..qqqq..x..I', '..qqqb..x..I', '..IIII..x..I', '..bbbb..x..I', '.bbbbbb.x..I', '.bbbbbb.x..I', '.bbbbbbqqqqI', '.bbbbbb.x..I', '..bbbb..x..I', '..bb.b..x..I', '..b..b..x..I', '..b..b..x..I', '..CC.CC.x..I', '.CCC.CCCx..I')] } : {}),
      doGory: { zimaSanki: [['...l........', '.lIII.......', '.H..H..H..HH'], ['..l.........', '..III.......', '.Hz.H..H..HH']].map(k => obrazek(k[0], '..FFF.......', '.FFFFF......', '.lllll......', '..iiiE......', '..iib.......', k[1], '.IIIII......', '.IIIIIIi....', '.IIIIIxxxx..', '..IIIIxxxxbb', 'jjgjjgjjgj.b', k[2], 'HHHHHHHHHHH.')) },      // wraca z górki i z sanek nie zsiada nawet w windzie
    },

    // ------------------------------------------------------------ balkony: kwiaty dopiero na wiosnę. Zimą balkon to schowek na choinkę po świętach i druga lodówka
    naBalkonach: { 2: 'zimaChoinka', 4: 'zimaGarnek', 5: 'zimaSkrzynki' },
    balkony: {
      zimaSkrzynki: { przed: N.skrzynki((g, X, y, i) => { p(g, 'z', X, y - 1, 12, 2); p(g, 'l', X + 1, y - 2, 9 - i, 1); [[2, 4], [6, 5], [9, 3]].forEach(([d, h], j) => { if ((i + j) % 3) p(g, 'e', X + d, y - 1 - h, 1, h); }); }) },
      zimaChoinka: { za(g, x, y) { const X = x + 34; for (let i = 0; i < 22; i++) { const w = 1 + i % 6 + (i / 6 | 0) * 2; for (let d = -w; d <= w; d++) if (raster(X + d, i, .62)) p(g, d < 0 ? '2' : '3', X + d, y - 13 + i); } p(g, 'c', X, y - 14, 1, 24); p(g, 'I', X + 4, y - 3, 2, 2); } },
      zimaGarnek: { za(g, x, y) { p(g, 'C', x + 8, y - 7, 13, 7); p(g, 'D', x + 9, y - 7, 2, 7); p(g, 'B', x + 17, y - 7, 4, 7); p(g, 'x', x + 7, y - 8, 15, 1); p(g, 'C', x + 9, y - 10, 11, 2); p(g, 'x', x + 13, y - 11, 3, 1); } },
    },

    // ------------------------------------------------------------ gołąb na latarni
    rysuj(g) { const q = naLatarni(); if (q) g.drawImage(NA_LATARNI[q[2]], q[0], q[1]); },
    zadania: [[() => [1], () => { przysiadz(); return 120; }]],      // także wtedy, gdy ktoś wyjdzie z sali w pół lotu: po powrocie gołąb jest już w karmniku
  };
});
