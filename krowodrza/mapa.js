/* Kraków krowim okiem: własna mapa na canvasie, bez bibliotek i bez zewnętrznych serwerów.
   Jednostka mapy to pół metra, x na wschód, y na południe (patrz nowa/krowodrza/zrob_teren.py). */
(() => {
'use strict';
const T = window.TEREN, $ = id => document.getElementById(id), html = document.documentElement;
const M = window.MIEJSCA.map(m => ({ ...m, x: (m.lon - T.lon0) * T.kx * 2, y: (T.lat0 - m.lat) * T.ky * 2 }));
const BEZ_GPS = document.querySelector('meta[name=bez-gps]')?.content;   /* adres pełnej wersji, tylko w artefakcie na claude.ai */
const spokoj = matchMedia('(prefers-reduced-motion: reduce)');
const pamiec = { wez(k, d) { try { return JSON.parse(localStorage.getItem('krowodrza.' + k)) ?? d; } catch { return d; } }, daj(k, v) { try { localStorage.setItem('krowodrza.' + k, JSON.stringify(v)); } catch { /* tryb prywatny */ } } };
const znane = new Set(pamiec.wez('znane', []));
const TYPY = { dom: 'budynki', pomnik: 'pomniki', wojna: 'wojna', wies: 'dawne czasy', zielen: 'parki i sport', dziwne: 'dziwne' };

/* ---------- obrazki z pikseli ---------- */
const GLIF = {
  dom: ['....#....', '...###...', '..#####..', '.#######.', '..#####..', '..#.#.#..', '..#####..', '..##.##..', '..##.##..'],
  pomnik: ['...###...', '...###...', '....#....', '..#####..', '..#.#.#..', '....#....', '..#####..', '..#####..', '.#######.'],
  wojna: ['.........', '..#####..', '.#######.', '.#######.', '#########', '#########', '.#.....#.', '..#...#..', '...###...'],
  wies: ['.........', '#...#...#', '##.###.##', '#########', '#########', '.#######.', '.........', '.#######.', '.........'],
  zielen: ['...###...', '..#####..', '.#######.', '.#######.', '..#####..', '....#....', '....#....', '....#....', '..#####..'],
  dziwne: ['..#####..', '.##...##.', '.##...##.', '......##.', '....###..', '....##...', '.........', '....##...', '....##...'],
};
const KROWA = [
  '............h...h.', '............hBBBh.', '...........BBWWWBB', '............BkWkB.', '.BBBBBBBBBBBBWWWB.', 'BBWWWBBBBWWWBWWWWB', 'B.WWBBBBBBWWWBpppB', 'B.BWWBBBBWWWWBpppB', 'B.BWWWBBWWWBBWBBB.', '..BWWWWWWWBBBWyB..', '..BWppWWWWWBWWB...', '..BWBppBBBBBBWB...', '..BWB.....BWBWB...', '..BBB.....BBBBB...'];
const KOL = { h: '#d9aa38', B: '#28180f', W: '#fdf6e2', k: '#28180f', p: '#f0a5b4', y: '#f7d65f' };
function narysuj(c, wiersze, dx, dy, kol) {
  const g = c.getContext('2d');
  wiersze.forEach((w, y) => [...w].forEach((z, x) => { if (z !== '.') { g.fillStyle = kol[z]; g.fillRect(x + dx, y + dy, 1, 1); } }));
}
function znaczek(typ) { const c = document.createElement('canvas'); c.width = c.height = 13; narysuj(c, GLIF[typ] || GLIF.dom, 2, 2, { '#': '#28180f' }); return c; }
narysuj($('krowa').firstElementChild, KROWA, 0, 0, KOL);

/* ---------- teren pocięty na kafle po 400 m ---------- */
const KAFEL = 800, kafle = new Map();
function dekoduj(k) { const p = []; let x = 0, y = 0; for (let i = 0; i < k.length; i += 2) p.push([x += k[i], y += k[i + 1]]); return p; }
function dodaj(warstwa, kod, zamknij) {
  const p = dekoduj(kod), kl = Math.floor(p[0][0] / KAFEL) + ',' + Math.floor(p[0][1] / KAFEL);
  let k = kafle.get(kl); if (!k) kafle.set(kl, k = { b: [1e9, 1e9, -1e9, -1e9], w: {} });
  const d = k.w[warstwa] || (k.w[warstwa] = new Path2D());
  p.forEach(([x, y], i) => { i ? d.lineTo(x, y) : d.moveTo(x, y); k.b[0] = Math.min(k.b[0], x); k.b[1] = Math.min(k.b[1], y); k.b[2] = Math.max(k.b[2], x); k.b[3] = Math.max(k.b[3], y); });
  if (zamknij) d.closePath();
}
for (const w of ['zielen', 'woda', 'budynki']) T[w].forEach(k => dodaj(w, k, true));
for (const w of ['rzeka', 'tory', 'tramwaj']) T[w].forEach(k => dodaj(w, k));
T.ulice.forEach((u, i) => u.forEach(k => dodaj('u' + i, k)));
const OBSZARY = (T.granice || [T.granica]).map(dekoduj), granica = new Path2D(), poza = new Path2D();
for (const o of OBSZARY) { o.forEach(([x, y], i) => { i ? granica.lineTo(x, y) : granica.moveTo(x, y); }); granica.closePath(); }
poza.rect(-2e4, -2e4, 4e4, 4e4); poza.addPath(granica);
const RAMA = OBSZARY.flat().reduce((r, [x, y]) => [Math.min(r[0], x), Math.min(r[1], y), Math.max(r[2], x), Math.max(r[3], y)], [1e9, 1e9, -1e9, -1e9]);
const PAL = {
  noc: { tlo: '#1f3026', zielen: '#2f5140', woda: '#2f5a6e', budynki: '#8a5a34', u: ['#3f5546', '#53685a', '#71826c', '#97a083'], tory: '#0f1712', tramwaj: '#0f1712', poza: 'rgb(18 26 20 / .62)', granica: '#d9aa38', napis: '#f6e6c4', halo: '#161f19' },
  dzien: { tlo: '#f0e4c1', zielen: '#c2cd95', woda: '#92bcc4', budynki: '#c89a68', u: ['#fbf4de', '#fffaea', '#fffaea', '#fff3c4'], tory: '#734624', tramwaj: '#a98a5e', poza: 'rgb(222 205 160 / .6)', granica: '#a03d1b', napis: '#28180f', halo: '#fdf6e2' },
};

/* ---------- widok ---------- */
const plotno = $('plotno'), g = plotno.getContext('2d'), swiatlo = $('swiatlo'), gs = swiatlo.getContext('2d');
let W = 0, H = 0, D = 1, cx = 0, cy = 0, s = .1, brudne = true, ruch = 0;
const ja = { jest: false, x: 0, y: 0, dokl: 0, gps: false };
let sledz = false, wybrane = null, pelna = false, reczna = false;
const szeroko = () => W >= 760 || (H <= 480 && W >= 600);
/* środek wolnego kawałka mapy, czyli tego, którego nie zasłania kartka */
function srodek() { const k = $('kartka'), wolne = szeroko() ? H : Math.max(H * .3, H - k.offsetHeight); return szeroko() ? [(W + k.offsetWidth + 24) / 2, H / 2] : [W / 2, (wolne + 56) / 2]; }
const naEkran = (x, y) => { const [a, b] = srodekTeraz; return [(x - cx) * s + a, (y - cy) * s + b]; };
const naMape = (x, y) => { const [a, b] = srodekTeraz; return [(x - a) / s + cx, (y - b) / s + cy]; };
let srodekTeraz = [0, 0];
const minS = () => { const wys = szeroko() ? H - 60 : H - $('kartka').offsetHeight - 90, sz = szeroko() ? W - $('kartka').offsetWidth - 80 : W - 24; return Math.min(sz / (RAMA[2] - RAMA[0]), Math.max(160, wys) / (RAMA[3] - RAMA[1])); };
const przytnij = v => Math.max(minS() * .8, Math.min(2.2, v));
function calosc() { s = minS() * (szeroko() ? 1 : 1.3); cx = (RAMA[0] + RAMA[2]) / 2; cy = (RAMA[1] + RAMA[3]) / 2; brudne = true; }
let celS = 0;
const stop = () => { cancelAnimationFrame(ruch); celS = 0; };
function lec(x, y, skala) {
  const k = przytnij(skala || celS || s); stop(); const z = [cx, cy, s], t0 = performance.now();
  if (spokoj.matches || document.hidden) { cx = x; cy = y; s = k; brudne = true; return; }
  const krok = t => { const p = Math.min(1, (t - t0) / 520), e = 1 - (1 - p) ** 3; cx = z[0] + (x - z[0]) * e; cy = z[1] + (y - z[1]) * e; s = z[2] * (k / z[2]) ** e; brudne = true; if (p < 1) ruch = requestAnimationFrame(krok); else celS = 0; };
  celS = k;
  ruch = requestAnimationFrame(krok);
}
function rozmiar() {
  W = innerWidth; H = innerHeight; D = Math.min(2, devicePixelRatio || 1);
  plotno.width = W * D; plotno.height = H * D; swiatlo.width = Math.ceil(W / 4); swiatlo.height = Math.ceil(H / 4);
  swiatlo.style.width = swiatlo.width * 4 + 'px'; swiatlo.style.height = swiatlo.height * 4 + 'px'; brudne = true;
}

function rysuj() {
  srodekTeraz = srodek();
  const p = PAL[html.className] || PAL.noc, [a, b] = srodekTeraz, [x1, y1] = naMape(0, 0), [x2, y2] = naMape(W, H);
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = p.tlo; g.fillRect(0, 0, plotno.width, plotno.height);
  g.setTransform(s * D, 0, 0, s * D, (a - cx * s) * D, (b - cy * s) * D); g.lineCap = g.lineJoin = 'round';
  const widac = [...kafle.values()].filter(k => k.b[0] < x2 && k.b[2] > x1 && k.b[1] < y2 && k.b[3] > y1);
  const pelne = (w, kol) => { g.fillStyle = kol; for (const k of widac) if (k.w[w]) g.fill(k.w[w]); };
  const linie = (w, kol, met, px) => { g.strokeStyle = kol; g.lineWidth = Math.max(met * 2, px / s); for (const k of widac) if (k.w[w]) g.stroke(k.w[w]); };
  pelne('zielen', p.zielen); pelne('woda', p.woda); linie('rzeka', p.woda, 4, 1.5);
  if (s > .22) linie('u0', p.u[0], 1.8, 1);
  linie('u1', p.u[1], 6, .7); linie('u2', p.u[2], 8, 1.4); linie('u3', p.u[3], 11, 2);
  if (s > .13) linie('tramwaj', p.tramwaj, .5, .8);
  linie('tory', p.tory, 1.2, 1.1); pelne('budynki', p.budynki);
  g.fillStyle = p.poza; g.fill(poza, 'evenodd');
  g.strokeStyle = p.granica; g.lineWidth = 2 / s; g.setLineDash([7 / s, 6 / s]); g.stroke(granica); g.setLineDash([]);
  if (ja.jest && ja.gps && ja.dokl * 2 * s > 26) { g.beginPath(); g.arc(ja.x, ja.y, ja.dokl * 2, 0, 7); g.strokeStyle = '#f7d65f'; g.lineWidth = 2 / s; g.stroke(); }
  napisy(p); lampy(); piny();
}
function napisy(p) {
  const zaj = []; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  for (const [n, k, x, y, kat, dl] of T.nazwy) {
    if (s < [0, .52, .3, .17][k]) continue;
    const [u, v] = naEkran(x, y); if (u < -60 || v < -60 || u > W + 60 || v > H + 60) continue;
    g.font = `600 ${k === 3 ? 15 : 14}px "Poltawski Nowy", Palatino, serif`;
    const w = g.measureText(n).width; if (dl * s < w * .55) continue;
    const r = [Math.abs(Math.cos(kat)) * w / 2 + 9, Math.abs(Math.sin(kat)) * w / 2 + 9];
    if (zaj.some(z => Math.abs(z[0] - u) < z[2] + r[0] && Math.abs(z[1] - v) < z[3] + r[1])) continue;
    zaj.push([u, v, ...r]);
    g.setTransform(D, 0, 0, D, 0, 0); g.translate(u, v); g.rotate(kat);
    g.strokeStyle = p.halo; g.lineWidth = 4; g.strokeText(n, 0, 0); g.fillStyle = p.napis; g.fillText(n, 0, 0);
  }
}
/* wieczorem świeci lampa krowy i miejsca, które już znasz. Raster 4 × 4, jak w salonie */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
function lampy() {
  const w = swiatlo.width, h = swiatlo.height; gs.clearRect(0, 0, w, h);
  if (html.className !== 'noc' || !ja.jest) return;
  const j = new Float32Array(w * h), L = [[ja.x, ja.y, Math.max(190 * 2 * s, 90), 1.25]];
  for (const m of M) if (znane.has(m.id)) L.push([m.x, m.y, Math.max(45 * 2 * s, 22), .95]);
  for (const [x, y, r, moc] of L) {
    const [u, v] = naEkran(x, y), a = u / 4, b = v / 4, q = r / 4;
    for (let yy = Math.max(0, Math.floor(b - q)); yy < Math.min(h, b + q); yy++) for (let xx = Math.max(0, Math.floor(a - q)); xx < Math.min(w, a + q); xx++) {
      const o = 1 - Math.hypot(xx - a, yy - b) / q; if (o > 0) j[yy * w + xx] = Math.max(j[yy * w + xx], o * moc);
    }
  }
  const im = gs.createImageData(w, h), d = im.data;
  for (let i = 0; i < j.length; i++) {
    const pr = BAYER[(Math.floor(i / w) % 4) * 4 + (i % w) % 4], n = i * 4;
    if (j[i] * 2.2 < pr) { d[n] = 12; d[n + 1] = 17; d[n + 2] = 14; d[n + 3] = 96; } else if (j[i] * .75 > pr) { d[n] = 247; d[n + 1] = 200; d[n + 2] = 95; d[n + 3] = 52; }
  }
  gs.putImageData(im, 0, 0);
}
for (const m of M) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'pin'; b.tabIndex = -1; b.setAttribute('aria-label', m.nazwa); b.append(znaczek(m.typ));
  b.addEventListener('click', () => { if (!przesuniete) pokaz(m, false, true); }); $('piny').append(b); m.pin = b;
}
function piny() {
  const zaj = [], kol = [...M].sort((a, b) => (b === wybrane) - (a === wybrane) || (ja.jest ? odl(a) - odl(b) : 0));
  kol.forEach(m => {
    const [u, v] = naEkran(m.x, m.y), poza = u < -30 || v < -30 || u > W + 30 || v > H + 30;
    const maly = m !== wybrane && (s < .16 || zaj.some(z => Math.abs(z[0] - u) < 34 && Math.abs(z[1] - v) < 34)); if (!maly) zaj.push([u, v]);
    m.pin.className = 'pin' + (znane.has(m.id) ? ' znane' : '') + (m === wybrane ? ' wybrany' : '') + (maly ? ' maly' : '') + (poza ? ' schowany' : '');
    m.pin.style.transform = `translate(${u.toFixed(1)}px,${v.toFixed(1)}px)`;
  });
  const k = $('krowa'); k.hidden = !ja.jest;
  if (ja.jest) { const [u, v] = naEkran(ja.x, ja.y); k.style.transform = `translate(${u.toFixed(1)}px,${v.toFixed(1)}px)`; }
}
(function petla() { if (brudne) { brudne = false; rysuj(); } requestAnimationFrame(petla); })();

/* ---------- palce, mysz, klawisze ---------- */
const palce = new Map(); let przesuniete = false, start = null, ciagnieKrowe = false, ostatniTap = 0;
const mapa = $('mapa');
mapa.addEventListener('pointerdown', e => {
  stop(); palce.set(e.pointerId, [e.clientX, e.clientY]);
  if (palce.size === 1) { przesuniete = false; start = [e.clientX, e.clientY]; ciagnieKrowe = straz === null && !!e.target.closest('#krowa'); }
  else if (ciagnieKrowe) { ciagnieKrowe = false; if (przesuniete) odswiez(true); }
});
addEventListener('pointermove', e => {
  const st = palce.get(e.pointerId); if (!st) return; const n = [e.clientX, e.clientY];
  if (!przesuniete && Math.hypot(n[0] - start[0], n[1] - start[1]) < 8 && palce.size === 1) return;
  if (!przesuniete && palce.size === 1) { palce.set(e.pointerId, n); przesuniete = true; return; }
  przesuniete = true;
  if (ciagnieKrowe) { const [x, y] = naMape(n[0], n[1] + 14); postaw(x, y, false); }
  else if (palce.size === 1) { cx -= (n[0] - st[0]) / s; cy -= (n[1] - st[1]) / s; sledz = false; }
  else {
    const inny = [...palce].find(([i]) => i !== e.pointerId)[1], d0 = Math.hypot(st[0] - inny[0], st[1] - inny[1]), d1 = Math.hypot(n[0] - inny[0], n[1] - inny[1]);
    skaluj((n[0] + inny[0]) / 2, (n[1] + inny[1]) / 2, d1 / Math.max(20, d0)); cx -= (n[0] - st[0]) / 2 / s; cy -= (n[1] - st[1]) / 2 / s; sledz = false;
  }
  palce.set(e.pointerId, n); cx = Math.max(RAMA[0], Math.min(RAMA[2], cx)); cy = Math.max(RAMA[1], Math.min(RAMA[3], cy)); brudne = true;
});
function koniec(e) {
  if (!palce.delete(e.pointerId)) return;
  if (ciagnieKrowe && przesuniete && !palce.size) { ciagnieKrowe = false; odswiez(true); return; }
  if (e.type === 'pointerup' && !przesuniete && !palce.size && !e.target.closest('button')) {
    const t = performance.now();
    if (t - ostatniTap < 320) { skaluj(e.clientX, e.clientY, 1.8); ostatniTap = 0; } else { ostatniTap = t; if (reczna) { const [x, y] = naMape(e.clientX, e.clientY); postaw(x, y, true); } }
  }
}
addEventListener('pointerup', koniec); addEventListener('pointercancel', koniec);
function skaluj(u, v, ile) { stop(); const [x, y] = naMape(u, v), [a, b] = srodekTeraz; s = przytnij(s * ile); cx = x - (u - a) / s; cy = y - (v - b) / s; brudne = true; }
mapa.addEventListener('wheel', e => { e.preventDefault(); skaluj(e.clientX, e.clientY, Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016))); }, { passive: false });
addEventListener('keydown', e => {
  if ($('spis').open) return;
  const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (k && e.target.id === 'krowa') { e.preventDefault(); postaw(ja.x + k[0] * 40, ja.y + k[1] * 40, true); }
  else if (k && e.target === document.body) { cx += k[0] * 70 / s; cy += k[1] * 70 / s; sledz = false; brudne = true; }
  else if (e.key === '+' || e.key === '=') skaluj(...srodekTeraz, 1.4); else if (e.key === '-') skaluj(...srodekTeraz, 1 / 1.4);
  else if (e.key === 'Escape' && pelna) pokaz(wybrane, false);
});

