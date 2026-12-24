/* Na warsztacie: co wyróżnia okno projektu, na które ktoś patrzy (myszką albo klawiaturą). Światło w oknie zapala naprzeciwko.js, a tutaj cała reszta ulicy przygasa i dochodzi jeden z dwóch znaków:
     kolko   ktoś zakreślił okno flamastrem na naszej szybie i pociągnął kreskę do karteczki
     lupa    drewniana lupa, przez którą scena w oknie jest dwa razy większa
   Wybiera go klasa na #naprzeciwko: „znaczy-kolko” albo „znaczy-lupa” (do prób: index.html?okno=lupa#naprzeciwko). Słowa na karteczce to dwa pola z tresc/warsztat.txt: jedno zdanie i „po co to powstało”.
   Bez tego pliku zostaje samo światło i karteczka. Na telefonie nie ma najeżdżania, więc te same słowa stoją pod powiększonym oknem. */
(function () {
  'use strict';
  const N = window.Naprzeciwko, sala = document.getElementById('naprzeciwko'); if (!N || !sala) return;
  const zAdresu = (location.search.match(/[?&]okno=(kolko|lupa)/) || [])[1]; if (zAdresu) { sala.classList.remove('znaczy-kolko', 'znaczy-lupa'); sala.classList.add('znaczy-' + zAdresu); }
  const zBlokiem = sala.querySelector('.z-blokiem'), PR = N.stan().projekty.filter(q => !q.pusty), OW = 44, OH = 36, NS = 'http://www.w3.org/2000/svg', { K, raster, spokoj } = N.pedzel;
  const noc = document.createElement('div'); noc.className = 'przygas'; zBlokiem.prepend(noc);
  let teraz = null, zegar = 0, gasnie = 0;

  // ------------------------------------------------------------ kółko flamastrem: krzywa ręki, za każdym oknem trochę inna, koniec mija początek
  const reka = (q, i, x0, y0, x1, y1) => {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = (x1 - x0) / 2, ry = (y1 - y0) / 2, f = i * 1.7 + 2.2, n = 46, P = [];
    for (let k = 0; k <= n; k++) { const u = k / n, a = -2.35 + u * 2 * Math.PI * 1.09, c = Math.cos(a), s = Math.sin(a), e = .74, r = (1 + .028 * Math.sin(2 * a + f) + .018 * Math.sin(3 * a + f * 2)) * (.965 + .085 * u); P.push([cx + Math.sign(c) * Math.pow(Math.abs(c), e) * rx * r, cy + Math.sign(s) * Math.pow(Math.abs(s), e) * ry * r]); }
    let d = 'M' + P[0].map(v => v.toFixed(2)).join(' '); for (let k = 1; k < n; k++) d += 'Q' + P[k].map(v => v.toFixed(2)).join(' ') + ' ' + ((P[k][0] + P[k + 1][0]) / 2).toFixed(2) + ' ' + ((P[k][1] + P[k + 1][1]) / 2).toFixed(2); return d;
  };
  function kolko(q, i) {
    const X = N.uklad.px, t = q.li.querySelector('.szyldzik'), n = q.li.querySelector('figcaption'), li = q.li.getBoundingClientRect(), r = t.getBoundingClientRect(), x0 = Math.min(0, (r.left - li.left) / X) - 7, x1 = Math.max(OW, (r.right - li.left) / X) + 7, y0 = -8, y1 = (r.bottom - li.top) / X + 6;
    let s = q.li.querySelector('.kolko'); if (!s) { s = document.createElementNS(NS, 'svg'); s.setAttribute('class', 'kolko'); s.setAttribute('viewBox', '0 0 ' + OW + ' ' + OH); s.setAttribute('aria-hidden', 'true'); s.innerHTML = '<path pathLength="1"/><path class="kreska" pathLength="1"/>'; q.li.append(s); }
    s.children[0].setAttribute('d', reka(q, i, x0, y0, x1, y1));
    const nx = parseFloat(q.li.style.getPropertyValue('--nx')) / X, ny = parseFloat(q.li.style.getPropertyValue('--ny')) / X, nw = n.offsetWidth / X, nh = n.offsetHeight / X, prawo = nx > x1 - 4, lewo = nx + nw < x0 + 4, yk = Math.max(ny + 5, Math.min(ny + nh - 5, (y0 + y1) / 2 - 4)), xa = prawo ? x1 + .4 : x0 - .4, xb = prawo ? nx + 1.5 : nx + nw - 1.5;
    s.children[1].setAttribute('d', prawo || lewo ? 'M' + xa.toFixed(2) + ' ' + ((y0 + y1) / 2).toFixed(2) + 'Q' + ((xa + xb) / 2).toFixed(2) + ' ' + ((y0 + y1) / 2 + 3).toFixed(2) + ' ' + xb.toFixed(2) + ' ' + yk.toFixed(2) : 'M0 0');
    return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, rx: (x1 - x0) / 2 + 4, ry: (y1 - y0) / 2 + 4 };
  }

  // ------------------------------------------------------------ lupa: ten sam obraz bloku dwa razy większy, w mosiężnej obręczy z drewnianą rączką po stronie, gdzie nie ma karteczki
  const R = 43, BOK = 128, SR = BOK / 2, szklo = document.createElement('canvas'); szklo.className = 'lupa'; szklo.width = szklo.height = BOK; const g = szklo.getContext('2d'); let obrecz = null, stronaRaczki = 0;
  function oprawa(wPrawo) {                      // obręcz i rączka raz na stronę
    const c = document.createElement('canvas'); c.width = c.height = BOK; const q = c.getContext('2d'), kr = (k, x, y) => { q.fillStyle = K[k]; q.fillRect(x, y, 1, 1); };
    for (let y = 0; y < BOK; y++) for (let x = 0; x < BOK; x++) {
      const dx = x + .5 - SR, dy = y + .5 - SR, r = Math.hypot(dx, dy), a = (-dx - dy) / r / 1.42, ux = (wPrawo ? 1 : -1) * Math.SQRT1_2, wz = dx * ux + dy * Math.SQRT1_2, po = Math.abs(dx * -Math.SQRT1_2 + dy * ux);      // a: ile światła z lewej góry, wz i po: wzdłuż i w poprzek rączki
      if (wz > R + 4 && wz < R + 42 && po < (wz < R + 11 ? 3.4 : 4.6 + Math.sin((wz - R - 11) / 31 * Math.PI) * 1.3)) { const w = wz < R + 11 ? 3.4 : 4.6 + Math.sin((wz - R - 11) / 31 * Math.PI) * 1.3, bok = (dx * -Math.SQRT1_2 + dy * ux) * (wPrawo ? 1 : -1); kr(po > w - 1.1 || wz > R + 40.8 ? 'b' : wz < R + 11 ? (Math.floor(wz) % 4 === 0 ? 's' : bok > 0 ? 't' : 'u') : bok > 1.4 ? 'c' : bok > -1 ? raster(x, y, .5) ? 'e' : 'd' : raster(x, y, .4) ? 'g' : 'f', x, y); }
      if (r >= R - .6 && r < R + 5) kr(r < R + .5 || r > R + 4 ? 'b' : r < R + 1.6 ? (a > 0 ? 's' : 't') : raster(x, y, .5 + a * .7) ? 'u' : raster(x, y, .9 + a * .5) ? 't' : 's', x, y);
      else if (r < R - 3 && r > R - 6.5 && a > .82 && raster(x, y, (a - .8) * 4)) kr('l', x, y);      // blik na szkle
    }
    return c;
  }
  function rysujLupe() {
    if (!teraz) return; const w = N.warstwy().find(l => l.n === 'blok'), o = teraz.o, z = Math.ceil(R / 2) + 1; if (!w) return; g.imageSmoothingEnabled = false; g.clearRect(0, 0, BOK, BOK);
    g.save(); g.beginPath(); for (let j = -R; j <= R; j++) { const p = Math.floor(Math.sqrt(R * R - j * j)); g.rect(SR - p, SR + j, 2 * p, 1); } g.clip(); g.fillStyle = K.v; g.fillRect(0, 0, BOK, BOK); g.drawImage(w.c, o.x + OW / 2 - w.x - z, o.y + OH / 2 - w.y - z, 2 * z, 2 * z, SR - 2 * z, SR - 2 * z, 4 * z, 4 * z); g.restore(); g.drawImage(obrecz, 0, 0);
  }
  function lupa(q) {
    const X = N.uklad.px, nx = parseFloat(q.li.style.getPropertyValue('--nx')) / X, wPrawo = nx < OW / 2; if (!obrecz || stronaRaczki !== wPrawo) { obrecz = oprawa(wPrawo); stronaRaczki = wPrawo; } const s = zBlokiem.getBoundingClientRect(), t = sala.querySelector('header h2').getBoundingClientRect(), r = (R + 5) * X, x = s.left + (q.o.x + OW / 2) * X, y = s.top + (q.o.y + OH / 2) * X, nad = x + r > t.left - 8 && x - r < t.right + 8 ? t.bottom + 10 : 10, dy = Math.max(0, Math.ceil((nad + r - y) / X)); szklo.style.setProperty('--w-dol', dy); q.li.append(szklo); rysujLupe(); clearInterval(zegar); zegar = setInterval(rysujLupe, 100); return { x: OW / 2, y: OH / 2 + dy, rx: R + 3, ry: R + 3 };
  }

  // ------------------------------------------------------------ ulica przygasa dookoła wskazanego okna; ciemność jedzie razem z blokiem
  const ustawNoc = () => { if (teraz) noc.style.top = 'calc(var(--px) * ' + N.s + ' - 12svh)'; };
  function pokaz(q) {
    if (teraz === q) return; if (teraz) schowaj(teraz); if (!sala.classList.contains('kotwica') || sala.matches('.blisko, .jedzie')) return; teraz = q; const X = N.uklad.px, m = sala.classList.contains('znaczy-lupa') ? lupa(q) : sala.classList.contains('znaczy-kolko') ? kolko(q, PR.indexOf(q)) : null; if (!m) return;
    const W = innerWidth, Hh = innerHeight; noc.style.setProperty('--dx', (q.o.x + m.x) * X + W * .1 + 'px'); noc.style.setProperty('--dy', (q.o.y + m.y - N.s) * X + Hh * .12 + 'px'); noc.style.setProperty('--rx', m.rx * X + 'px'); noc.style.setProperty('--ry', m.ry * X + 'px'); ustawNoc(); clearTimeout(gasnie); noc.classList.add('jest'); if (q.wl < 2) { q.wl = 2; N.pokaz(); } q.li.classList.add('zaznaczony'); const nx = parseFloat(q.li.style.getPropertyValue('--nx')), ny = parseFloat(q.li.style.getPropertyValue('--ny')); q.li.dataset.karteczka = nx >= OW * X ? 'prawo' : nx + q.li.querySelector('figcaption').offsetWidth <= 4 ? 'lewo' : ny > 0 ? 'dol' : 'gora';
  }
  function schowaj(q) { if (teraz !== q) return; teraz = null; clearInterval(zegar); szklo.remove(); clearTimeout(gasnie); gasnie = setTimeout(() => noc.classList.remove('jest'), 180); q.li.classList.remove('zaznaczony'); }      // z okna na okno ulica nie mruga
  PR.forEach(q => new MutationObserver(() => { const w = q.li.classList.contains('wskazany') && !sala.classList.contains('blisko'); if (w && teraz !== q) pokaz(q); else if (!w && teraz === q) schowaj(q); }).observe(q.li, { attributes: true, attributeFilter: ['class'] }));
  new MutationObserver(() => { if (teraz && (sala.classList.contains('blisko') || !sala.classList.contains('tu'))) schowaj(teraz); }).observe(sala, { attributes: true, attributeFilter: ['class'] });
  sala.addEventListener('przewija', e => { if (e.detail.rusza) { if (teraz) { schowaj(teraz); noc.classList.remove('jest'); } } else { const q = PR.find(q => q.li.classList.contains('wskazany')); if (q) pokaz(q); } });      // w trakcie przewijania nic nie jest wyróżnione
  window.Wyroznienie = { znak: n => { const q = teraz; if (q) schowaj(q); sala.classList.remove('znaczy-kolko', 'znaczy-lupa'); if (n) sala.classList.add('znaczy-' + n); if (q) pokaz(q); } };
})();
