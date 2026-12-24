/* Ogłoszenie z paskami: kartka na drzwiach w kontakcie. Paski unoszą się pod kursorem, dają się oderwać (klik, Enter albo pociągnięcie) i zostają „w ręce”, a adres trafia do schowka.
   W HTML-u paski to zwykłe linki mailto. Ten plik rysuje papier i go rwie; bez niego, bez schowka i w zwykłej wersji klik po prostu otwiera pocztę.
   Krzywizna papieru siedzi w punktach rysunku, a nie w obrocie CSS, więc raster cienia i zagięć trzyma się pikseli ekranu. */
(function () {
  'use strict';
  const H = document.documentElement, sala = document.getElementById('kontakt'), og = sala && sala.querySelector('.ogloszenie'); if (!og || H.classList.contains('zwykla')) return;
  const $ = q => og.querySelector(q), PI = Math.PI, spokoj = matchMedia('(prefers-reduced-motion: reduce)'), spij = ms => new Promise(r => setTimeout(r, ms)), zakres = (x, a, b) => Math.max(a, Math.min(b, x));
  const los = (i, z) => { const x = Math.sin((i + 1) * 127.1 + z * 311.7) * 43758.5; return x - Math.floor(x) - .5; };      // stały „przypadek”: kartka za każdym razem jest pogięta tak samo
  const el = (n, a, r) => { const e = document.createElementNS('http://www.w3.org/2000/svg', n); for (const k in a) e.setAttribute(k, a[k]); if (r) r.append(e); return e; };
  const kartka = $('.og-kartka'), lista = $('.paski'), LI = [...lista.children], A = LI.map(l => l.firstElementChild), ADRES = A[0].textContent.trim(), SLOWA = lista.dataset, reka = $('.og-reka'), miejsce = $('.og-miejsce'), stanP = $('.og-stan');
  const SCHOWEK = !!(navigator.clipboard && navigator.clipboard.writeText) || !!(document.queryCommandSupported && document.queryCommandSupported('copy'));

  // ------------------------------------------------------------ rzeczy z salonu na paskach: każdy pasek ma inną. Te same bierze salon.js na pikselową kartkę na drzwiach
  const KOL = { k: '#28180f', z: '#f7d65f', m: '#d9aa38', o: '#e38140', r: '#c65a28', c: '#a03d1b', g: '#577a4e', h: '#3d5e48', d: '#2c4636', l: '#7f9c58', b: '#2b569c', a: '#8fd0e0', w: '#dcb67e', v: '#734624' }, SUROWE = [
    ['......kkkk......', '.....kzzzzk.....', '....kzzzzzzk....', '.kkkkzkzzzzk....', 'krrooozzzzzk....', '.kkkkzzzzzmk....', '....kzzzzmk..kk.', '...kkzzzzkkkkzk.', '..kzzzzzzzzzzzk.', '.kzzzzmmmmzzzzk.', '.kzzzzzmmzzzzmk.', '.kzzzzzzzzzzmmk.', '..kmzzzzzzmmmk..', '...kkmmmmmmkk...', '.....kkkkkk.....'],
    ['......kkk.......', '.....khhhk......', '....khlhhhk.....', '...khlhhhhdk....', '..khlhhhhhddk...', '.khhhhhhhhdddk..', '.kkkkkkkkkkkkk..', '..zz.zzzzz.zz...', '......kwk.......', '.z....kwk....z..', '......kwk.......', '......kwk.......', '......kwk.......', '....kkkwkkk.....', '...kmmmmmmmk....', '...kkkkkkkkk....'],
    ['................', '.kkkkkkkkkkk....', '.kvvvvvvvvvk....', '.kkkkkkkkkkkkk..', '.krrrrrrrrckkrk.', '.krrrrrrrrck.krk', '.krrrrrrrrck.krk', '.krrrrrrrrck.krk', '.krrrrrrrrckkrk.', '.krrrrrrrcckkk..', '..krrrrrrcck....', '...kkkkkkkk.....'],
    ['..k....k........', '.kkk..kkk.......', '.kkkkkkkk.......', '.kzzkkzzk.......', '.kzkkkzkk.......', '.kkkrrkkk....kk.', '..kkkkkk....kkk.', '..kkkkkkk...kk..', '.kkkkkkkkk..kk..', '.kkkkkkkkkk.kk..', '.kkkkkkkkkkkkk..', '.kkkkkkkkkkkk...', '.kkkkkkkkkkk....', '.kk.kk.kkkkk....', '.kk.kk.kkkkk....'],
    ['....k.....k.....', '...klk...klk....', '...klk.k.klk.k..', '...kghkgkghkkgk.', '.k.kghkghghkgk..', 'kgkkghkghghkgk..', '.kgkghkghghkhk..', '.kghghkghghghk..', '..kghhkghghhk...', '...kkkkkkkkkk...', '..krrrrrrrrrck..', '..kkkkkkkkkkkk..', '...krrrrrrrck...', '...krrrrrrrck...', '....krrrrrck....', '....kkkkkkkk....'],
    ['..kkkkkkkkkkkk..', '.krrrrrrrrrrrrk.', '.krororororrrck.', '.krororororrrck.', '.krororororrrck.', '.krororororrrck.', 'kkkkkkkkkkkkkkkk', 'krkrrrrrrrrrrkrk', 'krkororororrckrk', 'krkkkkkkkkkkkkrk', 'krrrrrrrrrrrrrck', 'krrrrrrrrrrrccck', 'kkkkkkkkkkkkkkkk', '.kvk........kvk.', '.kkk........kkk.'],
    ['......kkkkkkkk..', '.....kbbbbbbbbk.', '.....kbbbbbbbbk.', '.....kbkkkkkkbk.', '.....kbk....kbk.', '.....kbk....kbk.', '.....kbk....kbk.', '.....kbk....kbk.', '.....kbk....kbk.', '..kkkkbk.kkkkbk.', '.kbbbbbkkbbbbbk.', 'kbabbbbkbabbbbk.', 'kbbbbbbkbbbbbbk.', 'kbbbbbk.kbbbbk..', '.kkkkk...kkkk...'],
    ['.......kkkkk....', '......krrrrrk...', 'kk...kr....krk..', 'kokk.kr.....rk..', '.kook.kkkkkkkrk.', '..kokkoooooookrk', '...kookooooookrk', '...kkooooooookrk', '....kkoooooookrk', '.....kooooooorrk', '.....koooooorkk.', '.....kooooorrk..', '.....krrrrrrrk..', '.....kkkkkkkkk..'],
  ]; window.RYSUNKI_PASKOW = { kolory: KOL, rysunki: SUROWE };
  const RYSUNKI = SUROWE.map(R => { const d = {}; R.forEach((r, y) => { for (const m of r.matchAll(/([a-z])\1*/g)) d[m[1]] = (d[m[1]] || '') + 'M' + (m.index - 8) + ' ' + (y - R.length) + 'h' + m[0].length + 'v1.03h' + -m[0].length + 'z'; }); return Object.keys(d).map(k => '<path fill="' + KOL[k] + '" d="' + d[k] + '"/>').join(''); });

  // ------------------------------------------------------------ stan: co już oderwane. Dwa paski ktoś wziął przed tobą, na świeżej kartce są wszystkie
  const BYLY = [2, 5], stan = { k: 0, o: [] }; try { const s = JSON.parse(localStorage.getItem('paski')); if (s && Array.isArray(s.o)) { stan.k = +s.k || 0; stan.o = s.o; } } catch (e) { /* tryb prywatny */ }
  const zapisz = () => { try { localStorage.setItem('paski', JSON.stringify(stan)); } catch (e) { /* tryb prywatny */ } }, nieMa = i => stan.o.includes(i) || !stan.k && BYLY.includes(i);

  // ------------------------------------------------------------ geometria. Wymiary bierze z układu strony uloz(), j = 1 px projektu, c = jeden piksel rysunku
  let j = 1, W = 432, HA = 240, c = 2, fs = 17, krzywo = -.019, litery = [], P = []; const WISI = [1.5, .8, .3, -.25, .55, 0, -.5, -1.3], B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], st = x => x * PI / 180;
  const rys = el('svg', { class: 'og-rys', 'aria-hidden': 'true' }), def = el('defs', {}, rys), lot = el('svg', { class: 'og-lot tylko-salon', 'aria-hidden': 'true' }), lotCien = el('g', { opacity: .62 }, lot), E = {}; kartka.prepend(rys); sala.append(lot);
  [['cienie', 'g', { opacity: .62 }], ['stara', 'path', { class: 'og-stara' }], ['papier', 'path', { class: 'og-papier', id: 'og-pk' }], ['zagiecia', 'image', { class: 'og-zagiecia', preserveAspectRatio: 'none' }], ['wlokna', 'path', { class: 'og-wlokna' }], ['kontur', 'path', { class: 'og-kontur' }], ['paski', 'g'], ['rwane', 'g'], ['tasmy', 'g']].forEach(([n, z, a]) => { E[n] = el(z, a || {}, rys); }); E.cien = el('path', { fill: 'url(#og-cien)' }, E.cienie);
  const linia = (T, zamknij) => T.length ? 'M' + T.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + (zamknij ? 'Z' : '') : '', wstega = B => B.length > 1 ? linia(B.map(b => b[0]).concat(B.map(b => b[1]).reverse()), 1) : '';
  const naKartce = (x, y) => { const C = Math.cos(krzywo), S = Math.sin(krzywo), u = x - W / 2; return [W / 2 + u * C - y * S, u * S + y * C]; };

  const nowyPasek = i => ({ i: i, g: .1, v: 0, kat: 0, vk: 0, g0: .09 + (los(i, 2) + .5) * .13, kat0: 0, skr: los(i, 5) * .9, rw: 0, str: 1, os: 0, obr: 0, sk: 1, wolny: false, zajety: false, e: null });      // g: jak mocno odstaje, kat: jak się buja, rw: ile już naddarte, obr: obrót w locie
  function zab(s) {                             // postrzępiona linia: ta sama zostaje na kartce i na pasku, więc do siebie pasują
    if (s.zab) return s.zab; const n = 11, b = stan.k ? -1 : BYLY.indexOf(s.i), od = b === 0 ? 15 : b === 1 ? 3 : los(s.i, 22) * 9, sk = b === 0 ? -20 : b === 1 ? 12 : los(s.i, 21) * 24;
    return s.zab = Array.from({ length: n + 1 }, (_, k) => [(k / n - .5) * s.w, (od + sk * (k / n - .5) + los(s.i * 13 + k, 23) * 9) * j]);
  }
  const wlokno = (s, k) => (2 + (los(s.i * 7 + k, 24) + .5) * 3.4) * j;
  const rwane = s => zab(s).map(p => [p[0], s.rw >= 1 || s.rw > 0 && (s.str > 0 ? p[0] / s.w + .5 : .5 - p[0] / s.w) <= s.rw ? p[1] : null]);      // null: tu pasek jeszcze się trzyma

  function model(s) {                           // łuk paska w przestrzeni: zgina się przy nacięciu, dalej prostuje, a końcówka wisi bliżej patrzącego
    const n = 10, d = s.L / n, y = [0], z = [0], th = []; for (let k = 0; k < n; k++) { const a = s.g * 1.22 * Math.pow(1 - (k + .5) / n, 1.15); th.push(a); y.push(y[k] + Math.cos(a) * d); z.push(z[k] + Math.sin(a) * d); }
    s.m = { n: n, d: d, y: y, z: z, th: th };
  }
  function punkt(s, u, v, cien) {               // u: w poprzek paska, v: wzdłuż, od nacięcia w dół -> punkt na ekranie, z perspektywą
    const m = s.m, k = zakres(Math.floor(v / m.d), 0, m.n - 1), a = v < 0 ? 0 : m.th[k], r = v - k * m.d, q = s.obr + s.skr * s.g * zakres(v / s.L, 0, 1), sq = Math.sin(q), D = 480 * j;
    let x = u * Math.cos(q), y = (v < 0 ? v : m.y[k] + Math.cos(a) * r) - u * sq * Math.sin(a), z = (v < 0 ? 0 : m.z[k] + Math.sin(a) * r) + u * sq * Math.cos(a); if (s.wolny) { y -= m.y[5]; z -= m.z[5]; }
    const C = Math.cos(s.kat), S = Math.sin(s.kat), os = s.wolny ? 0 : s.os, X = (x - os) * C - y * S + os, Y = (x - os) * S + y * C, p = D / (D - z);
    if (s.wolny) return cien ? [s.X + X * s.sk + 9 * j, s.Y + Y * s.sk + 11 * j] : [s.X + X * p * s.sk, s.Y + Y * p * s.sk];
    if (cien) return [s.X + X + 4 * j + z * .3, s.Y + Y + 5 * j + z * .42];      // im wyżej uniesiony, tym dalej pada cień
    const ex = (W / 2 - s.x) * .5, ey = s.L * .56; return [s.X + ex + (X - ex) * p, s.Y + ey + (Y - ey) * p];
  }

  // ------------------------------------------------------------ rysowanie paska
  function brzegi(s, R, cien) {
    const w = s.w / 2 - .8 * j, n = s.m.n, kr = k => los(s.i * 17 + k, 31) * 1.3 * j, G = R.map(p => punkt(s, zakres(p[0], -w, w), p[1] || 0, cien)), Pr = [G[G.length - 1]], Le = [G[0]];      // nożyczki nie szły idealnie prosto
    for (let k = 1; k <= n; k++) { const sk = k === n ? s.skos : 0; Pr.push(punkt(s, w + kr(k), k * s.m.d + sk, cien)); Le.push(punkt(s, -w + kr(k + 20), k * s.m.d - sk, cien)); }
    return { G: G, Pr: Pr, Le: Le, caly: G.concat(Pr.slice(1), Le.slice(1).reverse()) };
  }
  const uklad = (s, v) => { const o = punkt(s, 0, v), a = punkt(s, 1, v), z = punkt(s, 0, v + 1); return { o: o, u: [a[0] - o[0], a[1] - o[1]], v: [z[0] - o[0], z[1] - o[1]] }; };      // gdzie leży druk w tym miejscu paska: wszystko gnie się razem z papierem
  const macierz = (a, b, o, m) => 'matrix(' + [a[0] * m, a[1] * m, b[0] * m, b[1] * m, o[0], o[1]].map(x => x.toFixed(3)).join(' ') + ')';
  function maluj(s) {
    if (!s.e) return; model(s); const e = s.e, R = rwane(s), b = brzegi(s, R), n = s.m.n, w = s.w / 2 - .8 * j;
    const cien = linia(brzegi(s, R, true).caly, 1); e.cien.setAttribute('d', cien); e.smuga.setAttribute('d', s.wolny || s.zajety || s.g > .3 ? cien : ''); e.papier.setAttribute('d', linia(b.caly.map((p, i) => i < R.length && R[i][1] === null ? [p[0], p[1] - 2 * j] : p), 1));      // wypełnienie zachodzi na kartkę, żeby na styku nie prześwitywały drzwi
    let k = linia(b.Pr.concat(b.Le.slice().reverse())); const wl = []; R.forEach((p, i) => { if (p[1] === null) return; if (i && R[i - 1][1] !== null) k += linia([b.G[i - 1], b.G[i]]); wl.push([b.G[i], punkt(s, zakres(p[0], -w, w), p[1] + wlokno(s, i + 40))]); }); e.kontur.setAttribute('d', k); e.wlokna.setAttribute('d', wstega(wl));
    const S = ['', '', '', '']; for (let i = 0; i < n; i++) { const a = Math.abs(s.m.th[i]) + (s.wolny ? Math.abs(Math.sin(s.obr)) * .5 : 0), g = [.3, .5, .7, .95].filter(x => a > x).length - 1; if (g >= 0) S[g] += linia([b.Le[i], b.Pr[i], b.Pr[i + 1], b.Le[i + 1]], 1); } e.ras.forEach((r, i) => r.setAttribute('d', S[i]));      // im bardziej wygięty, tym gęstszy raster
    const sr = uklad(s, s.L / 2), przod = sr.u[0] * sr.v[1] - sr.u[1] * sr.v[0] > 0; e.g.classList.toggle('tyl', !przod); e.druk.style.display = przod ? '' : 'none'; if (!przod) return;
    litery.forEach((l, i) => { const q = uklad(s, 13 * j + l.x + l.w / 2); e.lit[i].setAttribute('transform', macierz(q.v, [-q.u[0], -q.u[1]], q.o, 1)); });
    const q = uklad(s, s.L - 12 * j), lezy = Math.abs(q.v[0]) > Math.abs(q.v[1]), stoi = !s.wolny && !s.rw && Math.abs(s.g - s.g0) < .05;      // rysunek zawsze stoi na nogach; na pasku, który wisi spokojnie, leży równo w pikselach
    e.rys.setAttribute('transform', stoi ? 'translate(' + Math.round(q.o[0]) + ' ' + Math.round(q.o[1]) + ') scale(' + c + ')' : lezy ? macierz(q.v, [-q.u[0], -q.u[1]], uklad(s, s.L - 12 * j - 8 * c).o, c) + ' translate(0 8)' : macierz(q.u, q.v, q.o, c));
  }
  function grupa(s) {                           // cień jest z dwóch części: ciemna leży pod wszystkimi papierami i pada na drzwi, brązowa (smuga) tylko na papier pod spodem, więc adres sąsiada da się czytać
    const g = el('g', {}, E.paski), e = s.e = { g: g, cien: el('path', { fill: 'url(#og-cien)' }, E.cienie), smuga: el('path', { fill: 'url(#og-r6)', 'clip-path': 'url(#og-wisza)' }, g), papier: el('path', { class: 'og-papier', id: 'og-p' + s.i }, g), ras: [2, 4, 6, 8].map(n => el('path', { fill: 'url(#og-r' + n + ')' }, g)), wlokna: el('path', { class: 'og-wlokna' }, g), druk: el('g', {}, g), kontur: el('path', { class: 'og-kontur' }, g) };
    e.lit = [...ADRES].map(z => { const t = el('text', {}, e.druk); t.textContent = z; return t; }); e.rys = el('g', { class: 'og-rysunek' }, e.druk); e.rys.innerHTML = RYSUNKI[s.i];
  }
  const zdejmij = s => { s.e.g.remove(); s.e.cien.remove(); };

  // ------------------------------------------------------------ rysowanie kartki: brzeg, nacięcia, strzępy po oderwanych paskach, zagięcia, taśma
  function malujArkusz() {
    const wid = P.filter(s => s.jest), q = naKartce, gora = [[0, HA], [-1 * j, HA * .7], [1 * j, HA * .36], [0, 1 * j], [W * .2, -1.5 * j], [W * .47, .5 * j], [W * .78, -2 * j], [W, 0], [W + 1 * j, HA * .3], [W - 1.5 * j, HA * .62], [W, HA]].map(p => q(p[0], p[1])), dol = [], na = m => m && m < wid.length ? HA - (5 + (los(m, 41) + .5) * 9) * j : HA; let k = linia(gora), wl = '';      // nożyczki przy każdym nacięciu zaszły na inną głębokość
    wid.forEach((s, n) => {
      const x = s.x - s.w / 2, R = rwane(s), B = [], D = R.map(p => q(s.x + p[0], HA + (p[1] || 0))); dol.push(...D); if (n) k += linia([q(x, HA + 1), q(x, na(n))]);
      R.forEach((p, i) => { if (p[1] === null) return; if (!i) k += linia([q(x, na(n)), D[0]]); if (i && R[i - 1][1] !== null) k += linia([D[i - 1], D[i]]); if (i === R.length - 1) k += linia([D[i], q(x + s.w, na(n + 1))]); B.push([D[i], q(s.x + p[0], HA + p[1] - wlokno(s, i))]); }); wl += wstega(B);
    });
    const caly = dol.concat(gora.slice().reverse()); E.papier.setAttribute('d', linia(caly, 1)); E.kontur.setAttribute('d', k); E.wlokna.setAttribute('d', wl); E.cien.setAttribute('d', linia(caly.map(p => [p[0] + 7 * j, p[1] + 8 * j]), 1));
    E.stara.setAttribute('d', stan.k ? linia([[-1, -7], [W / j + 2, 1], [W / j - 3, HA / j - 2], [W / j * .6, HA / j + 6], [W / j * .3, HA / j - 1], [-4, HA / j - 2]].map(p => [p[0] * j, p[1] * j]), 1) : '');      // pod świeżą kartką widać brzeg poprzedniej
  }
  function zagiecia() {                         // kartka była złożona na cztery: raster 4 x 4 jak w salonie, gęstszy przy zgięciu
    const w = Math.ceil(W / c), h = Math.ceil(HA / c), k = document.createElement('canvas'), g = k.getContext('2d'), S = Math.sin(krzywo), H1 = HA / j, zanik = (x, dl, sila, m) => sila * Math.pow(Math.max(0, 1 - Math.abs(x) / dl), m); k.width = w; k.height = h; g.fillStyle = 'rgb(115 70 36 / .4)';
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const X = (x + .5) * c / j, Y = (y + .5) * c / j, a = X + Y * S, b = Y - (X - 216) * S; if (a < 2 || a > 430 || b < 2 || b > H1 - 1) continue; const d = a - 214, f = b - H1 * .53;
      if ((d < 0 ? zanik(d, 24, .34, 1.8) : zanik(d, 11, .24, 2)) + (f < 0 ? zanik(f, 9, .2, 2) : zanik(f, 26, .46, 1.7)) + zanik(H1 - b, 14, .16, 1.5) > (B4[(y & 3) * 4 + (x & 3)] + .5) / 16) g.fillRect(x, y, 1, 1);
    }
    E.zagiecia.setAttribute('href', k.toDataURL()); E.zagiecia.setAttribute('width', w * c); E.zagiecia.setAttribute('height', h * c);
  }
  function tasmy() {
    E.tasmy.innerHTML = ''; [[9, 5, -40], [W / j - 9, 3, 37]].forEach(([x, y, kat]) => {
      const o = naKartce(x * j, y * j), C = Math.cos(st(kat)), S = Math.sin(st(kat)), q = (u, v) => [o[0] + (u * C - v * S) * j, o[1] + (u * S + v * C) * j], g = el('g', {}, E.tasmy), Z = [], L = [];
      for (let i = 0; i <= 8; i++) { const v = (i / 4 - 1) * 13, z = i & 1 ? 40 : 43; Z.push(q(z, v)); L.unshift(q(-z, v)); } el('path', { class: 'og-tasma', d: linia(Z.concat(L), 1) }, g); el('path', { class: 'og-polysk', d: linia([q(-40, -8), q(40, -8), q(40, -4), q(-40, -4)], 1) }, g);
    });
  }
  function wzory() {
    const r = rys.getBoundingClientRect(), px = parseFloat(getComputedStyle(H).getPropertyValue('--px')) || 3, wzor = (id, n, b, x, y, kol) => { let d = ''; B4.forEach((v, i) => { if (v < n) d += 'M' + (i & 3) * b + ' ' + (i >> 2) * b + 'h' + b + 'v' + b + 'h' + -b + 'z'; }); return '<pattern id="' + id + '" patternUnits="userSpaceOnUse" x="' + x + '" y="' + y + '" width="' + 4 * b + '" height="' + 4 * b + '"><path d="' + d + '" fill="' + kol + '"/></pattern>'; };
    def.innerHTML = [2, 4, 6, 8].map(n => wzor('og-r' + n, n, c, 0, 0, 'rgb(115 70 36 / .5)')).join('') + wzor('og-cien', 8, px, -(r.left % (4 * px)), -(r.top % (4 * px)), 'rgb(12 17 14)') + wzor('og-cien0', 8, px, 0, 0, 'rgb(40 24 15)')      // cień trafia w te same piksele co salon pod spodem; ten od ręki bywa nad papierem, więc jest cieplejszy
      + '<clipPath id="og-wisza">' + LI.map((_, i) => '<use href="#og-p' + i + '"/>').join('') + '</clipPath><clipPath id="og-pod-lotem">' + LI.map((_, i) => '#og-p' + i).concat('#og-pk').map(n => '<use href="' + n + '" x="' + r.left + '" y="' + r.top + '"/>').join('') + POZY.map((_, i) => '<use href="#og-w' + i + '"/>').join('') + '</clipPath>';
  }
  const miara = document.createElement('canvas').getContext('2d');
  function uloz() {
    const r = og.getBoundingClientRect(); if (!r.width) return; const cs = getComputedStyle(A[0]), dpr = devicePixelRatio || 1; W = r.width; j = W / 432; HA = kartka.offsetHeight; fs = parseFloat(cs.fontSize); krzywo = st(parseFloat(getComputedStyle(og).getPropertyValue('--krzywo'))); c = Math.max(1, Math.round(2 * j * dpr + .2)) / dpr; og.style.setProperty('--rys', 16 * c + 'px');
    ['left', 'top'].forEach(k => { rys.style[k] = Math.round(r[k] * dpr) / dpr - r[k] + 'px'; }); [rys, lot].forEach(x => { x.style.strokeWidth = Math.max(1.5, 2 * j); x.style.fontSize = fs + 'px'; });
    miara.font = '600 ' + fs + 'px ' + cs.fontFamily; const szer = i => miara.measureText(ADRES.slice(0, i)).width; litery = [...ADRES].map((_, i) => ({ x: szer(i), w: szer(i + 1) - szer(i) })); if (!P.length) P = LI.map((_, i) => nowyPasek(i));
    P.forEach((s, i) => {
      const b = LI[i].getBoundingClientRect(), jest = b.width > 0 && (!nieMa(i) || s.zajety), o = naKartce(b.left - r.left + b.width / 2, HA); s.jest = b.width > 0; LI[i].classList.toggle('nie-ma', nieMa(i));
      Object.assign(s, { w: b.width, x: b.left - r.left + b.width / 2, L: A[i].offsetHeight + los(i, 3) * 10 * j, skos: los(i, 6) * 6 * j, kat0: krzywo + st(WISI[i]) * Math.min(1, W / 432), zab: null }); if (s.wolny) return;
      if (!jest) { s.rw = 1; if (s.e) zdejmij(s); s.e = null; return; } s.X = o[0]; s.Y = o[1]; if (!s.e) { s.rw = 0; grupa(s); } if (!bieg && !s.zajety) { s.g = s.g0; s.kat = s.kat0; }
      A[i].style.transform = 'translate(' + (o[0] - s.x).toFixed(1) + 'px,' + (o[1] - HA).toFixed(1) + 'px) rotate(' + s.kat0.toFixed(4) + 'rad)';      // miejsce do złapania wisi tak samo krzywo jak narysowany pasek
    });
    P.concat(wReku).forEach(s => { if (s.e) s.e.lit.forEach((t, k) => { t.setAttribute('x', (-litery[k].w / 2).toFixed(2)); t.setAttribute('y', (fs * .26).toFixed(2)); }); });
    wzory(); zagiecia(); tasmy(); malujArkusz(); P.forEach(s => { if (!s.wolny) maluj(s); }); wReku.forEach(wRece); og.classList.add('og-gotowe'); if (!A.some(a => a === document.activeElement)) fokusNa((zostaly()[0] || { i: -1 }).i);
  }

  // ------------------------------------------------------------ ruch: paski są na luźnych sprężynach, a rysunek zmienia się co kilka klatek
  let bieg = 0, ost = 0, reszta = 0, tik = 0, nad = -1, wFokusie = -1, porzadek = '', wReku = [], doPoczty = false;
  const wisza = () => P.filter(s => s.e && !s.zajety && !s.wolny), zostaly = () => P.filter(s => s.jest && !nieMa(s.i));
  function krok() {
    const dt = 1 / 60; let rusza = false; wisza().forEach(s => {
      const cel = s.i === nad ? .78 : nad >= 0 && Math.abs(s.i - nad) === 1 ? s.g0 + .16 : s.g0; s.v += ((cel - s.g) * 95 - s.v * 8.5) * dt; s.g = Math.max(-.02, s.g + s.v * dt); s.vk += ((s.kat0 - s.kat) * 80 - s.vk * 5) * dt; s.kat += s.vk * dt;      // sąsiedzi unoszą się odrobinę razem z nim
      if (Math.abs(cel - s.g) + Math.abs(s.v) * .1 > .012 || Math.abs(s.kat0 - s.kat) + Math.abs(s.vk) * .1 > .006) rusza = true; else { s.g = cel; s.kat = s.kat0; s.v = s.vk = 0; }
    }); return rusza;
  }
  function pokaz() {                            // uniesiony pasek zasłania sąsiadów, spokojne wracają do kolejki
    const T = wisza(), wys = s => s.g > .3 ? s.g : 0, k = T.slice().sort((a, b) => wys(a) - wys(b) || a.i - b.i), n = k.map(s => s.i).join(); if (n !== porzadek) { porzadek = n; k.forEach(s => E.paski.append(s.e.g)); } T.forEach(maluj);
  }
  function klatka(t) {
    let rusza = true, maluje = false; reszta = Math.min(160, reszta + (ost ? Math.max(0, t - ost) : 17)); ost = t; while (reszta >= 16.6 && rusza) { reszta -= 16.6; rusza = krok(); if (++tik % 5 === 0) maluje = true; }
    if (maluje || !rusza) pokaz(); bieg = rusza ? requestAnimationFrame(klatka) : 0; if (!rusza) ost = reszta = 0;
  }
  function rusz() { if (!spokoj.matches) { if (!bieg) bieg = requestAnimationFrame(klatka); return; } wisza().forEach(s => { s.g = s.i === nad ? .78 : s.g0; s.kat = s.kat0; s.v = s.vk = 0; }); pokaz(); }
  function podmuch(sila) { if (!spokoj.matches) wisza().forEach((s, n) => setTimeout(() => { s.v += sila; s.vk += los(s.i, 9) * .8; rusz(); }, n * 60)); }      // przeciąg od drzwi: paski falują po kolei, więc widać, że są luźne
  function szarpnij(i, sila) {                  // rwanie szarpie całą kartką
    if (spokoj.matches) return; wisza().forEach(s => { const d = Math.abs(s.i - i); if (d < 4) { s.v += sila / d / d; s.vk += (s.i < i ? 1 : -1) * sila * .12 / d; } }); rusz(); if (sila > 3) { kartka.style.translate = '1px 3px'; setTimeout(() => { kartka.style.translate = ''; }, 80); }
  }

  // ------------------------------------------------------------ schowek
  function poStaremu() { const f = document.activeElement, a = document.createElement('textarea'); a.value = ADRES; a.style.cssText = 'position:fixed;left:0;top:0;opacity:0'; document.body.append(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { /* trudno, adres i tak widać na pasku */ } a.remove(); if (f && f.focus) f.focus({ preventScroll: true }); return ok; }
  const kopiuj = () => navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(ADRES).then(() => true, poStaremu) : Promise.resolve(poStaremu());

  // ------------------------------------------------------------ rwanie i lot do ręki
  const POZY = [[0, 0, -2.2], [-10, -14, 2.6], [12, -24, -5.4]];      // jak leżą w ręce trzy ostatnie: przesunięcie i obrót
  const LOT = [[.08, .1, .3, .45], [.22, .24, 1, -.3], [.38, .42, 2.4, .4], [.55, .6, 3.5, -.35], [.72, .8, 4.9, .4], [.88, .98, 5.9, .22]];      // klatki lotu: droga w bok, droga w dół, obrót wokół długiej osi (po drodze widać pusty tył), wygięcie
  function fokusNa(i, takze) { A.forEach((a, k) => { a.tabIndex = k === i ? 0 : -1; }); if (takze && i >= 0) A[i].focus({ preventScroll: true }); }
  function znika(i) {                           // zapamiętane od razu, nawet gdy ktoś wyjdzie w połowie lotu
    stan.o.push(i); zapisz(); const mial = document.activeElement === A[i], w = zostaly(), n = w.find(s => s.i > i) || w[w.length - 1]; if (nad === i) nad = -1; LI[i].classList.add('nie-ma'); doPoczty = mial && !n; fokusNa(n ? n.i : -1, mial);
  }
  function odczep(s) {
    const o = punkt(s, 0, s.L / 2), r = rys.getBoundingClientRect(), e = s.e; s.wolny = true; s.rw = 1; s.X = o[0] + r.left; s.Y = o[1] + r.top; s.os = 0; lot.append(e.g); e.papier.removeAttribute('id'); wzory();
    e.smuga.setAttribute('clip-path', 'url(#og-pod-lotem)'); e.cien.setAttribute('fill', 'url(#og-cien0)'); e.cien.setAttribute('transform', 'translate(' + -r.left + ' ' + -r.top + ')'); malujArkusz(); maluj(s); szarpnij(s.i, 3.4);      // w locie ciemny cień zostaje pod kartką
  }
  function wRece(s, k) { const r = miejsce.getBoundingClientRect(), p = POZY[k]; s.e.papier.id = 'og-w' + k; if (s.e.cien.parentNode !== lotCien) { lotCien.append(s.e.cien); s.e.cien.removeAttribute('transform'); } Object.assign(s, { sk: r.width / s.L, X: r.left + r.width / 2 + p[0] * j, Y: r.top + r.height / 2 + p[1] * j, kat: -PI / 2 + st(p[2]), obr: 0, g: .07, skr: 0 }); maluj(s); }
  async function doReki(s, kopia) {
    const r = miejsce.getBoundingClientRect(), x0 = s.X, y0 = s.Y, k0 = s.kat, s0 = s.sk, x1 = r.left + r.width / 2, y1 = r.top + r.height / 2, bok = x0 > x1 ? 1 : -1, ruch = !spokoj.matches; stanP.textContent = '';
    if (ruch) for (const [t, y, obr, g] of LOT) { Object.assign(s, { X: x0 + (x1 - x0) * t + bok * Math.sin(PI * t) * 38 * j, Y: y0 + (y1 - y0) * y, kat: k0 + (-PI / 2 - k0) * t, sk: s0 + (r.width / s.L - s0) * t, obr: obr, g: g }); maluj(s); await spij(75); }
    if (!tu) { zdejmij(s); return; } wReku.unshift(s); wReku.splice(3).forEach(zdejmij); wReku.slice().reverse().forEach(x => lot.append(x.e.g)); wReku.forEach(wRece);
    await drgnij(s, 7); reka.classList.add('jest'); if (doPoczty) { doPoczty = false; $('.og-reka a').focus({ preventScroll: true }); }
    if (sala.classList.contains('plynie') && scrollY > 0) { scrollTo(0, H.scrollHeight); wzory(); }      // na niskim telefonie: koniec sali, żeby pasek nie zasłaniał karteczki
    await stempluj(kopia); if (!zostaly().length) { await spij(1000); swieza(); }
  }
  async function drgnij(s, o) { if (spokoj.matches || wReku[0] !== s) return; s.Y += o * j; maluj(s); await spij(80); if (wReku[0] === s) wRece(s, 0); }      // ląduje z lekkim ugięciem, a stempel wbija go jeszcze raz
  async function stempluj(kopia) {
    const s = wReku[0], ruch = !spokoj.matches; if (!await kopia || !tu) return; if (ruch) await spij(110); stanP.innerHTML = '<span class="tylko-czytnik">' + ADRES + ' </span><b>' + SLOWA.skopiowane + '</b>'; if (ruch) { await spij(170); await drgnij(s, 3); }
  }
  async function dorwij(s, klatki, kopia) {     // pasek puszcza od jednej strony, po kawałku
    znika(s.i); E.rwane.append(s.e.g); if (!spokoj.matches) for (const [rw, kat, g, ms] of klatki) { Object.assign(s, { rw: rw, os: s.str * s.w / 2, kat: s.kat0 - s.str * st(kat), g: g }); malujArkusz(); maluj(s); szarpnij(s.i, rw * 2.4); await spij(ms); } odczep(s); return doReki(s, kopia);
  }
  function oderwij(i, str) { const s = P[i]; if (s.zajety || nieMa(i)) return; s.zajety = true; s.str = str; dorwij(s, [[0, 0, .7, 60], [.3, 3, .6, 80], [.62, 8, .5, 80], [.9, 15, .42, 80]], kopiuj()); }
  async function swieza() {                     // ktoś wziął ostatni pasek: na starą kartkę trafia nowa, z kompletem pasków
    if (!tu || zostaly().length) return; const stara = kartka.cloneNode(true); stara.className = 'og-kartka og-poprzednia'; stara.inert = true; stara.querySelectorAll('defs, [id]').forEach(e => { if (e.localName === 'defs') e.remove(); else e.removeAttribute('id'); }); kartka.before(stara);
    stan.k++; stan.o = []; zapisz(); P = []; uloz(); stanP.insertAdjacentHTML('beforeend', '<span class="tylko-czytnik"> ' + SLOWA.swieza + '</span>');
    if (!spokoj.matches) {
      const T = [E.stara, ...E.tasmy.children]; T.forEach(t => { t.style.visibility = 'hidden'; });
      for (const [x, y, kat, sk, g] of [[84, -150, 11, 1.4, .8], [40, -70, 6, 1.2, .5], [12, -20, 3, 1.07, .75]]) { kartka.style.transform = 'translate(' + x * j + 'px,' + y * j + 'px) rotate(' + kat + 'deg) scale(' + sk + ')'; wisza().forEach(s => { s.g = g; maluj(s); }); await spij(85); }
      kartka.style.transform = ''; wisza().forEach(s => { s.v = 5; }); rusz(); for (const t of T) { t.style.visibility = ''; await spij(130); }
    }
    stara.remove();
  }

  // ------------------------------------------------------------ mysz i klawiatura. Tab wchodzi na paski, strzałki chodzą po nich, Enter odrywa
  const ktory = e => { const a = e.target.closest && e.target.closest('.paski a'); return a ? A.indexOf(a) : -1; }, zwykly = e => !SCHOWEK || e.ctrlKey || e.metaKey || e.shiftKey || H.classList.contains('zwykla');      // zwykły klik w link: poczta
  lista.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || chwyt && chwyt.faza) return; const i = ktory(e); if (i === nad) return; nad = i; if (i >= 0) P[i].vk -= zakres(e.movementX * .1, -1.6, 1.6); rusz(); });
  lista.addEventListener('pointerleave', () => { if (chwyt && chwyt.faza) return; nad = wFokusie; rusz(); });
  A.forEach((a, i) => {
    a.addEventListener('dragstart', e => e.preventDefault()); if (SCHOWEK) { a.setAttribute('role', 'button'); a.setAttribute('aria-label', SLOWA.oderwij + ': ' + ADRES); }
    a.addEventListener('focus', () => { if (!a.matches(':focus-visible')) return; nad = wFokusie = i; if (P[i].e) P[i].e.g.classList.add('w-fokusie'); rusz(); });
    a.addEventListener('blur', () => { if (P[i] && P[i].e) P[i].e.g.classList.remove('w-fokusie'); if (wFokusie === i) { wFokusie = -1; if (nad === i) nad = -1; rusz(); } });
  });
  if (!SCHOWEK) og.classList.add('og-bez-schowka');
  lista.addEventListener('keydown', e => {
    const i = ktory(e), w = zostaly().map(s => s.i), n = w.indexOf(i), na = { ArrowRight: w[n + 1], ArrowLeft: w[n - 1], Home: w[0], End: w[w.length - 1] }[e.key]; if (i < 0 || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === ' ') { e.preventDefault(); A[i].click(); } else if (na !== undefined) { e.preventDefault(); fokusNa(na, true); }
  });
  lista.addEventListener('click', e => { const i = ktory(e); if (i < 0 || zwykly(e)) return; e.preventDefault(); if (bezKliku) return; const r = A[i].getBoundingClientRect(); oderwij(i, !e.detail || e.clientX < r.left + r.width / 2 ? 1 : -1); });

  $('.og-oderwij').addEventListener('click', () => { const w = zostaly(); if (w.length) oderwij(w[w.length - 1].i, -1); });      // słowo ze strzałką odrywa ostatni pasek
  const wez = tak => { const s = wReku[0]; if (!s) return; wRece(s, 0); if (tak) { s.Y -= 4 * j; maluj(s); } }, wybrany = tak => { if (wReku[0]) wReku[0].e.g.classList.toggle('w-fokusie', tak); };
  miejsce.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') wez(true); }); miejsce.addEventListener('pointerleave', () => wez(false)); miejsce.addEventListener('focus', () => wybrany(miejsce.matches(':focus-visible'))); miejsce.addEventListener('blur', () => wybrany(false));
  miejsce.addEventListener('click', async () => { const s = wReku[0]; if (!s) return; const kopia = kopiuj(); stanP.textContent = ''; wRece(s, 0); await drgnij(s, 7); stempluj(kopia); });      // pasek w ręce kopiuje adres jeszcze raz

  // ------------------------------------------------------------ pociągnięcie: pasek idzie za ręką, naddziera się i puszcza. Palec w dół rwie (chyba że strona jest zjechana: wtedy wraca na górę), w bok głaszcze paski, w górę przewija stronę
  let chwyt = null, bezKliku = false; const TRZYMA = 1, WISI_NA_RECE = 2, GLASZCZE = 3;
  lista.addEventListener('pointerdown', e => {
    const i = ktory(e); bezKliku = false; if (i < 0 || e.button || zwykly(e) || P[i].zajety || spokoj.matches) return; const r = A[i].getBoundingClientRect(), mysz = e.pointerType === 'mouse';
    chwyt = { s: P[i], id: e.pointerId, mysz: mysz, moj: mysz, x: e.clientX, y: e.clientY, dx: 0, dy: 0, v: e.clientY - r.top, str: e.clientX < r.left + r.width / 2 ? 1 : -1, faza: 0, bylo: 0 }; if (nad !== i) { nad = i; rusz(); }
  });
  lista.addEventListener('touchmove', e => {     // pierwszy ruch palca decyduje, czy gest jest nasz, czy przeglądarki
    const h = chwyt; if (!h) return; const dx = e.touches[0].clientX - h.x, dy = e.touches[0].clientY - h.y; if (!h.moj && !h.obcy && Math.hypot(dx, dy) > 3) { h.obcy = -dy > Math.abs(dx) || scrollY > 0 && dy > Math.abs(dx); h.moj = !h.obcy; if (h.moj && Math.abs(dx) > dy) h.faza = GLASZCZE; } if (h.moj && e.cancelable) e.preventDefault();
  }, { passive: false });
  addEventListener('pointermove', e => {
    const h = chwyt; if (!h || e.pointerId !== h.id) return; h.dx = e.clientX - h.x; h.dy = e.clientY - h.y;
    if (h.faza === GLASZCZE) { const s = wisza().find(s => { const r = LI[s.i].getBoundingClientRect(); return e.clientX >= r.left && e.clientX < r.right; }), k = s ? s.i : -1; if (k !== nad) { nad = k; rusz(); } }
    else if (!h.faza && h.moj && Math.hypot(h.dx, h.dy) > 7) { h.faza = TRZYMA; h.s.zajety = true; h.s.str = h.str; E.rwane.append(h.s.e.g); og.classList.add('og-ciagnie'); try { A[h.s.i].setPointerCapture(h.id); } catch (x) { /* palec już puścił */ } ciagnij(h); }
  });
  async function ciagnij(h) {
    const s = h.s; while (chwyt === h && h.faza === TRZYMA) {
      const t = zakres((Math.hypot(h.dx, h.dy) - 16) / 52, 0, 1); s.rw = Math.floor(t * 5) / 5; s.os = s.str * s.w / 2 * Math.min(1, s.rw * 4); s.kat = s.kat0 - zakres(Math.atan2(h.dx, s.L * .7), -.7, .7) - s.str * s.rw * .12; s.g = zakres(.6 - h.dy / 160, .14, .8);
      malujArkusz(); maluj(s); if (s.rw > h.bylo) { h.bylo = s.rw; szarpnij(s.i, 1.4); } if (t >= 1) { h.faza = WISI_NA_RECE; znika(s.i); odczep(s); } else await spij(45);
    }
    let kat = s.kat, om = 0, ox = h.x + h.dx; while (chwyt === h) {      // oderwany wisi na kursorze i kołysze się od ruchu
      const x = h.x + h.dx, y = h.y + h.dy, vx = x - ox, d = (h.v - s.L / 2) * s.sk; ox = x; om += (zakres(-vx * .02, -.8, .8) - kat) * .5 - om * .35; kat += om; Object.assign(s, { kat: kat, g: .16 + zakres(Math.abs(vx) * .02, 0, .5), X: x + Math.sin(kat) * d, Y: y - Math.cos(kat) * d }); maluj(s); await spij(45);
    }
  }
  function pusc(e) {
    const h = chwyt; if (!h || e.pointerId !== h.id) return; chwyt = null; const s = h.s; og.classList.remove('og-ciagnie'); if (!h.mysz || h.faza) { nad = wFokusie; rusz(); } if (!h.faza) return; bezKliku = true; if (h.faza === GLASZCZE) return;
    if (h.faza === WISI_NA_RECE) doReki(s, kopiuj()); else if (s.rw > .3 && e.type === 'pointerup') dorwij(s, [[Math.max(.62, s.rw), 10, .5, 70], [.9, 16, .42, 70]], kopiuj());
    else { s.rw = 0; s.os = 0; s.zajety = false; s.v = 2; porzadek = ''; malujArkusz(); rusz(); }      // puszczone za wcześnie: pasek wraca na miejsce
  }
  addEventListener('pointerup', pusc); addEventListener('pointercancel', pusc);

  // ------------------------------------------------------------ wejście do sali i wyjście z niej
  let tu = false, kot = false; function sprawdz() {
    const t = sala.classList.contains('tu'), k = sala.classList.contains('kotwica'), inaczej = k !== kot || t !== tu, wchodzi = t && !tu; tu = t; kot = k; if (t) { if (inaczej) uloz(); if (wchodzi) setTimeout(() => { if (zostaly().length) podmuch(4.2); else swieza(); }, 260); return; }
    wReku.forEach(zdejmij); wReku = []; reka.classList.remove('jest'); stanP.textContent = '';
  }
  new MutationObserver(sprawdz).observe(sala, { attributes: true, attributeFilter: ['class'] }); sprawdz();
  new ResizeObserver(() => { if (tu) uloz(); }).observe(og); addEventListener('resize', () => { if (tu) wReku.forEach(wRece); }); document.fonts.ready.then(() => { if (tu) uloz(); });
})();