/* ---------- gdzie jesteś ---------- */
const odl = m => Math.hypot(m.x - ja.x, m.y - ja.y) / 2;
const metry = d => d < 1000 ? Math.max(10, Math.round(d / 10) * 10) + ' m' : (d / 1000).toFixed(1).replace('.', ',') + ' km';
const KIER = ['na północ', 'na północny wschód', 'na wschód', 'na południowy wschód', 'na południe', 'na południowy zachód', 'na zachód', 'na północny zachód'];
const kat = m => (Math.atan2(m.x - ja.x, ja.y - m.y) * 180 / Math.PI + 360) % 360;
function dystansOdGranicy() {
  let w = false, b = 1e9;
  for (const GR of OBSZARY) for (let i = 0, j = GR.length - 1; i < GR.length; j = i++) {
    const [x1, y1] = GR[i], [x2, y2] = GR[j], dx = x2 - x1, dy = y2 - y1, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((ja.x - x1) * dx + (ja.y - y1) * dy) / l)) : 0;
    if ((y1 > ja.y) !== (y2 > ja.y) && ja.x < dx * (ja.y - y1) / dy + x1) w = !w;
    b = Math.min(b, Math.hypot(ja.x - x1 - t * dx, ja.y - y1 - t * dy) / 2);
  }
  return w ? 0 : b;
}
let pominiete = new Set(), odKiedy = [0, 0], straz = null, blokada = null, komunikat = '';
let zadane = false, zbliz = false, szukam = false, ostatnia = 0; const wPoblizu = new Set();
function koniecGps() { if (straz !== null) navigator.geolocation.clearWatch(straz); straz = null; szukam = false; sledz = false; reczna = true; $('gdzie').textContent = 'gdzie jestem'; blokada?.release(); blokada = null; }
function postaw(x, y, od) {
  koniecGps();
  $('krowa').classList.toggle('lewo', x < ja.x - 1 || (x <= ja.x + 1 && $('krowa').classList.contains('lewo')));
  Object.assign(ja, { jest: true, gps: false, x, y }); komunikat = ''; brudne = true; if (od) odswiez(true);
}
function najblizsze() { const n = [...M].sort((a, b) => odl(a) - odl(b)); return n.find(m => !pominiete.has(m.id)) || (pominiete = new Set(), n[0]); }
const prog = () => Math.max(60, Math.min(ja.gps ? ja.dokl : 0, 90));
/* podpowiada najbliższe miejsce, ale nie przerywa czytania */
function odswiez(nowe) {
  if (!ja.jest) return;
  if (pelna && !nowe) return wiersz();
  if (Math.hypot(ja.x - odKiedy[0], ja.y - odKiedy[1]) > 160) { pominiete = new Set(); odKiedy = [ja.x, ja.y]; }
  for (const m of wPoblizu) if (odl(m) > prog() + 20) wPoblizu.delete(m);
  const n = najblizsze(), wszedl = n !== wybrane && odl(n) < prog() && !wPoblizu.has(n);
  if (nowe || !wybrane || (wybrane.reczne ? wszedl : odl(n) + 15 < odl(wybrane))) { if (wszedl && !nowe && !znane.has(n.id) && navigator.vibrate) navigator.vibrate(60); n.reczne = false; if (odl(n) < prog()) wPoblizu.add(n); pokaz(n, false); } else pokaz(wybrane, false);
}
function poPozycji() {
  const daleko = dystansOdGranicy(); reczna = daleko > 400;
  komunikat = reczna ? `Mapa zaczyna się ${metry(daleko)} stąd. Na razie dotknij mapy, a krowa stanie w tym miejscu.` : '';
  odswiez(zadane); zadane = false; if (pelna || !sledz) return;
  if (reczna) { sledz = false; lec((RAMA[0] + RAMA[2]) / 2, (RAMA[1] + RAMA[3]) / 2, minS()); } else lec(ja.x, ja.y, zbliz ? Math.max(s, .55) : 0);
  zbliz = false;
}
function lokalizuj() {
  if (!navigator.geolocation) { komunikat = 'Ta przeglądarka nie podaje lokalizacji. Postaw krowę palcem tam, gdzie stoisz.'; return poczatek(); }
  sledz = zbliz = zadane = true; pominiete = new Set();
  if (straz !== null && !szukam && Date.now() - ostatnia < 15000) poPozycji(); else if (!szukam) szukaj();
}
function szukaj() {
  if (straz !== null) navigator.geolocation.clearWatch(straz);
  szukam = true; reczna = false; $('gdzie').textContent = 'szukam…';
  straz = navigator.geolocation.watchPosition(p => {
    const x = (p.coords.longitude - T.lon0) * T.kx * 2, y = (T.lat0 - p.coords.latitude) * T.ky * 2;
    if (ja.jest && Math.abs(x - ja.x) > 6) $('krowa').classList.toggle('lewo', x < ja.x);
    Object.assign(ja, { jest: true, gps: true, x, y, dokl: p.coords.accuracy }); brudne = true; ostatnia = Date.now();
    if (szukam) { szukam = false; $('gdzie').textContent = 'gdzie jestem'; niegas(); }
    poPozycji();
  }, e => {
    if (e.code !== 1 && !szukam) return;
    const stara = ja.gps; koniecGps();
    komunikat = e.code === 1 ? 'Przeglądarka nie dostała zgody na lokalizację. Możesz to zmienić w ustawieniach przeglądarki albo postawić krowę palcem.' : stara ? 'Nie udało się odświeżyć pozycji. Krowa stoi tam, gdzie widziałem cię ostatnio.' : 'Nie udało się złapać pozycji. Spróbuj za chwilę pod gołym niebem albo postaw krowę palcem.';
    if (!wybrane) poczatek(); else if (pelna) wiersz(); else pokaz(wybrane, false);
  }, { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 });
  if (!wybrane) { komunikat = 'Szukam, gdzie stoisz. Pod gołym niebem pójdzie szybciej.'; poczatek(); } else { komunikat = ''; wiersz(); }
}
async function niegas() { try { const b = await navigator.wakeLock?.request('screen'); if (straz === null) b?.release(); else blokada = b; } catch { blokada = null; } }
document.addEventListener('visibilitychange', () => { if (document.hidden || straz === null) return; niegas(); if (!szukam && Date.now() - ostatnia > 15000) szukaj(); });

