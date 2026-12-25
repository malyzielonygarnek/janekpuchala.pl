/* Wiosna: to, co za oknem jest tylko od 21 marca do 21 czerwca. Ulica, niebo i pogoda tej pory są w noce.js, a co można tu wpisać, mówi opis na górze pora.js. */
Pora.wpisz('wiosna', function (N) {
  'use strict';
  const DZIEN = N.pora.nazwa === 'wiosna' ? N.pora.dzien : 46;      // na planszy, która pokazuje wszystkie pory naraz, jest środek wiosny
  function wielkanoc(r) { const a = r % 19, b = Math.floor(r / 100), c = r % 100, h = (19 * a + b - (b >> 2) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * (c >> 2) - h - c % 4) % 7, n = h + l - 7 * Math.floor((a + 11 * h + 22 * l) / 451) + 114; return Date.UTC(r, Math.floor(n / 31) - 1, n % 31 + 1); }
  const D = N.pora.data, DO_SWIAT = (wielkanoc(D.getFullYear()) - Date.UTC(D.getFullYear(), D.getMonth(), D.getDate())) / 864e5, SWIETA = DO_SWIAT <= 7 && DO_SWIAT >= -1, MAJOWKA = D.getMonth() === 3 && D.getDate() > 29 || D.getMonth() === 4 && D.getDate() < 4;      // od Niedzieli Palmowej do lanego poniedziałku i od 30 kwietnia do 3 maja
  const W = {                                     // to, co sceny rysują też przed balustradą, i ci, którzy jeżdżą windą: ktoś z rowerem postawionym na sztorc i ktoś, kogo nie widać zza sadzonek
    kolarz: [N.obrazek('..000.......', '.0...0......', '0..D..0.III.', '0.DDD.0IIIII', '0..D..0.iib.', '.0.F.0..iii.', '..0F0...iii.', '...FF..4444.', '...F.F44444.', '..FF.Fii444.', '..F.FF.44444', '..FFF..44444', '..0F0..4444.', '.0.F.0.4444.', '0..D..0.b.b.', '0.DDD.0.b.b.', '0..D..0.b.b.', '.0...0..b.b.', '..000...bbbb')],
    sadzonki: [['..6aaiia6...', '.6.65ii.56.5', '.56.5665.56.', '6.5655656.65', '.65.6556565.', '..5.65.5.5..'], ['.6.aai6a....', '6.65.i.56.5.', '.56.5665.56.', '6.5655656.65', '.65.6556565.', '..5.65.5.5..']].map(w => N.obrazek('....aaaa....', '...aaaaaa...', ...w, '.llIIlluuxx.', '.DlIHDluuxw.', 'dddddddddddd', '.iiEEEEEEii.', '..EEEEEEEE..', '..EEEEEEEE..', '...EEEEEE...', '...wwwwww...', '....w..w....', '....w..w....', '....ww.ww...')),
  };
  return {
    sceny(S) {
      const { scena, p, kolo, okrag, raster, obrazek, kontur, linia, sciana, cien, lampaWisi, podloga, wklej, lustro, licz, cykl, graj, zmien } = S;

      // wrócili z deszczu: parasol schnie, płaszcz wisi, a pies otrzepuje się dopiero w domu
      const PIES = kontur(obrazek('....bbbb.......', '...bbbbbbb.....', '..bblbbbbbb....', '0bbbbbbbbbb....', '.ccbbbbbbbb....', '...bbbbbbb.....', '...ccbbbbbb....', '...ccbbbbbbb...', '..cccbbbbbbbb..', '..ccbbbbbbbbb.b', '..bb.bbbbbbbbbb', '..bb.bbbbbbbbb.', '..bb.bb.bbbbb..', '.bbbbbb.bbbbb..'), -1, -1, 'h');
      const PLASZCZ = obrazek('...tt....', '..tuut...', '.tuddst..', '.tdbbdt..', '.tudbts..', '.utttuts.', 'utuudusts', 'utuuuusts', 'utuudusts', 'utuuuusts', 'utuudusts', 'stuuuusts', '..uudus..', '..uuuus..', '.uuuduss.', '.ttttsss.');      // z kapturem i guzikami
      const OTRZEPUJE = [[1, 90], [2, 90], [1, 90], [2, 90], [1, 90], [2, 90], [0, 0]];
      scena('parasol', {
        opis: 'wrócili z deszczu', oczy: [[27, 17, 'l', 4]], klatki: [{ kropla: 1 }, { kropla: 2, trzepie: 1 }, { kropla: 0, trzepie: 2 }],
        rysuj(g, s) {
          const t = s.trzepie || 0; sciana(g, ['k', 'j', 'i', 'g', 'f', 'e'], 24, 9, 36); podloga(g, 28); cien(g, 23, 14, 31, .82); lampaWisi(g, 21, 1, '3', '4');
          p(g, 'b', 28, 1, 12, 1); p(g, 'b', 34, 2, 1, 1); wklej(g, PLASZCZ, 30, 2); p(g, 'b', 39, 2, 1, 26);      // wieszak
          for (let y = 9; y < 28; y++) for (let x = 0; x < 22; x++) {      // parasol stoi na podłodze, żebra rozchodzą się od czubka
            const d = Math.hypot((x - 10) / 11.5, (y - 19) / 9.4), k = Math.atan2(y - 12, x - 6), seg = Math.floor((k + 3.4) / .62); if (d > 1 || d > .93 && seg % 2) continue; const zebro = Math.abs((k + 3.4) / .62 - seg - .02) < 1.1 / Math.max(3, Math.hypot(x - 6, y - 12));
            p(g, zebro ? 'n' : seg % 2 ? (y > 23 ? 'n' : 'H') : y > 24 ? 'H' : 'I', x, y);
          }
          p(g, 'D', 5, 11, 2, 1); p(g, 'E', 3, 14, 2, 1); p(g, 'x', 15, 29, 14, 1); p(g, 'y', 18, 29, 5, 1);
          if (s.kropla) p(g, 'z', 22, 18 + s.kropla * 3, 1, 2); if (!t) { wklej(g, PIES, 24, 15); return; }
          for (let y = 0; y < 14; y++) g.drawImage(PIES, 0, y, 15, 1, 24 + ((y + t) % 2 ? 1 : -1), 15 + y, 15, 1);      // co drugi wiersz w inną stronę
          (t === 1 ? [[23, 13], [27, 11], [34, 12], [38, 16], [22, 19]] : [[21, 11], [25, 9], [36, 10], [39, 14], [21, 17], [32, 12]]).forEach(q => p(g, 'l', q[0], q[1]));
        },
        ruch: [cykl('kropla', [1, 160], [2, 130], [3, 130], [0, 900]), cykl('trzepie', ...OTRZEPUJE.slice(0, -1), [0, [3800, 7600]])],
        klik: { zapala: o => graj(o, OTRZEPUJE.map(([n, ms]) => [{ trzepie: n }, ms])) },      // zapalone światło go budzi, więc otrzepuje się jeszcze raz
      });

      const gruba = (g, k, a, b, c, d, r) => { const n = Math.max(Math.abs(c - a), Math.abs(d - b)) || 1; for (let i = 0; i <= n; i++) p(g, k, Math.round(a + (c - a) * i / n) - (r >> 1), Math.round(b + (d - b) * i / n) - (r >> 1), r, r); };      // kreska grubsza niż piksel

      // mycie okien po zimie: szyba jest szara, a tam, gdzie przeszła gąbka, widać pokój. Po kliknięciu wymyta zostaje tylko kaczka, potem tulipan, potem kot, i świeci w brudnej szybie także wtedy, gdy zgaśnie światło
      const MYJE = kontur(obrazek('.....II..I...', '......IIII...', '...IIIHIII...', '..IIIIIHIII..', '..IIIHIIIII..', '..HHHHHHHHH..', '..ccccccccc..', '..ccccccccc..', '..ccccccccc..', '...ccccccc...', '....ccccc....', '.....ccc.....', '...bbbbbbb...', '..bbbbbbbbb..', '.bbbbbbbbbbb.', '.bbbbbbbbbbb.', '.bbbbbbbbbbb.', '.bbbbbbbbbbb.', '.bbbbbbbbbbb.', '.bbbbbbbbbbb.'), 1, -1, 'g', 18);
      const MASKI = [
        ['...........#######............', '.........##########...........', '........############..........', '.......##############.........', '.......####oo########.........', '..#########oo########.........', '#####################.........', '#####################.........', '..###################.........', '........############..........', '........###########...........', '.........##########.........##', '.........###########.......###', '........#############....#####', '.......#######################', '......########################', '.....#########################', '.....#########################', '.....########################.', '.....########################.', '......######################..', '.......####################...', '........##################....', '..........##############......'],
        ['.......##....##....##.......', '......####..####..####......', '......################......', '......################......', '......################......', '......################......', '......################......', '......################......', '.......##############.......', '........############........', '..........########..........', '............####............', '..##........####........##..', '..###.......####.......###..', '..####......####......####..', '...####.....####.....####...', '...#####....####....#####...', '....#####...####...#####....', '.....#####..####..#####.....', '......################......', '.......##############.......', '.........##########.........', '............####............', '............####............'],
        ['...##..............##...', '...###............###...', '...####..........####...', '...#####........#####...', '...##################...', '..####################..', '..####################..', '.######################.', '.######################.', '.####ooo########ooo####.', '.####ooo########ooo####.', '.######################.', '.######################.', '.##########oo##########.', '..#########oo#########..', '..####################..', '...##################...', '....################....', '......############......'],
      ].map(w => { const x0 = 20 - (w[0].length >> 1), y0 = 16 - (w.length >> 1); return (x, y) => (w[y - y0] || '')[x - x0] || '.'; });
      const LUK = [-1.3, -1.1, -.9, -.7, -.5, -.3], SZYBY = {}, BANKI = [[3, 5, 2], [36, 11, 2], [2, 24, 1], [34, 3, 1], [38, 18, 1], [6, 1, 1]];
      function szyba(g, klucz, czyste, noc) {        // brud na szybie, a na brzegu wymytego miejsca piana. Każda szyba powstaje raz
        const k = klucz + (noc ? 'n' : ''); if (!SZYBY[k]) {
          const c = SZYBY[k] = obrazek('.'.repeat(40), ...Array(31).fill('')), q = c.getContext('2d'), pelna = klucz[0] !== 'r';
          for (let y = 0; y < 32; y++) for (let x = 0; x < 40; x++) {
            const jest = czyste(x, y); if (jest === '#') continue; const brzeg = jest !== 'o' && [czyste(x + 1, y), czyste(x - 1, y), czyste(x, y + 1), czyste(x, y - 1)].includes('#'), zaciek = (x * 7 + 3) % 11 < 2 && y > (x * 5) % 13 && y < 16 + (x * 11) % 17;
            if (brzeg) p(q, noc ? 'y' : (x + y) % 3 ? 'k' : 'z', x, y); else if (raster(x, y, pelna ? 1 : .62)) p(q, noc ? raster(x, y, .4) ? 'x' : 'w' : jest === 'o' ? 'A' : zaciek ? 'B' : raster(x, y, .35) ? 'B' : 'A', x, y);
          }
          BANKI.forEach(([x, y, r]) => { if (r > 1) okrag(q, noc ? 'y' : 'z', x, y, r); else p(q, noc ? 'y' : 'z', x, y, 2, 2); p(q, noc ? 'z' : 'l', x - (r >> 1), y - (r >> 1)); });
        } wklej(g, SZYBY[k], 0, 0);
      }
      const okragle = R => (x, y) => { const a = Math.atan2(y - 19, x - 17); return Math.hypot(x - 17, y - 19) < R + Math.sin(a * 3 + 1) * .9 + Math.sin(a * 5) * .5 ? '#' : '.'; }, wytarte = (co, n) => (x, y) => x < 4 + n * 4.4 ? MASKI[co](x, y) : '.';
      scena('wiosnaOkna', {
        opis: 'mycie okien', oczy: [[12, 14]], klatki: [{ kat: 2, ile: 1 }, { kat: 0, ile: 2 }, { kat: 5, ile: 3 }, { rys: 4 }, { rys: 8 }, { rys: 8, co: 1 }, { rys: 8, co: 2 }], start: { kat: 2, ile: 1 }, chwilowe: ['rys'],
        rysuj(g, s) {
          const R = 13 + (s.ile || 0) * .8, n = s.rys; if (n !== undefined) { sciana(g, ['j', 'i', 'g', 'f', 'e'], 17, 13, 25); if (n) szyba(g, 'k' + (s.co || 0) + n, wytarte(s.co || 0, n)); else szyba(g, 'c', () => '.'); if (n && n < 8) { const x = Math.round(3 + n * 4.4), y = 15 + (n % 2 ? -4 : 4); gruba(g, 'c', x + 6, 32, x + 3, y + 4, 4); p(g, 'u', x, y, 6, 4); p(g, 't', x, y + 3, 6, 1); } return; }
          sciana(g, ['k', 'j', 'i', 'h', 'g', 'f'], 22, 13, 28); cien(g, 21, 13, 28, .86); const a = LUK[s.kat || 0], X = Math.round(17 + Math.cos(a) * (R - 2)), Y = Math.round(19 + Math.sin(a) * (R - 2)); wklej(g, MYJE, 10, 9); szyba(g, 'r' + (s.ile || 0), okragle(R));
          gruba(g, 'b', 20, 23, X, Y + 1, 3); p(g, 'u', X - 2, Y - 2, 6, 4); p(g, 't', X - 2, Y + 1, 6, 1); [[-4, 1], [5, -3], [-3, -4]].forEach(q => p(g, 'l', X + q[0], Y + q[1], 2, 1));
          p(g, 'x', 31, 24, 8, 8); p(g, 'y', 30, 23, 10, 1); p(g, 'w', 37, 24, 2, 8); [[31, 22, 3], [35, 21, 3], [33, 21, 2]].forEach(q => p(g, 'l', q[0], q[1], q[2], 2));      // wiadro
        },
        noc(g, s) { S.dawne.ciemne(g, { r: 0 }); if (s.rys) szyba(g, 'k' + (s.co || 0) + s.rys, wytarte(s.co || 0, s.rys), true); else szyba(g, 'r' + (s.ile || 0), okragle(13 + (s.ile || 0) * .8), true); },
        ruch: [L => { const s = L[0].s; s.kat = (s.kat || 0) + (s.wstecz ? -1 : 1); if (s.kat < 1 || s.kat > 4) { s.wstecz = !s.wstecz; s.ile = ((s.ile || 0) + 1) % 4; return [1400, 3400]; } return 200; }],
        klik: { gasi: o => { const co = o.s.co === undefined ? 0 : (o.s.co + 1) % 3; return graj(o, [[{ rys: 0, co: co }, 420]].concat([1, 2, 3, 4, 5, 6, 7, 8].map(n => [{ rys: n }, 150]), [[{}, 3600], [s => { delete s.rys; s.ile = 0; }, 0]])); }, zapala: o => graj(o, [[{}, 1600], [s => { delete s.rys; s.ile = 0; }, 0]]) },
      });
      // gołębie były pierwsze: w skrzynce, w której miał stać tulipan, jest już gniazdo. Od maja widać w nim pisklęta
      const Z_TULIPANEM = kontur(obrazek('....5444.....', '..344444443..', '..33333333333', '..aacccccc...', '..aaccccccc..', '..aacccccc...', '...accccc....', '....cccc.....', '...bbbbbb....', '..bbbbbbbb...', '.bbbbbbbbbb..', '.bbbbbbbbbbb.', '.bbbb.bbbbbcc', '.bbbb..bbbbcc', '.bbbbbbbbbb..', '.bbbbbbbbb...', '.bbbbbbbb....', '.bbbbbbbb....', '.bbbbbbbb....', '.bbbbbbbb....', '.bbbb.bbb....', '.bbbb.bbb....', '.bbbb.bbb....', '.bbbb.bbb....', '.bbbb.bbb....', '.bbbb.bbb....'), 1, -1, 'g', 17);
      const GOLAB = {
        siedzi: obrazek('....AAA..........', '...AqAAA.........', '.DDAAAAA.........', '...A5FEA.........', '...5FEFC..CCC....', '...CFECCCCCCCCC..', '..CCCCCCCAACCCCCC', '..CCCCCCCCAACCCBB', '..CCCCCCCCCCAABB.', '...CCCCCCCCCCCB..', '....CCCCCCCCC....'),
        stroszy: obrazek('.........AAA..........', '........AqAAA.........', '......DDAAAAA.........', 'BB......A5FEA.......BB', 'BCCB....5FEFC.....BCCB', '.BCCCB..CFECCC..BCCCB.', '..BCCCCCCCCCCCCCCCCB..', '...BCCCCCCCCCCCCCCB...', '.....CCCCCAACCCCC.....', '......CCCCCAACCC......', '.......CCCCCCCC.......', '........II.II.........'),
        stoi: obrazek('......AAA.....', '.....AqAAA....', '...DDAAAAA....', '.....A5FEA....', '.....5FEFC....', '.....CFECCC...', '.....CCCCCCC..', '.....CCCCAACC.', '......CCCCAACC', '......CCCCCCBB', '.......CCCC.BB', '........I.I...', '.......II.II..'),
        leci: obrazek('........BB......', '.......BCCB.....', '......BCCCB.....', '......CCCCB.....', '..AAA.CCCC......', '.AqAAACCCC......', 'DDAAA5FCCCCC....', '....FEFCCCCCCBB.', '.....CCCCCCC.BBB', '......CCCCC.....'),
        spi: obrazek('...yyy.......', '..yxxxy......', '..xxxxx......', '..xvvxxyyy...', '.yCxxxxxxxyy.', '.xCwxxxwxxxxy', '.xwwxxxxwwxxx', '.xwwwxxxxwwxx', '..wwwwxxxx...'),
      };
      const PISKLE = [obrazek('.tt.', 'tuut', 'B0ut', '.tut'), obrazek('q...', 'qtt.', 'Butt', 'q0ut')];
      function gniazdo(g, X, Y, s, noc) {            // wszystko, co stoi na poręczy. X i Y to lewy górny róg okna
        const q = (k, x, y, w, h) => p(g, k, X + x, Y + y, w, h), d = s.drugi || 0, st = s.stroszy || 0, male = DZIEN > 40;
        const [k1, k2, k3, g1, g2, g3] = noc ? ['w', 'x', 'v', 'w', 'x', 'v'] : ['e', 'g', 'c', 'd', 'g', 'h']; q(k1, 15, 19, 21, 6); q(k2, 15, 19, 21, 1); q(k3, 15, 24, 21, 1); [20, 25, 30].forEach(x => q(k3, x, 21, 1, 2));
        q(g1, 17, 17, 17, 2); [[15, 17, 21, 19], [18, 16, 23, 18], [22, 19, 27, 17], [26, 17, 31, 19], [29, 18, 35, 16], [19, 19, 24, 19], [31, 18, 36, 18]].forEach((l, i) => linia(g, i % 2 ? g2 : g3, X + l[0], Y + l[1], X + l[2], Y + l[3]));
        if (noc) { g.drawImage(GOLAB.spi, X + 13, Y + 9); g.drawImage(GOLAB.spi, X + 25, Y + 9); S.chrapie(g, X + 24, Y + 7, 2, 1); return; }
        if (st) { g.drawImage(GOLAB.stroszy, X + 14, Y + (st > 1 ? 5 : 6)); if (male) [19, 24].forEach(x => g.drawImage(PISKLE[1], X + x, Y + 14)); else [20, 25].forEach(x => { q('l', x, 15, 3, 3); q('k', x + 2, 16, 1, 2); }); }
        else { g.drawImage(GOLAB.siedzi, X + 18, Y + 7 - (d === 4 ? 1 : 0)); if (male) g.drawImage(PISKLE[d > 2 && d < 5 ? 1 : 0], X + 18, Y + 14); }
        if (d === 1 || d === 6) g.drawImage(GOLAB.leci, X + (d === 1 ? 32 : 33), Y + (d === 1 ? 1 : 3)); else if (d) g.drawImage(GOLAB.stoi, X + (d === 4 ? 30 : 32), Y + (d === 2 ? 5 : 8)); if (d && d < 5) { const [x, y] = [[30, 8], [33, 7], [33, 10], [31, 10]][d - 1]; linia(g, 'g', X + x - 2, Y + y - 1, X + x + 5, Y + y + 1); q('h', x + 1, y - 1); }
      }
      function przepedza(L) {                        // rudy kot chodzi po poręczach. Tutaj nie posiedzi: gołębica się stroszy, a on zawraca
        const o = L[0], c = window.Naprzeciwko && window.Naprzeciwko.sasiedzi.stan().kocur; if (!c || c.x === null || c.rz !== o.rz || Math.abs(c.x - o.x - 24) > 26) return 160;
        c.kier = c.x > o.x + 24 ? 1 : -1; c.siedzi = 0; c.stanie = null; c.bieg = 30; graj(o, [[{ stroszy: 1 }, 90], [{ stroszy: 2 }, 1300], [{ stroszy: 1 }, 140], [{ stroszy: 0 }, 0]]); return 160;
      }
      scena('wiosnaGolebie', {
        opis: 'gołębie były pierwsze', balkon: 'pusty', oczy: [[6, 9]], klatki: [{ drugi: 0 }, { drugi: 1 }, { drugi: 3, waha: 1 }, { drugi: 4 }, { stroszy: 2 }], chwilowe: ['stroszy'],
        rysuj(g, s) {
          const w = s.stroszy ? -2 : s.waha ? 1 : 0, h = s.stroszy ? -2 : 0; sciana(g, ['k', 'j', 'i', 'g', 'f', 'e'], 23, 6, 36); podloga(g, 30); cien(g, 23, 10, 31, .84); lampaWisi(g, 23, 1, 'o', 'p');
          wklej(g, Z_TULIPANEM, w, 6); p(g, 'q', 11 + w, 16 + h, 6, 1); p(g, 'p', 12 + w, 17 + h, 4, 4); p(g, 'o', 15 + w, 17 + h, 1, 4); p(g, '5', 13 + w, 10 + h, 1, 6); p(g, '4', 14 + w, 12 + h, 1, 4); p(g, '5', 11 + w, 13 + h, 1, 2); p(g, '5', 12 + w, 14 + h, 1, 2); p(g, 'I', 12 + w, 6 + h, 3, 4); p(g, 'I', 11 + w, 6 + h, 1, 2); p(g, 'I', 15 + w, 6 + h, 1, 2); p(g, 'H', 14 + w, 8 + h, 1, 2); p(g, 'q', 12 + w, 6 + h, 1, 2);
          gniazdo(g, 0, 0, s);
        },
        noc(g, s) { S.dawne.ciemne(g, { r: 0 }); gniazdo(g, 0, 0, s, true); },
        ruch: [cykl('drugi', [1, 150], [2, 150], [3, 900], [4, 620], [5, 1300], [6, 150], [0, [4200, 8200]]), cykl('waha', [1, 900], [0, [2600, 5200]]), przepedza],
        klik: { gasi: o => graj(o, [[{ stroszy: 1 }, 110], [{ stroszy: 2 }, 1500], [{ stroszy: 1 }, 140], [{ stroszy: 0 }, 0]]), zapala: zmien(s => { s.stroszy = 0; }) },      // pierwszy klik ją płoszy, drugi gasi światło i oboje śpią
      });
      W.gniazdo = gniazdo;

      // rower wraca z zimowego snu: stoi do góry kołami, a koło kręci się na próbę. Po kliknięciu ktoś nie wytrzymuje i jedzie przez pokój
      const [RAMA, CZAPKA2] = DZIEN < 24 ? ['F', 'I'] : ['I', 'x'], czapka = r => r.replace(/I/g, CZAPKA2);      // ten turkusowy od 14 kwietnia stoi już przy drzwiach, więc na warsztat trafia następny
      const PRZY_KOLE = kontur(obrazek(...['....IIIIII......', '...IIIIIIIII....', '...IIIIIIIIIII..'].map(czapka), '...aaacccc......', '...aacccccc.....', '...aacccccc.....', '....accccc......', '.....cccc.......', '...bbbbbbbb.....', '..bbbbbbbbbb....', '.bbbbbbbbbbbb...', '.bbbbbbbbbbbb...', 'bbbbbbbbbbbbbb..', 'bbbbbbbbbbbbbb..', 'bbbbbbbbbbbbbb..', 'bbbbbbbbbbbbbb..', '.bbbbbbbbbbbbb..', '.bbbbbbbbbbbbb..'), 0, -1, 'g', 12);
      const kolo2 = (g, x, y, r, f, k, sz) => { okrag(g, k, x, y, r); okrag(g, k, x, y, r - .6); okrag(g, 'D', x, y, r - 1.6); for (let i = 0; i < 4; i++) { const a = (i / 4 + f / 12) * Math.PI; linia(g, sz || 'C', Math.round(x - Math.cos(a) * (r - 2)), Math.round(y - Math.sin(a) * (r - 2)), Math.round(x + Math.cos(a) * (r - 2)), Math.round(y + Math.sin(a) * (r - 2))); } p(g, 'l', x, y); };
      const JEDZIE = [0, 1].map(n => {                // ten sam rower i ta sama osoba, już w drodze
        const c = obrazek('.'.repeat(31), ...Array(27).fill('')), g = c.getContext('2d'); kolo2(g, 7, 21, 5, n * 2, '0'); kolo2(g, 24, 21, 5, n * 2, '0'); const X = n ? 17 : 11, Y = n ? 24 : 18; gruba(g, 'b', 12, 11, n ? 18 : 17, n ? 16 : 13, 3); gruba(g, 'b', n ? 18 : 17, n ? 16 : 13, X, Y, 3); p(g, 'b', X - 1, Y, 4, 2);
        [[7, 21, 14, 21], [14, 21, 11, 13], [11, 14, 21, 13], [14, 21, 21, 14], [7, 21, 11, 14], [24, 21, 21, 11]].forEach(q => { linia(g, RAMA, ...q); linia(g, RAMA, q[0], q[1] + 1, q[2], q[3] + 1); }); p(g, 'b', 9, 12, 5, 1); linia(g, 'D', 21, 11, 24, 10); p(g, 'q', 1, 16, 2, 2);
        gruba(g, 'b', 12, 11, 16, 6, 6); gruba(g, 'b', 17, 7, 23, 10, 2); p(g, 'c', 23, 9, 2, 2); p(g, 'c', 16, 2, 5, 4); p(g, 'c', 20, 3, 2, 2); p(g, CZAPKA2, 15, 0, 6, 2); p(g, CZAPKA2, 14, 1, 2, 2); p(g, CZAPKA2, 20, 2, 4, 1); p(g, 'a', 15, 3, 2, 3); return [c, lustro(c)];
      });
      scena('wiosnaRower', {
        opis: 'rower wstaje z zimowego snu', oczy: [[17, 13]], klatki: [{ kolo: 0 }, { kolo: 1 }, { kolo: 2 }, { jedzie: 6 }, { jedzie: 18 }], chwilowe: ['jedzie'],
        rysuj(g, s) {
          const f = s.kolo || 0, j = s.jedzie; sciana(g, ['k', 'j', 'i', 'g', 'f', 'e'], 20, 6, 36); podloga(g, 28); cien(g, 20, 11, 30, .86); const b = j ? [0, 1, 0, -1][j % 4] : 0; linia(g, 'b', 20, 0, 20 + b, 1); lampaWisi(g, 20 + b, 1, 's', 't'); p(g, 'b', 20, 0);
          if (j) { const wst = j > 11, i = wst ? j - 12 : j - 1, x = wst ? 42 - i * 6 : -28 + i * 6; g.drawImage(JEDZIE[j % 2][wst ? 1 : 0], x, 1); return; }
          wklej(g, PRZY_KOLE, 13, 6); kolo2(g, 8, 13, 7, f, '0'); kolo2(g, 32, 13, 7, 1, '0');
          [[8, 13, 17, 17], [8, 13, 14, 25], [17, 17, 15, 25], [15, 24, 28, 24], [17, 17, 28, 22], [32, 13, 28, 24]].forEach(q => gruba(g, RAMA, ...q, 2)); p(g, 'b', 11, 26, 7, 2); linia(g, 'D', 28, 25, 28, 27); linia(g, 'D', 28, 27, 32, 27); p(g, 'b', 31, 27, 3, 1); kolo(g, 'B', 17, 17, 2); p(g, 'D', 17, 17);
          const a = f / 6 * Math.PI * 2, X = Math.round(17 + Math.cos(a) * 4), Y = Math.round(17 + Math.sin(a) * 4); linia(g, 'D', 17, 17, X, Y); p(g, 'b', X - 1, Y, 4, 2); p(g, 'c', X, Y - 1, 3, 2);
          p(g, 'l', 4, 28, 26, 2); p(g, 'D', 8, 29, 14, 1); p(g, 't', 33, 25, 4, 5); p(g, 'u', 33, 25, 4, 1); linia(g, 't', 36, 25, 39, 22);
        },
        noc(g) { S.dawne.ciemne(g, { r: 0 }); [8, 32].forEach(x => { okrag(g, 'w', x, 13, 7); [[-6, -4], [-4, -6], [-5, -5], [-3, -6], [-6, -3]].forEach(q => p(g, 'y', x + q[0], 13 + q[1])); p(g, 'q', x + 2, 9, 1, 3); }); [[8, 13, 14, 25], [17, 17, 15, 25], [15, 24, 28, 24], [32, 13, 28, 24]].forEach(q => linia(g, 'w', ...q)); p(g, 'I', 12, 19, 2, 2); },      // po ciemku zostają odblaski
        ruch: [cykl('kolo', ...[[1, 110], [2, 110], [3, 120], [4, 130], [5, 150], [0, 180], [1, 220], [2, 290], [3, 400], [4, [2600, 5200]]])],
        klik: { gasi: o => graj(o, Array.from({ length: 23 }, (_, i) => [{ jedzie: i + 1 }, 75]).concat([[{ jedzie: 0 }, 0]])), zapala: zmien(s => { s.jedzie = 0; }) },
      });

      // wiosenne porządki: dywan na poręczy, trzepaczka i wszystko, co siedziało w nim od jesieni. Po kliknięciu jedno porządne uderzenie i nic nie widać
      const TRZEPIE = kontur(obrazek('....aaaaaa......', '...aaccccaa.....', '...accccccc.....', '...accccccc.....', '...ccccccccc....', '....caaaacc.....', '.....cccccc.....', '......cccc......', '...ckkcckkcc....', '..cckkkkkkccc...', '.ccckkkkkkcccc..', '.ccckkkkkkkccc..', '.cccjkkkkkkccc..', '.ccckkkkkkkcc...', '.cccjkkkkkk.....', '..ccjkkkkkk.....', '..ccbbbbbbb.....', '...bbbbbbbb.....', '...bbbbbbbb.....', '...bbb.bbbb.....', '...bbb..bbb.....', '...bbb..bbb.....', '...bbb..bbb.....', '..bbbb..bbbb....'), 1, -1, 'g', 17);
      const TRZEPACZKA = [obrazek('..aaa.aaa..', '.a...a...a.', 'a...a.a...a', 'a..a...a..a', '.aa.....aa.', '..a..a..a..', '..aaa.aaa..', '...a...a...', '....aaa....', '.....a.....', '.....a.....'), obrazek('.........bb.bb..', '........b..b..b.', 'bbbbbbbbbb.bbb.b', '........b..b..b.', '.........bb.bb..')];
      const kilim = (I, H, t, u, w, n, k) => { const c = obrazek('.'.repeat(24), ...Array(16).fill('')), g = c.getContext('2d'); p(g, H, 0, 0, 24, 15); p(g, t, 1, 1, 22, 13); p(g, H, 2, 2, 20, 11); p(g, I, 3, 3, 18, 9); for (let y = 3; y < 12; y++) for (let x = 3; x < 21; x++) { const d = Math.abs(x - 11.5) * .62 + Math.abs(y - 7); if (d < 5.4) p(g, d < 1.4 ? u : d < 2.6 ? H : d < 3.7 ? t : w, x, y); else if ((x + y * 3) % 7 === 0) p(g, n, x, y); } for (let x = 0; x < 24; x += 2) p(g, k, x, 15, 1, 2); return c; };
      const DYWAN = [kilim('I', 'H', 't', 'u', 'w', 'n', 'k'), kilim('n', 'm', 'B', 'C', 'v', 'm', 'B')];
      const chmurka = (g, X, Y, L) => { L.forEach(q => kolo(g, 'B', X + q[0], Y + q[1], q[2])); L.forEach(([x, y, r]) => kolo(g, 'C', X + x, Y + y - (r > 5 ? 2 : 1), r > 5 ? r - 2 : Math.max(0, r - 1))); L.forEach(([x, y, r]) => { if (r < 2) return; p(g, 'D', X + x - (r >> 1), Y + y - r + 1, r, 1); p(g, 'D', X + x - (r >> 1) - 1, Y + y - r + 2, 2, 1); if (r > 3) for (let i = 1; i < r; i += 2) p(g, 'B', X + x + i - 1, Y + y + (r >> 1)); }); };      // kurz: kłęby zlewają się w jedną chmurę ze wspólnym brzegiem
      function dywan(g, X, Y, s, noc) {
        const u = s.bije || 0, c = s.kurz || 0, h = c === 1 ? -2 : u === 2 ? 1 : 0; g.drawImage(DYWAN[noc ? 1 : 0], X + 14, Y + 19 + h); for (let i = 0; i < 24; i++) p(g, noc ? i % 5 < 2 ? 'x' : 'w' : i % 5 < 2 ? 'r' : 'q', X + 14 + i, Y + 19 + h); if (noc) return;
        if (u === 2) wklej(g, TRZEPACZKA[1], X + 20, Y + 15); if (!c && u > 1) chmurka(g, X, Y, u === 2 ? [[25, 14, 1], [27, 13, 2], [30, 12, 2], [33, 13, 1], [35, 14, 1]] : [[23, 9, 0], [25, 8, 1], [28, 6, 1], [29, 7, 1], [32, 7, 1], [35, 9, 0]]);
        if (c) chmurka(g, X, Y, c === 1 ? [[21, 16, 4], [33, 15, 4], [27, 14, 6]] : c === 2 ? [[5, 6, 6], [36, 7, 6], [9, 16, 6], [34, 17, 6], [15, 8, 8], [27, 7, 8], [21, 16, 9]] : c === 3 ? [[4, 5, 3], [9, 4, 4], [14, 6, 3], [24, 4, 3], [29, 3, 5], [35, 5, 3], [15, 14, 2], [19, 13, 3], [23, 14, 2]] : [[6, 3, 1], [9, 2, 2], [12, 3, 1], [27, 2, 1], [30, 1, 2], [33, 2, 1], [35, 3, 0], [18, 8, 0], [20, 7, 1], [22, 8, 0]]);
      }
      scena('wiosnaDywan', {
        opis: 'wiosenne porządki', balkon: 'pusty', oczy: [[10, 9]], klatki: [{ bije: 1 }, { bije: 2 }, { bije: 3 }, { bije: 2, kurz: 1 }, { bije: 0, kurz: 2 }, { bije: 0, kurz: 3 }, { bije: 0, kurz: 4 }], chwilowe: ['kurz'],
        rysuj(g, s) {
          const u = s.bije || 0, c = s.kurz || 0; sciana(g, ['k', 'j', 'i', 'g', 'f', 'e'], 20, 5, 36); podloga(g, 30); cien(g, 20, 9, 30, .93); lampaWisi(g, 19, 1, '3', '4'); p(g, 'e', 0, 20, 40, 1); p(g, 'b', 0, 21, 40, 1);      // drążek na dywan, gdy okno nie ma balkonu
          wklej(g, TRZEPIE, 3, 5); if (u === 1) { wklej(g, TRZEPACZKA[0], 25, 0); gruba(g, 'c', 14, 15, 23, 16, 3); gruba(g, 'c', 23, 16, 30, 12, 3); } else gruba(g, 'c', 14, 15, 20, 17, 3);
          dywan(g, 0, 0, s);
        },
        noc(g, s) { S.dawne.ciemne(g, { r: 0 }); dywan(g, 0, 0, s, true); },
        ruch: [cykl('bije', [1, 520], [2, 130], [3, 330], [1, 520], [2, 130], [3, 330], [1, 520], [2, 130], [3, 330], [0, [3200, 6400]])],
        klik: { gasi: o => graj(o, [[{ bije: 1 }, 620], [{ bije: 2, kurz: 1 }, 110], [{ bije: 0, kurz: 2 }, 900], [{ kurz: 3 }, 420], [{ kurz: 4 }, 420], [{ kurz: 0 }, 0]]), zapala: zmien(s => { s.kurz = 0; }) },
      });
      W.dywan = dywan;

      // pisanki: tylko od Niedzieli Palmowej do poniedziałku. Po kliknięciu jedna pęka i ktoś z niej wygląda
      const MALUJE = kontur(obrazek('......aaaaa.......', '.....aaaaaaa.aa...', '....ccaaaaaaaaaa..', '...ccccaaaaaaaaa..', '...cccccaaaa.aa...', '..ccccccaaaa......', '...cccccaaa.......', '...cccccaa........', '.....ccc..........', '....bbbbbbb.......', '...bbbbbbbbbb.....', '..bbbbbbbbbbbb....', '..bbbbbbbbbbbbb...', '..bbbbbbbbbbbbb...', '..bbbbbbbbbbbbbb..', '..bbbbbbbbbbbbbb..', '..bbbbbbbbbbbbbb..', '..bbbbbbbbbbbbbb..', '..bbbbbbbbbbbbbb..'), -1, -1, 'h', 15);
      const JAJO = [['..llD..', '.lllDD.', '.llDDD.', 'lllDDDC', 'llDDDDC', 'llDDDDC', 'DDDDDCC', '.DDDCC.', '..CCC..'], ['..llD..', '.lllDD.', '.llDDD.', 'lllDDDC', 'llDDDDC', 'kkkkkkk', 'kkkkkkk', '.kkkkk.', '..kkk..'], ['..llD..', '.lllDD.', '.llDDD.', 'akkakka', 'aakkaak', 'kkkkkkk', 'kkkkkkk', '.kkkkk.', '..kkk..'], ['..kkk..', '.kkkkk.', '.kkbkk.', 'kkbbbkk', 'akkbkka', 'aakakaa', 'kaakaak', '.kkakk.', '..kkk..'], ['..kkk..', '.kbkbk.', '.kkkkk.', 'aaaaaaa', 'kakakak', 'aaaaaaa', 'kkkkkkk', '.kbkbk.', '..kkk..']];
      const FARBY = [['I', 'l', 'u'], ['x', 'z', 'l'], ['4', '7', 'l'], ['o', 'u', 'l']], jajo = (e, n) => { const [k, a, b] = FARBY[n % 4]; return obrazek(...JAJO[e > 2 && n % 2 ? 4 : e].map(r => r.replace(/[kab]/g, q => ({ k: k, a: a, b: b })[q]))); }, JAJA = FARBY.map((_, n) => [0, 1, 2, 3].map(e => jajo(e, n)));
      const KURCZE = obrazek('..uuu..', '.uuuuu.', 'qu0uuu.', '.uuuuut', '.tuuutt', '..ttt..', '..q.q..'), podstawka = (g, x) => { p(g, 'D', x + 1, 22, 5, 1); p(g, 'C', x + 2, 23, 3, 1); };
      const BAZIE = ['lDb', 'yx0'].map(q => obrazek(...['.l....l.....l', '.D....D.....D', '..bl..b....b.', '..bD.lb....b.', '..lb.Db...bl.', '..Db..bl..bD.', '....b.bDlb...', '....b.b.Db...', '.....bb.b....', '.....bb.b....', '......bb.....', '......bb.....'].map(r => r.replace(/[lDb]/g, k => q['lDb'.indexOf(k)]))));
      scena('wiosnaPisanki', {
        opis: 'pisanki, tylko przed Wielkanocą', oczy: [[26, 11]], klatki: [{ etap: 1 }, { etap: 2, maz: 1 }, { etap: 3, kol: 1 }, { etap: 3, peka: 1 }, { etap: 3, peka: 2 }, { etap: 1, kol: 1, kurcz: 2 }], start: { etap: 1 }, chwilowe: ['peka'],
        rysuj(g, s) {
          const e = Math.min(3, s.etap || 0), k = (s.kol || 0) % 4, m = s.maz ? 1 : 0, P = s.peka || 0, J = JAJA[k][e]; sciana(g, ['j', 'i', 'h', 'g', 'f', 'e'], 21, 7, 34); cien(g, 21, 12, 28, .88); lampaWisi(g, 21, 1, '4', '5'); wklej(g, BAZIE[0], 1, 2);
          wklej(g, MALUJE, 22 + (P ? 1 : 0), 6); p(g, 'g', 0, 24, 40, 1); p(g, 'e', 0, 25, 40, 7); p(g, 'd', 0, 28, 40, 1); [1, 9, 17].forEach(x => podstawka(g, x)); wklej(g, JAJA[(k + 2) % 4][3], 1, 13); wklej(g, JAJA[(k + 3) % 4][3], 9, 13);
          if (P < 2) { wklej(g, J, 17, 13); if (P) [[17, 17], [18, 18], [19, 17], [20, 16], [21, 17], [22, 18], [23, 17]].forEach(q => p(g, '0', q[0], q[1])); } else { p(g, 'u', 18, 12, 5, 7); p(g, 't', 22, 13, 1, 5); p(g, '0', 19, 14); p(g, '0', 21, 14); p(g, 'q', 20, 15); g.drawImage(J, 0, 5, 7, 4, 17, 18, 7, 4); g.drawImage(J, 0, 0, 7, 4, 17, 8, 7, 4); }
          [['I', 29], ['x', 32], ['u', 35]].forEach(q => { p(g, 'D', q[1], 22, 2, 1); p(g, q[0], q[1], 23, 2, 1); });
          if (P) { gruba(g, 'b', 27, 19, 26, 12, 2); p(g, 'c', 25, 9, 3, 3); } else { gruba(g, 'b', 30, 20, 28, 18 + m, 3); p(g, 'e', 26, 17 + m, 3, 2); p(g, 'g', 26, 16 + m, 3, 1); linia(g, 'i', 30, 12 + m, 26, 16 + m); p(g, 'D', 25, 17 + m); p(g, FARBY[k][0], 24, 18 + m); }
          for (let i = 0; i < (s.kurcz || 0); i++) wklej(g, i ? lustro(KURCZE) : KURCZE, i ? 7 : 26, 20);
        },
        noc(g, s) { const k = (s.kol || 0) % 4; S.dawne.ciemne(g, { r: 0 }); wklej(g, BAZIE[1], 1, 2); [[1, (k + 2) % 4], [9, (k + 3) % 4], [17, k]].forEach(([x, n]) => { p(g, 'w', x + 2, 13, 3, 9); p(g, 'w', x + 1, 14, 5, 7); p(g, 'w', x, 16, 7, 4); p(g, ['H', 'x', '4', 'n'][n], x, 17, 7, 1); p(g, ['H', 'x', '4', 'n'][n], x + 1, 19, 5, 1); p(g, 'x', x + 1, 14, 1, 2); }); p(g, 'x', 0, 24, 40, 1); p(g, '0', 0, 25, 40, 7); for (let i = 0; i < (s.kurcz || 0); i++) { p(g, 's', i ? 8 : 27, 21, 5, 4); p(g, 'u', i ? 11 : 28, 22); } },
        ruch: [cykl('maz', [1, 260], [0, 300], [1, 260], [0, 300], [1, 260], [0, 900]), L => { const s = L[0].s; s.etap = ((s.etap || 0) + 1) % 5; if (!s.etap) { s.etap = 1; s.kol = ((s.kol || 0) + 1) % 4; } return [1900, 3000]; }],
        klik: { gasi: o => graj(o, [[{ etap: 3, peka: 1 }, 620], [{ peka: 2 }, 1900], [s => { s.peka = 0; s.etap = 1; s.kol = ((s.kol || 0) + 1) % 4; s.kurcz = Math.min(2, (s.kurcz || 0) + 1); }, 0]]), zapala: zmien(s => { s.peka = 0; }) },
      });

      // piknik w pokoju: lampa udaje słońce, fikus las, a mrówki i tak trafiły. Po kliknięciu słońce zachodzi i na suficie widać gwiazdy
      const SIEDZI = kontur(obrazek('....aaaa........', '...aaaaaa.......', '..aaaaccc.......', '..aaacccc.......', '..aaaccccc......', '...aacccc.......', '....accc........', '....bbb.........', '..bbbbbb........', '.bbbbbbbb.......', '.bbbbbbbbb......', '.bbbbbbbbbb.....', '.bbbb.bbbbcc....', '.bbbb..bbbcc....', '.bbbbbb.........', '.bbbbbbbbbbbbb..', '.bbbbbbbbbbbbbbb', '..bbbbbbbbb.bbbb'), 1, -1, 'g', 13);
      const W_KAPELUSZU = kontur(obrazek('.......iii......', '......iiiii.....', '......nnnnn.....', '....iiiiiiiiii..', '.......cccca....', '......ccccca....', '.......cccc.....', '........cc......', '.......bbbb.....', '......bbbbbb....', '.....bbbbbbbb...', '....bbbbbbbbb...', '...ccbbb.bbbb...', '...ccbb..bbbb...', '........bbbbb...', '.bbbbbbbbbbbbb..', 'bbbbbbbbbbbbbb..', 'bbbb.bbbbbbbb...'), -1, -1, 'g', 13);
      const KRATA = (g, noc) => { [[25, 2, 4], [27, 2, 5], [29, 3, 6]].forEach(([y, h, w], r) => { for (let i = -5; i < 5; i++) { const c = (i + r) & 1, d = Math.abs(i + .5) * w; p(g, noc ? c ? 'w' : 'v' : c ? d > 13 ? 'H' : 'I' : d > 15 ? 'g' : d > 10 ? 'h' : d > 5 ? 'i' : 'j', 20 + i * w, y, w, h); } }); };      // koc w kratkę, w stronę okna coraz większą
      const WSCHOD = [[{ zachod: 3 }, 300], [{ zachod: 2 }, 300], [{ zachod: 1 }, 300], [{ zachod: 0 }, 0]];
      scena('wiosnaPiknik', {
        opis: 'piknik, bo pada', oczy: [[6, 14], [31, 14]], klatki: [{ mrowki: 0 }, { mrowki: 2, je: 1 }, { zachod: 1 }, { zachod: 2 }, { zachod: 3 }], chwilowe: ['zachod'],
        rysuj(g, s) {
          const z = s.zachod || 0, Y = 6 + z * 4, m = s.mrowki || 0; sciana(g, [['j', 'i', 'h', 'g', 'f', 'e'], ['r', 'i', 'h', 'p', 'f', 'e'], ['r', 'q', 'p', 'o', 'n', 'd'], ['q', 'p', 'o', 'n', 'm', 'c']][z], 20, Y, 32); podloga(g, 23); cien(g, 20, Y + 5, 28 - z, .9);
          p(g, 'd', 34, 8, 1, 15); p(g, 'c', 35, 9, 1, 14); [[33, 5, 4], [38, 8, 3], [29, 7, 2], [35, 2, 3], [30, 3, 2]].forEach((q, i) => { kolo(g, i % 2 ? '3' : '4', q[0], q[1], q[2]); p(g, i % 2 ? '4' : '5', q[0] - 1, q[1] - 1, 2, 1); }); p(g, 'b', 20, 0, 1, Math.max(0, Y - 4));
          for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; if (z < 2) p(g, z ? 'q' : 'u', Math.round(20 + Math.cos(a) * 6.4), Math.round(Y + Math.sin(a) * 6.4)); } kolo(g, ['u', 'r', 'q', 'p'][z], 20, Y, 4); if (z < 2) kolo(g, z ? 'u' : 'l', 19, Y - 1, 2);
          KRATA(g); wklej(g, SIEDZI, 0, 10); wklej(g, W_KAPELUSZU, 24, 9);
          p(g, 'e', 16, 20, 8, 6); for (let y = 20; y < 26; y++) for (let x = 16 + y % 2; x < 24; x += 2) p(g, 'g', x, y); p(g, 'i', 16, 19, 8, 1); linia(g, 'h', 21, 18, 26, 14); linia(g, 'i', 22, 18, 26, 15); p(g, '5', 17, 18, 2, 1); p(g, 'I', 19, 17, 2, 2); p(g, 'u', 17, 17, 1, 1);
          p(g, 'l', 10, 28, 7, 1); p(g, 'E', 11, 26, 5, 2); p(g, 'l', 11, 25, 5, 1); p(g, 'I', 13, 24); [0, 1, 2, 3, 4].forEach(i => p(g, '0', 37 - i * 4 - m, 29 + (i * 4 + m >> 2 & 1), 2, 1)); const b = s.je ? 1 : 0; gruba(g, 'b', 8, 20, b ? 9 : 12, b ? 17 : 22, 2); p(g, 'x', b ? 9 : 12, b ? 14 : 20, 3, 3); p(g, 'y', b ? 9 : 12, b ? 14 : 20, 3, 1);
        },
        noc(g) { S.dawne.ciemne(g, { r: 0 }); [[5, 3, 1], [12, 7, 0], [17, 2, 0], [24, 5, 1], [31, 2, 0], [35, 7, 1], [28, 10, 0], [8, 11, 0]].forEach(q => { p(g, '7', q[0], q[1]); if (q[2]) [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(d => p(g, '5', q[0] + d[0], q[1] + d[1])); }); KRATA(g, true); },
        ruch: [licz('mrowki', 4, 640), cykl('je', [1, 900], [0, [3200, 6400]])],
        klik: { gasi: o => graj(o, [[{ zachod: 1 }, 420], [{ zachod: 2 }, 420], [{ zachod: 3 }, 420], [{ jest: false, oczy: 1 }, 3200], [{ jest: true, oczy: 0 }, 0]].concat(WSCHOD)), zapala: o => graj(o, WSCHOD) },
      });
    },
    balkony: { pusty: { przed(g, x, y, w, dol, o) { const s = o.s; const f = { wiosnaGolebie: W.gniazdo, wiosnaDywan: W.dywan }[o.typ]; if (f) f(g, x + 5, y - 21, s, s.jest === false); } } },      // scena maluje się za prętami, a gniazdo ma stać na poręczy
    glowna: {
      0: SWIETA ? 'wiosnaPisanki:0|1' : MAJOWKA ? 'wiosnaPiknik:0|1' : 'parasol:0|1',      // dziesiąte piętro żyje z kalendarzem, tak jak w grudniu, gdy stoi tam choinka
      5: 'wiosnaGolebie:1|1', 7: 'wiosnaOkna:0', 10: 'czeka:1|1 wiosnaRower:0',
    },
    boczna: { 1: 'teleskop:1', 8: 'wiosnaDywan:0' },      // teleskop przenosi się o piętro niżej, do lewej szyby
    czekaja: ['wiosnaPiknik', 'wiosnaOkna', 'wiosnaRower', 'wiosnaDywan', 'parasol'],      // kto z nich ma już swoje okno, ten nie czeka. Na telefonie nie ma lewej szyby ani lewego okna na parterze, a obok „tego salonu” zostaje ciemno, więc mycie okien, rower i dywan pokazują się właśnie tak
    winda: {
      naDol: { wiosnaKolarz: W.kolarz }, doGory: { wiosnaSadzonki: W.sadzonki },
    },
  };
});
