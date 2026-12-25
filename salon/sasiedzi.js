/* Sąsiedzi naprzeciwko: kto mieszka w zwykłych oknach bloku, co robi wieczorem i co łączy go z innym oknem.
   Blok, okna projektów i przewijanie są w naprzeciwko.js. Ten plik wczytuje się przed nim, a naprzeciwko.js woła Sasiedzi(N) raz, na starcie. Bez tego pliku zostają prostsze sceny stamtąd.
   Tutaj mieszkają ci, którzy są przez cały rok i w święta. Sąsiedzi wiosny, lata, jesieni i zimy są w plikach publikacja/pora-<nazwa>.js i podmieniają wybrane piętra (opis na górze pora.js).
   Wszystkie sceny naraz, w powiększeniu i w ruchu: nowa/narzedzia/plansza-sasiadow.html (na dwuklik).

   ZASADA. Jedna mała lampa, ciemne kształty z cienką krawędzią światła i jedna kolorowa rzecz, która opowiada resztę. Żadne okno sąsiada nie jest jaśniejsze od okien projektów.

   NOWA SCENA. scena('nazwa', { rysuj(g, s), ... }) na polu 40 x 32 piksele, a potem wpis w GLOWNA albo BOCZNA (kto mieszka na którym piętrze) lub w CZEKAJA (kto zapala światło w ciemnych oknach).
     oczy       [[x, y, kolor, odstęp, duże]]: co przez chwilę widać po zgaszeniu światła
     swiatlo    kolory poświaty na ścianie, jeśli inne niż ciepłe
     noc(g, s)  co widać po ciemku, jeśli coś innego niż pusty pokój
     klatki     stany do podglądu na planszy
   Stan okna, czyli s, zmieniają „zadania” (co się rusza samo i jak często) i KLIK (co robi po pstryknięciu). Okno maluje się od nowa samo, gdy stan się zmieni; s.jest === false znaczy, że światło zgasło. */