/* ---------- kartka ---------- */
function el(tag, klasa, tekst) { const e = document.createElement(tag); if (klasa) e.className = klasa; if (tekst != null) e.textContent = tekst; return e; }
function guzik(tekst, co, glowny) { const b = el('button', 'guzik' + (glowny ? ' glowny' : ''), tekst); b.type = 'button'; b.addEventListener('click', co); return b; }
function odnosnik(tekst, url) { const a = el('a', '', tekst); a.href = url; a.target = '_blank'; a.rel = 'noopener'; return a; }
function licencja(l) {
  const z = /^CC (BY(?:-SA)?) (\d\.\d)(?: (\w\w))?$/.exec(l);
  return z ? odnosnik(l, `https://creativecommons.org/licenses/${z[1].toLowerCase()}/${z[2]}/${z[3] ? z[3] + '/' : ''}`) : l === 'CC0' ? odnosnik(l, 'https://creativecommons.org/publicdomain/zero/1.0/') : l;
}
function wloz(...co) { const k = $('kartka'), byl = k.contains(document.activeElement); k.replaceChildren(...co.filter(Boolean)); k.scrollTop = 0; zmierz(); const t = k.querySelector('h2'); t.tabIndex = -1; if (byl) t.focus({ preventScroll: true }); else $('glos').textContent = [...k.querySelectorAll('.komunikat, .gdzie, h2')].map(x => x.textContent).join('. '); }
/* podmienia tylko odległość i komunikat, tekst i przewinięcie zostają */
function wiersz() {
  const k = $('kartka'), st = k.querySelector('.gdzie'), nw = kierunek(wybrane); if (st.outerHTML !== nw.outerHTML) st.replaceWith(nw);
  let i = k.querySelector('.komunikat'); if ((i?.textContent || '') === komunikat) return;
  if (!komunikat) i.remove(); else { if (!i) k.prepend(i = el('p', 'uwaga komunikat')); i.textContent = $('glos').textContent = komunikat; } zmierz();
}
function zmierz() { html.style.setProperty('--karta', (szeroko() ? 0 : $('kartka').offsetHeight) + 'px'); brudne = true; }
function licz() { $('licznik').textContent = znane.size ? `znasz ${znane.size} z ${M.length}` : ''; }
function poczatek() {
  wybrane = null; pelna = false; const r = el('div', 'rzad');
  if (BEZ_GPS) { const a = odnosnik('wersja z lokalizacją', BEZ_GPS); a.className = 'guzik'; r.append(a); } else r.append(guzik(szukam ? 'szukam…' : 'gdzie jestem', lokalizuj, true));
  r[BEZ_GPS ? 'prepend' : 'append'](guzik(BEZ_GPS ? 'postaw krowę' : 'postawię krowę sam', () => { postaw(...[cx, cy], true); lec(cx, cy, Math.max(s, .3)); }, !!BEZ_GPS));
  wloz(el('h2', '', 'Kraków krowim okiem'), el('p', 'hak', komunikat || `${BEZ_GPS ? 'Postaw krowę na mapie i przeciągaj ją palcem' : 'Krowa stanie tam, gdzie ty'}, a tutaj przeczytasz, co masz obok i co było tu wcześniej. Miejsc na mapie: ${M.length}.`), r); $('gdzie').hidden = true;
}
function kierunek(m) {
  const p = el('p', 'gdzie'); if (!ja.jest) { p.textContent = [TYPY[m.typ], m.rok].filter(Boolean).join(', '); return p; }
  const d = odl(m);
  if (d < 30) p.textContent = 'tuż obok ciebie';
  else { const k = kat(m); p.innerHTML = `<svg viewBox="0 0 20 20" aria-hidden="true" style="rotate:${Math.round(k)}deg"><path d="M10 1l7 17-7-4-7 4z" fill="#a03d1b"/></svg>`; p.append(`${metry(d)} ${KIER[Math.round(k / 45) % 8]}`); }
  if (ja.gps && ja.dokl > 80) p.append(` (GPS myli się o ok. ${metry(ja.dokl)})`);
  return p;
}
function pokaz(m, cala, zMapy) {
  const nowa = m !== wybrane || cala !== pelna; if (zMapy) { m.reczne = true; sledz = false; } if (zMapy || cala) zadane = false; if (nowa && m.reczne && ja.jest) for (const x of M) if (odl(x) < prog()) wPoblizu.add(x);
  wybrane = m; pelna = cala; $('gdzie').hidden = !!BEZ_GPS;
  if (cala && !znane.has(m.id)) { znane.add(m.id); pamiec.daj('znane', [...znane]); licz(); }
  if (!nowa && !zMapy) { wiersz(); brudne = true; return; }
  const r = el('div', 'rzad'), info = komunikat && el('p', 'uwaga komunikat', komunikat), t = el('h2', '', m.nazwa); t.tabIndex = -1;
  const dalej = () => { pominiete.add(m.id); const n = ja.jest ? najblizsze() : M[(M.indexOf(m) + 1) % M.length]; n.reczne = true; pokaz(n, false); lec(n.x, n.y); sledz = false; };
  if (!cala) {
    r.append(guzik('opowiedz', () => { pokaz(m, true); }, true), guzik('następne', dalej)); wloz(info, kierunek(m), t, el('p', 'hak', m.hak), r);
  } else {
    const tx = el('div', 'tekst'); m.tekst.forEach(a => tx.append(el('p', '', a)));
    if (m.patrz) { const q = el('p', 'patrz', m.patrz); q.prepend(el('b', '', 'Na co spojrzeć')); tx.append(q); } if (m.uwaga) tx.append(el('p', 'uwaga', m.uwaga));
    let f = null;
    if (m.foto) { f = el('figure'); const i = el('img'); i.src = 'foto/' + m.foto.plik; i.width = m.foto.w; i.height = m.foto.h; i.alt = m.nazwa; if (m.foto.h > m.foto.w) i.className = 'pion'; const c = el('figcaption', 'podpis', m.id === 'kopiec-esterki' ? 'Ryc. ' : 'Fot. '); c.append(odnosnik(m.foto.autor, m.foto.url), ', ', licencja(m.foto.lic)); f.append(i, c); }
    const z = el('p', 'zrodla', 'Źródła: '); m.zrodla.forEach(([n, u], i) => { if (i) z.append(', '); z.append(odnosnik(n, u)); }); tx.append(z);
    r.append(guzik('następne', dalej, true), guzik('zwiń', () => pokaz(m, false))); const a = odnosnik('zaprowadź mnie', `https://www.google.com/maps/dir/?api=1&destination=${m.lat},${m.lon}&travelmode=walking`); a.className = 'guzik'; r.append(a);
    wloz(info, kierunek(m), t, el('p', 'hak', m.hak), f, tx, r);
  }
  if (zMapy || cala) { const v = naEkran(m.x, m.y); if (zMapy ? v[0] < 40 || v[0] > W - 40 || v[1] < 80 || v[1] > H - $('kartka').offsetHeight - 30 : true) lec(m.x, m.y); }
}

