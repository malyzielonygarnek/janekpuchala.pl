/* Klisza w sali „co u mnie”: światło gaśnie, zdjęcia z ławy lecą po kolei na ścianę. „Zapal światło” oddaje ławę z odbitkami, zeszytem i kopertą.
   Zdjęcia bierze z odbitek w HTML-u, więc nowy miesiąc dochodzi sam. Bez tego pliku sala działa po staremu. */
(function () {
  'use strict';
  const H = document.documentElement, sala = document.getElementById('co-u-mnie'), LI = sala ? [...sala.querySelectorAll('.odbitka')].reverse() : [], N = LI.length; if (!N || H.classList.contains('zwykla')) return;
  const spokoj = matchMedia('(prefers-reduced-motion: reduce)'), spij = ms => new Promise(r => setTimeout(r, ms)), pamiec = { czytaj: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, zapisz: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
  const Z = LI.map(li => { const im = li.querySelector('img'), t = li.querySelector('time'), d = t.dateTime, m = t.textContent.trim().split(' '), p = li.querySelector('.stopka > .brak'), dy = li.querySelector('.stopka .tylko-czytnik'), pod = p ? p.textContent.trim() : dy && dy.textContent.trim() !== t.textContent.trim() ? dy.textContent.trim() : ''; return { li: li, pik: im.dataset.piks, male: im.getAttribute('src'), duze: li.querySelector('a').getAttribute('href'), alt: im.alt, dzien: +d.slice(8, 10), mies: m[1].replace(',', ''), czas: d.slice(11, 16), pod: pod, lezy: li.classList.contains('lezaca') }; });
  const s = document.createElement('div'); s.id = 'klisza'; s.className = 'tylko-salon'; s.setAttribute('role', 'group'); s.setAttribute('aria-label', 'Klisza: ' + N + ' zdjęć');
  const strz = (k, n, d) => '<button type="button" class="f-strz ' + k + '" aria-label="' + n + '"><svg viewBox="0 0 12 14" aria-hidden="true"><path d="' + d + '"/></svg></button>', pora = { 0: 'zima', 1: 'zima', 2: 'wiosna', 3: 'wiosna', 4: 'wiosna', 5: 'lato', 6: 'lato', 7: 'lato', 8: 'jesień', 9: 'jesień', 10: 'jesień', 11: 'zima' }, d0 = LI[0].querySelector('time').dateTime;
  s.innerHTML = '<div class="f-mrok"></div><div class="f-snop"></div><div class="f-rzut"><img class="f-pik" alt=""><img class="f-ostre" alt=""></div><p class="f-kiedy" aria-live="polite"></p>' + strz('f-poprz', 'poprzednie zdjęcie', 'M10 0h2v14h-2v-2h-2v-2h-2v-2h-2v-2h2v-2h2v-2h2z') + strz('f-nast', 'następne zdjęcie', 'M2 0h-2v14h2v-2h2v-2h2v-2h2v-2h-2v-2h-2v-2h-2z')
    + '<div class="f-film"><ul><span class="f-brzeg p" aria-hidden="true">' + pora[+d0.slice(5, 7) - 1] + ' ' + d0.slice(0, 4) + '</span>' + Z.map((z, i) => '<li><button type="button" tabindex="-1" data-i="' + i + '"><img alt=""></button></li>').join('') + '<span class="f-brzeg k" aria-hidden="true">koniec kliszy</span></ul></div><button type="button" class="tasma f-swiatlo">zapal światło</button>';
  sala.append(s); const $ = q => s.querySelector(q), ul = $('ul'), rzut = $('.f-rzut'), pik = $('.f-pik'), ostre = $('.f-ostre'), kiedy = $('.f-kiedy'), guz = [...s.querySelectorAll('.f-film button')], ster = sala.querySelector('.ster-stosu'); let nr = -1, bieg = 0, wlaczona = 0;
  guz.forEach((b, i) => b.setAttribute('aria-label', Z[i].dzien + ' ' + Z[i].mies + ', ' + Z[i].czas + ': ' + Z[i].alt));

  async function pokaz(i, cicho) {
    i = Math.max(0, Math.min(N - 1, i)); if (i === nr) return; nr = i; const moj = ++bieg, z = Z[i]; ul.style.setProperty('--i', i); guz.forEach((b, k) => { b.setAttribute('aria-current', k === i); b.tabIndex = k === i ? 0 : -1; });
    kiedy.innerHTML = '<b>' + z.dzien + '</b> ' + z.mies + ' <i>' + z.czas + '</i><small>' + (i + 1) + ' z ' + N + '</small>'; if (z.pod) { const p = document.createElement('span'); p.className = 'f-podpis'; p.textContent = z.pod; kiedy.append(p); }
    rzut.classList.remove('f-gotowe'); rzut.classList.toggle('f-lezy', z.lezy); pik.src = z.pik; ostre.alt = z.alt; ostre.src = z.male;
    if (!spokoj.matches && !cicho) { rzut.classList.add('f-krzywo1'); await spij(60); if (moj !== bieg) return; rzut.classList.replace('f-krzywo1', 'f-krzywo2'); await spij(70); if (moj !== bieg) return; } rzut.classList.remove('f-krzywo1', 'f-krzywo2');
    try { await ostre.decode(); } catch (e) {} if (moj !== bieg) return; if (!spokoj.matches) await spij(130); if (moj !== bieg) return; rzut.classList.add('f-gotowe');      // najpierw piksele, potem ostre
    const duze = new Image(); duze.onload = () => { if (moj === bieg) ostre.src = duze.src; }; duze.src = z.duze;
  }
  const idz = d => { pokaz(nr + d); if ($('.f-film').contains(document.activeElement)) guz[nr].focus({ preventScroll: true }); };
  const gest = { x: null, ruch: false }; s.addEventListener('pointerdown', e => { gest.x = e.clientX; gest.ruch = false; }); s.addEventListener('pointerup', e => { if (gest.x === null) return; const d = e.clientX - gest.x; gest.x = null; if (Math.abs(d) > 36) { gest.ruch = true; idz(d < 0 ? Math.max(1, Math.round(-d / 110)) : -Math.max(1, Math.round(d / 110))); } });
  s.addEventListener('click', e => { if (gest.ruch) return; const b = e.target.closest('.f-film button'); if (b) pokaz(+b.dataset.i); else if (e.target.closest('.f-poprz')) idz(-1); else if (e.target.closest('.f-nast')) idz(1); else if (e.target.closest('.f-rzut')) idz(nr === N - 1 ? -nr : 1); });
  s.addEventListener('dragstart', e => e.preventDefault()); let kol = 0; s.addEventListener('wheel', e => { const t = performance.now(); if (t - kol < 170) return; kol = t; idz((e.deltaY || e.deltaX) > 0 ? 1 : -1); }, { passive: true });
  addEventListener('keydown', e => { if (!H.classList.contains('film') || e.ctrlKey || e.metaKey || e.altKey || e.target.closest && e.target.closest('input, textarea, [contenteditable]')) return; const d = { ArrowRight: 1, ArrowLeft: -1, Home: -N, End: N }[e.key]; if (d) { e.preventDefault(); idz(d); } });

  async function zgas() {                                                    // światło gaśnie w trzech krokach, klisza wjeżdża od dołu
    const moj = ++wlaczona; guz.forEach((b, i) => { const im = b.firstElementChild; if (!im.src) im.src = Z[i].pik; }); H.classList.add('film'); if (nr < 0) pokaz(N - 1, true); scrollTo(0, 0);
    if (!spokoj.matches) for (const k of [1, 2, 3]) { s.dataset.k = k; await spij(110); if (moj !== wlaczona) return; } delete s.dataset.k;
  }
  function zapal() { wlaczona++; delete s.dataset.k; H.classList.remove('film'); }
  $('.f-swiatlo').addEventListener('click', () => { pamiec.zapisz('klisza', 'nie'); zapal(); if (ster) ster.querySelector('.z-kliszy').focus({ preventScroll: true }); });
  if (ster) { const b = document.createElement('button'); b.type = 'button'; b.className = 'z-kliszy'; b.textContent = 'puść z kliszy'; b.addEventListener('click', () => { pamiec.zapisz('klisza', 'tak'); zgas(); $('.f-swiatlo').focus({ preventScroll: true }); }); (ster.querySelector('.reszta') || ster).prepend(b); }
  let tu = false; const sprawdz = () => { const t = sala.classList.contains('tu'); if (t === tu) return; tu = t; if (t && pamiec.czytaj('klisza') !== 'nie') zgas(); else if (!t) zapal(); }; new MutationObserver(sprawdz).observe(sala, { attributes: true, attributeFilter: ['class'] }); sprawdz();
})();