window.Sasiedzi = function (N) {
  'use strict';
  const { p, kolo, blask, raster, obrazek, K, OW, OH } = N;

  // ------------------------------------------------------------ pędzle
  const linia = (g, k, a, b, c, d) => { const n = Math.max(Math.abs(c - a), Math.abs(d - b)) || 1; for (let i = 0; i <= n; i++) p(g, k, Math.round(a + (c - a) * i / n), Math.round(b + (d - b) * i / n)); }, wklej = (g, s, x, y) => g.drawImage(s, x, y);
  const SLABIEJ = { k: 'j', j: 'i', i: 'h' }, sciana = (g, kol, x, y, r) => blask(g, x, y, r || 34, kol.map(k => SLABIEJ[k] || k)), cien = (g, x, y, r, sila, zimno) => N.mrok(g, [x, y, r * .9, sila], 40, zimno);      // ściana w świetle lampy i mrok w kątach. Żarówki są tu słabsze niż w oknach projektów
  function kontur(s, dx, dy, k, tylko) {         // ciemny kształt z cienką krawędzią światła od strony lampy, żeby odcinał się także od ciemnego kąta. tylko: ile górnych wierszy ma tę krawędź
    const w = s.width, h = s.height, c = document.createElement('canvas'), g = c.getContext('2d'), d = s.getContext('2d').getImageData(0, 0, w, h).data, jest = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0, ciemny = i => d[i] + d[i + 1] + d[i + 2] < 190; c.width = w; c.height = h; g.drawImage(s, 0, 0);
    for (let y = 0; y < Math.min(h, tylko || h); y++) for (let x = 0; x < w; x++) if (jest(x, y) && ciemny((y * w + x) * 4) && (dx && !jest(x + dx, y) || dy && !jest(x, y + dy))) p(g, k, x, y); return c;
  }
  const lampaStoi = (g, x, y, dol) => { p(g, 'b', x, y + 5, 1, dol - y - 5); p(g, 'b', x - 2, dol, 5, 1); p(g, 'j', x - 2, y, 5, 1); p(g, 'k', x - 3, y + 1, 7, 3); p(g, 'l', x - 4, y + 4, 9, 1); };
  const lampaWisi = (g, x, y, k, k2) => { p(g, 'b', x, 0, 1, y); p(g, k2, x - 2, y, 5, 1); p(g, k, x - 4, y + 1, 9, 1); p(g, k, x - 5, y + 2, 11, 1); p(g, 'l', x - 4, y + 3, 9, 1); };
  const rameczka = (g, x, y, w, h, k, k2) => { p(g, 'd', x, y, w, h); p(g, k, x + 1, y + 1, w - 2, h - 2); if (k2) p(g, k2, x + 1, y + h - 3, w - 2, 2); }, podloga = (g, y) => { p(g, 'c', 0, y, 40, 32 - y); p(g, 'd', 0, y, 40, 1); };

  const nutka = (g, k, x, y) => { p(g, k, x, y + 3, 2, 2); p(g, k, x + 1, y, 1, 4); p(g, k, x + 2, y, 1, 1); p(g, k, x + 3, y + 1); };

  const SC = {}, scena = (n, o) => { SC[n] = o; };

  // ------------------------------------------------------------ sceny
  const BABCIA = kontur(obrazek(
    '.....DDDDD......',
    '..BCCCCCCCD.....',
    '.BCCBCCCCCCc....',
    '.BCBCCCCCccc....',
    '..BBCCCCccccc...',
    '....BCCbzbzcc...',
    '.....BCccccc....',
    '......Bccccc....',
    '......bccc......',
    '....bbbbbbb.....',
    '...bbbbbbbbb....',
    '..bbbbbbbbbbb...',
    '..bbbbbbbbbbbb..',
    '..bbbbbbbbbbbbc.',
    '..bbbbbbbbbbbcc.',
    '..bbbbbbbbbbbc..',
    '..bbbbbbbbb.....'), 0, -1, 'e');
  const KOTEK = [['.b.b......', '.bbb......', 'bubub.....', 'bbbbb....b', '.bbbbb...b', '..bbbbb..b', 'bbbbbbbb.b', '..bbbbbbbb', '..bbbbbbb.', '..b.bbbbb.', '..b.bbbbb.'], ['.b.b......', '.bbb.....b', 'bubub....b', 'bbbbb....b', 'b.bbbb...b', 'b.bbbbb..b', '.bbbbbbb.b', '..bbbbbbb.', '..bbbbbbb.', '..b.bbbbb.', '..b.bbbbb.']].map(w => kontur(obrazek(...w.map(r => r.replace(/b/g, 'A'))), -1, -1, 'C'));
  const pasy = (g, x, y0, y1, w, faza) => { for (let y = y0; y < y1; y++) { const c = Math.floor((y - faza + 60) / 3) % 2; p(g, c ? 'I' : 'k', x, y, w, 1); p(g, c ? 'H' : 'D', x + w - 1, y, 1, 1); } };
  scena('babcia', {                              // robi na drutach szalik, a kot ciągnie kłębek
    oczy: [[12, 11], [32, 20, 'u']], klatki: [{ druty: 0, klebek: 0 }, { druty: 1, klebek: 1 }, { druty: 0, klebek: 2 }],
    rysuj(g, s) {
      const d = s.druty || 0, k = s.klebek || 0;
      sciana(g, ['k', 'j', 'h', 'g', 'f', 'e'], 12, 7, 38); podloga(g, 28); cien(g, 16, 13, 32, .8); lampaStoi(g, 5, 1, 28);
      p(g, '2', 2, 9, 9, 19); p(g, '3', 2, 8, 9, 1); p(g, '4', 2, 9, 1, 14); p(g, '3', 5, 10, 1, 9); p(g, '3', 8, 10, 1, 9); p(g, 'b', 3, 28, 2, 1);
      wklej(g, BABCIA, 6, 5); p(g, 'c', 8, 21, 13, 7); [10, 14, 18].forEach(x => p(g, 'b', x, 21, 1, 7)); p(g, 'd', 8, 21, 13, 1); p(g, 'H', 19, 27, 4, 2);
      p(g, '4', 4, 19, 10, 1); p(g, '3', 4, 20, 10, 2); p(g, '2', 4, 22, 9, 6);
      linia(g, 'I', 20, 20, 21, 30); linia(g, 'I', 21, 30, 29, 30); pasy(g, 22, 19, 32, 5, d); p(g, 'l', 21, 18, 7, 1); linia(g, 'l', 19, 19, 27 - d, 12 + d); linia(g, 'z', 26, 19, 18 + d, 12); p(g, 'd', 19, 18, 3, 2);
      kolo(g, 'I', 30 - k, 28, 2); p(g, 'q', 29 - k, 27); p(g, 'H', 31 - k, 29); p(g, 'H', 30 - k, 30); wklej(g, KOTEK[k ? 1 : 0], 31, 18);
    },
  });

  const PIES = kontur(obrazek(
    '......bbbbbbbbbb......',
    '....bbccccccccccbb....',
    '...bbccccccccccccbb...',
    '..abccccccccccccccba..',
    '.aabccllccccccllccbaa.',
    '.aaaccl0cccccc0lccaaa.',
    'aaaaccccccddccccccaaaa',
    'aaaaccccdd00ddccccaaaa',
    'aaaa.cccdd00ddccc.aaaa',
    'aaaa.ccddddddddcc.aaaa',
    '.aaa..cIIIIIIIIc..aaa.',
    '..a...cIddddddIc...a..',
    '......bIbbbbbbIb......',
    '.....bbIbbbbbbIbb.....',
    '....bbbIbbccbbIbbb....',
    '...bbbbIbccccbIbbbb...',
    '...bbbbbIccccIbbbbb...',
    '..bbbbbbbIIIIbbbbbbb..',
    '..bbbbbbbbttbbbbbbbb..',
    '..bbbbbbbbttbbbbbbbb..',
    '..bbbb.bbbbbbbb.bbbb..',
    '..bbbb.bbbbbbbb.bbbb..',
    '..bbbb.bbbbbbbb.bbbb..',
    '.bbbbb.bbbbbbbb.bbbbb.',
    '.bcbcb.bbbbbbbb.bcbcb.'), 1, -1, 'f', 19);
  scena('czeka', {                               // pies ze smyczą w pysku: czeka, aż ktoś z nim wyjdzie
    oczy: [[14, 11, 'l', 8, 1]], klatki: [{ ogon: 0 }, { ogon: 1 }, { hau: 1 }],
    rysuj(g, s) {
      sciana(g, ['k', 'j', 'h', 'g', 'f', 'e'], 26, 6, 34); p(g, 'e', 2, 2, 1, 30); p(g, 'e', 2, 2, 7, 1); p(g, 'd', 3, 3, 6, 29); p(g, 'c', 4, 5, 4, 10); p(g, 'c', 4, 17, 4, 12); p(g, 't', 8, 16);
      cien(g, 25, 9, 31, .84); p(g, 'b', 33, 2, 1, 2); p(g, 'q', 31, 4, 5, 1); p(g, 'p', 30, 5, 7, 2); p(g, 'l', 31, 7, 5, 1);
      const o = s.ogon ? 1 : 0; [[29, 27, 3, 3], [31 + o, 24, 3, 4], [32 + 2 * o, 20, 2, 5], [32 + 3 * o, 18, 2, 3]].forEach(q => p(g, 'b', ...q)); wklej(g, PIES, 9, 7 + (s.hau ? -1 : s.glowa ? 1 : 0)); if (s.hau) { p(g, 'n', 18, 17, 4, 2); [[5, 9, 8, 11], [4, 14, 7, 14], [35, 9, 32, 11], [36, 14, 33, 14]].forEach(q => linia(g, 'l', ...q)); }
    },
  });

  const MYSLI = kontur(obrazek(
    '...aaaaa......',
    '..aaaaaaa.....',
    '..aaaacccc....',
    '..aaaccccc....',
    '..aaacccccc...',
    '...acccccc....',
    '....cccc.cc...',
    '...bbbb.ccc...',
    '.bbbbbbbbcc...',
    'bbbbbbbbbbb...',
    'bbbbbbbbbbb...',
    'bbbbbbbbbbb...',
    'bbbbbbb.bbbb..',
    'bbbbbbbbbbbbb.',
    'bbbbbbbbbbbbbb',
    'bbbbbbbbb.....',
    'bbbbbbbbb.....',
    'bbbbbbbbb.....',
    'bbbbbbbbbb....',
    'bbbbbbbbbbb...',
    'bbbbbbbbbbb...',
    'bbb.....bbb...',
    'bbb.....bbb...',
    'bbb.....bbbb..'), 1, -1, 'g', 13);
  const RUSZA = kontur(obrazek(
    '.....aaaaa...',
    '....aaaaaaa..',
    '...ccccaaaaa.',
    '...cccccaaaaa',
    '..ccccccaa.aa',
    '...ccccca..aa',
    '....cccc....a',
    '.....bbbb....',
    '....bbbbbbb..',
    '...bbbbbbbbbb',
    '..bbbbbbbbbbb',
    '.bbb.bbbbbbbb',
    '.bb..bbbbbbbb',
    '.....bbbbbbbb',
    '....bbbbbbbbb',
    '....bbbbbbbbb',
    '....bbbbbbbbb',
    '....bbbbbbbbb',
    '...bbbbbbbbbb',
    '..bbbbbbbbbbb',
    '..bbbbbbbbbbb',
    '..bbb.....bbb',
    '..bbb.....bbb',
    '.bbbb.....bbb'), -1, -1, 'g', 13);
  scena('planszowka', {                          // dwoje nad planszą, jedno kombinuje, drugie już wie
    oczy: [[6, 11], [30, 11]], klatki: [{ ruch: 0 }, { ruch: 2 }, { wywrot: 1 }],
    rysuj(g, s) {
      const r = s.ruch || 0; sciana(g, ['k', 'j', 'i', 'g', 'f', 'e'], 20, 13, 30); cien(g, 20, 13, 25, .9); lampaWisi(g, 20, 3, '4', '5');
      [['H', 1, 4, 8], ['w', 1, 6, 7], ['3', 1, 2, 6]].forEach(q => p(g, q[0], q[1], q[2], q[3], 2)); p(g, 'd', 0, 8, 10, 1);
      wklej(g, MYSLI, 0, 8 + (r === 1 ? 1 : 0)); wklej(g, RUSZA, 27, 8);
      p(g, 'h', 11, 21, 19, 1); p(g, 'g', 10, 22, 21, 2); p(g, 'f', 9, 24, 23, 1); p(g, 'd', 9, 25, 23, 2); [11, 28].forEach(x => p(g, 'c', x, 27, 2, 5));
      if (s.wywrot) { for (let i = 0; i < 13; i++) { p(g, i % 2 ? 'l' : 'n', 11 + i, 19 - (i >> 1), 1, 2); p(g, i % 2 ? 'n' : 'l', 12 + i, 21 - (i >> 1), 1, 2); } [['I', 14, 9], ['x', 24, 12], ['u', 19, 8], ['5', 27, 17], ['I', 11, 14], ['x', 17, 12]].forEach(q => p(g, q[0], q[1], q[2], 2, 2)); [[9, 20, 12, 12], [30, 20, 27, 12]].forEach(q => { linia(g, 'b', ...q); linia(g, 'b', q[0] + 1, q[1], q[2] + 1, q[3]); p(g, 'c', q[2] - 1, q[3] - 2, 3, 3); }); return; }
      [[15, 21, 11], [14, 22, 13], [13, 23, 15]].forEach(([x, y, w], j) => { for (let i = 0; i < w; i++) p(g, (x + i + y) % 2 ? 'l' : 'n', x + i, y); }); [['I', 16, 20], ['x', 19, 21], ['u', 24, 22], ['5', 17, 22]].forEach(q => p(g, q[0], q[1], q[2] - 1, 1, 2));
      const a = [[24, 17], [22, 18], [21, 19]][r]; linia(g, 'b', 28, 19, a[0] + 1, a[1] + 1); linia(g, 'b', 28, 20, a[0] + 1, a[1] + 2); p(g, 'c', a[0], a[1], 2, 2); p(g, 'I', a[0] - 1, a[1] + (r > 1 ? 0 : 1), 1, 2); p(g, 'z', 11, 19, 2, 2);
    },
  });

  const GRAJEK = kontur(obrazek(
    '..........aaaa......',
    '.........aaaaaa.....',
    '.........aaaacccc...',
    '.........aaaccccc...',
    '.........aacccccc...',
    '..........aacccc....',
    '..........bbccc.....',
    '........bbbbbb......',
    '......bbbbbbbbbb....',
    '.....bbbbbbbbbbbb...',
    '....bbbbbbbbbbbbbb..',
    '...bbbbbbbbbbbbbbbb.',
    '...bbb..bbbbbbb.bbbb',
    '..bbbb..bbbbbbb..bbb',
    '..bbb...bbbbbbb.....',
    '...bbbb.bbbbbbb.....',
    '....bbb.bbbbbbb.....',
    '........bbbbbbb.....',
    '........bbbbbbb.....',
    '........bbbbbbb.....',
    '........bbbbbbbb....',
    '........bbb.bbbb....',
    '........bbb..bbb....',
    '........bbb..bbb....',
    '........bbb..bbb....',
    '........bbb..bbb....'), -1, -1, 'g', 16);
  const SKRZYPCE = obrazek('..rrrr...rrr.......', '.qqqqqq.qqqqq......', 'qqqqqqqqqqqqq......', 'qqoqqqqqoqqqqbbbb.e', 'qqqoqqqoqqqqqbbbbee', 'ppoppppppoppp...be.', '.pppppp.ppppp......', '..oooo...ooo.......');
  scena('skrzypce', {                            // ćwiczy wieczorami. Słychać to dwa piętra wyżej
    oczy: [[21, 11]], klatki: [{ smyk: 0 }, { smyk: 1 }, { smyk: 2 }],
    rysuj(g, s) {
      const m = [0, 2, 4][s.smyk || 0]; sciana(g, ['k', 'j', 'h', 'g', 'f', 'e'], 12, 7, 36); podloga(g, 29); cien(g, 13, 9, 30, .88);
      p(g, 'b', 5, 24, 1, 6); linia(g, 'b', 5, 29, 2, 31); linia(g, 'b', 5, 29, 8, 31); p(g, 'k', 1, 17, 9, 7); p(g, 'd', 1, 24, 9, 1); [18, 20, 22].forEach(y => { p(g, 'C', 2, y, 3, 1); p(g, 'C', 6, y, 3, 1); }); p(g, 'D', 5, 17, 1, 7);
      p(g, 'b', 12, 0, 1, 2); p(g, 'q', 10, 2, 5, 1); p(g, 'p', 9, 3, 7, 2); p(g, 'l', 10, 5, 5, 1);
      wklej(g, GRAJEK, 8, 5); linia(g, 'b', 24, 19, 31, 20); linia(g, 'b', 24, 20, 31, 21); linia(g, 'b', 31, 20, 35, 15); linia(g, 'b', 32, 20, 36, 15); wklej(g, SKRZYPCE, 20, 10); p(g, 'c', 34, 14, 3, 2);
      linia(g, 'l', 13 + m, 22 - m, 31 + m, 4 - m); p(g, 'c', 12 + m, 20 - m, 3, 3);
    },
  });

  const MALARZ = kontur(obrazek(
    '...HHHHHH.......',
    '..HHHHHHHHH.....',
    '..HHHaaaaaH.....',
    '....aaacccc.....',
    '....aaccccc.....',
    '....aacccccc....',
    '.....acccc......',
    '......ccc.......',
    '....bbbbbb......',
    '...bbbbbbbb.....',
    '..bbbbbbbbbb....',
    '..bbbbbbbbbbb...',
    '..bbbbbbbbbbb...',
    '..bbbbbbbbbb....',
    '..bbbbbbbbb.....',
    '..bbbbbbbbb.....',
    '..bbbbbbbbb.....',
    '..bbbbbbbbb.....',
    '...bbbbbbbb.....',
    '...bbbbbbbb.....',
    '...bbbbbbbb.....',
    '...bbb.bbbb.....',
    '...bbb..bbb.....',
    '...bbb..bbb.....',
    '...bbb..bbb.....',
    '..bbbb.bbbb.....'), 1, -1, 'g', 17);
  // co powstaje na płótnie: ktoś naprzeciwko maluje to, co widzi, czyli nasze okno z kaczką
  function plotnoMalarza(g, x, y, e, m) {
    p(g, 'l', x, y, 14, 13); if (e < 1) { [[3, 3, 8, 1], [3, 3, 1, 7], [10, 3, 1, 7], [3, 9, 8, 1]].forEach(q => p(g, 'C', x + q[0], y + q[1], q[2], q[3])); return; }
    if (m === 1) { p(g, '4', x, y, 14, 13); p(g, '5', x, y + 9, 14, 4); p(g, '0', x + 4, y + 5, 6, 7); p(g, '0', x + 4, y + 2, 1, 4); p(g, '0', x + 9, y + 2, 1, 4); p(g, '0', x + 5, y + 3, 4, 3); if (e > 1) { p(g, 'u', x + 5, y + 5, 1, 1); p(g, 'u', x + 8, y + 5, 1, 1); } return; }
    if (m === 2) { p(g, 'u', x, y, 14, 13); p(g, 'l', x + 2, y + 3, 6, 6); p(g, 'b', x + 8, y + 3, 4, 6); if (e > 1) { p(g, '0', x + 4, y + 5); p(g, 'l', x + 9, y + 5); p(g, 'E', x + 3, y + 8, 8, 4); p(g, 'H', x + 5, y + 9); p(g, 'H', x + 8, y + 9); } return; }
    p(g, 'w', x, y, 14, 13); if (e < 2) return; p(g, 'f', x + 2, y + 2, 10, 9); p(g, 'r', x + 3, y + 3, 8, 7); p(g, 'q', x + 3, y + 7, 8, 3); p(g, 'n', x + 1, y + 11, 12, 1); if (e < 3) return;
    p(g, 'u', x + 4, y + 8, 5, 3); p(g, 't', x + 4, y + 10, 5, 1); p(g, 'u', x + 7, y + 5, 3, 3); p(g, '0', x + 8, y + 6); p(g, 'I', x + 10, y + 6, 2, 1);
  }
  scena('sztaluga', {
    oczy: [[10, 10]], klatki: [{ etap: 3, dotyk: 0 }, { etap: 3, dotyk: 1 }, { etap: 3, motyw: 1 }],
    rysuj(g, s) {
      const d = s.dotyk ? 1 : 0; sciana(g, ['k', 'j', 'h', 'g', 'f', 'e'], 28, 10, 34); podloga(g, 28); cien(g, 27, 11, 30, .9); [['w', 1, 4, 6, 5], ['4', 1, 11, 4, 5]].forEach(q => { p(g, 'd', q[1], q[2], q[3], q[4]); p(g, q[0], q[1] + 1, q[2] + 1, q[3] - 2, q[4] - 2); });
      linia(g, 'c', 24, 18, 20, 31); linia(g, 'c', 34, 18, 38, 31); p(g, 'c', 29, 1, 1, 30); p(g, 'e', 21, 5, 16, 15); p(g, 'd', 20, 20, 18, 1); plotnoMalarza(g, 22, 6, s.etap === undefined ? 3 : s.etap, s.motyw || 0); p(g, 'o', 26, 1, 7, 1); p(g, 'p', 25, 2, 9, 2); p(g, 'l', 26, 4, 7, 1);
      wklej(g, MALARZ, 1, 5); linia(g, 'b', 12, 15, 17 + d, 13); linia(g, 'b', 12, 16, 17 + d, 14); linia(g, 'b', 12, 17, 17 + d, 15); p(g, 'c', 18 + d, 12, 2, 3); linia(g, 'k', 20 + d, 13, 23 + d, 12); p(g, 'I', 24 + d, 11, 1, 2);
      linia(g, 'b', 9, 19, 13, 22); linia(g, 'b', 9, 20, 13, 23); p(g, 'g', 11, 22, 7, 1); p(g, 'g', 10, 23, 9, 2); p(g, 'f', 11, 25, 7, 1); [['I', 11, 23], ['u', 13, 22], ['x', 15, 23], ['l', 17, 24]].forEach(q => p(g, ...q));
    },
  });

  const KUCHARKA = kontur(obrazek(
    '......aaaa......',
    '.....aaaaaa.....',
    '....aaaaaaaa....',
    '....aaccccaa....',
    '....acccccca....',
    '....cccccccc....',
    '.....cccccc.....',
    '......cccc......',
    '...bbbbccbbbb...',
    '..bbbbkbbkbbbb..',
    '.bbbbbkkkkbbbbb.',
    '.bbb.kkkkkk.bbb.',
    '.bbb.kkkkkk.bbb.',
    '.bbb.kkkkkk.bbb.',
    '..bbbkkkkkkbbb..',
    '..cccjkkkkjccc..'), 0, -1, 'g', 12);
  const pierog = (g, x, y) => { p(g, 'l', x + 1, y, 2, 1); p(g, 'l', x, y + 1, 4, 1); p(g, 'h', x, y + 2, 4, 1); };
  scena('pierogi', {                             // ktoś wałkuje, a ktoś inny podkrada
    oczy: [[21, 11], [2, 21, 'u']], klatki: [{ walek: 0, ile: 4 }, { walek: 1, ile: 5, lapa: 1 }, { walek: 0, ile: 6, lapa: 2 }],
    rysuj(g, s) {
      const w = s.walek ? 1 : 0, ile = s.ile === undefined ? 5 : s.ile, l = s.lapa || 0; sciana(g, ['k', 'j', 'h', 'g', 'f', 'e'], 20, 9, 34); p(g, 'd', 28, 8, 12, 1); [['H', 29, 4, 3, 4], ['s', 33, 3, 2, 5], ['3', 36, 5, 3, 3]].forEach(b => { p(g, ...b); p(g, 'C', b[1], b[2], b[3], 1); }); cien(g, 20, 11, 26, .9); lampaWisi(g, 20, 1, 'n', 'o');
      wklej(g, KUCHARKA, 12, 8); p(g, 'g', 0, 22, 40, 1); p(g, 'e', 0, 23, 40, 9); [23, 27, 31].forEach(y => { for (let x = y % 4; x < 40; x += 9) p(g, 'd', x, y, 6, 1); }); p(g, 'c', 0, 31, 40, 1);
      p(g, 'k', 13, 25, 14, 1); p(g, 'k', 11, 26, 17, 2); p(g, 'j', 13, 28, 13, 1); p(g, 'd', 8 + w, 24, 23, 2); p(g, 'q', 12 + w, 23, 15, 1); p(g, 'p', 12 + w, 24, 15, 2); p(g, 'c', 11 + w, 23, 3, 3); p(g, 'c', 25 + w, 23, 3, 3); p(g, 'd', 29, 22, 11, 9); p(g, 'c', 29, 22, 1, 9);
      for (let i = 0; i < ile; i++) pierog(g, 31 + i % 2 * 5, 22 + (i >> 1) * 3);
      const y = l ? 15 : 18; p(g, 'b', 0, y + 2, 7, 5); p(g, 'b', 0, y, 1, 2); p(g, 'b', 5, y, 2, 2); p(g, 'b', 1, y + 1, 5, 1); p(g, 'g', 1, y + 1, 4, 1); p(g, 'g', 5, y); p(g, 'g', 0, y); p(g, 'u', 1, y + 3); p(g, 'u', 4, y + 3); p(g, 'E', 2, y + 5, 2, 1); if (l < 2) { p(g, 'l', 11, 23, 2, 1); p(g, 'l', 10, 24, 4, 1); } if (l) { p(g, 'b', 0, 22, 7, 2); p(g, 'b', 6, 23, 3 + l, 2); p(g, 'A', 8 + l, 23, 2, 3); }
    },
  });

  const NA_STOLKU = kontur(obrazek(
    '....aaaaa.......',
    '...aaaaaaa......',
    '...aaaacccc.....',
    '...aaaccccc.....',
    '...aaacccccc....',
    '....aaccccc.....',
    '.....accc.......',
    '....bbbbbb......',
    '...bbbbbbbb.....',
    '..bbbbbbbbbb....',
    '..bbbbbbbbbbb...',
    '..bbbbbbbbbbbb..',
    '..bbbbbbbbbbbcc.',
    '..bbbbbbbbbbccc.',
    '..bbbbbbbbbbbb..',
    '..bbbbbbbbbbbbb.',
    '...bbbbbbbbbbbb.',
    '...cccccc..bbbb.',
    '...c....c..bbb..',
    '...c....c..bbb..',
    '..c......c.bbbb.',
    '..c......c.bbbbb'), 1, -1, 'q', 6);
  const PATRZY = kontur(obrazek('.b.b..', '.bbb..', 'bbbbb.', 'bbbbb.', '.bbbb.', '.bbbb.', 'bbbbb.', 'bbbbb.', 'bbbbbb', '.bbbbb'), 1, 0, 'q', 5);
  const ludzik = (g, k, x, y) => { p(g, k, x + 1, y, 3, 2); p(g, k, x, y + 2, 5, 1); p(g, k, x + 1, y + 3, 3, 1); p(g, k, x + 1, y + 4); p(g, k, x + 3, y + 4); };
  const wypiek = zima => ({                      // ktoś ogląda piekarnik jak telewizor. W święta pieką się pierniki, poza nimi ciasto
    oczy: [[12, 13], [22, 24, 'u']], klatki: [{ para: 0 }, { para: 1 }, { para: 2 }],
    rysuj(g, s) {
      const f = s.para || 0; sciana(g, ['i', 'h', 'g', 'g', 'f', 'e'], 24, 17, 34); podloga(g, 29); cien(g, 25, 18, 27, .82);
      p(g, 'd', 4, 6, 15, 1); (zima ? [[5, 'n'], [9, '3'], [14, 'n']] : [[5, 's'], [9, 'n'], [14, 'w']]).forEach(q => { p(g, q[1], q[0], 2, 3, 4); p(g, 'C', q[0], 2, 3, 1); });
      p(g, 'A', 25, 11, 15, 19); p(g, 'B', 25, 11, 15, 1); p(g, '0', 25, 30, 15, 1); [28, 31, 34].forEach(x => p(g, 'C', x, 13)); p(g, 'u', 38, 13); p(g, 'B', 26, 15, 13, 1); p(g, '0', 26, 17, 13, 10);
      blask(g, 32, 24, 12, ['u', 'r', 'q', 'p', 'o'], 27, 18, 11, 8); p(g, 'b', 27, 24, 11, 1);
      if (zima) { ludzik(g, 'c', 27, 19 - (f === 1 ? 1 : 0)); ludzik(g, 'c', 33, 19 - (f === 2 ? 1 : 0)); p(g, 'l', 29, 21 - (f === 1 ? 1 : 0)); p(g, 'l', 35, 21 - (f === 2 ? 1 : 0)); } else { p(g, 'd', 28, 21 - (f ? 1 : 0), 9, 3 + (f ? 1 : 0)); p(g, 'g', 29, 20 - (f ? 1 : 0), 7, 1); p(g, 'I', 31, 20 - (f ? 1 : 0)); p(g, 'I', 34, 20 - (f ? 1 : 0)); }
      p(g, 'n', 28, 7, 8, 4); p(g, 'o', 28, 7, 8, 1); p(g, 'b', 26, 8, 2, 1); p(g, 'b', 36, 8, 2, 1); [[30, 5 - f], [32, 3 - f], [34, 5 - (f + 1) % 3]].forEach(q => p(g, 'g', q[0], q[1], 1, 2));
      for (let y = 29; y < 32; y++) for (let x = 12; x < 40; x++) if (raster(x, y, .6 - Math.abs(x - 31) * .03)) p(g, 'p', x, y);
      wklej(g, NA_STOLKU, 2, 9); p(g, 'l', 16, 20, 3, 3); p(g, 'D', 16, 22, 3, 1); [[16, 17 - f % 2], [18, 16 + f % 2]].forEach(q => p(g, 'j', q[0], q[1], 1, 2)); wklej(g, PATRZY, 19, 21);
    },
  });
  scena('pierniki', wypiek(true)); scena('ciasto', wypiek(false));

  const GWIEZDNY = kontur(obrazek(
    '...00000.....',
    '..0000000....',
    '..0000vvvv...',
    '..000vvvvv...',
    '..000vvvvvv..',
    '...00vvvv....',
    '....0vvv.....',
    '...IIIIII....',
    '..HIIIIIIH...',
    '..0000000H...',
    '.000000000...',
    '.0000000000..',
    '.00000000000.',
    '.0000000.0000',
    '.0000000..000',
    '.0000000.....',
    '.0000000.....',
    '.0000000.....',
    '..000000.....',
    '..000000.....'), 1, -1, 'y', 16);
  scena('teleskop', {                            // po ciemku, bo lepiej widać księżyc. Czasem zerknie też do nas
    swiatlo: ['x', 'x', 'w'], oczy: [[7, 14]], klatki: [{ patrzy: 0 }, { patrzy: 1 }, { nanas: 1 }],
    rysuj(g, s) {
      const o = s.patrzy ? 1 : 0; sciana(g, ['z', 'y', 'x', 'w', 'w', 'v'], 38, 0, 44); cien(g, 32, 4, 36, .55, true);
      p(g, 'v', 2, 2, 12, 9); p(g, 'x', 2, 2, 12, 1); kolo(g, 'x', 8, 6, 2); p(g, 't', 8, 6); [[4, 4], [12, 4], [5, 9], [11, 8]].forEach(q => p(g, 'z', q[0], q[1])); p(g, 'v', 0, 28, 40, 4); p(g, 'w', 0, 28, 40, 1);
      linia(g, '0', 23, 16, 17, 30); linia(g, '0', 24, 16, 24, 30); linia(g, '0', 25, 16, 31, 30); p(g, '0', 22, 15, 5, 2);
      if (s.nanas) { wklej(g, GWIEZDNY, 9, 9); kolo(g, 's', 25, 13, 6); kolo(g, 'u', 24, 12, 5); kolo(g, 'x', 25, 13, 4); kolo(g, 'y', 24, 12, 2); p(g, 'l', 23, 11, 2, 1); p(g, 'l', 23, 11, 1, 2); }
      else {
        for (let i = 0; i < 20; i++) { const x = 15 + i, y = 20 - Math.round(i * .78), w = i < 4 ? 2 : i < 14 ? 4 : 5, z = i > 3 && i < 6 || i > 15; p(g, z ? 't' : 'B', x, y - (w >> 1), 1, w); p(g, z ? 'u' : 'D', x, y - (w >> 1), 1, 1); p(g, z ? 's' : 'A', x, y - (w >> 1) + w - 1, 1, 1); }
        const X = 4 - o * 2, Y = 12 - o; wklej(g, GWIEZDNY, X, Y); if (o) { p(g, 'l', X + 10, Y + 12, 5, 4); p(g, 'C', X + 11, Y + 13, 3, 1); }
      }
      p(g, '0', 32, 24, 8, 1); p(g, '0', 33, 25, 1, 6); p(g, 'I', 35, 21, 3, 3); p(g, 'H', 38, 22); [[35, 19 - o], [37, 18 + o]].forEach(q => p(g, 'y', q[0], q[1], 1, 2));
    },
  });

  const Z = [(g, x, y, k) => p(g, k, x, y, 2, 2), (g, x, y, k) => { p(g, k, x, y, 3, 1); p(g, k, x + 1, y + 1); p(g, k, x, y + 2, 3, 1); }, (g, x, y, k) => { p(g, k, x, y, 4, 1); p(g, k, x + 2, y + 1); p(g, k, x + 1, y + 2); p(g, k, x, y + 3, 4, 1); }];
  const chrapie = (g, x, y, z, noc) => [[0, 0], [3, -4], [7, -9]].forEach((q, i) => { if (i <= z % 3) Z[i](g, x + q[0] + (z & 1), y + q[1], noc ? i ? 'y' : 'x' : i ? 'l' : 'j'); });
  const SPIOCH = kontur(obrazek(
    '...aaa..........',
    '..aaacccc.......',
    '..aacccccc......',
    '..aacccccc......',
    '...cccccc.......',
    '...ccccc........',
    '....ccc.........',
    '...bbbbb........',
    '..bbbbbbb.......',
    '..bbbbbbbb......',
    '..bbbbbbbbb.....',
    '..bbbbbbbbbb....',
    '..bbbbbbbbbb....',
    '..bbbbbbbbbb....'), 1, -1, 'g');
  scena('zasnal', {                              // miał przeczytać jeszcze tylko jeden rozdział. Od 25 grudnia do Trzech Króli śpi tu ktoś, kto właśnie skończył roznosić prezenty
    klatki: [{ z: 2 }, { z: 0 }, { z: 1 }, { z: 2, mikolaj: 1 }],
    rysuj(g, s) {
      const z = s.z || 0, o = z % 2; sciana(g, ['k', 'j', 'h', 'g', 'f', 'e'], 33, 7, 36); rameczka(g, 3, 2, 8, 6, 'x', '4'); podloga(g, 28); cien(g, 32, 9, 34, .86); lampaStoi(g, 34, 2, 28);
      p(g, '2', 2, 12, 8, 16); p(g, '3', 2, 11, 8, 1); p(g, '2', 2, 22, 24, 6); p(g, 'b', 3, 28, 2, 1); p(g, 'b', 23, 28, 2, 1); p(g, '3', 9, 13, 1, 9);
      wklej(g, SPIOCH, 6, 9); p(g, 'c', 14, 21, 13, 4); p(g, 'f', 14, 21, 13, 1); p(g, 'c', 25, 22, 3, 7); p(g, 'g', 27, 22, 1, 6); p(g, 'H', 25, 28, 5, 2); p(g, '4', 4, 20, 10, 1); p(g, '3', 4, 21, 10, 2); p(g, '2', 4, 23, 10, 5);
      linia(g, 'I', 12, 19 - o, 17, 15 - o); linia(g, 'I', 17, 15 - o, 22, 19 - o); linia(g, 'k', 12, 20 - o, 17, 16 - o); linia(g, 'k', 17, 16 - o, 22, 20 - o); p(g, 'c', 14, 20, 3, 2); chrapie(g, 14, 10, z);
      p(g, 'c', 30, 26, 5, 1); p(g, 'x', 31, 23, 3, 3); p(g, 'z', 31, 23, 3, 1);
      if (s.mikolaj) { p(g, 'I', 7, 7, 6, 2); p(g, 'I', 5, 8, 4, 2); p(g, 'l', 4, 10, 2, 2); p(g, 'l', 7, 9, 7, 1); p(g, 'l', 9, 14, 5, 3); p(g, 'I', 8, 17, 8, 3); p(g, 'a', 25, 26, 5, 4); kolo(g, 'n', 35, 27, 4); p(g, 'o', 33, 24, 3, 1); p(g, 't', 34, 22, 3, 2); }
    },
    noc(g, s) { N.ZWYKLE.ciemne(g, { r: 0 }); p(g, '0', 2, 12, 8, 16); p(g, '0', 2, 22, 24, 6); chrapie(g, 12, 13, s.z || 0, 1); },
  });

  const CZAPKA = obrazek('....l....', '...lll...', '..lDllD..', '.lllllDl.', 'lllllllll');
  const NA_DRABINIE = kontur(obrazek('..cccccc..', '..cccccc..', '..cccccc..', '...cccc...', '..bbbbbb..', '.bbbbbbbb.', 'bbbbbbbbbb', 'bbbbbbbbb.', 'bbbbbbbb..', '.bbbbbbb..', '.bbbbbbb..', '.bbbbbbb..', '.bbb.bbb..', '.bbb.bbb..', '.bbb.bbb..', '.bbbbbbbb.'), 1, 0, 'g');
  const KUCA = kontur(obrazek('..ccccc..', '.cccccc..', '..ccccc..', '...ccc...', '.bbbbbbb.', '.bbbbbbbb', 'bbbbbbbbb', '.bbbbbbbb', '.bbbbbbbb', 'bbbbbbbbb', 'bbbbbbbbb'), -1, 0, 'g');
  scena('maluja', {                              // para przemalowuje pokój. Kiedy zgasną światło, na ścianie jest już inny kolor
    oczy: [[13, 7], [30, 18]], klatki: [{ ile: 6, walek: 0 }, { ile: 7, walek: 1 }, { ile: 8, walek: 0, farba: 1 }],
    rysuj(g, s) {
      const n = s.ile === undefined ? 6 : s.ile, w = s.walek ? 1 : 0, F = [['4', '5'], ['s', 't'], ['H', 'I'], ['x', 'y']][(s.farba || 0) % 4]; sciana(g, ['j', 'i', 'h', 'g', 'f'], 24, 4, 34); [[33, 5], [36, 14], [30, 9]].forEach(q => p(g, 'g', q[0], q[1], 3, 2));
      const X = 2 + n * 3; for (let y = 0; y < 27; y++) { const e = X + [0, 1, 2, 1, 0, -1, 0, 1][y % 8]; p(g, F[0], 0, y, e, 1); if (y % 3 !== 1) p(g, F[1], Math.max(0, e - 4), y, 3, 1); } for (let i = 0; i < 20; i++) p(g, F[1], (i * 7) % Math.max(4, X - 3), (i * 11) % 26, 2, 1);
      cien(g, 24, 8, 30, .86); p(g, 'b', 26, 0, 1, 3); p(g, 'l', 25, 3, 3, 3); p(g, 'u', 26, 6);
      p(g, 'B', 0, 27, 40, 5); p(g, 'A', 0, 29, 40, 1); [[5, 28], [14, 30], [26, 28], [33, 30]].forEach(q => p(g, F[1], q[0], q[1], 2, 1));
      for (let i = 0; i < 20; i++) { p(g, 'c', 9 - (i >> 2), 12 + i); p(g, 'c', 17 + (i >> 2), 12 + i); if (i % 5 === 3) p(g, 'c', 9 - (i >> 2), 12 + i, 9 + (i >> 2) * 2, 1); }
      wklej(g, NA_DRABINIE, 8, 6); wklej(g, CZAPKA, 9, 1); linia(g, 'b', 17, 12, 21, 9 - w * 2); linia(g, 'b', 17, 13, 21, 10 - w * 2); p(g, 'c', 21, 8 - w * 2, 2, 2); p(g, 'k', 23, 5 - w * 2, 1, 5); p(g, F[1], 22, 2 - w * 2, 5, 3); p(g, F[0], 22, 4 - w * 2, 5, 1);
      wklej(g, KUCA, 28, 19); wklej(g, CZAPKA, 28, 14); linia(g, 'b', 28, 25, 25, 24 + w); p(g, 'k', 23, 22 + w, 1, 3); p(g, F[1], 21, 22 + w, 2, 3); p(g, 'C', 24, 27, 4, 4); p(g, F[1], 24, 27, 4, 1);
    },
  });

  const SPIEWA = kontur(obrazek(
    '...aaaaaa....',
    '..aaaaaaaa...',
    '.aaaaacccc...',
    '.aaaaccccc...',
    '.aaaacccccc..',
    '.aaaaccc.....',
    '..aaacc......',
    '...accccc....',
    '....cccc.....',
    '....ccc......',
    '..bbbbbbb....',
    '.bbbbbbbbb...',
    'bbbbbbbbbbb..',
    'bbbbbbbbbbbb.',
    'bbbbbbbb.bbbb',
    '.bbbbbbb..bbb',
    '.HHHHHHH.bbb.',
    '.bbbbbbbbbb..',
    '.bbbbbbb.....',
    '.bbbbbbbb....',
    'bbbbbbbbb....',
    'bbbbbbbbbb...',
    'bbbbbbbbbb...',
    'bbbbbbbbbb...'), 1, -1, 'h', 15);
  scena('suszarka', {                            // śpiewa do suszarki, włosy lecą. Przyłapany udaje, że tylko się suszy
    oczy: [[21, 10]], klatki: [{ wiatr: 0, nuta: 0 }, { wiatr: 1, nuta: 1 }, { udaje: 1 }],
    rysuj(g, s) {
      const w = s.wiatr ? 1 : 0, n = s.nuta || 0, u = s.udaje; sciana(g, ['k', 'j', 'i', 'g', 'f', 'e'], 18, 10, 36); for (let y = 4; y < 32; y += 5) p(g, 'rgb(85 50 27 / .3)', 0, y, 40, 1); for (let x = 2; x < 40; x += 5) p(g, 'rgb(85 50 27 / .3)', x, 0, 1, 32); cien(g, 18, 11, 27, .88);
      p(g, 'b', 31, 1, 9, 19); p(g, 'v', 33, 3, 7, 15); p(g, 'w', 34, 3, 6, 13); linia(g, 'y', 35, 12, 39, 6); [[32, 2], [32, 6], [32, 10], [32, 14], [36, 2]].forEach(q => p(g, 'l', q[0], q[1])); p(g, 'C', 29, 23, 11, 2); p(g, 'B', 29, 25, 11, 1); p(g, 'A', 33, 26, 4, 6); p(g, 'I', 36, 20, 1, 3); p(g, '5', 38, 21, 1, 2);
      if (u) { p(g, 'a', 12, 6, 6, 15); p(g, 'a', 11, 12, 3, 8); wklej(g, SPIEWA, 13, 5); p(g, 'c', 20, 11, 3, 3); p(g, 'b', 22, 19, 5, 9); p(g, 'I', 8, 21, 5, 3); p(g, 'q', 8, 21, 5, 1); p(g, 'I', 10, 24, 2, 3); p(g, 'c', 11, 22, 4, 3); nutka(g, 'l', 26, 5); return; }
      [[5, 2, 11], [2, 4, 14], [4, 7, 12], [1, 9, 14], [5, 12, 9]].forEach((q, i) => { for (let j = 0; j < q[2]; j++) { const y = q[1] + Math.round(1.2 * Math.sin((j + (i * 2 + w * 3)) * .7)); p(g, 'a', q[0] + j, y, 1, 2); } });
      wklej(g, SPIEWA, 13, 5); p(g, 'I', 24, 10, 7, 3); p(g, 'q', 24, 10, 7, 1); p(g, 'H', 24, 12, 7, 1); p(g, 'C', 23, 10, 1, 3); p(g, 'I', 27, 13, 2, 4); p(g, 'c', 26, 15, 4, 3); linia(g, 'b', 24, 21, 27, 18); linia(g, 'b', 25, 21, 28, 18); linia(g, 'a', 28, 18, 31, 27);
      [[25, 2, 'u'], [2, 18, 'E'], [8, 25, 'u']].forEach((q, i) => { const f = (i + n) % 3; if (f < 2) nutka(g, q[2], q[0] + f, q[1] - f); });
    },
  });

  const MIS = kontur(obrazek('.b...b..', '.bbbbb..', 'bbbbbbb.', 'bbbbbbb.', '.bbbbb..', '.bbbbbb.', 'bbbbbbbb', 'bbbbbbb.', '.bbbbbb.', 'bbb.bbb.'), 1, 0, 'e', 10);
  const CZYTA = obrazek('....n.nn.....', '..nnnnnnnn...', '..nnnnnnnnn..', '.nnnnnnnnnn..', '.nnnnnnnnnn..', 'nnnnnnnnnnn..', '.nnnnnnnnn...', '..nnnnnnn....', '....nnnn.....', '...nnnnnnn...', '..nnnnnnnnn..', '.nnnnnnnnnnn.', 'nnn.nnnnnnnn.', 'nn..nnnnnnnnn', '...nnnnnnnnnn', '.nnnnnnnnnnnn', 'nnnnnnnnnnnnn');
  const KOLDRA = [[4, 29], [7, 24], [11, 19], [15, 14], [19, 10], [23, 8], [27, 8], [31, 11], [34, 17], [36, 24], [37, 29]];
  const gora = x => { const i = Math.max(1, KOLDRA.findIndex(q => q[0] >= x)), a = KOLDRA[i - 1], b = KOLDRA[i]; return Math.round(a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])); };
  const gwiazdki = g => [[5, 3], [12, 7], [30, 3], [36, 7], [20, 2]].forEach((q, i) => { p(g, '6', q[0], q[1]); if (i % 2) [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(d => p(g, '4', q[0] + d[0], q[1] + d[1])); });
  scena('latarka', {                             // miało już spać, a czyta pod kocem. Gdy ktoś zagląda, gasi, liczy do trzech i zapala
    swiatlo: ['e', 'd', 'c'], oczy: [[21, 16], [2, 21, 'q']], klatki: [{ kartka: 0 }, { kartka: 1 }],
    rysuj(g, s) {
      const k = s.kartka ? 1 : 0; p(g, 'v', 0, 0, 40, 32); blask(g, 21, 24, 32, ['w', '#16213d', 'v']); gwiazdki(g);
      p(g, 'b', 38, 13, 2, 19); p(g, 'c', 0, 29, 40, 3); p(g, 'd', 0, 29, 40, 1); g.save(); g.beginPath(); for (let x = 4; x <= 37; x++) g.rect(x, gora(x), 1, 29 - gora(x)); g.clip();
      blask(g, 14, 25, 25, ['l', 'k', 'u', 'r', 'q', 'p', 'o', 'n'], 0, 6, 40, 24); [[11, 19, 6, 29], [16, 13, 12, 29], [29, 9, 34, 29]].forEach(q => linia(g, 'rgb(160 61 27 / .45)', ...q)); for (let y = 12; y < 29; y += 6) for (let x = (y / 6 | 0) % 2 * 4; x < 40; x += 8) { p(g, 'rgb(160 61 27 / .5)', x, y); p(g, 'rgb(160 61 27 / .5)', x + 1, y + 1); p(g, 'rgb(160 61 27 / .5)', x - 1, y + 1); p(g, 'rgb(160 61 27 / .5)', x, y + 2); }
      wklej(g, CZYTA, 19, 12); g.restore(); linia(g, 'n', 11, 27, 15, 24 - k); linia(g, 'n', 20, 27, 15, 24 - k); linia(g, 'l', 11, 26, 15, 23 - k); linia(g, 'l', 20, 26, 15, 23 - k); if (k) linia(g, 'k', 17, 25, 15, 20); p(g, 'n', 10, 28, 12, 1);
      for (let x = 4; x <= 37; x++) { const y = gora(x), n = Math.max(1, gora(Math.max(4, Math.min(37, x + (x < 25 ? -1 : 1)))) - y); p(g, x < 25 ? 'q' : 'o', x, y, 1, Math.min(n, 5)); } wklej(g, MIS, 0, 19);
    },
    noc(g) { p(g, 'v', 0, 0, 40, 32); gwiazdki(g); p(g, '0', 38, 13, 2, 19); for (let x = 4; x <= 37; x++) { p(g, '#1b2848', x, gora(x), 1, 1); p(g, '#141d38', x, gora(x) + 1, 1, 28 - gora(x)); } p(g, '0', 0, 29, 40, 3); p(g, '0', 0, 20, 7, 9); p(g, '0', 1, 19, 1, 1); p(g, '0', 5, 19, 1, 1); },
  });

  const ARA = [0, 1].map(d => obrazek('..III..', '.IIIII.', '.Il0II.', d ? 'kIIIII.' : 'kkIIII.', d ? 'kIuuII.' : '.IuuII.', '.uuu55.', '.uuu555', '.uu5555', '..u555x', '...55xx', '....5xx', '....xx.', '....xx.', '....x..'));
  const UCZY = kontur(obrazek(
    '......aaaaa.....',
    '.....aaaaaaa....',
    '....ccccaaaaa...',
    '....cccccaaaa...',
    '...ccccccaaa....',
    '....ccccaaaa....',
    '.....cccc.aa....',
    '......cccc......',
    '.....bbbbbbb....',
    '....bbbbbbbbbb..',
    '...bbbbbbbbbbbb.',
    '..bbbbbbbbbbbbbb',
    '.bbb.bbbbbbbbbbb',
    'ccb..bbbbbbbbbbb',
    'c....bbbbbbbbbbb',
    '.....bbbbbbbbbbb',
    '.....bbbbbbbbbbb',
    '.....bbbbbbbbbbb',
    '.....bbbbbbbbbbb',
    '....bbbbbbbbbbbb',
    '....bbbbbbbbbbbb',
    '....bbbbbbbbbbbb'), -1, -1, 'h', 15);
  scena('papuga', {                              // uczy papugę mówić, a ona uczy się czego innego: pstrykać światłem
    oczy: [[30, 13], [9, 11, 'l']], klatki: [{ gada: 0 }, { gada: 1 }, { gada: 2 }],
    rysuj(g, s) {
      const m = s.gada || 0; sciana(g, ['k', 'j', 'i', 'g', 'f', 'e'], 20, 9, 34); cien(g, 20, 11, 28, .88); p(g, 'b', 24, 0, 1, 1); lampaWisi(g, 25, 1, 's', 't');
      p(g, 'b', 11, 0, 1, 3); [[9, 3, 5], [7, 4, 9], [6, 5, 11], [5, 6, 13]].forEach(q => { p(g, 'b', q[0], q[1]); p(g, 'b', q[0] + q[2] - 1, q[1]); }); p(g, 'b', 9, 3, 5, 1); [4, 18].forEach(x => p(g, 'b', x, 7, 1, 17)); [7, 11, 15].forEach(x => p(g, 'c', x, 5, 1, 19)); p(g, 'b', 4, 14, 15, 1);
      p(g, 'e', 7, 19, 9, 1); wklej(g, ARA[m === 2 ? 1 : 0], 7, 8 + (m === 2 ? 0 : 0)); p(g, 'c', 7, 5, 1, 19); p(g, 'c', 15, 5, 1, 19); p(g, 's', 3, 24, 17, 2); p(g, 't', 3, 24, 17, 1); p(g, 'b', 4, 26, 15, 1);
      wklej(g, UCZY, 24, 10 + (m === 1 ? 1 : 0)); if (m === 1) [[25, 13], [24, 16], [25, 19]].forEach((q, i) => p(g, 'l', q[0] - 1 - i % 2, q[1], 2, 1)); if (m === 2) [[4, 9], [3, 12], [4, 15]].forEach(q => p(g, 'l', q[0] - 2, q[1], 2, 1));
    },
  });

  const NA_BALKONIE = kontur(obrazek(
    '.....aaaaaa.....',
    '....aaaaaaaa....',
    '....aaccccca....',
    '....accccccc....',
    '....cccccccc....',
    '....cccccccc....',
    '.....cccccc.....',
    '......cccc......',
    '...bbbbccbbbb...',
    '..bbbbbbbbbbbb..',
    '.bbbbbbbbbbbbbb.',
    'bbbbbbbbbbbbbbbb',
    'bbbbbbbbbbbbbbbb',
    'bbb.bbbbbbbb.bbb',
    'bbbb.bbbbbb.bbbb',
    '.bbbbbccccbbbbb.',
    '..bbbbbccbbbbb..',
    '..bbbbbbbbbbbb..',
    '..bbbbbbbbbbbb..',
    '..bbbbbbbbbbbb..'), 0, -1, 'g', 12);
  scena('balkon', {                              // wyszedł na chwilę popatrzeć. Pomachaj mu, odmacha
    balkon: 'pusty', oczy: [[21, 8]], klatki: [{ para: 0 }, { para: 1 }, { macha: 1 }, { macha: 2 }],
    rysuj(g, s) {
      const f = s.para || 0, U = N.U(), z = U && U.zima, C = z && (U.swieta ? ['I', 'I', 'H'] : ['4', 's', 'a']); sciana(g, ['k', 'j', 'i', 'h', 'g', 'f'], 20, 8, 34); p(g, 'd', 32, 6, 7, 26); cien(g, 20, 9, 28, .86); p(g, 'b', 12, 0, 1, 2); p(g, 'q', 9, 2, 7, 1); p(g, 'p', 8, 3, 9, 2); p(g, 'l', 9, 5, 7, 1);
      for (let x = 0; x < 6; x++) p(g, x % 3 ? 'n' : 'o', x, 0, 1, 32); for (let x = 34; x < 40; x++) p(g, x % 3 ? 'n' : 'o', x, 0, 1, 32); p(g, 'c', 27, 0, 2, 32); p(g, 'e', 27, 0, 1, 32);
      wklej(g, NA_BALKONIE, 12, 4); if (z) { p(g, C[0], 16, 4, 8, 3); p(g, 'l', 16, 6, 8, 1); p(g, 'l', 19, 2, 2, 2); p(g, C[1], 16, 11, 8, 2); p(g, C[1], 22, 13, 2, 4); p(g, C[2], 16, 12, 8, 1); }      // w święta czapka Mikołaja, w styczniu zwykła
      p(g, 'x', 18, 17, 4, 4); p(g, 'y', 18, 17, 4, 1); p(g, 'x', 22, 18, 1, 2); if (!s.macha) [[18, 14 - f], [20, 13 + f]].forEach(q => p(g, 'l', q[0], q[1], 1, 2));
      if (s.macha) { const d = s.macha === 1 ? 0 : 3; p(g, 'b', 25, 13, 5, 4); [0, 1, 2].forEach(i => linia(g, 'b', 27 + i, 14, 30 + i + d, 7)); p(g, 'g', 30 + d, 2, 4, 5); p(g, 'g', 29 + d, 4, 1, 2); p(g, 'i', 30 + d, 2, 1, 3); p(g, 'b', 31 + d, 2, 1, 2); p(g, 'b', 33 + d, 2, 1, 2); }
    },
  });

  const GLODNY = kontur(obrazek(
    '...a.aa.......',
    '..aaaaaa......',
    '.aaaaaaaa.....',
    '.aaaacccc.....',
    '..aaaccccc....',
    '..aaacccccc...',
    '..aaccccc.....',
    '...ccccc......',
    '...cccc.......',
    '..bbbbbb......',
    '.bbbbbbbb.....',
    'bbbbbbbbbb....',
    'bbbbbbbbbbb...',
    'bbbbbb.bbbbb..',
    'bbbbbbb.bbbccc',
    'bbbbbbbb..bcc.',
    'bbbbbbbb......',
    'bbbbbbbb......',
    'bbbbbbbb......',
    '.bbbbbbb......',
    '.bbb.bbb......',
    '.bbb.bbb......',
    '.bbb.bbb......',
    '.bbbb.bbbb....'), 1, -1, 'z');
  const PIZAMA = obrazek('...c.cc.......', '..cccccc......', '.cccccccc.....', '.ccciiii......', '..cciiiii.....', '..cciiiiii....', '..ciiiii......', '...iiiii......', '...iiii.......', '..xxxxxx......', '.xyxxyxxy.....', 'xxyxxyxxyx....', 'xxyxxyxxyxx...', 'xxyxxy.xyxxy..', 'xxyxxyx.yxxiii', 'xxyxxyxx..xii.', 'xxyxxyxx......', 'xxyxxyxx......', 'xxyxxyxx......', '.xyxxyxx......', '.xyx.yxx......', '.xyx.yxx......', '.xyx.yxx......', '.iiii.iiii....');
  const polki = g => { p(g, 'z', 23, 5, 11, 23); p(g, 'l', 24, 5, 9, 4); p(g, 'y', 23, 5, 1, 23); [10, 15, 20, 24].forEach(y => p(g, 'y', 23, y, 11, 1)); [['I', 25, 8, 3, 2], ['5', 30, 7, 2, 3], ['u', 25, 13, 4, 2], ['q', 31, 13, 2, 2], ['I', 24, 18, 2, 2], ['x', 28, 17, 2, 3], ['5', 31, 18, 2, 2], ['q', 25, 22, 5, 2], ['5', 25, 26, 7, 2]].forEach(q => p(g, ...q)); };
  scena('lodowka', {                             // światło tylko z lodówki. Myślał, że nikt nie widzi
    swiatlo: ['x', 'x', 'w'], oczy: [[12, 11], [1, 20, 'u']], klatki: [{ kes: 0 }, { kes: 1 }, { nakryty: 1 }],
    rysuj(g, s) {
      const k = s.kes ? 1 : 0, n = s.nakryty; if (n) { sciana(g, ['k', 'j', 'h', 'g', 'f'], 14, 4, 36); cien(g, 14, 6, 34, .7); lampaWisi(g, 12, 1, 'n', 'o'); } else { sciana(g, ['z', 'y', 'x', 'w', 'v'], 28, 15, 30); cien(g, 27, 15, 26, .6, true); }
      podloga(g, 29); if (!n) { p(g, 'v', 0, 29, 40, 3); for (let y = 29; y < 32; y++) for (let x = 6; x < 34; x++) if (raster(x, y, .9 - (28 - x) * .035)) p(g, x > 18 ? 'z' : 'y', x, y); }
      p(g, 'A', 22, 3, 13, 27); p(g, 'B', 22, 3, 13, 1); polki(g); p(g, 'C', 35, 3, 5, 26); p(g, 'B', 35, 3, 1, 26); [['I', 37, 9, 2, 4], ['D', 37, 16, 2, 5], ['5', 37, 23, 2, 4]].forEach(q => p(g, ...q));
      wklej(g, n ? PIZAMA : GLODNY, 5, 6); [[15, 13], [17, 14], [18, 17]].forEach((q, i) => { if (i < 3 - k || n) { p(g, 'I', q[0], q[1], 3, 3); p(g, 'q', q[0], q[1], 1, 1); } }); if (n) { p(g, 'l', 9, 10, 2, 2); p(g, '0', 9, 10); p(g, 'l', 12, 10, 2, 2); p(g, '0', 12, 10); p(g, 'E', 9, 13); }
      p(g, '0', 0, 23, 5, 6); p(g, '0', 0, 19, 5, 4); p(g, '0', 0, 18, 1, 1); p(g, '0', 4, 18, 1, 1); p(g, 'y', 5, 20, 1, 4); p(g, 'u', 1, 20); p(g, 'u', 3, 20);
    },
  });

  const LEZY = kontur(obrazek(
    '................bb..',
    '......aaaaa....bbb..',
    '.....aaaaaaa...bb...',
    '.....accccca...bb...',
    '.....ccccccc..bbb...',
    '.....ccccccc..bb....',
    '......ccccc...bb....',
    '....cc.ccc.cc.bbb...',
    '....cc.bbb.ccbbbbb..',
    '...bbbbbbbbbbbbbbbb.',
    '...bbbbbbbbbbbbbbbbb',
    '...bbb.bbbb.bbbbbbbb'), 0, -1, 'g');
  const TOR = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2; return [Math.round(19 + Math.cos(a) * 15), Math.round(23 + Math.sin(a) * 5)]; });
  const lampkaPociagu = (g, j) => { const q = TOR[j % 16], n = TOR[(j + 1) % 16], k = Math.sign(n[0] - q[0]) || 1; p(g, 'u', q[0] + (k > 0 ? 2 : -3), q[1] - 2); return k; };
  scena('kolejka', {                             // zestaw był dla dziecka
    oczy: [[21, 10]], klatki: [{ jedzie: 1 }, { jedzie: 3 }, { jedzie: 5 }],
    rysuj(g, s) {
      const j = s.jedzie || 0; sciana(g, ['k', 'j', 'h', 'g', 'f', 'e'], 8, 8, 38); p(g, 'd', 0, 16, 40, 16); p(g, 'e', 0, 16, 40, 1); [20, 25, 30].forEach(y => p(g, 'c', 0, y, 40, 1)); cien(g, 12, 13, 32, .78); lampaStoi(g, 5, 2, 16); rameczka(g, 30, 2, 8, 6, 'w', '4');
      wklej(g, LEZY, 14, 6); for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, x = Math.round(19 + Math.cos(a) * 15), y = Math.round(23 + Math.sin(a) * 5); p(g, i % 2 ? 'C' : 'b', x, y); p(g, 'b', x, y + 1); }
      [['x', -2, 3], ['5', -1, 3], ['I', 0, 4]].forEach(([k, d, w]) => { const q = TOR[(j + d + 16) % 16]; p(g, k, q[0] - 2, q[1] - 3, w, 3); p(g, k === 'I' ? 'q' : k === 'x' ? 'y' : '6', q[0] - 2, q[1] - 3, w, 1); p(g, '0', q[0] - 2, q[1]); p(g, '0', q[0] + w - 3, q[1]); if (k === 'I') { p(g, 'b', q[0], q[1] - 5, 1, 2); const z = lampkaPociagu(g, j); p(g, 'l', q[0] - 1 - z, q[1] - 7, 2, 1); p(g, 'D', q[0] - 1 - 2 * z, q[1] - 9, 2, 2); } });
      p(g, 'n', 1, 25, 7, 6); p(g, '3', 1, 24, 7, 1); p(g, 'b', 3, 27, 3, 4);
    },
    noc(g, s) { N.ZWYKLE.ciemne(g, { r: 0 }); lampkaPociagu(g, s.jedzie || 0); },      // po ciemku widać już tylko światełko, które dalej jeździ w kółko
  });

  const PLECY = kontur(obrazek('.0.....0.', '.00...00.', '.0000000.', '000000000', '000000000', '000000000', '.0000000.', '..00000..', '.0000000.', '000000000', '000000000', '000000000', '000000000', '000000000'), 0, -1, 'F');
  scena('kotRyba', {                             // kot ogląda swój ulubiony program
    swiatlo: ['x', 'x', 'w'], oczy: [[14, 19, 'u']], klatki: [{ ryba: 0 }, { ryba: 8, ogon: 1 }],
    rysuj(g, s) {
      const r = s.ryba || 0, X = 9 + r, w = s.ryba > s.byla || s.byla === undefined; p(g, '0', 0, 0, 40, 32); blask(g, 20, 14, 28, ['y', 'x', 'w', '#0d1420']); p(g, 'b', 3, 3, 34, 2); p(g, 'l', 6, 5, 28, 1);
      const q = g.createLinearGradient(0, 5, 0, 24); [['G', 0], ['F', .16], ['y', .4], ['x', .75], ['x', 1]].forEach(z => q.addColorStop(z[1], K[z[0]])); g.fillStyle = q; g.fillRect(4, 6, 32, 17); p(g, 's', 4, 21, 32, 2); p(g, 't', 4, 21, 32, 1);
      [[6, 12, 9], [7, 15, 6], [31, 10, 11], [33, 13, 8], [29, 16, 5]].forEach((l, i) => { for (let y = 0; y < l[2]; y++) p(g, i % 2 ? '6' : '5', l[0] + (y >> 1) % 2, l[1] + y); }); p(g, 'C', 24, 17, 4, 4); p(g, 'B', 25, 15, 2, 2); p(g, '0', 25, 19, 2, 2); [[12, 9], [13, 7], [30, 8]].forEach(b => p(g, 'l', ...b));
      const f = w ? 1 : -1; p(g, 'q', X + 1, 11, 5, 3); p(g, 'p', X + 1, 13, 5, 1); p(g, 'q', w ? X - 1 : X + 6, 10, 2, 1); p(g, 'q', w ? X - 1 : X + 6, 14, 2, 1); p(g, 'q', w ? X : X + 5, 11, 1, 3); p(g, '0', w ? X + 5 : X + 2, 11); p(g, 'u', 27 - (r >> 1), 18, 2, 1); p(g, 'u', 29 - (r >> 1), 17, 1, 1);
      p(g, 'b', 2, 23, 36, 2); p(g, 'e', 2, 23, 36, 1); p(g, '0', 3, 25, 34, 7); const k = 10 + Math.round(r * .5); g.drawImage(PLECY, 0, 0, 9, 7, k + (f > 0 ? 1 : -1), 16, 9, 7); g.drawImage(PLECY, 0, 7, 9, 7, k, 23, 9, 7); p(g, 'x', 9, 30, 12, 1); s.ogon ? [[k + 9, 28, 4, 1], [k + 12, 25, 1, 3]].forEach(z => p(g, 'w', ...z)) : [[k + 9, 28, 5, 1], [k + 13, 29, 2, 1]].forEach(z => p(g, 'w', ...z));
    },
  });

  const PODLEWA = kontur(obrazek(
    '...aaaaa......',
    '..aaaaaaa.....',
    '..aaacccc.....',
    '..aaccccc.....',
    '..aacccccc....',
    '...accccc.....',
    '....ccc.......',
    '...bbbbb......',
    '..bbbbbbb.....',
    '.bbbbbbbbb....',
    '.bbbbbbbbbbb..',
    '.bbbbbbbbbbbcc',
    '.bbbbbbb.bbbcc',
    '.bbbbbbb......',
    '.bbbbbbb......',
    '.bbbbbbb......',
    '.bbbbbbb......',
    '.bbbbbbbb.....',
    '.bbb.bbbb.....',
    '.bbb..bbb.....'), 1, -1, 'h', 14);
  const LISCIE = [['4', '5', '6'], ['3', '4', '5'], ['2', '3', '4']].map(([c, j, z]) => [['...cc.cc...', '.jcccccccc.', 'jj.cczcc.cc', 'jjjcczccccc', '.j.cczcc.c.', 'jjjcczccccc', '.jjcczcccc.', '..j.czc.c..', '...jczcc...', '....czc....', '.....z.....'], ['..cc.cc..', '.jccccccc', 'jj.czcc.c', 'jjcczcccc', '.jcczccc.', '..j.zc...', '...czc...', '....z....']].map(w => obrazek(...w.map(r => r.replace(/[cjz]/g, q => ({ c: c, j: j, z: z })[q])))));
  scena('dzungla', {                             // miała być jedna roślina
    oczy: [[9, 14]], klatki: [{ woda: 0, rosnie: 0 }, { woda: 1, rosnie: 1 }, { woda: 0, rosnie: 2 }],
    rysuj(g, s) {
      const w = s.woda ? 1 : 0, r = s.rosnie || 0, lisc = (k, m, x, y) => wklej(g, LISCIE[k][m], x, y); sciana(g, ['k', 'j', 'i', 'g', 'f', 'e'], 20, 9, 34); cien(g, 19, 11, 27, .88); lampaWisi(g, 19, 1, 's', 't');
      p(g, 'd', 0, 1, 11, 1); [[1, 13], [4, 8], [8, 5]].forEach(([x, d]) => { for (let i = 0; i < d + r * 4; i++) { p(g, '3', x + (i % 4 > 1 ? 1 : 0), 2 + i); if (i % 3 === 1) p(g, i % 2 ? '4' : '5', x - 1 + (i % 2) * 2, 2 + i, 2, 1); } });
      [[32, 27, 31, 8], [32, 27, 37, 15], [31, 27, 26, 17]].forEach(q => linia(g, '2', ...q)); if (r > 1) { lisc(2, 0, 13, 20); lisc(2, 0, 22, 21); lisc(1, 1, 18, 25); lisc(2, 1, 0, 24); } lisc(2, 0, 30, 17); lisc(1, 0, 31, 9 - r); lisc(1, 1, 22, 11 - r); lisc(0, 0, 25, 1 - (r >> 1)); if (r) lisc(0, 1, 20, 4); p(g, 'p', 28, 27, 9, 5); p(g, 'q', 27, 26, 11, 1); p(g, 'o', 35, 27, 2, 5);
      wklej(g, PODLEWA, 2, 11); p(g, 'I', 15, 19, 5, 5); p(g, 'q', 15, 19, 5, 1); p(g, 'H', 19, 20, 1, 4); p(g, 'I', 16, 17, 3, 1); linia(g, 'I', 20, 22, 23, 18); p(g, 'I', 23, 17, 2, 2); [[25, 19 + w], [26, 21 + w], [27, 23 + w], [25, 22 - w], [27, 25 - w]].forEach(q => p(g, 'z', q[0], q[1], 1, 1)); if (r > 1) { lisc(0, 1, 6, 22); lisc(1, 1, 0, 14); }
    },
  });

  const DZIADEK = kontur(obrazek('..CCCC..', '.CaaaaC.', '.CccccC.', '.cccccc.', '.cCCCCc.', '..CCCC..', '.bbCCbb.', 'bbbCCbbb', 'bbbbbbbb', 'bbbbbbbb', 'bbbbbbbb', 'bbbbbbbb', 'bbbbbbbb'), 1, 0, 'g'), MAMA = kontur(obrazek('...aa...', '..aaaa..', '.aaaaaa.', '.aaccca.', '.accccc.', '.accccc.', '..cccc..', '.bbccbb.', 'bbbbbbbb', 'bbbbbbbb', 'bbbbbbbb', 'bbbbbbbb', 'bbbbbbbb'), 1, 0, 'g'), DZIECKO = kontur(obrazek('..aaa...', '.aaaaa..', '.cccaaa.', 'ccccca.a', '.cccc..a', '.bbbbb..', 'bbbbbbb.', 'bbbbbbb.', 'bbbbbbb.'), -1, 0, 'g');
  const GOSCIE = {                               // kto przychodzi na puste miejsce, gdy zgasić i zapalić światło
    mikolaj: obrazek('...I....', '..III.l.', '.IIIIIl.', '.llllll.', '.lchhcl.', '.llhhll.', '.llllll.', '..llll..', '.IIllII.', 'IIIIIIII', 'IIIIIIII', 'IIIIIIII'), balwan: obrazek('..BBBB..', '..BBBB..', '.BBBBBB.', '..llll..', '.l0ll0l.', '.llqqql.', '..llll..', '.IIIIII.', '.llllIl.', 'lll0llIl', 'llllllll', 'lll0llll'),
    krowa: obrazek('s......s', 'ss.bb.ss', '.llbbbb.', 'EllbbbbE', '.l0bb0b.', '.lllbbb.', '.EEEEEE.', '.EHEEHE.', '..EEEE..', '.llbbbb.', 'llllbbbb', 'llllbbbb'), robot: obrazek('...I....', '...C....', '.DDDDDD.', '.DbbbbD.', '.DFbbFD.', '.DbbbbD.', '.CDDDDC.', '...CC...', '.DDDDDD.', 'CDIDuDDC', 'CDDDDDDC', 'CDDDDDDC'),
  }, KOLEJNY = Object.keys(GOSCIE);
  scena('wigilia', {                             // przy stole czeka puste miejsce dla niespodziewanego gościa
    oczy: [[2, 11], [10, 12], [24, 15]], klatki: [{ ogien: 0 }, { ogien: 1, oplatek: 1 }, { ogien: 0, gosc: 'krowa' }, { ogien: 1, gosc: 'balwan' }],
    rysuj(g, s) {
      const f = s.ogien || 0; sciana(g, ['j', 'h', 'g', 'f', 'e', 'd'], 20, 17, 26 + f); cien(g, 21, 17, 25 + f, .86); p(g, 'd', 15, 3, 10, 9); p(g, 'v', 16, 4, 8, 7); p(g, 'd', 19, 4, 1, 7); p(g, 'l', 22, 6); if (f) [[21, 6], [23, 6], [22, 5], [22, 7]].forEach(q => p(g, 'y', ...q));
      for (let x = 0; x < 40; x++) { const y = Math.round(.6 + Math.sin(x * .32) * 1.1); p(g, x % 3 ? '3' : '2', x, 0, 1, y + 1); p(g, x % 2 ? '4' : '3', x, y + 1); if (x % 6 === 2) p(g, ['u', 'I', 'F'][((x - 2) / 6 + f) % 3], x, y + 2); }
      if (s.gosc) wklej(g, GOSCIE[s.gosc], 31, 10); else { p(g, 'g', 31, 9, 1, 13); p(g, 'g', 38, 9, 1, 13); p(g, 'h', 31, 9, 8, 1); [12, 15, 18].forEach(y => p(g, 'f', 32, y, 6, 1)); }
      wklej(g, DZIADEK, 0, 9); wklej(g, MAMA, 8, 9); wklej(g, DZIECKO, 23, 13); if (s.oplatek) { p(g, 'b', 6, 18, 3, 2); p(g, 'c', 8, 17, 2, 2); p(g, 'l', 9, 15, 2, 2); }
      p(g, 'k', 0, 22, 40, 1); for (let x = 0; x < 40; x++) { const d = Math.abs(x - 20); p(g, d < 9 ? 'j' : d < 15 ? 'i' : 'h', x, 23); p(g, x % 6 < 2 ? (d < 12 ? 'h' : 'g') : d < 8 ? 'g' : d < 16 ? 'f' : 'e', x, 24, 1, 8); } p(g, 'H', 0, 28, 40, 1); for (let x = 1; x < 40; x += 4) p(g, 'H', x, 27, 2, 1);
      [1, 9, 23, 33].forEach(x => { p(g, 'l', x, 21, 5, 1); p(g, 'z', x, 22, 5, 1); }); [2, 10, 24].forEach(x => p(g, 'n', x + 1, 21, 2, 1)); p(g, '4', 17, 21, 6, 1); p(g, 'I', 18, 21); p(g, 'I', 21, 21);
      [[19, 14]].forEach(([x, y]) => { p(g, 'l', x, y, 2, 21 - y); p(g, 'u', x, y - 3, 2, 3); p(g, 'q', x + (f ? 1 : 0), y - 4 + f); p(g, 'l', x, y - 1, 2, 1); });
    },
  });

  const SKUPIONY = kontur(obrazek('.....aaaaa...', '....aaaaaaa..', '...ccccaaaaa.', '...cccccaaaa.', '..ccccccaaaa.', '...ccccccaa..', '....ccccc....', '.....cccc....', '....bbbbbbb..', '...bbbbbbbbbb', '..bbbbbbbbbbb', '..bbbbbbbbbbb', '.bbbb.bbbbbbb', '.bbb..bbbbbbb', '.bbb..bbbbbbb', '.bbbbbbbbbbbb', '..bbbbbbbbbbb'), -1, -1, 'g', 13);
  const NAMIOTY = [[1, 23], [7, 23], [13, 23], [4, 16], [10, 16], [7, 9]];
  scena('domek', {                               // domek z kart. Wystarczy, że mrugnie światło
    oczy: [[30, 13]], klatki: [{ ile: 6 }, { ile: 5 }, { leci: 1 }, { leci: 2 }],
    rysuj(g, s) {
      const n = s.leci ? 0 : s.ile === undefined ? 6 : s.ile; sciana(g, ['k', 'j', 'h', 'g', 'f', 'e'], 18, 10, 34); cien(g, 18, 12, 28, .88); lampaWisi(g, 24, 0, '3', '4'); rameczka(g, 1, 3, 6, 7, 'n', 'o');
      p(g, 'g', 0, 24, 40, 1); p(g, 'e', 0, 25, 40, 2); p(g, 'd', 0, 27, 40, 5); NAMIOTY.slice(0, n).forEach(([x, y], i) => { linia(g, 'l', x, y, x + 3, y - 6); linia(g, 'l', x + 1, y, x + 3, y - 5); linia(g, 'D', x + 6, y, x + 3, y - 6); linia(g, 'C', x + 5, y, x + 3, y - 5); p(g, i % 2 ? '0' : 'I', x + 2, y - 3); });
      if (n > 4) p(g, 'l', 3, 17, 15, 1); else if (n > 3) p(g, 'l', 3, 17, 9, 1); if (n > 5) p(g, 'l', 6, 10, 9, 1);
      const L = s.leci; if (L) (L === 1 ? [[3, 7], [9, 4], [14, 9], [6, 14], [18, 13], [11, 17], [2, 19], [20, 6]] : [[2, 22], [6, 23], [9, 21], [13, 23], [16, 22], [19, 23], [11, 22], [4, 21]]).forEach(([x, y], i) => { const w = (i + L) % 2 ? 4 : 2; p(g, i % 3 ? 'l' : 'D', x, y, w, 5 - w > 2 ? 4 : 2); p(g, i % 2 ? '0' : 'I', x + (w >> 1), y + 1); });
      wklej(g, SKUPIONY, 26, 9 - (L === 1 ? 1 : 0)); if (L) { linia(g, 'b', 28, 21, 24, 13); linia(g, 'b', 29, 21, 25, 13); p(g, 'c', 23, 11, 3, 3); linia(g, 'b', 37, 20, 38, 11); linia(g, 'b', 38, 20, 39, 11); p(g, 'c', 37, 8, 3, 3); } else { const q = NAMIOTY[Math.min(5, n)], X = Math.max(15, Math.min(22, q[0] + 8)), Y = Math.max(8, q[1] - 4); linia(g, 'b', 28, 21, X + 1, Y + 1); linia(g, 'b', 28, 22, X + 1, Y + 2); p(g, 'c', X, Y, 2, 2); if (n < 6) { p(g, 'l', X - 2, Y - 3, 2, 4); p(g, 'I', X - 2, Y - 2); } }
    },
  });

  const ZLY = kontur(obrazek(
    '....III......',
    '..IIIIIII....',
    'l.IIIIIIII...',
    'lIIHHHHHHH...',
    '....ccccccc..',
    '....cccccccc.',
    '....ccccccc..',
    '.....ccc0c...',
    '......cccc...',
    '...bbbbbbb...',
    '..bbbbbbbbb..',
    '.bbbbbbbbbbb.',
    '.bbbbbbbbbbbb',
    '.bbbbbbbb.bbb',
    '.bbbbbbbb....',
    '.bbbbbbbb....',
    '.bbbbbbbb....',
    '.bbbb.bbbb...',
    '.bbb...bbb...',
    '.ccc...ccc...'), 1, -1, 'g', 15);
  scena('miotla', {                              // piętro wyżej jest impreza. Gdy ją zgasisz, wreszcie zaśnie
    oczy: [[13, 13]], klatki: [{ stuk: 0 }, { stuk: 1 }, { jest: false }],
    rysuj(g, s) {
      const u = s.stuk ? 3 : 0, l = s.stuk ? -1 : 0; sciana(g, ['k', 'j', 'h', 'g', 'f', 'e'], 28, 8, 36); podloga(g, 29); cien(g, 26, 11, 29, .88); rameczka(g, 1, 3, 7, 6, '4', '3'); linia(g, 'b', 33, 0, 33 + l, 3); p(g, 'n', 31 + l, 3, 5, 1); p(g, 'o', 30 + l, 4, 7, 2); p(g, 'l', 31 + l, 6, 5, 1);
      p(g, 'c', 0, 17, 2, 14); p(g, 'C', 2, 25, 9, 3); p(g, 'D', 2, 25, 9, 1); p(g, 'w', 9, 26, 29, 4); p(g, 'x', 9, 26, 29, 1); p(g, 'c', 0, 30, 38, 1);
      p(g, 'c', 23, 1, 1, 20); p(g, 'c', 23, 4 - u, 1, 18); p(g, 'I', 21, 20 - u, 5, 1); p(g, 't', 21, 21 - u, 5, 4); [21, 23, 25].forEach(x => p(g, 's', x, 22 - u, 1, 3)); if (!u) blask(g, 28, 8, 36, ['k', 'j', 'h', 'g', 'f', 'e'], 23, 0, 1, 4);
      wklej(g, ZLY, 8, 6); linia(g, 'b', 17, 18, 21, 17 - u); linia(g, 'b', 17, 19, 21, 18 - u); p(g, 'c', 21, 15 - u, 4, 3); linia(g, 'b', 18, 16, 21, 12 - u); linia(g, 'b', 18, 17, 21, 13 - u); p(g, 'c', 21, 10 - u, 4, 3);
      if (u) { [[20, 0], [21, 1], [25, 1], [26, 0], [19, 2], [27, 2]].forEach(q => p(g, 'l', ...q)); [[22, 5], [26, 6], [20, 8]].forEach(q => p(g, 'D', ...q)); }
    },
    noc(g, s) { ZASYPIA(g, s); p(g, 'I', 6, 17, 4, 2); p(g, 'I', 4, 18, 3, 1); p(g, 'l', 3, 19); },
  });
  // ciemny pokój, ktoś śpi pod kołdrą
  function ZASYPIA(g, s) {
    N.ZWYKLE.ciemne(g, { r: 0 }); p(g, '0', 0, 16, 2, 14); p(g, 'x', 2, 21, 9, 3); p(g, 'y', 2, 21, 9, 1); p(g, '0', 6, 18, 5, 4); for (let x = 9; x < 38; x++) { const h = Math.round(3 + 2.2 * Math.sin((x - 9) / 29 * Math.PI) + (s.z & 1 ? .7 : 0)); p(g, 'w', x, 26 - h, 1, h + 4); p(g, 'x', x, 26 - h); } p(g, '0', 0, 30, 38, 1);
    [[0, 0], [3, -5], [7, -11]].forEach((q, i) => { if (i <= (s.z || 0) % 3) Z[i](g, 13 + q[0], 13 + q[1], i ? 'y' : 'x'); });
  }

  scena('joga', {                                // pies robi psa z głową w dół. Wychodzi mu lepiej
    oczy: [[24, 25], [3, 24]], klatki: [{ wdech: 0 }, { wdech: 1 }, { lezy: 1 }],
    rysuj(g, s) {
      const w = s.wdech ? 1 : 0, gruba = (k, a, b, c, d, r) => { const n = Math.max(Math.abs(c - a), Math.abs(d - b)); for (let i = 0; i <= n; i++) p(g, k, Math.round(a + (c - a) * i / n) - (r >> 1), Math.round(b + (d - b) * i / n) - (r >> 1), r, r); };
      sciana(g, ['k', 'j', 'h', 'g', 'f', 'e'], 20, 11, 34); podloga(g, 27); cien(g, 20, 14, 28, .86); lampaWisi(g, 20, 1, 'q', 'r'); rameczka(g, 33, 4, 6, 8, 's', 't'); p(g, 'H', 17, 29, 22, 2); p(g, 'I', 17, 29, 22, 1); p(g, '4', 1, 29, 13, 2); p(g, '5', 1, 29, 13, 1);
      if (s.lezy) { gruba('b', 19, 27, 37, 28, 4); p(g, 'c', 17, 24, 5, 5); p(g, 'a', 16, 23, 5, 3); gruba('b', 7, 24, 7, 27, 3); p(g, 'b', 6, 18, 9, 4); p(g, 'b', 13, 21, 3, 8); p(g, 'b', 6, 21, 3, 8); p(g, 'b', 12, 15, 6, 5); p(g, 'b', 13, 13, 1, 2); p(g, 'b', 17, 13, 1, 2); p(g, 'E', 17, 20, 2, 2); linia(g, 'b', 6, 18, 3, 14); [[24, 16], [28, 13], [32, 17]].forEach(q => p(g, 'u', ...q)); return; }
      gruba('b', 19, 27, 28, 13 - w, 4); gruba('b', 28, 13 - w, 35, 27, 4); gruba('b', 30, 13 - w, 37, 27, 3); p(g, 'b', 26, 11 - w, 5, 4); p(g, 'c', 17, 27, 4, 2); p(g, 'c', 35, 27, 4, 2); p(g, 'c', 24, 21, 5, 5); p(g, 'a', 25, 22, 5, 5); p(g, 'a', 28, 26, 2, 2); [[26, 11 - w, 5], [25, 12 - w, 1], [24, 14 - w, 1], [22, 16 - w, 1], [31, 12 - w, 1]].forEach(q => p(g, 'g', q[0], q[1], q[2], 1));
      p(g, 'b', 9, 19 - w, 5, 5); gruba('b', 11, 21 - w, 5, 25, 4); p(g, 'b', 1, 24, 6, 4); p(g, 'b', 5, 22, 2, 3); p(g, 'b', 0, 26, 3, 2); p(g, 'b', 2, 28, 5, 1); p(g, 'b', 10, 23, 2, 6); p(g, 'b', 13, 22, 2, 7); p(g, 'g', 9, 19 - w, 5, 1); linia(g, 'b', 13, 19 - w, 15 + w, 13); linia(g, 'b', 14, 19 - w, 16 + w, 14); p(g, 'l', 3, 25);
    },
  });

  const DZIECI = [kontur(obrazek('..a.a.aaa...', '.aaaaaaaaa..', 'aaaaaaaaaaa.', 'aaaccccccaa.', 'aacccccccca.', 'aacccccccc..', '.ccccccccc..', '..ccccccc...', '....ccc.....', '..bbbbbbb...', '.bbbbbbbbb..', 'bbbbbbbbbbb.', 'bbbbbbbbbbb.', 'bbbbbbbbbbb.', 'bbbbbbbbbbb.', 'bbbbbbbbbbb.', 'bbbbbbbbbbb.', 'bbbbbbbbbbb.', 'bbbbbbbbbbb.', 'bbbbbbbbbbb.'), 0, -1, 'g', 12), kontur(obrazek('...IIIII....', '..IIIIIII...', '.IIIIIIIII..', '.HHHHHHHHHH.', '..cccccccc..', '..cccccccc..', '..cccccccc..', '...cccccc...', '....ccc.....', '..bbbbbbb...', '.bbbbbbbbb..', 'bbbbbbbbbbb.', 'bbbbbbbbbbb.', 'bbbbbbbbbbb.', 'bbbbbbbbbbb.', 'bbbbbbbbbbb.', 'bbbbbbbbbbb.', 'bbbbbbbbbbb.', 'bbbbbbbbbbb.', 'bbbbbbbbbbb.'), 0, -1, 'g', 12)];
  const KSIEZYC = obrazek('...uuu.', '.uuu...', '.uu....', 'uuu....', 'uuu....', '.uuu..u', '.uuuuuu', '...uuu.');
  const puszka = kto => ({                       // telefon z dwóch puszek i sznurka: drugi koniec jest parę pięter dalej
    oczy: [[13, 16]], klatki: [{ mowi: 1 }, { mowi: 0 }, { mowi: 0, smiech: 1 }],
    rysuj(g, s) {
      const m = s.mowi, h = s.smiech ? 1 : 0; sciana(g, ['j', 'i', 'h', 'g', 'f', 'e'], 26, 9, 34); cien(g, 26, 11, 27, .88); if (kto) lampaWisi(g, 31, 1, 'w', 'x'); else { p(g, 'b', 33, 0, 1, 2); wklej(g, KSIEZYC, 29, 2); }
      (kto ? [[33, 13, '6'], [36, 13, 'E'], [34, 10, 'u']] : [[4, 4, 'E'], [9, 7, '6']]).forEach(q => { if (!kto) p(g, 'b', q[0] + 1, 0, 1, q[1]); p(g, q[2], q[0], q[1], 3, 3); }); if (kto) p(g, 'd', 30, 16, 10, 1);
      wklej(g, DZIECI[kto], 14, 12 - h); if (h) [[13, 10, 11, 8], [19, 9, 19, 6], [26, 10, 28, 8]].forEach(q => linia(g, 'k', ...q));
      const X = m ? 10 : 9, Y = m ? 17 : 14; p(g, 'C', X, Y, 5, 5); p(g, kto ? 'x' : 'I', X, Y + 1, 5, 3); p(g, 'D', X, Y, 5, 1); p(g, 'c', X + 3, Y + 4, 3, 3); linia(g, 'b', 15, 25, X + 2, Y + 6); linia(g, 'b', 15, 26, X + 2, Y + 7); linia(g, 'l', X - 1, Y + 2, 0, kto ? 1 : 31); if (m) [[9, 13, 7, 11], [13, 14, 13, 11]].forEach(q => linia(g, 'k', ...q));
    },
  });
  scena('puszkaA', puszka(0)); scena('puszkaB', puszka(1));

  const ZONA = kontur(obrazek('...aaa...', '..aaaaa..', '..aaaaa..', '..acccaa.', '...ccc...', '..bbbbb..', '.bbbbbbb.', 'bb.bbb.bb', 'b..bbb..b', 'bb.bbb.bb', '.bbbbbbb.', '..bbbbb..', '..bbbbb..', '.bbbbbbb.', '.bbbbbbb.', '.bbbbbbb.', '.bbbbbbb.', '..cc.cc..', '..cc.cc..', '..cc.cc..', '..bb.bb..'), 0, 0, 'g');
  scena('lornetka', {                            // ktoś patrzy na nas. Kiedy to zauważysz, udaje, że go nie ma
    oczy: [[12, 18, 'z', 9, 1]], klatki: [{ jak: 0, blysk: 0 }, { jak: 0, blysk: 1 }, { jak: 1 }, { jak: 2 }],
    rysuj(g, s) {
      const j = s.jak || 0, y = [0, 7, 14][j]; sciana(g, ['f', 'e', 'd', 'c', 'b'], 30, 14, 34); p(g, 'e', 27, 1, 13, 31); blask(g, 34, 9, 24, ['k', 'j', 'i', 'h', 'g'], 29, 3, 10, 28); p(g, 'c', 28, 2, 1, 30); for (let x = 6; x < 28; x++) for (let k = 27; k < 32; k++) if (raster(x, k, (x - 6) / 26)) p(g, 'f', x, k); wklej(g, ZONA, 30, 9);
      for (let x = 0; x < 8; x++) p(g, x % 3 ? '2' : '3', x, 0, 1, 32); p(g, '3', 0, 0, 27, 1);
      if (j < 2) { p(g, 'a', 11, 9 + y, 13, 5); p(g, 'a', 12, 8 + y, 11, 1); p(g, 'a', 10, 11 + y, 15, 3); p(g, 'g', 13, 8 + y, 10, 1); p(g, 'g', 24, 11 + y, 1, 2); p(g, 'd', 11, 14 + y, 13, 12); p(g, 'c', 11, 14 + y, 5, 12); p(g, 'g', 24, 14 + y, 1, 8); p(g, 'c', 12, 23 + y, 11, 3);
        [13, 21].forEach(x => { kolo(g, '0', x, 18 + y, 4); kolo(g, 'B', x, 18 + y, 3); kolo(g, 'x', x, 18 + y, 2); p(g, 'y', x - 1, 16 + y, 2, 2); p(g, 'l', x - 1, 17 + y, s.blysk ? 3 : 1, s.blysk ? 2 : 1); }); p(g, 'A', 17, 17 + y, 1, 3); p(g, 'd', 6, 17 + y, 3, 6); p(g, 'g', 26, 17 + y, 2, 6); p(g, 'd', 25, 18 + y, 2, 5); p(g, 'b', 4, 23 + y, 7, 10); p(g, 'b', 24, 23 + y, 6, 10); p(g, 'b', 8, 26 + y, 20, 6); }
      else { p(g, 'a', 13, 30, 9, 2); p(g, 'g', 14, 30, 7, 1); p(g, 'd', 7, 29, 3, 3); p(g, 'd', 25, 29, 3, 3); }
    },
  });

  const NOGI = [['.bb.bb..', '.bb..bb.', 'bb...bb.'], ['..bbb...', '..bbb...', '..bbbb..']];
  const idacy = (...w) => NOGI.map(n => kontur(obrazek(...w, ...n), -1, -1, 'g', w.length));
  const Z_PSEM = idacy('..IIII..', '..IIII..', '..cccc..', '.ccccc..', '..cccc..', '...cc...', '.bbbbbb.', 'bbbbbbb.', 'bbbbbbbb', 'bb.bbbbb', '.bbbbbb.', '.bbbbbb.', '.bbbbbb.'), NIESIE = idacy('..aaaa..', '.aaaaa..', '.aacccc.', '.aacccc.', '..cccc..', '...cc...', '.bbbbbb.', 'bbbbbbbb', 'bbbbbbbb', 'bbbbbb..', '.bbbbbb.', '.bbbbbb.', '.bbbbbb.');
  const PSINA = [['b.......', 'b.....b.', '.bbbbbbb', '.bbbbbbb', '.b.b.b..', '.b.b.b..'], ['.b......', '.b....b.', '.bbbbbbb', '.bbbbbbb', '..b.b.b.', '.b..b..b']].map(w => kontur(obrazek(...w.map(r => [...r].reverse().join(''))), 1, -1, 'h'));
  const GWIAZDOR = idacy('..tttt..', '.tttttt.', '.ttcccc.', '.ttcccc.', '..tccc..', '.nnnnnn.', '.nnnnnnn', 'nnnnnnnn', 'nnnnnnn.', '.nnnnnn.', '.nnnnnn.'), ANIOL = idacy('..uuuu..', '.aaaaa..', '.aacccc.', '.aacccc.', '..cccc..', 'D.llll.D', 'DDllllDD', 'DDllllDD', 'D.llll.D', '.llllll.', '.llllll.', '.llllll.'), TURON = [0, 1].map(k => kontur(obrazek('s....s....', 's....s....', '.bbbbb....', '.bbubbbb..', '.bbbbbbbb.', k ? '..bbbIIII.' : '..bbbbbbb.', k ? '..bbbb....' : '..bbbb....', k ? '..bbbbbbb.' : '.bbbbb....', '.bbbbbbb..', 'bbbbbbbb..', 'bbbbbbbb..', 'bbbbbbbb..', k ? '.bb..bb...' : '..bb.bb...', k ? 'bb...bb...' : '..bbbb....'), 0, -1, 'g', 9));
  const GWIAZDA = [obrazek('....u....', '....u....', '.u.uuu.u.', '..uuuuu..', 'uuuIIIuuu', '..uuuuu..', '.u.uuu.u.', '....u....', '....u....'), obrazek('....t....', '.t..u..t.', '..uuuuu..', '..uuIuu..', 'tuuIlIuut', '..uuIuu..', '..uuuuu..', '.t..u..t.', '....t....')];
  const stopa = t => [Math.round(t * 5), Math.round(30 - t * 2)];
  function klatkaSchodowa(g, s) {                // olejna lamperia, czerwona poręcz, kulista lampa. s.kto: kto idzie, s.t: na którym jest stopniu
    const t = s.t || 0, k = Math.abs(Math.floor(t * 2)) % 2, w = (img, d, dx) => { const [x, y] = stopa(t + d); wklej(g, img, x - 4 + (dx || 0), y - img.height + 1); }, [X, Y] = stopa(t);
    sciana(g, ['k', 'j', 'i', 'h', 'g', 'f'], 14, 7, 38); for (let x = 0; x < 40; x++) { const y = Math.round(20 - x * .4); p(g, x < 28 ? '4' : '3', x, y, 1, 32); p(g, 'b', x, y); if (raster(x, 0, .8 - Math.abs(x - 14) / 22)) p(g, '5', x, y + 1, 1, 8); } cien(g, 16, 11, 31, .82); p(g, 'b', 5, 0, 3, 1); kolo(g, 'l', 6, 4, 3); p(g, 'k', 5, 7, 3, 1);
    for (let i = -1; i < 9; i++) p(g, 'b', i * 5 + 2, 30 - i * 2 - 5, 1, 6); for (let x = 0; x < 40; x++) { const y = Math.round(25 - (x - 2) * .4); p(g, 'n', x, y); p(g, 'o', x, y - 1); }
    if (s.kto === 'pies') { w(Z_PSEM[k], .9); w(PSINA[k], -1.5); const a = stopa(t + .9), b = stopa(t - 1.5); linia(g, 'I', a[0] - 3, a[1] - 7, b[0] + 1, b[1] - 3); }
    if (s.kto === 'prezent') { w(NIESIE[k], -.6); p(g, 'I', X - 2, Y - 17, 14, 13); p(g, 'q', X - 2, Y - 17, 14, 1); p(g, 'H', X + 11, Y - 16, 1, 12); p(g, 'H', X - 2, Y - 5, 14, 1); p(g, 'u', X + 4, Y - 17, 2, 13); p(g, 'u', X - 2, Y - 12, 14, 2); p(g, 't', X + 4, Y - 10, 2, 6); [[1, -20, 3, 2], [6, -20, 3, 2], [3, -19, 4, 2]].forEach(q => p(g, 'u', X + q[0], Y + q[1], q[2], q[3])); p(g, 'c', X - 3, Y - 9, 3, 3); }
    if (s.kto === 'dywan') { w(NIESIE[k], 0); for (let i = 0; i < 26; i++) { const x = X - 13 + i, y = Y - 12 - Math.round(i * .3); p(g, 'H', x, y, 1, 5); if (i < 2 || i > 23) p(g, 'j', x, y, 1, 5); else if (i % 6 < 2) p(g, 't', x, y + 1, 1, 3); } p(g, 'c', X + 1, Y - 11, 3, 2); }
    if (s.kto === 'koleda') { w(ANIOL[k], -3.2); w(TURON[k], -1.2); w(GWIAZDOR[k], .9); const [x, y] = stopa(t + .9); linia(g, 'e', x + 3, y - 5, x + 8, y - 10); wklej(g, GWIAZDA[s.obrot === undefined ? Math.floor(t) & 1 : s.obrot], x + 5, y - 18); }
    for (let i = -1; i < 9; i++) { const x = i * 5, y = 30 - i * 2; p(g, 'c', x, y + 1, 5, 32); p(g, 'g', x, y + 1, 5, 1); p(g, 'e', x, y + 2, 1, 2); }
  }
  scena('schody', {                              // światło na klatce: zapala się, gdy ktoś idzie, i samo gaśnie
    klatki: [{ kto: 'pies', t: 3.5 }, { kto: 'koleda', t: 4 }, { kto: 'prezent', t: 4 }, { kto: 'dywan', t: 4 }], rysuj: klatkaSchodowa,
    noc(g) { N.ZWYKLE.ciemne(g, { r: 0 }); for (let i = -1; i < 9; i++) p(g, '#1b2848', i * 5, 31 - i * 2, 5, 1); for (let x = 0; x < 40; x++) p(g, '#1b2848', x, Math.round(24 - (x - 2) * .4)); },
  });

  const POZY = [['bb.........bb', 'bb.........bb', '.bb..bbb..bb.', '.bb.bbbbb.bb.', '..bbbbbbbbb..', '..bbbbbbbbb..', '....bbbbb....', '...bbbbbbb...', '...bbbbbbb...', '...bbbbbbb...', '...bbbbbbb...', '....bbbbb....', '....bbbbb....', '....bb.bb....', '....bb.bb....', '....bb.bb....', '....bb.bb....', '....bb.bb....'], ['.........bb', '..bbbb...bb', '.bbbbbb.bb.', '.bbbbbb.bb.', '.bbbbbbbb..', '..bbbb.b...', '.bbbbbbb...', 'bbbbbbbb...', 'bb.bbbbb...', 'b..bbbbb...', 'bb.bbbbb...', '.bbbbbbb...', '...bbbbb...', '...bb.bb...', '...bb.bb...', '...bb.bb...', '...bb.bb...', '...bb.bb...'], ['....bbbb....', '...bbbbbbb..', '...bbbbb.bb.', '...bbbbb..bb', 'bb..bbb...bb', '.bb.bbb.bbb.', '..bbbbbbbb..', '...bbbbbb...', '....bbbb....', '....bbbb....', '...bbbbbb...', '..bbbbbbbb..', '..bbbbbbbb..', '.bbbbbbbbbb.', '....b..b....', '....b..b....', '....b..b....', '....b..b....']];
  const TANCZY = POZY.map(w => { const s = obrazek(...w.map(r => r.replace(/b/g, '0'))); return { c: kontur(s, -1, 0, 'E', 8), z: kontur(s, 1, 0, 'z', 8) }; });
  scena('impreza', {                             // girlanda, kula i sąsiad piętro niżej, który ma inne zdanie
    swiatlo: ['H', 'm', 'm'], oczy: [[1, 17], [9, 13], [22, 17], [30, 14]], klatki: [{ takt: 0 }, { takt: 1 }, { takt: 2 }, { cisza: 1, takt: 1 }],
    rysuj(g, s) {
      const t = (s.takt || 0) % 4, c = t % 2, q0 = s.cisza ? 1 : 0; sciana(g, c ? ['I', 'I', 'H', 'n', 'm', 'a'] : ['y', 'y', 'x', 'w', 'w', 'v'], c ? 12 : 28, 14, 30); cien(g, c ? 12 : 28, 14, 30, .5, !c);
      for (let i = 0; i < 10; i++) p(g, c ? 'E' : 'z', (i * 11 + t * 3) % 40, 7 + (i * 7 + t) % 6);
      p(g, '0', 20, 0, 1, 2); kolo(g, 'B', 20, 5, 3); for (let y = 2; y < 9; y++) for (let x = 17; x < 24; x++) if ((x + y + t) % 3 === 0 && Math.hypot(x - 20, y - 5) < 3.4) p(g, (x + t) % 2 ? 'l' : 'D', x, y);
      for (let x = 0; x < 40; x++) { const y = Math.round(Math.sin((x % 20) / 20 * Math.PI) * 3); p(g, '0', x, y); if (x % 4 === 2) p(g, ['u', 'I', 'F', '6'][((x >> 2) + t) % 4], x, y + 1, 1, 2); }
      [[0, -1, 13], [2, 11, 14], [1, 23, 12], [0, 30, 16]].forEach((q, i) => wklej(g, TANCZY[q0 ? 1 : q[0]][c ? 'c' : 'z'], q[1], q[2] + (q0 ? 3 : (i + t) % 2 ? 0 : 2)));
    },
  });

  const SZOPKARZ = kontur(obrazek('...aaaaa..', '..aaaaaaa.', '..aaacccc.', '..aacccccc', '..aaccccc.', '...acccc..', '....ccc...', '...bbbbb..', '..bbbbbbb.', '.bbbbbbbbb', '.bbbbbbbbb', '.bbbbbbbb.', 'bbbbbbbbb.', 'bbbbbbbbb.', 'bbbbbbbbb.', 'bbbbbbbbb.', 'bbbbbbbbb.', 'bbbbbbbbb.'), 1, -1, 'g', 9);
  const okienkaSzopki = g => { [18, 34].forEach(x => [15, 19, 23].forEach(y => { p(g, 'u', x, y, 1, 2); p(g, 'l', x, y); })); p(g, 'u', 23, 16, 7, 9); p(g, 'k', 24, 17, 5, 5); p(g, 'x', 24, 21, 2, 3); p(g, 'h', 24, 20); p(g, 'n', 28, 21, 1, 3); p(g, 'h', 28, 20); p(g, 'l', 26, 23, 2, 1); [[26, 0, 1, 5], [24, 2, 5, 1], [25, 1, 3, 3]].forEach(q => p(g, 'u', ...q)); p(g, 'l', 26, 2); };
  scena('szopka', {                              // ktoś kończy krakowską szopkę
    oczy: [[5, 12]], klatki: [{ pedzel: 0, blysk: 0 }, { pedzel: 1, blysk: 1 }, { pedzel: 0, blysk: 2 }],
    rysuj(g, s) {
      const b = s.blysk || 0, r = s.pedzel || 0; sciana(g, ['j', 'h', 'g', 'f', 'e', 'd'], 25, 12, 34); cien(g, 25, 13, 27, .9);
      const wieza = (x, y) => { p(g, 'u', x, y); p(g, 't', x, y + 1, 1, 2); p(g, 'y', x, y + 3, 1, 3); p(g, 'x', x - 1, y + 5, 3, 3); p(g, 'y', x - 1, y + 5, 1, 3); p(g, 't', x - 2, y + 8, 5, 1); p(g, 'I', x - 2, y + 9, 5, 17 - y); p(g, 't', x - 2, y + 9, 1, 17 - y); p(g, 'H', x + 2, y + 9, 1, 17 - y); for (let j = y + 13; j < 25; j += 4) p(g, 'F', x - 1, j, 3, 1); };
      wieza(18, 5); wieza(34, 5); p(g, '4', 21, 13, 11, 13); p(g, '5', 21, 13, 11, 1); p(g, 'I', 23, 9, 7, 4); p(g, 'I', 24, 7, 5, 2); p(g, 'q', 24, 8, 1, 4); p(g, 'I', 25, 6, 3, 1); p(g, 't', 22, 12, 9, 1); p(g, 't', 26, 4, 1, 2); [22, 30].forEach(x => { p(g, 'x', x, 14, 1, 3); p(g, 'z', x, 14); }); p(g, 'l', 24, 15, 5, 1); okienkaSzopki(g); p(g, 't', 21, 25, 11, 1);
      [[19, 9], [33, 12], [25, 9], [28, 11], [35, 17], [17, 20], [30, 18]].forEach((q, i) => { if ((i + b) % 3 === 0) p(g, 'l', q[0], q[1]); });
      p(g, 'd', 0, 26, 40, 6); p(g, 'f', 0, 26, 40, 1); [['F', 14, 27], ['I', 16, 28], ['u', 11, 28], ['5', 36, 27], ['E', 38, 28]].forEach(q => p(g, q[0], q[1], q[2], 2, 1)); p(g, 'z', 1, 21, 3, 5); p(g, 'l', 1, 21, 1, 4); p(g, 'g', 2, 18, 1, 3);
      wklej(g, SZOPKARZ, 1, 8); linia(g, 'b', 9, 18, 13, 20 - r); linia(g, 'b', 9, 19, 13, 21 - r); p(g, 'c', 13, 19 - r, 2, 2); p(g, 't', 14, 17 - r, 1, 2);
    },
    noc(g) { N.ZWYKLE.ciemne(g, { r: 0 }); blask(g, 26, 19, 15, ['e', 'c', 'b', 'v'], 12, 5, 28, 22); p(g, 'b', 16, 14, 5, 12); p(g, 'b', 32, 14, 5, 12); p(g, 'b', 21, 12, 11, 14); p(g, 'b', 23, 7, 7, 6); okienkaSzopki(g); },      // gdy zgaśnie lampa, świecą okienka szopki
  });

  const WYWOLUJE = kontur(obrazek('....aaaaa..', '...aaaaaaa.', '..ccccaaaa.', '..cccccaaa.', '.ccccccaaa.', '..ccccaaa..', '...cccc....', '...bbbbbb..', '..bbbbbbbbb', '.bbbbbbbbbb', '.bbb.bbbbbb', 'bbb..bbbbbb', 'bb...bbbbbb', 'c....bbbbbb', '.....bbbbbb', '.....bbbbbb'), -1, -1, 'p', 14);
  scena('ciemnia', {                             // czerwone światło, zdjęcia schną na sznurku, w kuwecie coś się pokazuje. Tylko nie zapalaj światła
    swiatlo: ['H', 'm', 'm'], oczy: [[26, 12]], klatki: [{ wyw: 0 }, { wyw: 2 }, { biale: 1 }],
    rysuj(g, s) {
      const w = s.wyw || 0, B = s.biale; sciana(g, B ? ['k', 'j', 'i', 'h', 'g'] : ['p', 'o', 'n', 'n', 'm', 'a'], 22, 4, 36); p(g, 'b', 22, 0, 1, 1); p(g, B ? 'l' : 'I', 20, 1, 5, 3); p(g, B ? 'u' : 'q', 21, 2, 3, 2); for (let x = 0; x < 40; x++) p(g, 'a', x, 6 + Math.round(Math.sin(x / 40 * Math.PI) * 2));
      [[2, 7], [9, 8], [27, 8], [34, 7]].forEach(([x, y], i) => { p(g, 'a', x + 2, y - 1, 1, 2); p(g, B ? 'D' : 'q', x, y + 1, 5, 6); p(g, B ? '0' : 'n', x + 1, y + 2, 3, 4); if (B) return; if (i === 0) { p(g, 'p', x + 1, y + 2, 3, 2); p(g, 'q', x + 3, y + 2); } if (i === 1) { p(g, 'a', x + 2, y + 3, 1, 3); p(g, 'p', x + 1, y + 2, 3, 1); } if (i === 2) { p(g, 'p', x + 1, y + 4, 3, 1); p(g, 'q', x + 2, y + 3); } if (i === 3) p(g, 'p', x + 2, y + 3, 1, 3); });
      p(g, 'a', 0, 25, 40, 7); p(g, B ? 'e' : 'n', 0, 25, 40, 1); p(g, B ? 'B' : 'm', 5, 22, 16, 4); p(g, B ? 'D' : 'o', 5, 22, 16, 1); p(g, B ? '0' : 'p', 7, 23, 12, 2); if (w && !B) p(g, 'n', 11, 23, 5, 1); if (w > 1 && !B) { p(g, 'a', 10, 23, 2, 1); p(g, 'q', 13, 24, 2, 1); p(g, 'a', 15, 23, 1, 2); }
      wklej(g, WYWOLUJE, 25, 10); if (B) { [[29, 20, 24, 11], [38, 20, 39, 10]].forEach(q => { linia(g, 'b', ...q); linia(g, 'b', q[0] + 1, q[1], q[2] + 1, q[3]); p(g, 'c', q[2] - 1, q[3] - 2, 3, 3); }); } else { linia(g, 'q', 25, 23, 19, 22 + w % 2); linia(g, 'a', 25, 24, 19, 23 + w % 2); } p(g, 'a', 1, 12, 2, 13); p(g, 'a', 1, 12, 6, 2); p(g, 'a', 3, 13, 5, 6); p(g, 'n', 3, 13, 5, 1);
    },
  });

  const SWIECE = [[20, 14], [15, 17], [24, 17], [11, 20], [28, 20], [7, 23], [32, 23]];
  scena('swiecznik', {                           // spokojne okno na święta: w pokoju ciemno, na parapecie świeczki
    klatki: [{ ogien: 0 }, { ogien: 1, ile: 3 }],
    rysuj(g, s) {
      const n = s.ile === undefined ? 7 : s.ile; p(g, '#0f1427', 0, 0, 40, 32); if (n) blask(g, 20, 21, 10 + n * 2, ['d', 'c', 'b', '#141225', '#0f1427']); for (let x = 0; x < 40; x++) if (x < 6 || x > 33) p(g, x % 3 ? 'c' : 'b', x, 0, 1, 32); p(g, 'e', 5, 28, 30, 2); p(g, 'f', 5, 28, 30, 1); linia(g, 'e', 7, 27, 20, 18); linia(g, 'e', 33, 27, 20, 18); linia(g, 'd', 7, 28, 20, 19); linia(g, 'd', 33, 28, 20, 19); p(g, 'e', 19, 18, 2, 10);
      SWIECE.forEach(([x, y], i) => { p(g, i < n ? 'k' : 'C', x, y, 1, 4); if (i >= n) return; const f = (i * 3 + (s.ogien || 0)) % 4 ? 0 : 1; p(g, 'q', x - 1, y - 2, 3, 2); p(g, 'u', x, y - 3 + f, 1, 3 - f); p(g, 'l', x, y - 1); });
    },
  });

  // ------------------------------------------------------------ dawne sceny z naprzeciwko.js: te same rysunki, ale i one umieją zgasnąć
  const DAWNE = N.ZWYKLE, ciemne = /^(ciemne|firana|zaslonieta)$/, CHOINKA = [[14, 9], [12, 13], [17, 12], [11, 18], [16, 17], [22, 19], [9, 25], [13, 23], [18, 24], [21, 26], [15, 27]];
  scena('tancza', { slupek: true, rysuj: DAWNE.taniec, oczy: [[23, 15], [31, 15]] }); N.LAMPA.tancza = N.LAMPA.taniec;      // para, która tańczy tylko wtedy, gdy słychać skrzypce
  scena('choinka', { slupek: true, rysuj: DAWNE.choinka, noc(g, s) { DAWNE.ciemne(g, { r: 0 }); CHOINKA.forEach((q, i) => { if ((i + (s.lampki || 0)) % 3) p(g, ['u', 'I', 'F'][i % 3], q[0], q[1]); }); p(g, 's', 14, 3, 3, 3); } });
  scena('telewizor', { slupek: true, rysuj: DAWNE.telewizor, oczy: [[6, 16], [13, 17]] }); scena('czyta', { slupek: true, rysuj: DAWNE.czyta, oczy: [[21, 14]] }); scena('roleta', { slupek: true, rysuj: DAWNE.roleta });
  const oczy = (g, L) => L.forEach(([x, y, k, odstep, duze]) => { const w = k && !duze ? 1 : 2; [0, odstep || (k ? 2 : 4)].forEach(d => p(g, k || 'l', x + d, y, w, w)); });      // para oczu w ciemności: ludzie mają białe, zwierzęta mniejsze i kolorowe
  const zamelduj = n => {                        // każda scena umie dwie rzeczy: siebie i ciemny pokój, w którym przez chwilę widać oczy
    const q = SC[n]; if (q.swiatlo) N.SWIATLO[n] = q.swiatlo; DAWNE[n] = (g, s) => { if (s.jest !== false) { q.rysuj(g, s); return; } if (q.noc) q.noc(g, s); else DAWNE.ciemne(g, { r: 0 }); if (s.oczy) oczy(g, q.oczy || []); };
  }; Object.keys(SC).forEach(zamelduj);

  // ------------------------------------------------------------ kto gdzie mieszka. Od dachu w dół, po jednym wpisie na piętro: „scena:miejsce”, gdzie 0 to lewa kolumna, a 1 prawa
  // „a/b”: b mieszka tu poza świętami. „:1|0”: na telefonie, w dwóch kolumnach, inne miejsce, a bez kreski na telefonie tej sceny nie ma od razu.
  // Na każdym piętrze jedno mocne okno, reszta ciemna. Razem trzymają się: skrzypce i tańczący dwa piętra wyżej, impreza i miotła pod nią, babcia i ciemne okna pod nią (tam schodzi szalik), dwie puszki w jednej kolumnie
  // Pora roku podmienia wybrane piętra (pola glowna i boczna w jej pliku), reszta zostaje taka, jak tutaj
  const NOC = N.noc || {}, zPora = (L, P) => L.map((w, j) => P && P[j] !== undefined ? P[j] : w);
  const GLOWNA = zPora(['choinka/teleskop:0|1', '', 'tancza:1|1', 'babcia:.5|0', 'skrzypce:1|1 swiecznik:0', 'wigilia/planszowka:1|1', 'balkon:0|0', 'sztaluga:0', 'impreza:0|0', 'miotla:0|0 schody:.5|1', 'czeka:1|1 papuga:0'], NOC.glowna),
    BOCZNA = zPora(['', 'teleskop/telewizor:1', 'zasnal:0', 'latarka:1', 'puszkaA:1', 'szopka/domek:0', 'lodowka:1', 'puszkaB:1', 'pierniki/ciasto:0', 'lornetka:1', 'roleta:1'], NOC.boczna);
  // ci czekają w ciemnych oknach, aż ktoś zapali światło: ty albo oni sami, gdy wrócą do domu
  const CZEKAJA = (NOC.czekaja || []).concat(['kotRyba', 'papuga', 'lornetka', 'joga', 'maluja', 'kolejka', 'domek', 'dzungla', 'pierogi', 'ciemnia', 'suszarka', 'sztaluga', 'latarka', 'lodowka', 'zasnal', 'pierniki/ciasto', 'szopka', 'planszowka', 'teleskop']);
  const START = { impreza: { takt: 1 }, puszkaA: { mowi: 1 }, pierogi: { ile: 5 }, kotRyba: { ryba: 6 }, schody: { jest: false } };      // od czego scena zaczyna, gdy nie od zera
  const CHWILOWE = ['oczy', 'cisza', 'smiech', 'leci', 'kto', 'obrot', 'wywrot', 'macha', 'nakryty', 'hau', 'nanas', 'udaje', 'biale', 'lezy', 'jak', 'lapa', 'blysk'];      // stany, które mijają. Nikt w nich nie zastyga, gdy wychodzisz z sali

  const okna = n => N.U() ? N.U().okna.filter(o => o.sz && o.typ === n) : [], pierwsze = n => okna(n)[0] || null, swieci = o => !!o && o.s.jest !== false && !ciemne.test(o.typ), widac = o => N.widac(o.rz);
  const ile = (a, b) => a + Math.random() * (b - a), teraz = () => performance.now(), losowy = L => L[Math.floor(Math.random() * L.length)];
  let nastepni = [], SZAL = null, PRANIE = null, SZNUREK = null;      // kolejka do ciemnych okien i rzeczy, które wiszą między oknami
  function osadz(o, n) { const d = N.pora.data; o.typ = n; o.jasne = true; o.gra = false; o.s = Object.assign({ r: o.s.r, jest: true }, START[n]); if (n === 'zasnal' && N.pora.swieta && !(d.getMonth() === 11 && d.getDate() < 25)) o.s.mikolaj = 1; }
  function zaludnij(U) {                         // woła naprzeciwko.js, gdy projekty i czarny kot mają już swoje okna, a reszta jest ciemna
    const wolne = o => o.sz && o.w === OW && !o.pr && !o.kot && !o.jasne, tu = n => { const [a, b] = n.split('/'); return b && !U.swieta ? b : a; }, ileKolumn = sz => U.rzedy[0].filter(o => o.sz === sz && o.w === OW).length, sa = new Set();
    U.okna.forEach(o => { if (o.typ === 'klatka') o.typ = 'schodki'; }); const pion = U.okna.some(o => o.typ === 'schodki');
    [[U.glowna, GLOWNA, ileKolumn(U.glowna) < 3], [U.boczna, BOCZNA, false]].forEach(([sz, plan, wasko]) => { if (sz) U.rzedy.forEach((rz, j) => {
      const R = rz.filter(o => o.sz === sz && o.w === OW), gdzie = o => R.length > 1 ? R.indexOf(o) / (R.length - 1) : .5;
      (plan[j] || '').split(' ').filter(Boolean).forEach(t => {
        const [co, k] = t.split(':'), m = k.split('|')[wasko ? 1 : 0], n = tu(co), W = R.filter(wolne); if (!SC[n]) { console.warn('nie ma sceny „' + n + '”, a ma mieszkać w rzędzie ' + j); return; } if (m === undefined || !W.length || R.length > 2 && W.length < 2 || n === 'swiecznik' && !U.swieta || n === 'schody' && (pion || U.klatka)) return;      // U.klatka: w bloku jedzie winda, więc nikt nie chodzi po schodach
        const o = W.reduce((a, b) => Math.abs(gdzie(b) - m) < Math.abs(gdzie(a) - m) ? b : a); osadz(o, n); o.balkon = SC[n].balkon || null; sa.add(n);
      });
    }); });
    U.okna.filter(o => o.sz && o.balkon === 'pranie').forEach((o, i) => { o.balkon = [null, 'antena', 'rower'][i % 3]; });      // pranie wisi już na sznurku między balkonami, drugie takie samo byłoby z szablonu
    nastepni = CZEKAJA.map(tu).filter(n => SC[n] && !sa.has(n) && (n !== 'szopka' || U.swieta)); powies(U);
  }

  // ------------------------------------------------------------ klik: światło gaśnie albo się zapala, a niektórzy mają z tym kłopot
  async function graj(o, kroki) {                // kolejne stany okna i ile każdy trwa. Nowy klik przerywa to, co było
    const nr = o.nr = (o.nr || 0) + 1; o.gra = true;
    for (const [z, ms] of kroki) { if (typeof z === 'function') z(o.s); else Object.assign(o.s, z); N.pokaz(); if (ms && !N.spokoj.matches) await N.spij(ms); if (o.nr !== nr) return false; }
    o.gra = false; return true;
  }
  const naChwile = (z, ms) => o => graj(o, [[z, ms], [s => Object.keys(z).forEach(k => { delete s[k]; }), 0]]), zmien = f => o => { f(o.s); N.pokaz(); }, dalej = (s, co, n) => { s[co] = ((s[co] || 0) + 1) % n; };
  const gasnij = o => graj(o, [[{ jest: false, oczy: 0 }, 280], [{ oczy: 1 }, 640], [{ oczy: 0 }, 120], [{ oczy: 1 }, 460], [{ oczy: 0 }, 0]]), MIGNIECIE = [[{ jest: true, oczy: 0 }, 60], [{ jest: false }, 70], [{ jest: true }, 0]];
  async function zapal(o) { const k = KLIK[o.typ]; if (await graj(o, MIGNIECIE) && k && k.zapala) k.zapala(o); }
  function wprowadz(o) {                         // w ciemnym oknie zapala światło ktoś, kogo jeszcze nie było widać
    const i = nastepni.findIndex(n => !okna(n).some(swieci)), n = i < 0 ? 'czyta' : nastepni.splice(i, 1)[0]; if (i >= 0) nastepni.push(n); osadz(o, n); o.gosc = true; return graj(o, MIGNIECIE);
  }
  // gasi: zamiast zwykłego zgaszenia. zapala: po zapaleniu. poCiemku: zamiast zwykłego zapalenia
  const KLIK = {
    babcia: { zapala: () => dorob(9) },          // po ciemku robi dalej, więc szalik jest dłuższy
    wigilia: { zapala: zmien(s => { s.gosc = KOLEJNY[(KOLEJNY.indexOf(s.gosc) + 1) % KOLEJNY.length]; }) }, planszowka: { zapala: naChwile({ wywrot: 1 }, 1700) },
    sztaluga: { zapala: zmien(s => { dalej(s, 'motyw', 3); s.etap = 1; }) }, maluja: { zapala: zmien(s => { dalej(s, 'farba', 4); s.ile = 4; }) }, dzungla: { zapala: zmien(s => dalej(s, 'rosnie', 3)) },
    pierogi: { zapala: zmien(s => { s.ile = 0; }) }, pierniki: { zapala: o => ucieka(o) }, teleskop: { zapala: naChwile({ nanas: 1 }, 2600) }, suszarka: { zapala: naChwile({ udaje: 1 }, 2100) },
    kolejka: { zapala: o => graj(o, Array.from({ length: 32 }, () => [s => dalej(s, 'jedzie', 16), 70])) },
    balkon: { gasi: o => graj(o, [1, 2, 1, 2, 1, 2, 0].map(n => [{ macha: n }, 170])) },
    czeka: { gasi: o => graj(o, [1, 0, 1, 0].map(n => [{ hau: n }, 160])) },
    joga: { gasi: naChwile({ lezy: 1 }, 2600) },
    latarka: { gasi: o => graj(o, [[{ jest: false }, 1500], [{ oczy: 1 }, 700], [{ oczy: 0 }, 260], [{ jest: true }, 90], [{ jest: false }, 90], [{ jest: true }, 0]]) },
    papuga: { gasi: o => graj(o, [[{ jest: false, oczy: 0 }, 420], [{ oczy: 1 }, 900], [{ jest: true, oczy: 0, gada: 2 }, 420], [{ gada: 0 }, 260], [{ gada: 2 }, 420], [{ gada: 0 }, 0]]) },
    lodowka: { gasi: o => graj(o, [[{ nakryty: 1 }, 2300], [{ nakryty: 0, jest: false }, 240], [{ oczy: 1 }, 700], [{ oczy: 0 }, 0]]) },
    domek: { gasi: o => graj(o, [[{ jest: false }, 90], [{ jest: true, leci: 1 }, 230], [{ leci: 2 }, 2200], [{ leci: 0, ile: 0 }, 0]]) },
    ciemnia: { gasi: o => graj(o, [[{ biale: 1 }, 1300], [{ biale: 0, wyw: 0 }, 0]]) },
    swiecznik: { gasi: o => graj(o, [6, 5, 4, 3, 2, 1, 0].map(n => [{ ile: n }, 150]).concat([[{ jest: false }, 0]])), poCiemku: o => graj(o, [1, 2, 3, 4, 5, 6, 7].map(n => [{ jest: true, ile: n }, 170])) },
    lornetka: { gasi: o => { o.kiedy = teraz(); graj(o, [[{ jak: 1 }, 90], [{ jak: 2 }, 160], [{ jest: false }, 1300], [{ oczy: 1 }, 1100], [{ oczy: 0 }, 160], [{ oczy: 1 }, 900], [{ oczy: 0 }, 0]]); } },      // po ciemku błyszczą same szkła
    puszkaA: { gasi: () => powiedz(0) }, puszkaB: { gasi: () => powiedz(1) },
    schody: { gasi: o => graj(o, [[{ jest: false }, 1000], [{ jest: true }, 0]]), poCiemku: () => { KLATKA.kiedy = 0; } },
  };
  function pstryk(o) {
    if (WRACA.o === o) WRACA.o = null; const q = KLIK[o.typ];
    if (o.typ === 'schodki') graj(o, o.s.jest === false ? [[{ jest: true }, 6000], [{ jest: false }, 0]] : [[{ jest: false }, 0]]); else if (o.w !== OW) { o.jasne = o.typ !== 'kuchenne'; o.typ = o.jasne ? 'kuchenne' : 'ciemne'; N.pokaz(); }
    else if (ciemne.test(o.typ) || o.gosc && !swieci(o) && !o.gra) wprowadz(o); else if (!swieci(o)) (q && q.poCiemku || zapal)(o);
    else if (q && q.gasi && !N.spokoj.matches && teraz() - (o.klik || -9999) > 4500) { o.klik = teraz(); q.gasi(o); } else gasnij(o);      // drugi klik zaraz po pierwszym zawsze po prostu gasi
  }
  function nad(o) { if (!o || o.typ !== 'lornetka' || !swieci(o)) return; o.kiedy = teraz(); if (!o.s.jak && !o.gra) graj(o, [[{ jak: 1 }, 90], [{ jak: 2 }, 0]]); }      // myszka nad oknem: czuje, że ktoś na niego patrzy, i się chowa

  // ------------------------------------------------------------ życie: kto kiedy się rusza. Rzadko i skokami, a piętra, których nie widać, śpią. Każdy wpis to [kogo to dotyczy, co zrobić i za ile ms znowu]
  const zyje = n => () => okna(n).filter(o => swieci(o) && !o.gra && widac(o)), licz = (co, n, ms) => L => { L.forEach(o => dalej(o.s, co, n)); return ms; };
  const cykl = (co, ...kroki) => { let i = -1; return L => { i = (i + 1) % kroki.length; L.forEach(o => { o.s[co] = kroki[i][0]; }); return kroki[i][1]; }; };
  const zadania = [
    [zyje('babcia'), licz('druty', 2, 520)], [zyje('babcia'), cykl('klebek', [1, 170], [2, 900], [1, 170], [0, [2600, 5200]])], [() => SZAL ? [SZAL] : [], () => { dorob(1); return 11000; }],
    [zyje('skrzypce'), cykl('smyk', ...[0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 1].map((n, i) => [n, i > 10 ? 700 : n === 1 ? 170 : 330]))], [zyje('tancza'), L => { if (gra()) dalej(L[0].s, 'krok', 4); return 660; }], [() => NUTY.length || gra() && [2, 3, 4].some(N.widac) ? [NUTY] : [], leca],
    [zyje('impreza'), L => { if (!L[0].s.cisza) dalej(L[0].s, 'takt', 4); return 860; }], [() => okna('miotla').filter(o => widac(o) && !o.gra), stuka],
    [zyje('czeka'), szczeka], [zyje('planszowka'), cykl('ruch', [1, 260], [2, 900], [1, 260], [0, [3600, 7600]])], [zyje('balkon'), licz('para', 2, 640)],
    [zyje('wigilia'), licz('ogien', 2, 460)], [zyje('wigilia'), cykl('oplatek', [1, 1700], [0, [6000, 11000]])], [zyje('swiecznik'), licz('ogien', 4, 420)], [zyje('szopka'), licz('blysk', 3, 620)], [zyje('szopka'), licz('pedzel', 2, 1300)],
    [zyje('sztaluga'), cykl('dotyk', [1, 480], [0, 760], [1, 380], [0, [2200, 4200]])], [zyje('sztaluga'), L => { const s = L[0].s; if (s.etap === undefined) s.etap = 3; dalej(s, 'etap', 7); if (!s.etap) dalej(s, 'motyw', 3); return 6500; }],      // etapy 4 do 6: obraz gotowy, malarz tylko poprawia
    [zyje('pierogi'), licz('walek', 2, 640)], [zyje('pierogi'), cykl('lapa', [1, 460], [2, 620], [0, 5200])], [zyje('pierogi'), L => { L[0].s.ile = Math.min(6, (L[0].s.ile || 0) + 1); return 3600; }],
    [zyje('pierniki'), licz('para', 3, 720)], [zyje('ciasto'), licz('para', 3, 720)], [zyje('teleskop'), cykl('patrzy', [0, [4200, 8000]], [1, 2200])], [() => okna('zasnal').filter(widac), L => { L.forEach(o => dalej(o.s, 'z', 6)); return 1150; }],
    [zyje('maluja'), licz('walek', 2, 560)], [zyje('maluja'), L => { const s = L[0].s; s.ile = (s.ile === undefined ? 6 : s.ile) + 1; if (s.ile > 12) { s.ile = 0; dalej(s, 'farba', 4); } return 4800; }],
    [zyje('suszarka'), licz('wiatr', 2, 260)], [zyje('suszarka'), licz('nuta', 3, 680)], [zyje('latarka'), cykl('kartka', [1, 260], [0, [3400, 7000]])], [zyje('papuga'), cykl('gada', [1, 480], [0, 240], [1, 380], [0, 640], [2, 480], [0, [2600, 5600]])],
    [zyje('lodowka'), cykl('kes', [1, 700], [0, [1500, 3200]])], [() => okna('kolejka').filter(o => widac(o) && !o.gra), licz('jedzie', 16, 180)], [zyje('dzungla'), cykl('woda', [1, 240], [0, 240], [1, 240], [0, 240], [1, 240], [0, [2400, 5000]])],
    [zyje('kotRyba'), plywa], [zyje('kotRyba'), cykl('ogon', [1, 420], [0, [2600, 6000]])], [zyje('domek'), L => { const s = L[0].s; s.ile = Math.min(6, (s.ile === undefined ? 6 : s.ile) + 1); return s.ile > 5 ? 9000 : 1700; }],
    [zyje('joga'), licz('wdech', 2, 1500)], [zyje('ciemnia'), cykl('wyw', [1, 2600], [2, 4200], [0, 2400])], [zyje('lornetka'), podglada], [() => N.tu() ? [WRACA] : [], ktosWraca],
    [() => { const o = pierwsze('schody'); return o && widac(o) && !o.gra && (KLATKA.faza || teraz() > KLATKA.kiedy) ? [o] : []; }, naKlatce], [() => { const L = okna('schodki'); return (KLATKA.faza || teraz() > KLATKA.kiedy && L.some(widac)) && !L.some(o => o.gra) ? L : []; }, wPionie],
    [() => SZNUREK && (widac(SZNUREK.A) || widac(SZNUREK.B) || SZNUREK.i !== null) && !SZNUREK.A.gra && !SZNUREK.B.gra ? [SZNUREK] : [], gadaja], [() => PRANIE && N.widac(PRANIE.rz) ? [PRANIE] : [], wieje], [() => PRANIE && PRANIE.leci ? [PRANIE.leci] : [], spada],
    [() => KOCUR.x !== null || teraz() > KOCUR.kiedy ? [KOCUR] : [], spaceruje], [() => PIERNIK.x !== null ? [PIERNIK] : [], biegnie],
  ];
  function szczeka(L) {                          // merda, a gdy ulicą jedzie tramwaj, ktoś idzie z psem albo obok przechodzi kot, szczeka
    const o = L[0], s = o.s; if (N.KTOS.x !== null || N.TRAM.x !== null || KOCUR.x !== null && KOCUR.rz > 8) { s.hau = s.hau ? 0 : 1; return s.hau ? 170 : [240, 700]; }
    s.hau = 0; dalej(s, 'ogon', 2); o.n = (o.n || 0) + 1; if (o.n % 9) return 190; dalej(s, 'glowa', 2); return [2400, 5200];
  }
  function plywa(L) { const o = L[0], s = o.s; s.byla = s.ryba || 0; s.ryba += o.wstecz ? -1 : 1; if (s.ryba > 17 || s.ryba < 1 || Math.random() < .06) o.wstecz = !o.wstecz; return 340; }
  function podglada(L) { const o = L[0], s = o.s; if (s.jak) { if (teraz() - (o.kiedy || 0) > 2600) graj(o, [[{ jak: 1 }, 300], [{ jak: 0 }, 0]]); return 420; } dalej(s, 'blysk', 2); return s.blysk ? 190 : [2400, 5600]; }      // wyglądasz gdzie indziej? to wraca do lornetki
  function stuka(L) {                            // sąsiad pod imprezą: trzy razy w sufit, na górze robi się cicho i zaraz znowu głośno. Gdy impreza zgaśnie, kładzie się spać
    const o = L[0], s = o.s, i = pierwsze('impreza'); if (!swieci(i)) { s.stuk = 0; if (s.jest !== false) { s.jest = false; s.z = 0; return 1200; } dalej(s, 'z', 6); return 1100; }
    if (s.jest === false) { s.jest = true; o.puk = 0; return 1500; } o.puk = ((o.puk || 0) + 1) % 7; s.stuk = o.puk % 2; if (o.puk === 1) i.s.cisza = 1; if (o.puk) return s.stuk ? 130 : 210; setTimeout(() => { i.s.cisza = 0; }, 900); return [4200, 8200];
  }

  // co parę chwil ktoś wraca do domu: w ciemnym oknie zapala się światło, a po pół minuty gaśnie
  const WRACA = { o: null, kiedy: 0 };
  function ktosWraca() {
    const U = N.U(), S = N.S(), t = teraz(); if (!WRACA.kiedy) WRACA.kiedy = t + 5200; if (t < WRACA.kiedy) return 700;
    if (WRACA.o) { const o = WRACA.o; WRACA.o = null; WRACA.kiedy = t + ile(6000, 11000); if (swieci(o) && !o.gra) gasnij(o); return 700; }
    const a = pierwsze('tancza'), b = pierwsze('skrzypce'), nuty = o => a && b && o.x === b.x && o.rz > a.rz && o.rz < b.rz, szal = o => SZAL && SZAL.o.x === o.x && o.rz > SZAL.o.rz && o.y < SZAL.y + SZAL.dl + 8;
    const obok = o => U.okna.some(q => q !== o && q.sz === o.sz && ((q.pr || q.kot) && Math.abs(q.rz - o.rz) + Math.abs(q.nr - o.nr) < 2 || q.rz === o.rz && Math.abs(q.nr - o.nr) < 2 && q.w === OW && swieci(q)));
    const C = U.okna.filter(o => o.sz && o.w === OW && !o.pr && !o.kot && !o.gra && !o.balkon && (ciemne.test(o.typ) || o.gosc && !swieci(o)) && !obok(o) && !nuty(o) && !szal(o) && o.y - S > 22 && o.y + 22 - S < (o.sz === U.glowna ? U.h : U.h * .4));
    if (!C.length) return 1500; WRACA.o = losowy(C); WRACA.kiedy = t + ile(22000, 36000); wprowadz(WRACA.o); return 700;      // nie obok projektu ani kogoś, kto już świeci, nie na drodze nut i nie pod szalikiem
  }

  // światło na klatce: ktoś schodzi z psem i zaraz wychodzi na ulicę (tam prowadzi go już naprzeciwko.js), a w święta w górę idą kolędnicy i prezent większy od tego, kto go niesie
  const KLATKA = { faza: 0, kiedy: 0, t: 0, kto: '', n: 0, stoi: 0 }, niechCzeka = () => { if (N.KTOS.x === null) N.KTOS.kiedy = Infinity; };      // na ulicę wychodzi się dopiero po zejściu ze schodów
  function naKlatce(L) {
    const s = L[0].s, k = KLATKA, U = N.U(), wDol = k.kto === 'pies'; niechCzeka();
    if (!k.faza) { const kto = U.swieta ? ['koleda', 'pies', 'prezent', 'pies'] : ['pies', 'dywan']; k.kto = kto[k.n++ % kto.length]; k.faza = 1; k.t = k.kto === 'pies' ? 9.5 : -1.5; k.stoi = k.kto === 'koleda' ? 8 : 0; s.jest = true; s.kto = ''; return 620; }
    if (k.faza === 1) { s.kto = k.kto; s.t = k.t; if (k.t === 4 && k.stoi > 0) { k.stoi--; s.obrot = k.stoi % 2; return 380; } delete s.obrot; k.t += wDol ? -.5 : .5; if (k.t < -2.5 || k.t > 12.5) k.faza = 2; return 125; }      // kolędnicy stają na chwilę, a gwiazda się kręci
    s.kto = ''; s.jest = false; k.faza = 0; k.kiedy = teraz() + ile(8000, 16000); if (wDol) N.KTOS.kiedy = teraz() + 300; return 500;
  }
  // na szerszych ekranach klatka ma własne wąskie okna, po jednym na piętro: światło idzie razem z człowiekiem, a nie świeci naraz w całym pionie
  const WASKIE = N.WASKIE; N.LAMPA.schodki = N.LAMPA.klatka;
  WASKIE.schodki = (g, s) => {
    if (s.jest === false) { WASKIE.ciemne(g); return; } WASKIE.klatka(g, { jest: true, kto: s.co === 'koleda' ? undefined : s.kto }); if (s.co !== 'koleda') return;
    [2, 1, 0].forEach(n => {
      const i = s.kto - n * 2.4, x = Math.round(1 + i * 3), y = Math.round(27 - i * 3); if (!(i > -1 && i < 6)) return; [0, 2].forEach(d => p(g, 'a', x + d, y - 2, 1, 2));
      (n === 2 ? [['D', -2, 8, 7, 4], ['l', -1, 7, 5, 5], ['d', 0, 10, 3, 3], ['u', 0, 12, 3, 1]] : n === 1 ? [['b', -1, 8, 5, 6], ['b', 0, 10, 5, 3], ['s', 0, 12, 1, 2], ['s', 3, 12, 1, 2], ['I', 3, 8, 2, 1]] : [['n', -1, 7, 5, 5], ['d', 0, 9, 3, 2], ['t', -1, 11, 4, 2], ['u', 2, 17, 3, 5], ['u', 1, 16, 5, 3], ['I', 3, 15, 1, 1]]).forEach(q => p(g, q[0], x + q[1], y - q[2], q[3], q[4]));
    });
  };
  function wPionie(L) {                          // L: okna klatki od góry
    const k = KLATKA; niechCzeka(); if (!k.faza) { k.kto = N.U().swieta && !(k.n++ % 2) ? 'koleda' : 'pies'; const V = L.map((o, i) => i).filter(i => widac(L[i])); k.o = k.kto === 'pies' ? V[0] : V[V.length - 1]; k.faza = 1; k.i = k.kto === 'pies' ? 8 : -3; }
    const wDol = k.kto === 'pies', o = L[k.o], nast = L[k.o + (wDol ? 1 : -1)], blisko = wDol ? k.i < 3 : k.i > 4; L.forEach(q => { q.s.jest = q === o || q === nast && blisko; if (q !== o) delete q.s.kto; }); o.s.co = k.kto; if (wDol && k.i > 5) delete o.s.kto; else o.s.kto = k.i; k.i += wDol ? -1 : 1;
    if (wDol ? k.i >= 0 : k.i <= 10) return 130; k.o += wDol ? 1 : -1; k.i = wDol ? 5 : 0; if (L[k.o] && (wDol || widac(L[k.o]))) return 130;
    k.faza = 0; k.kiedy = teraz() + ile(9000, 18000); L.forEach(q => { q.s.jest = false; delete q.s.kto; }); if (wDol) N.KTOS.kiedy = teraz() + 300; return 500;
  }

  // ------------------------------------------------------------ między oknami. Te rzeczy wiszą albo wędrują po ścianie, więc maluje je rysuj(), na wierzchu okien, a po każdym ruchu trzeba odmalować stary i nowy kawałek
  function powies(U) {
    const b = U.okna.find(o => o.sz && o.typ === 'babcia'), pod = b && U.okna.filter(o => o.x === b.x && o.rz > b.rz && (o.jasne || o.pr || o.kot)).sort((p, q) => p.rz - q.rz)[0], naj = b && (pod ? pod.y - 8 : U.grunt - 6) - b.y - OH;
    SZAL = b ? { o: b, x: b.x + 24, y: b.y + OH - 2, dl: Math.min(26, naj), naj: Math.max(8, naj), faza: 0 } : null;      // najdłuższy sięga do pierwszego okna, w którym ktoś mieszka
    const w = U.okna.find(o => o.sz && o.typ === 'balkon'), R = w ? U.rzedy[w.rz].filter(o => o.sz === w.sz && o.w === OW && o.x > w.x) : [], c = R.pop(); PRANIE = null;
    if (c && !c.pr && !c.jasne) { c.balkon = 'pusty'; R.forEach(o => { o.balkon = null; }); const x1 = w.x + OW + 2, x2 = R.length ? c.x - 3 : c.x + OW - 3; PRANIE = { rz: w.rz, w: w, c: c, x1: x1, x2: x2, y: w.y + 11, faza: 0, wiatr: 0, leci: null, leza: [], rzeczy: rozwies(x2 - x1) }; }
    const A = U.okna.find(o => o.typ === 'puszkaA'), B = U.okna.find(o => o.typ === 'puszkaB'); SZNUREK = A && B && A.x === B.x ? { A: A, B: B, i: null, kto: 0, czeka: 0, x: A.x - 4, y1: A.y + OH + 5, y2: B.y - 1 } : null;
    KOCUR.x = PIERNIK.x = null; NUTY.length = 0; odNowa(); if (U.klatka) return; if (U.okna.some(o => /^schod/.test(o.typ))) N.KTOS.kiedy = Infinity; else if (N.KTOS.kiedy === Infinity) N.KTOS.kiedy = 0;
  }
  const przestawione = U => SZAL && SZAL.o.typ !== 'babcia' || SZNUREK && (SZNUREK.A.typ !== 'puszkaA' || SZNUREK.B.typ !== 'puszkaB') || PRANIE && (PRANIE.w.typ !== 'balkon' || PRANIE.c.balkon !== 'pusty' || !U.rzedy[PRANIE.rz].includes(PRANIE.c));      // znak przewijania potrafi zamienić okna miejscami
  const odNowa = () => { Object.assign(KLATKA, { faza: 0, kiedy: teraz() + 2500 }); KOCUR.kiedy = teraz() + 9000; WRACA.o = null; WRACA.kiedy = 0; };

  // szalik: babcia robi go cały wieczór, więc wychodzi przez okno i schodzi po ścianie
  function dorob(n) { const z = SZAL; if (!z) return; const d = Math.min(z.naj, z.dl + n), st = z.dl; if (d === st) return; z.dl = d; N.odmaluj(z.x - 3, z.y + st - 4, 11, d - st + 12); N.pokaz(); }
  function szalik(g) {
    const z = SZAL; for (let i = 0; i <= z.dl; i++) { const c = Math.floor((i + 94) / 3) % 2, d = i > 10 && i > z.dl * .6 ? z.faza : 0; p(g, c ? 'I' : 'k', z.x + d, z.y + i, 5, 1); p(g, c ? 'H' : 'D', z.x + 4 + d, z.y + i); }
    [0, 2, 4].forEach(x => p(g, 'k', z.x + x + z.faza, z.y + z.dl + 1, 1, 3)); p(g, 'rgb(8 12 22 / .35)', z.x + 5, z.y + 5, 1, z.dl - 4);
  }

  // nuty lecą od skrzypiec w górę, do pary, która przy nich tańczy
  const NUTY = [], gra = () => { const o = pierwsze('skrzypce'); return swieci(o) && !o.gra ? o : null; }; let ktora = 0;
  function leca() {
    const o = gra(), c = pierwsze('tancza'); NUTY.forEach(n => { const x = n.x, y = n.y; n.y -= 2; n.f++; n.x = Math.round(n.x0 + (n.x1 - n.x0) * (n.y0 - n.y) / (n.y0 - n.y1) + Math.sin(n.f * .34) * 2.4); N.odmaluj(Math.min(x, n.x) - 1, n.y - 1, Math.abs(x - n.x) + 7, y - n.y + 8); });
    for (let i = NUTY.length - 1; i >= 0; i--) if (NUTY[i].y < NUTY[i].y1) { const n = NUTY.splice(i, 1)[0]; N.odmaluj(n.x - 1, n.y - 1, 7, 8); }
    if (o && c && c.rz < o.rz && ktora++ % 11 === 0) NUTY.push({ x0: o.x + 25 + ktora % 3 * 3, x1: c.x + 22, x: o.x + 25, y0: o.y - 6, y1: c.y + OH + 4, y: o.y - 6, f: ktora % 7, k: ['u', 'E', 'z'][ktora % 3] }); return 150;
  }

  // telefon z puszek: słowo jedzie po sznurku, a śmieje się dopiero ten, do kogo dojedzie
  const mowi = k => { SZNUREK.A.s.mowi = k === 0 ? 1 : 0; SZNUREK.B.s.mowi = k === 1 ? 1 : 0; };
  function powiedz(k) { const z = SZNUREK; if (!z) return; z.kto = k; z.i = 0; delete z.A.s.smiech; delete z.B.s.smiech; mowi(k); N.pokaz(); }
  function gadaja() {
    const z = SZNUREK, d = z.y2 - z.y1, y = v => z.kto ? z.y2 - v : z.y1 + v, st = z.i; if (st === null) { if (z.czeka-- > 0) return 700; powiedz(z.kto ? 0 : 1); return 380; }
    z.i += 5; if (z.i >= d) { const o = z.kto ? z.A : z.B; z.i = null; z.czeka = 5; o.s.smiech = 1; setTimeout(() => { delete o.s.smiech; if (z === SZNUREK) mowi(-1); }, 1300); } N.odmaluj(z.x - 3, Math.min(y(st), y(st + 5)) - 3, 7, 12); return 70;
  }
  function sznurek(g) { const z = SZNUREK; linia(g, 'D', z.A.x + 2, z.A.y + 33, z.x, z.y1); p(g, '#9fb0c8', z.x, z.y1, 1, z.y2 - z.y1); linia(g, 'D', z.x, z.y2, z.B.x + 2, z.B.y + 3); if (z.i === null) return; const y = z.kto ? z.y2 - z.i : z.y1 + z.i; p(g, 'u', z.x - 1, y - 1, 3, 3); p(g, 'l', z.x, y); }

  // sznurek z praniem między dwoma balkonami. Rzecz, w którą ktoś kliknie, spada aż na ulicę
  const pasek = (g, k, x, y, L) => L.forEach(q => p(g, q[4] || k, x + q[0], y + q[1], q[2], q[3])), UBRANIA = {      // szerokość, wysokość i rysunek; d: o ile dół przesunął wiatr
    skarpeta: [4, 7, (g, x, y, d) => pasek(g, 'I', x + d, y, [[0, 0, 2, 5], [0, 5, 4, 2], [0, 0, 2, 1, 'l']])],
    kalesony: [8, 13, (g, x, y, d) => pasek(g, 'z', x, y, [[0, 0, 8, 5], [d, 5, 3, 8], [5 + d, 5, 3, 8], [7, 0, 1, 5, 'y'], [2 + d, 5, 1, 8, 'y'], [7 + d, 5, 1, 8, 'y']])],
    koszulka: [11, 9, (g, x, y, d) => pasek(g, 'x', x, y, [[0, 0, 11, 3], [2 + d, 3, 7, 6], [0, 0, 11, 1, 'y'], [8 + d, 3, 1, 6, 'w'], [4 + d, 4, 3, 2, 'y']])],
    majtki: [7, 5, (g, x, y, d) => pasek(g, '4', x, y, [[0, 0, 7, 2], [1 + d, 2, 5, 1], [2 + d, 3, 3, 1], [1, 1, 1, 1, '6'], [4, 0, 1, 1, '6'], [5, 1, 1, 1, '6']])],
    recznik: [9, 11, (g, x, y, d) => pasek(g, '#a86a78', x, y, [[0, 0, 9, 6], [d, 6, 9, 5], [d, 8, 9, 1, '#c98a96'], [8, 0, 1, 6, '#7d4a58']])],
  };
  function rozwies(w) { const L = []; let x = 4; for (const n of ['skarpeta', 'kalesony', 'koszulka', 'majtki', 'recznik', 'skarpeta', 'koszulka', 'kalesony']) { const d = UBRANIA[n][0]; if (x + d < w - 2) { L.push({ n: n, x: x }); x += d + 3; } } return L; }
  const naSznurku = x => { const z = PRANIE, t = (x - z.x1) / (z.x2 - z.x1); return Math.round(z.y + 20 * t * (1 - t)); };
  function pranie(g) {
    const z = PRANIE; [z.x1, z.x2].forEach(x => { p(g, '#6c7da6', x, z.y - 2, 1, 14); p(g, '#8fa0c4', x, z.y - 2); }); for (let x = z.x1; x <= z.x2; x++) p(g, '#9fb0c8', x, naSznurku(x));
    z.rzeczy.forEach((r, i) => { if (r.spadlo) return; const [w, , maluj] = UBRANIA[r.n], x = z.x1 + r.x, y = naSznurku(x + w / 2); maluj(g, x, y + 1, z.wiatr ? [0, 1, 1, 0][(z.faza + i) % 4] : 0); p(g, 'D', x + 1, y); p(g, 'D', x + w - 2, y); });
  }
  const kawalekPrania = () => N.odmaluj(PRANIE.x1 - 2, PRANIE.y - 3, PRANIE.x2 - PRANIE.x1 + 5, 26);
  function wieje(L) { const z = L[0]; z.wiatr = z.wiatr ? z.wiatr - 1 : 7; z.faza++; kawalekPrania(); if (SZAL) { SZAL.faza = z.wiatr % 2; N.odmaluj(SZAL.x - 3, SZAL.y, 11, SZAL.dl + 6); } return z.wiatr ? 170 : [5200, 9800]; }      // podmuch rusza też szalikiem
  function zrzuc(r) {                            // skarpeta trafia na bałwana, reszta w śnieg, a właściciel macha rękami
    const U = N.U(), z = PRANIE, x = z.x1 + r.x, o = pierwsze('balkon'); r.spadlo = true; z.leci = { n: r.n, x: x, x0: x, y: naSznurku(x + 3) + 1, f: 0, cel: U.balwan && r.n === 'skarpeta' && !z.leza.some(q => q.n === r.n) ? [U.balwan[0] + 7, U.balwan[1] - 14] : [x, U.grunt + 6 - UBRANIA[r.n][1]] };
    kawalekPrania(); N.pokaz(); if (swieci(o) && !o.gra) graj(o, [0, 1, 2, 1, 0].map(n => [{ macha: n }, 210]));
  }
  function spada(L) {                            // zygzakiem, coraz szybciej
    const q = L[0], [w, h] = UBRANIA[q.n], X = q.x, Y = q.y; q.f++; q.y = Math.round(Math.min(q.cel[1], Y + Math.min(9, 2 + q.f * .6))); const koniec = q.y >= q.cel[1], t = Math.min(1, q.f / 24); q.x = koniec ? q.cel[0] : Math.round(q.x0 + (q.cel[0] - q.x0) * t + Math.sin(q.f * .7) * 3);
    if (koniec) { q.f = 0; PRANIE.leci = null; PRANIE.leza.push(q); } N.odmaluj(Math.min(X, q.x) - 2, Y - 2, Math.abs(q.x - X) + w + 5, q.y - Y + h + 5); return 70;
  }

  // parapety to dla nich chodnik: rudy kot robi obchód, a z piekarnika czasem ucieka piernik
  const lustro = s => { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = s.width; c.height = s.height; g.translate(s.width, 0); g.scale(-1, 1); g.drawImage(s, 0, 0); return c; }, obie = (...w) => { const s = obrazek(...w); return { '1': s, '-1': lustro(s) }; };
  const RUDY = {
    idzie: [obie('..........p.p', 'p.........ppp', 'p........p0p0', '.popopopppppq', '.popopopppp..', '.pp.....pp...', 'p..p...p..p..'), obie('..........p.p', '.p........ppp', 'p........p0p0', '.popopopppppq', '.popopopppp..', '..pp....pp...', '..pp....pp...')],
    siedzi: [obie('...p..p..', '...pppp..', '...p0p0..', '...ppppq.', '..pppp...', '.popopp..', '.ppopqp..', '.popopp..', 'pppppqp..', 'p.pp.pp..'), obie('...p..p..', '...pppp..', '...pppp..', '...ppppq.', '..pppp...', '.popopp..', '.ppopqp..', '.popopp..', '.ppppqp..', 'pppp.pp..')],
    skok: obie('...........p.p', '.........ppppp', 'pp.pppppppp0p0', '..popopopppppq', '..popopoppp...', '.pp......pp...', 'pp........pp..'),
  }, UCIEKINIER = [obie('.fff.', '.flfl', 'fffff', '.fIf.', '.fff.', 'ff.f.'), obie('.fff.', '.flfl', 'fffff', '.fIf.', '.fff.', '.f.ff')];
  const KOCUR = { x: null, y: 0, kier: 1, rz: 0, k: 0, siedzi: 0, kiedy: 0, bieg: 0 }, PIERNIK = { x: null, y: 0, kier: 1, k: 0 }, obrysKota = c => [c.x - 8, c.y - 12, 17, 14], obrysPiernika = c => [c.x - 5, c.y - 9, 11, 11];
  function chodnik(sz, j) { const U = N.U(), d = U.zima ? 1 : 0; return U.rzedy[j].filter(o => o.sz === sz).sort((a, b) => a.x - b.x).map(o => ({ a: o.x - 2, b: o.x + o.w + 2, y: o.y + (o.balkon ? 23 : OH) - d, o: o })); }      // parapety i poręcze jednego piętra; zimą leży na nich śnieg
  function wysoko(T, x) {                        // na jakiej wysokości są łapy. Nad szparą między parapetami to skok
    const i = T.findIndex(q => x < q.a), a = T[i - 1], b = T[i]; if (!i) return b.y; if (i < 0) return T[T.length - 1].y; if (x <= a.b) return a.y; const t = (x - a.b) / (b.a - a.b); return Math.round(a.y + (b.y - a.y) * t - Math.min(9, (b.a - a.b) * .6) * Math.sin(Math.PI * t));
  }
  function spaceruje() {
    const c = KOCUR, U = N.U(), S = N.S(), G = U.glowna, t = teraz();
    if (c.x === null) {                          // wybiera piętro, które właśnie widać. Tam, gdzie ktoś stoi na balkonie, nie wchodzi
      const R = U.rzedy.map((_, j) => j).filter(j => { const y = U.y0 + j * U.pietro + OH - S; return j && j < N.PIETER && y > 34 && y < U.h - 8 && !(PRANIE && PRANIE.rz === j) && !chodnik(G, j).some((q, i, T) => i && q.a - T[i - 1].b > 30); }); if (!R.length) { c.kiedy = t + 2000; return 900; }
      c.rz = losowy(R); c.T = chodnik(G, c.rz); c.kier = Math.random() < .5 ? 1 : -1; c.x = Math.round(c.kier > 0 ? G.a - 9 : G.b + 9); c.bieg = c.siedzi = 0; const m = losowy(c.T.filter(q => !q.o.pr && !q.o.kot && q.o.w === OW)); c.stanie = m ? (m.a + m.b) / 2 : null;
    }
    const st = obrysKota(c); if (!N.widac(c.rz)) c.x = 9999; else if (c.siedzi > 0) { c.siedzi--; c.k = c.siedzi % 5 === 1 ? 1 : 0; }
    else { c.x += c.kier * (c.bieg ? 4 : 2); c.k ^= 1; if (c.bieg) c.bieg--; else if (c.stanie !== null && Math.abs(c.x - c.stanie) < 2) { c.stanie = null; c.siedzi = 9 + Math.floor(Math.random() * 8); c.k = 0; } }
    if (c.x > G.b + 12 || c.x < G.a - 12) { c.x = null; c.kiedy = t + ile(15000, 30000); N.KOT.patrzy = 0; N.odmaluj(...st); return 900; }
    c.y = wysoko(c.T, c.x); const no = obrysKota(c), x = Math.min(st[0], no[0]), y = Math.min(st[1], no[1]); N.odmaluj(x, y, Math.max(st[0], no[0]) + 17 - x, Math.max(st[1], no[1]) + 14 - y);
    const kot = U.okna.find(o => o.kot); if (kot && Math.abs(kot.rz - c.rz) < 2) N.KOT.patrzy = Math.max(-1, Math.min(1, Math.round((c.x - kot.x - 22) / 26))); return c.siedzi ? 360 : 105;      // czarny kot w oknie odprowadza go wzrokiem
  }
  function kocur(g) { const c = KOCUR, s = (c.siedzi ? RUDY.siedzi[c.k] : c.T.some(q => c.x >= q.a && c.x <= q.b) ? RUDY.idzie[c.k] : RUDY.skok)[c.kier]; g.drawImage(s, c.x - (s.width >> 1), c.y - s.height); }
  function ucieka(o) { if (N.spokoj.matches) return; const T = chodnik(o.sz, o.rz), x = o.x + 20; Object.assign(PIERNIK, { T: T, sz: o.sz, x: x, y: wysoko(T, x), kier: x > (o.sz.a + o.sz.b) / 2 ? -1 : 1, k: 0 }); }
  function biegnie() {
    const c = PIERNIK, st = obrysPiernika(c); c.x += c.kier * 3; c.k ^= 1; if (c.x < c.sz.a - 8 || c.x > c.sz.b + 8) { c.x = null; N.odmaluj(...st); return 900; }
    c.y = wysoko(c.T, c.x) - c.k; const no = obrysPiernika(c), x = Math.min(st[0], no[0]), y = Math.min(st[1], no[1]); N.odmaluj(x, y, 14, Math.abs(st[1] - no[1]) + 11); return 90;
  }

  function rysuj(g, U, x, y, w, h) {             // woła naprzeciwko.js przy każdym odmalowaniu kawałka x, y, w, h
    if (przestawione(U)) powies(U); const tu = (a, b, c, d) => a < x + w && c > x && b < y + h && d > y, na = U.swieta && pierwsze('balkon'), rzecz = q => { if (tu(q.x - 1, q.y - 1, q.x + 13, q.y + 14)) UBRANIA[q.n][2](g, q.x, q.y, q.f % 2); };
    if (na && tu(na.x - 4, na.y + 24, na.x + OW + 6, na.y + 30)) for (let i = 0; i < 9; i++) p(g, ['u', 'I', 'F'][i % 3], na.x - 2 + i * 6, na.y + 25 + [0, 1, 2, 1][i % 4], 2, 2);      // w święta na poręczy wiszą lampki
    if (SZNUREK && tu(SZNUREK.x - 3, SZNUREK.A.y + 30, SZNUREK.x + 9, SZNUREK.B.y + 6)) sznurek(g); if (SZAL && tu(SZAL.x - 3, SZAL.y, SZAL.x + 8, SZAL.y + SZAL.dl + 6)) szalik(g);
    if (PRANIE) { if (tu(PRANIE.x1 - 2, PRANIE.y - 4, PRANIE.x2 + 3, PRANIE.y + 26)) pranie(g); PRANIE.leza.forEach(rzecz); if (PRANIE.leci) rzecz(PRANIE.leci); }
    NUTY.forEach(n => { if (tu(n.x - 1, n.y - 1, n.x + 6, n.y + 7)) nutka(g, n.k, n.x, n.y); }); if (PIERNIK.x !== null) g.drawImage(UCIEKINIER[PIERNIK.k][PIERNIK.kier], PIERNIK.x - 2, PIERNIK.y - 6); if (KOCUR.x !== null) kocur(g);
  }
  function klik(x, y) {                          // kot i pranie są przed oknami, więc biorą klik pierwsze
    const c = KOCUR, z = PRANIE; if (c.x !== null && Math.abs(x - c.x) < 9 && y > c.y - 14 && y < c.y + 3) { c.siedzi = 0; c.bieg = 14; return true; }
    const r = z && z.rzeczy.find(r => { const [w, h] = UBRANIA[r.n], X = z.x1 + r.x, Y = naSznurku(X + 3); return !r.spadlo && x > X - 2 && x < X + w + 2 && y > Y - 2 && y < Y + h + 3; }); if (!r) return false; if (!z.leci && !N.spokoj.matches) zrzuc(r); return true;
  }
  function spocznij() {                          // ktoś wyszedł z sali albo nie chce ruchu: nikt nie zastyga w pół gestu, a pranie ktoś zdążył pozbierać
    const U = N.U(); if (!U) return; const c = KOCUR, D = NUTY.splice(0).map(n => [n.x - 1, n.y - 1, 7, 8]); if (c.x !== null) D.push(obrysKota(c)); if (PIERNIK.x !== null) D.push(obrysPiernika(PIERNIK)); c.x = PIERNIK.x = null; odNowa();
    if (SZNUREK) { SZNUREK.i = null; SZNUREK.czeka = 3; mowi(0); D.push([SZNUREK.x - 3, SZNUREK.y1, 7, SZNUREK.y2 - SZNUREK.y1]); } if (PRANIE) { PRANIE.leza.concat(PRANIE.leci || []).forEach(q => D.push([q.x - 1, q.y - 1, 14, 15])); PRANIE.leza = []; PRANIE.leci = null; PRANIE.rzeczy.forEach(r => { r.spadlo = false; }); D.push([PRANIE.x1, PRANIE.y, PRANIE.x2 - PRANIE.x1, 24]); }
    U.okna.forEach(o => { if (!o.sz || o.pr || o.kot || !SC[o.typ] && o.typ !== 'schodki') return; o.nr = (o.nr || 0) + 1; o.gra = false; CHWILOWE.forEach(k => { delete o.s[k]; }); if (/^schod/.test(o.typ)) o.s.jest = false; });
    if (N.spokoj.matches) {                      // bez ruchu też jest na co patrzeć: na klatce ktoś stoi, a rudy kot siedzi na parapecie
      const o = pierwsze('schody'), q = chodnik(U.glowna, 1).find(q => !q.o.pr && !q.o.kot && !q.o.balkon && q.o.w === OW); if (o) Object.assign(o.s, { jest: true, kto: U.swieta ? 'koleda' : 'pies', t: 4 }); if (q) { Object.assign(c, { T: [q], x: q.a + 20, y: q.y, kier: 1, k: 0, siedzi: 1 }); D.push(obrysKota(c)); }
    }
    D.forEach(q => N.odmaluj(...q));
  }

  // ------------------------------------------------------------ sceny pory roku: pole sceny(S) w publikacja/pora-<nazwa>.js. S to wszystkie pędzle i pomocnicy z tego pliku, a scena() przyjmuje też ruch, reakcję na klik i stan na start (opis na górze pora.js)
  const S = Object.assign({}, NOC.pedzle, N, {
    linia: linia, wklej: wklej, sciana: sciana, cien: cien, kontur: kontur, lampaStoi: lampaStoi, lampaWisi: lampaWisi, rameczka: rameczka, podloga: podloga, nutka: nutka, chrapie: chrapie, lustro: lustro, sceny: SC, dawne: DAWNE,
    licz: licz, cykl: cykl, graj: graj, naChwile: naChwile, zmien: zmien, dalej: dalej, gasnij: gasnij, zapal: zapal, okna: okna, pierwsze: pierwsze, swieci: swieci, widacOkno: widac, losowy: losowy, ile: ile, teraz: teraz,
  });
  const dopisz = pora => (n, o) => { if (SC[n]) console.warn('scena „' + n + '” już jest, nowa ją zastępuje'); SC[n] = Object.assign({ pora: pora }, o); zamelduj(n); if (o.start) START[n] = o.start; if (o.klik) KLIK[n] = o.klik; if (o.chwilowe) CHWILOWE.push(...o.chwilowe); (o.ruch || []).forEach(f => zadania.push([zyje(n), f])); };
  const dorysuj = pora => (n, f) => {            // ten sam sąsiad, a na nim coś z tej pory: słomkowy kapelusz, koc, kubek. Na planszy stoi obok jako osobna scena
    const q = SC[n], z = Object.assign({}, q, { rysuj(g, s) { q.rysuj(g, s); f(g, s); } }); if (NOC.pory) dopisz(pora)(n + '-' + pora, Object.assign(z, { opis: (q.opis || n) + ', ta sama osoba' })); else { SC[n] = z; zamelduj(n); }
  };
  Object.entries(NOC.pory || { [N.pora.nazwa]: NOC }).forEach(([pora, X]) => { if (X.sceny) try { X.sceny(Object.assign({}, S, { scena: dopisz(pora), dorysuj: dorysuj(pora) })); } catch (e) { console.error('pora-' + pora + '.js: sceny się nie wczytały.', e); } });

  N.PIETRA.length = N.LEWE.length = 0;           // rozkład pięter jest teraz tutaj
  return { sceny: SC, szeroka: n => !!SC[n] && !SC[n].slupek, luna: n => [N.SWIATLO[n] || ['e', 'd', 'c'], .5], zadania: zadania, zaludnij: zaludnij, rysuj: rysuj, spocznij: spocznij, klik: klik, nad: nad, pstryk: pstryk, stan: () => ({ kocur: KOCUR, klatka: KLATKA, wraca: WRACA, pranie: PRANIE, szal: SZAL, sznurek: SZNUREK, piernik: PIERNIK }) };
};
