/* Jesień: to, co za oknem jest tylko od 23 września do 5 grudnia. Ulica, niebo i pogoda tej pory są w noce.js, a co można tu wpisać, mówi opis na górze pora.js. */
Pora.wpisz('jesien', function (N) {
  'use strict';
  const D = N.pora.data, naDynie = N.pora.nazwa === 'jesien' && D.getMonth() === 9 && D.getDate() > 23;      // dynię wycina się tylko od 24 do 31 października
  return {
    sceny(S) {
      const { scena, p, raster, obrazek, kontur, linia, sciana, cien, lampaWisi, wklej, licz, cykl, graj, dalej } = S;
      const wKolorach = (w, z) => obrazek(...w.map(r => [...r].map(c => z[c] || c).join(''))), stol = (g, y) => { p(g, 'g', 0, y, 40, 1); p(g, 'f', 0, y + 1, 40, 1); p(g, 'e', 0, y + 2, 40, 30 - y); p(g, 'd', 0, y + 4, 40, 1); }, blat = (g, y) => p(g, '#1b2848', 0, y, 40, 1);      // ten sam rysunek w innych kolorach, stół w świetle i jego krawędź po ciemku

      // ludziki z kasztanów i zapałek. Gdy zgaśnie światło, bawią się same, a przyłapane jeszcze chwilę skaczą
      const DZIECKO = kontur(obrazek('...aaaaaa...', '..aaaaaaaa..', '.aaaaaaaaaa.', '.aacccaaaaa.', '.acccccaaaa.', 'aaccccccaaa.', '.accccccaa..', '..cccccaa...', '....ccc.....', '..bbbbbbb...', '.bbbbbbbbb..', 'bbbbbbbbbbb.', 'bbbbbbbbbbb.', 'bbb.bbbbbbb.', '.bbbbbbbbbb.', '..bbbbbbbbbb'), -1, -1, 'h', 12);
      const LUDZIK = obrazek('..qon...', '..onnn..', '..nnnm..', 'I..nm..I', '.lqoonl.', '..onnnm.', '..nnnnm.', '..nnnmm.', '..l..l..', '..I..I..'), KON = obrazek('.......qon..', '.......onnnn', '........nnm.', 'l......lm...', '.lqoonnnn...', '..onnnnnm...', '..nnnnnmm...', '..nnnnmmm...', '..l.l..l.l..', '..I.I..I.I..'), KASZTANY = obrazek('....qo..6...', '..o.oo.565..', '.oonqo.5n56.', '56nooonn5qn5', '.6655556656.');
      scena('kasztany', {
        opis: 'ludziki z kasztanów', oczy: [[30, 13]], klatki: [{ ile: 2, reka: 0 }, { ile: 3, reka: 1 }, { psota: 1 }], start: { ile: 1 }, chwilowe: ['psota'],
        rysuj(g, s) {
          const n = s.ile === undefined ? 3 : s.ile, r = s.reka ? 1 : 0; sciana(g, ['k', 'j', 'h', 'g', 'f', 'e'], 14, 12, 33); cien(g, 15, 13, 28, .88); lampaWisi(g, 14, 1, 'p', 'q'); p(g, 'd', 1, 4, 7, 6); p(g, 'l', 2, 5, 5, 4); [[3, 6, 'q'], [5, 5, 't'], [4, 7, 'o'], [5, 7, '5']].forEach(q => p(g, q[2], q[0], q[1], 2, 1));      // na ścianie obrazek z liśćmi
          wklej(g, DZIECKO, 27, 9 + r); stol(g, 25); if (s.psota) { const h = s.psota === 2 ? 1 : 0; wklej(g, KON, 0, 15); wklej(g, LUDZIK, 1, 9 - h); wklej(g, LUDZIK, 12, 15 - 3 * h); wklej(g, LUDZIK, 20, 12 + 3 * h); return; }      // jeden wsiadł na konia, dwa skaczą
          [[KON, 0], [LUDZIK, 11], [LUDZIK, 18]].slice(0, n).forEach(([o, x]) => wklej(g, o, x, 15)); wklej(g, KASZTANY, 13, 25); const X = 25 - r, Y = 20 - r; linia(g, 'b', 30, 23, X + 2, Y + 1); linia(g, 'b', 30, 24, X + 2, Y + 2); p(g, 'c', X, Y, 3, 2); p(g, 'h', X, Y, 3, 1); if (n < 3) { p(g, 'o', X - 3, Y - 3, 3, 3); p(g, 'q', X - 3, Y - 3); p(g, 'l', X - 1, Y, 1, 2); }
        },
        noc(g) { S.dawne.ciemne(g, { r: 0 }); blat(g, 25); [[2, 15], [9, 12], [22, 14]].forEach(([x, y]) => { p(g, '0', x + 2, y, 4, 3); p(g, '0', x + 2, y + 4, 5, 4); [[0, 3], [7, 3], [2, 9], [5, 9]].forEach(q => p(g, 'n', x + q[0], y + q[1])); }); },      // widać tylko czerwone główki zapałek, i to już w innych miejscach
        ruch: [cykl('reka', [1, 420], [0, 760]), licz('ile', 4, 4200)],
        klik: { zapala: o => graj(o, [1, 2, 1, 2, 1, 2, 0].map(n => [{ psota: n }, 240])) },
      });

      // dynia tylko w ostatnim tygodniu października: wycina ją to samo dziecko, a pokrywka zastępuje czapkę. Po ciemku dynia się uśmiecha
      const POKRYWKA = obrazek('.....5....', '....55....', '....4.....', '..qqqppo..', '.qrqpqqpo.', 'qqqqpqqqpo', '.o.oo.oo.o'), CIEN_POKRYWKI = obrazek('....m.....', '....m.....', '..mmmmmm..', '.mnmmmmmm.', 'mnmmmmmmmm');
      const dynia = (g, x, y, K) => [6, 8, 9, 10, 11, 11, 11, 11, 11, 11, 11, 10, 10, 9, 8, 6].forEach((r, j) => { for (let i = -r; i <= r; i++) { const u = i / r, zebro = [-.82, -.48, -.12, .3, .66].some(v => Math.abs(u - v) < .5 / r); p(g, zebro || u > .72 ? K[2] : u < -.55 || j > 13 ? K[1] : u > -.05 && u < .55 && j < 4 ? K[3] : K[0], x + i, y + j); } });
      function buzia(g, x, y, n, k, brzeg) {         // ile już wycięte: jedno oko, drugie, nos, uśmiech z jednym zębem
        [x, x + 10].slice(0, n).forEach(X => { p(g, k, X + 1, y, 2, 1); p(g, k, X, y + 1, 4, 2); p(g, brzeg, X, y + 3, 4, 1); }); if (n > 2) { p(g, k, x + 6, y + 4, 2, 1); p(g, brzeg, x + 6, y + 5, 2, 1); }
        if (n > 3) [[x - 1, 6, 2, 2], [x + 13, 6, 2, 2], [x, 7, 8, 2], [x + 10, 7, 4, 2], [x + 2, 9, 10, 1], [x + 3, 10, 8, 1, brzeg]].forEach(q => p(g, q[4] || k, q[0], y + q[1], q[2], q[3]));
      }
      scena('jesienDynia', {
        opis: 'ostatni tydzień października', oczy: [[29, 15]], klatki: [{ ile: 4 }, { ile: 1, reka: 1 }], start: { ile: 4 }, chwilowe: ['plomien'],
        rysuj(g, s) {
          const n = Math.min(4, s.ile === undefined ? 4 : s.ile), r = s.reka ? 1 : 0; sciana(g, ['k', 'j', 'h', 'g', 'f', 'e'], 24, 8, 34); cien(g, 22, 12, 29, .88); lampaWisi(g, 25, 0, '3', '4'); wklej(g, DZIECKO, 27, 10 + r); wklej(g, POKRYWKA, 27, 5 + r); stol(g, 26);
          dynia(g, 12, 9, 'qpor'); p(g, 'n', 7, 9, 11, 1); p(g, 'm', 8, 8, 9, 1); buzia(g, 5, 13, n, 'm', 's'); [[23, 25, 'q'], [25, 26, 'r'], [22, 27, 'l'], [26, 28, 'l'], [2, 26, 'q'], [4, 27, 'l']].forEach(q => p(g, q[2], q[0], q[1], 2, 1));      // miąższ i pestki
          linia(g, 'b', 29, 22, 25, 19 - r); linia(g, 'b', 29, 23, 25, 20 - r); p(g, 'c', 23, 18 - r, 3, 3); p(g, 'h', 23, 18 - r, 3, 1); linia(g, 'D', 22, 17 - r, 20, 15 - r); p(g, 'l', 19, 14 - r, 2, 2);      // łyżką, nie nożem
        },
        noc(g, s) {
          S.dawne.ciemne(g, { r: 0 }); blat(g, 26); const f = s.plomien; if (f === 0) { dynia(g, 12, 9, '0000'); return; }
          for (let y = 5; y < 32; y++) for (let x = 0; x < 28; x++) { const a = 1 - Math.hypot(x - 12, (y - 18) * 1.1) / 17; if (a > 0 && raster(x, y, a * .8)) p(g, 'm', x, y); } dynia(g, 12, 9, ['n', 'm', 'm', f === 2 ? 'n' : 'o']); buzia(g, 5, 13, 4, f === 2 ? 't' : 'u', f === 2 ? 'p' : 'q'); wklej(g, CIEN_POKRYWKI, 27, 7);
        },
        ruch: [cykl('reka', [1, 420], [0, 760]), licz('ile', 7, 3400)],
        klik: { gasi: o => graj(o, [[{ jest: false, oczy: 0, plomien: 0 }, 700], [{ plomien: 1 }, 260], [{ plomien: 2 }, 120], [{ plomien: 1 }, 900], [{ oczy: 1 }, 700], [{ oczy: 0, plomien: 2 }, 130], [{ oczy: 1, plomien: 1 }, 900], [{ oczy: 0 }, 0]]) },      // najpierw ciemno, potem zapala się świeczka w środku
      });

      // grzyby schną na sznurkach przez cały pokój. Po ciemku świecą, bo niektóre grzyby naprawdę to robią, a gdy wraca światło, jeden spada i pasuje jak kapelusz
      const GRZYB = ['..223..', '.21223.', '2122334', '3333444', '.5kkj5.', '..kkj..', '..kkj..', '.kkkjj.'], BRAZOWY = wKolorach(GRZYB, { 1: 'q', 2: 'o', 3: 'n', 4: 'm', 5: 's', k: 'j', j: 'i' }), RUDY = wKolorach(GRZYB, { 1: 'r', 2: 'q', 3: 'p', 4: 'o', 5: 'h', k: 'j', j: 'i' }), SWIECI = wKolorach(GRZYB, { 1: 'l', 2: 'G', 3: 'F', 4: 'y', 5: 'w', k: 'y', j: 'x' });
      const GRZYBIARZ = kontur(obrazek('.....ccccc...', '...ccccccccc.', '..ccccccccccc', '..ccccccccccc', '..ccccccccccc', '..ccccccccccc', '.cccccccccccc', 'ccccccccccccc', '..DDDDccccccc', '.DDDDDDcccccc', 'DDD..DDccccc.', '...ccccccccc.', '....ccccccc..', '..bbbbbbbbb..', '.bbbbbbbbbbb.', 'bbbbbbbbbbbbb'), -1, -1, 'i', 15);
      const KAPELUSZ = obrazek('....qqqqq....', '..qrrqqqppp..', '.qrrqqqqpppp.', 'qqqqqqqpppppo', '.ooooooooooo.'), KOSZ = obrazek('...oo..qq...', '.qqonnqrqo..', '.qrqpnnqqpon', 'hhhhhhhhhhhh', 'gegegegegege', 'egegegegegeg', 'gegegegegege');
      const zwis = (x, a, b, h, w) => { const t = x / w; return Math.round(a + (b - a) * t + h * 4 * t * (1 - t)); }, GORNY = [[1, 0], [9, 1], [23, 0], [31, 1]], DOLNY = [[0, 1], [8, 0], [16, 1]];      // jak nisko wisi sznurek w punkcie x i gdzie są na nim grzyby
      const sznurek = (g, L, a, b, h, w, dx, noca) => { for (let x = 0; x <= w; x++) p(g, noca ? 'x' : 'c', x, zwis(x, a, b, h, w)); L.forEach(([x, rudy], i) => wklej(g, noca ? SWIECI : rudy ? RUDY : BRAZOWY, x + (i % 2 ? dx : 0), zwis(x + 3, a, b, h, w) - 1)); };
      scena('jesienGrzyby', {
        opis: 'grzyby na zimę', oczy: [[28, 16]], klatki: [{ ile: 2 }, { ile: 3, wiatr: 1 }, { ile: 1, reka: 1 }, { ile: 2, kapelusz: 2 }], start: { ile: 2 }, chwilowe: ['kapelusz'],
        rysuj(g, s) {
          const n = s.ile === undefined ? 3 : s.ile, w = s.wiatr ? 1 : 0, r = s.reka ? 1 : 0, k = s.kapelusz; sciana(g, ['j', 'i', 'h', 'g', 'f', 'e'], 24, 11, 32); cien(g, 23, 12, 29, .86); lampaWisi(g, 19, 0, '3', '4');
          sznurek(g, k ? GORNY.slice(0, 3) : GORNY, 4, 4, 2, 39, w); wklej(g, GRZYBIARZ, 26, 11); stol(g, 26); sznurek(g, DOLNY.slice(0, n), 13, 20, 1, 21, w);
          p(g, 'i', 30, 13, 3, 1); p(g, 'h', 29, 14, 1, 2); linia(g, 'b', 29, 25, 24, 23 - r); linia(g, 'b', 29, 24, 24, 22 - r); p(g, 'c', 21, 21 - r, 4, 3); p(g, 'h', 21, 21 - r, 4, 1); linia(g, 'l', 21, 19 - r, 23, 17 - r); wklej(g, KOSZ, 28, 25); if (k === 1) wklej(g, RUDY, 29, 5); if (k === 2) { wklej(g, KAPELUSZ, 26, 9); p(g, 'l', 29, 16, 2, 2); p(g, '0', 29, 16); }
        },
        noc(g, s) { S.dawne.ciemne(g, { r: 0 }); blat(g, 26); sznurek(g, GORNY, 4, 4, 2, 39, 0, 1); sznurek(g, DOLNY.slice(0, s.ile === undefined ? 3 : s.ile), 13, 20, 1, 21, 0, 1); },
        ruch: [cykl('reka', [1, 360], [0, 1100]), licz('ile', 4, 5200), cykl('wiatr', [1, 240], [0, 240], [1, 240], [0, [4200, 9000]])],
        klik: { zapala: o => graj(o, [[{ kapelusz: 0 }, 460], [{ kapelusz: 1 }, 90], [{ kapelusz: 2 }, 2600], [{ kapelusz: 0 }, 0]]) },
      });

      // zaczęli grzać: kaloryfer zamiast ogniska i kiełbaska na patyku. Klik zakręca ogrzewanie, ale tylko na chwilę
      const PRZY_OGNIU = kontur(obrazek('.....ll..........', '....llll.........', '....tttttt.......', '...tuuuuttt......', '..ttuttuttuts....', '..tuttuttutts....', '..kkkkkkkkkk.....', '..ccccccccc......', '..cccccccccc.....', '..cccccccccc.....', '...cccccccc......', '....cccccc.......', '..HHHHHHHHH......', '.HHHHHHHHHHbb....', 'jjHHHHHHHHbbbbb..', 'HHjjHHHHHHHbbbbcc', 'HHHHjjHHHHHH..bcc', 'jjHHHHjjHHHHbb...', 'HHjjHHHHHHHHbbbb.', 'HHHHjjHHHHHHbbbbb'), 1, -1, 'r', 12), KIELBASKA = [obrazek('.oqqqqqqqqo.', 'oqqpmqpmqppo', 'oppmppmppmpo', 'oppppppppppo', '.oooooooooo.'), obrazek('.oqqqqqqqqo.', 'opqmpqmpqmpo', 'opmppmppmppo', 'oppppppppppo', '.oooooooooo.')];
      const zeberka = (g, K) => { p(g, K[2], 18, 17, 20, 2); p(g, K[2], 18, 24, 20, 2); for (let i = 0; i < 5; i++) { const x = 18 + i * 4; p(g, K[1], x, 14, 3, 14); p(g, K[0], x, 15, 1, 12); p(g, K[2], x + 2, 15, 1, 13); p(g, K[3], x + 3, 15, 1, 2); p(g, K[3], x + 3, 19, 1, 5); p(g, K[3], x + 3, 26, 1, 2); } };
      scena('jesienKaloryfer', {
        opis: 'zaczęli grzać', oczy: [[6, 16]], klatki: [{ zar: 0 }, { zar: 1, obrot: 1 }, { zimny: 1 }], chwilowe: ['zimny'],
        rysuj(g, s) {
          const z = s.zimny, f = s.zar || 0, o = s.obrot ? 1 : 0, y = z ? 2 : 0, d = z === 2 ? 1 : 0; sciana(g, z ? ['h', 'g', 'f', 'e', 'd'] : ['r', 'h', 'g', 'f', 'e', 'd'], 24, 16, 36); S.podloga(g, 28); cien(g, 20, 16, 32, .86);
          zeberka(g, z ? 'zyxw' : 'jihn'); [19, 35].forEach(x => p(g, 'b', x, 28, 1, 2)); p(g, 'C', 37, 25, 3, 1); p(g, z ? 'x' : 'I', 38, 23, 2, 2); if (!z) for (let x = 17; x < 39; x++) if (raster(x, 29, .5)) p(g, 'n', x, 29);      // zawór i ciepło na podłodze
          if (!z) [[19, 0], [37, 3]].forEach(([x, k]) => { for (let j = 0; j < 7; j++) if ((j + k + f) % 6 < 4) p(g, j < 4 ? 'q' : 'p', x + (j + f >> 1 & 1), 12 - j); });      // gorące powietrze
          linia(g, 'b', 16 + d, 22, 24 + d, 9 + y); linia(g, 'e', 15 + d, 22, 23 + d, 9 + y); wklej(g, PRZY_OGNIU, d, 9); wklej(g, KIELBASKA[o], 22 + d, 6 + y);
          if (z) { [[24, 3], [28, 4], [32, 2]].forEach(q => p(g, 'z', q[0] + d, 13, 1, q[1])); p(g, 'D', 13, 17, 3, 1); p(g, 'D', 15, 16, 3, 1); }      // na zimnym kiełbaska ma sople i widać oddech
        },
        noc(g) { S.dawne.ciemne(g, { r: 0 }); for (let x = 16; x < 40; x++) for (let y = 28; y < 31; y++) if (raster(x, y, .7 - (y - 28) * .2)) p(g, 'n', x, y); zeberka(g, 'pona'); },      // żebra trzymają ciepło
        ruch: [licz('zar', 6, 260), cykl('obrot', [1, 1600], [0, 2600])],
        klik: { gasi: o => graj(o, [[1, 560], [2, 130], [1, 130], [2, 130], [1, 520], [2, 130], [1, 130], [2, 130], [1, 420], [0, 0]].map(([n, ms]) => [{ zimny: n }, ms])) },
      });
      // pierwszy sweter jamnika. Pies jest długi, więc robota też. Gdy ktoś pstryknie, sweter ląduje na głowie
      const PIES = ['.......bbbbb........................', '......bbbbbbb.......................', '....bblbbbbbbb......................', '.bbbbbbbbddbbb......................', '0bbbbbbbdddcbb......................', '0bbbbbbbdddcbb......................', '..bbbbbbdddcbbbbbbbbbbbbbbbbbbbbbb..', '......bbdddcbbbbbbbbbbbbbbbbbbbbbbb.', '........ddcbbbbbbbbbbbbbbbbbbbbbbbbb', '.........bbbbbbbbbbbbbbbbbbbbbbbbbbb', '.........bbbbbbbbbbbbbbbbbbbbbbbbbbb', '.........bbbbbbbbbbbbbbbbbbbbbbbbbbb', '..........bbbbbbbbbbbbbbbbbbbbbbbbbb', '...........bbbbbbbb.......bbbbbbbbbb', '...........bbb.bbb.........bbb.bbbb.', '...........bbb.bbb.........bbb..bbb.', '..........bbb.bbb.........bbb..bbb..', '..........ccc.ccc.........ccc..ccc..'];
      const JAMNIK = kontur(wKolorach(PIES, { b: 'n', d: 'a', c: 'm' }), 0, -1, 'p'), CIEN_PSA = wKolorach(PIES, { b: '0', c: '0', d: '0', l: '0' }), DZIERGA = kontur(obrazek('....aaaa...', '...aaaaaa..', '..aaccccaa.', '..accccccaa', '..acccccca.', '...ccccc.a.', '....ccc....', '..bbbbbbb..', '.bbbbbbbbb.', 'bbbbbbbbbbb', 'bbbbbbbbbbb', 'bbbbbbbbbbb', 'bbbbbbbbbbb', 'bbbbbbbbbbb'), -1, -1, 'h', 10);
      const SWETRY = ['5kt4', 'xkqw', 'tbts'], wPaski = x => [0, 0, 1, 2, 1, 0][x % 6], KLEBKI = SWETRY.map(k => wKolorach(['.112.', '11221', '12211', '22113', '.133.'], { 1: k[0], 2: k[1], 3: k[3] }));      // każdy kolejny sweter jest inny: podstawa, pasek, środek paska, cień. Trzeci to pszczoła
      scena('jesienJamnik', {
        opis: 'pierwszy sweter', oczy: [[4, 11, 'u'], [26, 8]], klatki: [{ rzedy: 3 }, { rzedy: 5, kolor: 1, ogon: 1, druty: 1 }, { rzedy: 1, kolor: 2 }, { naGlowie: 1 }], start: { rzedy: 3 }, chwilowe: ['naGlowie'],
        rysuj(g, s) {
          const n = Math.min(5, s.rzedy === undefined ? 4 : s.rzedy), j = (s.kolor || 0) % 3, k = SWETRY[j], o = s.ogon ? 1 : 0, d = s.druty ? 1 : 0, G = s.naGlowie, u = G === 2 ? 1 : 0, X = 15 + n * 3; sciana(g, ['k', 'j', 'i', 'g', 'f', 'e'], 19, 7, 33); cien(g, 19, 11, 29, .9); lampaWisi(g, 19, 0, 'p', 'q');
          wklej(g, DZIERGA, G ? 20 : X - 3, 4); [[34, 16], [35, 15], [36, 14 - o], [36 + o, 12 - o], [37 + o, 10 - o], [37 + 2 * o, 9 - o]].forEach(q => p(g, 'n', q[0], q[1], 2, 2)); [[36, 13 - o], [36 + o, 11 - o], [37 + o, 9 - o]].forEach(q => p(g, 'p', q[0], q[1])); wklej(g, JAMNIK, 0, 8); stol(g, 26); wklej(g, KLEBKI[j], 2, 21); p(g, k[0], 6, 25, 4, 1);
          if (G) { [[12, 14], [11, 14], [11, 15], [10, 15], [9, 16], [8, 16], [7, 17], [7, 17], [7, 18], [7, 18], [8, 19], [9, 19], [11, 18]].forEach(([a, b], i) => { p(g, k[wPaski(i + 2)], 2 + i, a - u, 1, b - a + u); p(g, k[3], 2 + i, b - 1); }); p(g, k[2], 2, 11 - u, 1, 4); return; }      // wystaje sam nos
          for (let x = 11; x < X; x++) { const c = wPaski(x - 11), y = x < 13 ? 15 : 14; p(g, k[c], x, y, 1, 21 - y); p(g, k[c || 3], x, 21); } p(g, k[0], 9, 14, 4, 6); p(g, k[3], 12, 14, 1, 6); p(g, k[1], 9, 16, 3, 1); p(g, k[0], 11, 21, 7, 2); [11, 15].forEach(x => p(g, k[2], x, 23, 3, 1));      // golf i dwa krótkie rękawy
          linia(g, 'l', X - 3, 9 + d, X + 1, 15); linia(g, 'l', X + 3, 10 - d, X - 1, 15); [X - 4, X + 2].forEach(x => { p(g, 'c', x, 12, 3, 3); p(g, 'h', x, 12, 3, 1); });
        },
        noc(g, s) { S.dawne.ciemne(g, { r: 0 }); blat(g, 26); wklej(g, CIEN_PSA, 0, 8); p(g, '0', 36, 11, 2, 5); p(g, '0', 37, 9, 2, 3); },
        ruch: [cykl('ogon', [1, 130], [0, 130], [1, 130], [0, 130], [1, 130], [0, 130], [1, 130], [0, [1400, 3200]]), licz('druty', 2, 420), L => { const s = L[0].s; dalej(s, 'rzedy', 9); if (!s.rzedy) dalej(s, 'kolor', 3); return 3200; }],      // gotowy sweter chwilę się podoba, a potem zaczyna się następny
        klik: { gasi: o => graj(o, [1, 1, 2, 1, 2, 1, 1, 1, 2, 1, 2, 1, 0].map((n, i) => [{ naGlowie: n, ogon: n ? i % 2 : 0 }, 200])) },
      });

      // katar: koc po brodę, nogi w misce, a w całym pokoju kolorowy jest tylko nos. Porządne kichnięcie idzie prosto w lampę i gasi światło
      const GLOWA = kontur(obrazek('...a..a.a...', '..aaaaaaaa..', '.aaaaaaaaaa.', 'aaaaaaaaaaa.', '.aaaaaaccccc', '.aaaaacccccc', '..aaaacccccc', '..aaaacccccc', '..aaaccccccc', '...accccccc.', '....ccccccc.', '....ccccc...'), -1, -1, 'h', 9);
      scena('jesienKatar', {
        opis: 'katar', oczy: [[9, 8, 'l', 5, 1]], klatki: [{ para: 0 }, { para: 1 }, { psik: 1 }, { psik: 2 }], chwilowe: ['psik'],
        rysuj(g, s) {
          const f = s.para || 0, k = s.psik || 0, X = [6, 4, 9][k], Y = [4, 3, 6][k], u = k === 2 ? 1 : 0; sciana(g, ['k', 'j', 'i', 'g', 'f', 'e'], 28, 10, 35); S.podloga(g, 28); cien(g, 24, 12, 31, .85);
          p(g, 'e', 27, 20, 13, 1); p(g, 'c', 27, 21, 13, 1); p(g, 'b', 28, 22, 1, 7); p(g, 'b', 37, 22, 1, 7); p(g, 'j', 32 + u, 7, 5, 1); p(g, 'k', 31 + u, 8, 7, 4); p(g, 'l', 30 + u, 12, 9, 1); p(g, 'b', 34, 13, 1, 6); p(g, 'b', 32, 19, 5, 1); p(g, 'n', 28, 16, 3, 4); p(g, 'o', 28, 16, 3, 1); p(g, 'n', 27, 17, 1, 2);
          p(g, 'c', 1, 12, 3, 17); p(g, 'g', 1, 12, 3, 1);      // oparcie krzesła
          for (let y = 15; y < 26; y++) { const w = Math.round(5 + (y - 15) * .5); for (let x = 12 - w; x < 12 + w; x++) { const v = x % 5 === 2, h = y % 5 === 3; p(g, v && h ? '6' : v || h ? '4' : x > 9 + w ? '3' : '2', x, y); } p(g, '5', 12 + w, y); } for (let x = 2; x < 23; x += 2) p(g, '4', x, 26);
          wklej(g, GLOWA, X, Y); p(g, 'I', X + 11, Y + 5, 3, 2); p(g, 'E', X + 11, Y + 5, 1, 1);
          if (k < 2) { linia(g, 'l', X + 10, Y + 9, X + 14, Y + 10); p(g, 'I', X + 15, Y + 10); } else { linia(g, 'l', 22, 5, 25, 2); p(g, 'I', 26, 1); [[24, 10, 28, 8], [25, 13, 29, 13], [24, 16, 27, 18]].forEach(q => linia(g, 'l', ...q)); }      // termometr też wylatuje
          [8, 15].forEach(x => { p(g, 'f', x, 25, 3, 4); p(g, 'h', x + 2, 25, 1, 4); }); p(g, 'B', 4, 27, 18, 4); p(g, 'D', 3, 27, 20, 1); p(g, 'C', 5, 28, 13, 1); p(g, 'A', 5, 30, 16, 1); [2, 23].forEach(x => p(g, 'C', x, 28, 1, 2));
          [[2, 25, 0], [24, 24, 2]].forEach(([x, y, q]) => { const t = (f + q) % 4; for (let j = 0; j < 7 - t; j++) p(g, j > 4 - t ? 'C' : 'D', x + [0, 1, 1, 0, -1, -1, 0][(j + t) % 7], y - j - t); }); [[30, 29, 3, 2], [35, 30, 2, 1], [27, 30, 2, 1]].forEach(q => p(g, 'l', ...q)); p(g, 'D', 31, 30, 2, 1);      // para i chusteczki
        },
        noc(g) { S.dawne.ciemne(g, { r: 0 }); for (let y = 8; y < 17; y++) for (let x = 11; x < 19; x++) if (raster(x, y, 1 - Math.hypot(x - 15, y - 12) / 5)) p(g, 'm', x, y); p(g, 'I', 14, 11, 3, 2); p(g, 'E', 14, 11); },
        ruch: [licz('para', 4, 360), cykl('psik', [0, [7000, 12000]], [1, 900], [2, 260])],
        klik: { gasi: o => graj(o, [[{ psik: 1 }, 800], [{ psik: 2 }, 260], [{ psik: 0, jest: false, oczy: 0 }, 620], [{ oczy: 1 }, 640], [{ oczy: 0 }, 120], [{ oczy: 1 }, 460], [{ oczy: 0 }, 0]]) },
      });

      // latawiec naprawiany na stole: na dziurze łatka, a ogon już ktoś sobie znalazł. Wystarczy przeciąg i kot wisi pod sufitem
      const latawiec = (g, x, y, skos) => { const X = j => x + Math.round(j * skos), a = X(-5) - 5; for (let j = -11; j <= 11; j++) { const w = Math.round(9 * (1 - Math.abs(j) / 11)); p(g, j < 0 ? 'I' : 'x', X(j) - w, y + j, w, 1); p(g, j < 0 ? 't' : 'F', X(j) + 1, y + j, w, 1); p(g, 'b', X(j), y + j); } p(g, 'b', x - 9, y, 19, 1); linia(g, 'l', a, y - 6, a + 3, y - 3); linia(g, 'l', a + 3, y - 6, a, y - 3); };
      const kokardki = (g, L) => L.forEach(([x, y, k], i) => { const q = L[i + 1]; if (q) linia(g, 'l', x, y, q[0], q[1]); if (k) { p(g, k, x - 2, y - 1, 2, 3); p(g, k, x + 1, y - 1, 2, 3); p(g, 'l', x, y); } });
      const KICIA = [0, 1].map(l => obrazek('.....C.C.', '.....DDD.', '....CuCuC', '....CCEC.', l ? '...BCC.CC' : '...BCC...', l ? '..CCCC...' : '..CCCCC..', '.BCCBC.C.', 'BCCBCC.C.', 'CCBCCC.D.', 'CCC.CD.D.')), WISI = obrazek('..D.D..', '..C.C..', '.CC.CC.', '.CDDDC.', '.CuCuC.', '.CCECC.', '..BCB..', '..CCC..', '..BCB..', '..CCC..', '.CCCCC.', '.C...C.', '.D...CC');
      const W_GORE = kontur(obrazek('...........b', '..........bb', '...aaaaaabb.', '..aaaaaaabb.', '.aacccaaabb.', '.acccccabb..', 'aaccccccbb..', '.accccccbb..', '..cccccbbb..', '....cccbb...', '..bbbbbbb...', '.bbbbbbbbb..', 'bbbbbbbbbbb.', 'bbb.bbbbbbb.', '.bb.bbbbbbb.', '..bbbbbbbbb.'), -1, -1, 'h', 12);
      scena('jesienLatawiec', {
        opis: 'łatka na latawcu', oczy: [[29, 16], [5, 20, 'u']], klatki: [{ lapa: 0 }, { lapa: 1, reka: 1 }, { lot: 1 }, { lot: 2 }], chwilowe: ['lot'],
        rysuj(g, s) {
          const l = s.lapa ? 1 : 0, r = s.reka ? 1 : 0, f = s.lot || 0; sciana(g, ['k', 'j', 'h', 'g', 'f', 'e'], 26, 9, 31); cien(g, 25, 11, 28, .92); lampaWisi(g, 32, 0, 'n', 'o'); p(g, 'g', 0, 28, 40, 1); p(g, 'f', 0, 29, 40, 1); p(g, 'e', 0, 30, 40, 2);
          if (f) { const x = [0, 16, 14, 16][f], y = f === 1 ? 9 : 5, k = [0, .1, -.25, .25][f], X = x + Math.round(11 * k); wklej(g, W_GORE, 27, 12); linia(g, 'l', 38, 12, x, y); latawiec(g, x, y, k); kokardki(g, [[X, y + 11], [X + Math.sign(k), y + 13, 'q'], [X, y + 16]]); wklej(g, WISI, X - 3 + (f - 2) * (f > 1 ? 2 : 0), y + 14); [[1, 5, 5], [3, 11, 4], [0, 17, 5]].forEach(q => p(g, 'D', q[0] + f, q[1], q[2], 1)); return; }      // przeciąg
          latawiec(g, 16, 16, 0); wklej(g, DZIECKO, 27, 12 + r); linia(g, 'b', 29, 24, 25, 19 + r); linia(g, 'b', 29, 25, 25, 20 + r); p(g, 'c', 23, 17 + r, 3, 3); p(g, 'h', 23, 17 + r, 3, 1); kokardki(g, [[16, 27], [13, 29, 'q'], [9, 26 - l, 'E'], [5, 30]]); wklej(g, KICIA[l], 0, 18);
        },
        ruch: [cykl('lapa', [1, 200], [0, 260], [1, 200], [0, [1800, 4200]]), cykl('reka', [1, 520], [0, 900])],
        klik: { gasi: o => graj(o, [[{ lot: 1 }, 160], [{ lot: 2 }, 420], [{ lot: 3 }, 420], [{ lot: 2 }, 420], [{ lot: 3 }, 420], [{ lot: 1 }, 160], [{ lot: 0 }, 0]]) },
      });
    },
    // kto gdzie mieszka. Na dziesiątym zamiast teleskopu jest dziecko: ludziki z kasztanów, a od 24 do 31 października dynia. Teleskop przenosi się o piętro niżej, do lewej szyby
    glowna: { 0: (naDynie ? 'jesienDynia' : 'kasztany') + ':0|1', 5: 'jesienGrzyby:1|1', 7: 'jesienKaloryfer:0', 10: 'czeka:1|1 jesienKatar:0' },
    boczna: { 1: 'teleskop:1', 8: 'jesienJamnik:0' },
    czekaja: ['jesienLatawiec', 'jesienJamnik', 'jesienKaloryfer', 'jesienKatar'],      // latawiec jest w pierwszym ciemnym oknie, w którym ktoś zapali światło. Reszta czeka tylko tam, gdzie nie mieści się na stałe, np. na telefonie
    winda: {                                     // ci sami, co w oknach: dziecko jedzie puścić latawiec, a grzybiarz wraca z lasu z borowikiem prawie tak dużym jak on
      naDol: { jesienLatawiec: [
        N.obrazek('.......b....', '......Ibt...', '.....IIbtt..', '....IIIbttt.', '...bbbbbbbbb', '....xxxbFFF.', '.....xxbFF..', '.aaa..xbF...', 'aaaaa..b....', 'aiiaa..i....', '.iii..44....', '.444444.....', '444444..l...', '444444.qlq..', '.44444..l...', '.44444..ElE.', '.bb.bb..l...', '.bb.bb......', '.II.II......'),
        N.obrazek('.......b....', '......Ibt...', '.....IIbtt..', '....IIIbttt.', '...bbbbbbbbb', '....xxxbFFF.', '.....xxbFF..', '.aaa..xbF...', 'aaaaa..b....', 'aiiaa..i....', '.iii..44....', '.444444.....', '444444...l..', '444444..qlq.', '.44444..l...', '.44444.ElE..', '.bb.bb..l...', '.bb.bb......', '.II.II......')] },
      doGory: { jesienGrzybiarz: [
        N.obrazek('...444......', '..4444I.....', '.4444444....', '..iiic..oo..', '.iiiic.oqoo.', '.DDDi.oqoooo', '..www.ooonnn', '.wwwwwnnnnnm', 'wwwwww.jkkj.', 'wwwwxw.jkkj.', 'wwwxiiiikkj.', 'wwwwww.jkkj.', '.wwwwiiikkj.', '.wwwww.jkkj.', '.wwww.jkkkkj', '.55.55.jkkj.', '.55.55......', '.55.55......', '.555555.....'),
        N.obrazek('...444......', '..4444I.oo..', '.4444444qoo.', '..iiicoqoooo', '.iiiicooonnn', '.DDDi.nnnnnm', '..www..jkkj.', '.wwwww.jkkj.', 'wwwwww.jkkj.', 'wwwwxiiikkj.', 'wwwxww.jkkj.', 'wwwwwiiikkj.', '.wwwww.jkkkj', '.wwwww.jkkj.', '.wwww.......', '.55.55......', '.55.55......', '.55.55......', '.555555.....')] },
    },
  };
});
