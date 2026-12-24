/* Ramy w „o mnie”: prawdziwe ramy ze zdjęć Janka, złożone na wymiar z gotowych pikseli (img/ramy, robi je narzedzia/ramy_ze_zdjec.py).
   Rogi i ozdoby na środku boków zostają całe, a pas między nimi skraca się albo powtarza w miejscu, gdzie szwu nie widać.
   Element z data-rama="nazwa" dostaje ramę i jej cień. Bez tego pliku zostają prostsze ramy z CSS. */
(function () {
  'use strict';
  const H = document.documentElement, d = document.getElementById('ramy-dane'); if (!d || H.classList.contains('zwykla')) return;
  const DANE = JSON.parse(d.textContent), BAZA = new URL('.', document.currentScript.src).href, obrazy = {}, EL = Array.from(document.querySelectorAll('[data-rama]')), CIEN = 5;
  const wczytaj = n => obrazy[n] || (obrazy[n] = new Promise((ok, zle) => { const i = new Image(); i.onload = () => ok(i); i.onerror = zle; i.src = BAZA + 'img/ramy/' + n + '.png'; }));

  const zawczasu = () => { const s = /^#(o-mnie|wierzba)$/.test(location.hash) && document.querySelector(location.hash); if (s) EL.filter(e => s.contains(e)).forEach(e => { wczytaj(e.dataset.rama).catch(Boolean); if (s.id === 'o-mnie' || e.closest('.zlota')) e.querySelectorAll('img').forEach(i => { i.loading = 'eager'; }); }); }; addEventListener('hashchange', zawczasu); zawczasu();      // ramy i portret wczytują się w czasie dojazdu kamery, żeby na miejscu nic już nie migało

  function polowa(dl, zr, E, tab) {                 // kawałki połowy boku, liczone od rogu: [skąd, dokąd wkleić, ile]
    const [min, a] = tab, max = min + a.length - 1, w = []; let r = Math.min(max, zr - dl), p = 0, q = 0;
    const skok = k => { const m = a[k - min]; w.push([p, q, m - p]); q += m - p; p = m + k; };
    while (r < min) { skok(min); r -= min; } if (r) skok(r); w.push([p, q, E + zr - p]); return w;
  }
  function zloz(im, D, w, h) {
    const { W, H, E, N, s } = D, GR = { g: E + N[0], p: E + N[1], d: E + N[2], l: E + N[3] }, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = w + 2 * E; c.height = h + 2 * E;
    for (const k of 'gdlp') for (const pol of [0, 1]) {
      const T = GR[k], poz = k === 'g' || k === 'd', cel = poz ? w : h, zr = (poz ? W : H) / 2, SW = poz ? im.width : im.height, CW = poz ? c.width : c.height;
      for (const [p, q, n] of polowa(pol ? Math.ceil(cel / 2) : Math.floor(cel / 2), zr, E, s[k + pol])) { if (n <= 0) continue; const a = pol ? SW - p - n : p, b = pol ? CW - q - n : q;
        if (k === 'g') g.drawImage(im, a, 0, n, T, b, 0, n, T); else if (k === 'd') g.drawImage(im, a, im.height - T, n, T, b, c.height - T, n, T); else if (k === 'l') g.drawImage(im, 0, a, T, n, 0, b, T, n); else g.drawImage(im, im.width - T, a, T, n, c.width - T, b, T, n); }
    }
    return c;
  }
  const raster = (g, k) => { const p = document.createElement('canvas'); p.width = p.height = 2; const x = p.getContext('2d'); x.fillStyle = k; x.fillRect(0, 0, 1, 1); x.fillRect(1, 1, 1, 1); return g.createPattern(p, 'repeat'); };
  function cien(rama) {                             // cień powtarza kształt ornamentu, tak jak na ścianie w muzeum
    const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = rama.width + CIEN; c.height = rama.height + CIEN; g.drawImage(rama, CIEN, CIEN); g.globalCompositeOperation = 'source-in'; g.fillStyle = raster(g, 'rgb(12 17 14 / .72)'); g.fillRect(0, 0, c.width, c.height); return c;
  }
  function glebia(c, E, N, w, h) {                  // obraz siedzi głębiej niż rama: cień pod górną i lewą listwą
    const g = c.getContext('2d'); g.globalCompositeOperation = 'destination-over'; const a = E + N[3], b = E + N[0], x = w - N[1] - N[3], y = h - N[0] - N[2]; g.fillStyle = 'rgb(18 10 6 / .62)'; g.fillRect(a, b, x, 1); g.fillRect(a, b + 1, 1, y - 1); g.fillStyle = raster(g, 'rgb(18 10 6 / .5)'); g.fillRect(a + 1, b + 1, x - 1, 2); g.fillRect(a + 1, b + 3, 1, y - 3);
  }
  async function opraw(e) {
    const n = e.dataset.rama, D = DANE[n]; if (!D || !e.offsetWidth) return; const im = await wczytaj(n).catch(() => null); if (!im) return;
    const dpr = devicePixelRatio || 1, t0 = parseFloat(getComputedStyle(e).getPropertyValue('--t')) || 3, t = Math.max(1, Math.round(t0 * dpr)) / dpr;      // piksel ramy to zawsze całe piksele ekranu
    e.style.padding = D.N.map(n => n * t + 'px').join(' '); const w = Math.round(e.offsetWidth / t), h = Math.round(e.offsetHeight / t), klucz = [n, w, h, t].join(); if (e.dataset.jest === klucz) return; e.dataset.jest = klucz; naloz(e, im, D, w, h, t);
  }
  function naloz(e, im, D, w, h, t) {
    e.querySelectorAll(':scope > canvas').forEach(c => c.remove()); const r = zloz(im, D, w, h), s = cien(r); glebia(r, D.E, D.P || D.N, w, h);
    [[s, 'cien-ramy'], [r, 'rama-px']].forEach(([c, k]) => { c.className = k; c.setAttribute('aria-hidden', 'true'); c.style.cssText = 'left:' + -D.E * t + 'px;top:' + -D.E * t + 'px;width:' + c.width * t + 'px;height:' + c.height * t + 'px'; }); e.prepend(s); e.append(r); e.classList.add('w-ramie');
  }
  const RO = new ResizeObserver(x => x.forEach(i => opraw(i.target))); EL.forEach(e => RO.observe(e));
  const zdejmij = e => { RO.unobserve(e); e.querySelectorAll(':scope > canvas').forEach(c => c.remove()); e.classList.remove('w-ramie'); e.style.padding = ''; delete e.dataset.rama; delete e.dataset.jest; };
  const naWymiar = async (e, n, w, h, t) => { const im = await wczytaj(n).catch(() => null), k = [n, w, h, t].join(); if (im && e.dataset.jest !== k) { e.dataset.jest = k; naloz(e, im, DANE[n], w, h, t); } };      // gdy układ jest już policzony (ściana z wierzbą): bez mierzenia strony przy każdej ramce
  window.Ramy = { naWymiar: naWymiar, nazwy: Object.keys(DANE), zdejmij: zdejmij, zmien: (e, n) => { e.dataset.rama = n; delete e.dataset.jest; RO.observe(e); return opraw(e); } };
})();