/* ---------- spis ---------- */
let filtr = null, dziel = null;
function spis() {
  const l = $('lista'), n = M.filter(m => (!filtr || m.typ === filtr) && (!dziel || m.dziel === dziel)).sort((a, b) => ja.jest ? odl(a) - odl(b) : a.nazwa.localeCompare(b.nazwa, 'pl'));
  l.replaceChildren(...n.map(m => {
    const li = el('li', znane.has(m.id) ? 'znane' : ''), b = el('button'); b.type = 'button'; b.append(znaczek(m.typ), el('b', '', m.nazwa), el('span', 'm', ja.jest ? metry(odl(m)) : ''), el('span', 'h', m.hak));
    b.addEventListener('click', () => { $('spis').close(); pokaz(m, false, true); lec(m.x, m.y, Math.max(s, .5)); }); li.append(b); return li;
  }));
}
function filtry(gdzie, lista, ustaw) {
  lista.forEach(([k, n], i) => { const b = el('button', '', n); b.type = 'button'; b.setAttribute('aria-pressed', !i); b.addEventListener('click', () => { ustaw(k); [...$(gdzie).children].forEach(x => x.setAttribute('aria-pressed', x === b)); spis(); }); $(gdzie).append(b); });
}
filtry('dzielnice', [[null, 'cały Kraków'], ...['Krowodrza', 'Stare Miasto', 'Kazimierz', 'Podgórze'].filter(n => M.some(m => m.dziel === n)).map(n => [n, n])], k => { dziel = k; });
filtry('filtry', [[null, 'wszystko'], ...Object.entries(TYPY).filter(([k]) => M.some(m => m.typ === k))], k => { filtr = k; });
$('spis-otworz').addEventListener('click', () => { spis(); $('spis').showModal(); $('spis').scrollTop = 0; });
$('spis-zamknij').addEventListener('click', () => $('spis').close());
$('spis').addEventListener('click', e => { if (e.target === $('spis')) $('spis').close(); });
$('zapomnij').addEventListener('click', () => { znane.clear(); pamiec.daj('znane', []); licz(); spis(); brudne = true; });
$('gdzie').addEventListener('click', lokalizuj);

/* ---------- dzień i noc według słońca nad Krakowem ---------- */
function slonceNisko(t = new Date()) {
  const d = t / 864e5 - 10957.5, r = Math.PI / 180, q = (280.46 + .9856474 * d) * r, an = (357.528 + .9856003 * d) * r, la = q + (1.915 * Math.sin(an) + .02 * Math.sin(2 * an)) * r, e = 23.44 * r;
  const ra = Math.atan2(Math.cos(e) * Math.sin(la), Math.cos(la)), de = Math.asin(Math.sin(e) * Math.sin(la)), hg = (280.46062 + 360.98564737 * d + T.lon0) * r - ra, f = T.lat0 * r;
  return Math.asin(Math.sin(f) * Math.sin(de) + Math.cos(f) * Math.cos(de) * Math.cos(hg)) / r < -1;
}
let wlasna = null;
function pora() { const n = wlasna ?? slonceNisko(); html.className = n ? 'noc' : 'dzien'; $('lampa').textContent = n ? 'dzień' : 'noc'; $('lampa').setAttribute('aria-label', n ? 'Pokaż mapę dzienną' : 'Pokaż mapę nocną'); document.querySelector('meta[name=theme-color]').content = n ? '#1f3026' : '#f0e4c1'; brudne = true; }
$('lampa').addEventListener('click', () => { wlasna = html.className !== 'noc'; pora(); }); setInterval(pora, 6e4);

addEventListener('resize', () => { rozmiar(); zmierz(); if (!wybrane && !ja.jest) calosc(); });
$('lampa').hidden = $('spis-otworz').hidden = false; rozmiar(); pora(); licz(); poczatek(); calosc();
document.fonts?.ready.then(() => { zmierz(); if (!wybrane && !ja.jest) calosc(); });
if (!BEZ_GPS) navigator.permissions?.query({ name: 'geolocation' }).then(p => { if (p.state === 'granted') lokalizuj(); }).catch(() => {});
if (!BEZ_GPS && 'serviceWorker' in navigator && location.protocol === 'https:') {
  /* nowa wersja czeka już pobrana w całości: przełącz na nią od razu przy otwarciu i wczytaj raz jeszcze */
  navigator.serviceWorker.register('sw.js').then(r => { if (!r.waiting || !navigator.serviceWorker.controller) return; navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true }); r.waiting.postMessage('przelacz'); }).catch(() => {});
}
})();
