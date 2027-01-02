(function () {
  'use strict';
  const H = document.documentElement, $ = function (s, k) { return (k || document).querySelector(s); }, $$ = function (s, k) { return Array.from((k || document).querySelectorAll(s)); };
  const spij = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  const spokoj = matchMedia('(prefers-reduced-motion: reduce)'), BAZA = new URL('.', document.currentScript.src).href, WERSJA = new URL(document.currentScript.src).search;
  const zapas = {}, pamiec = { czytaj: function (k) { let v = null; try { v = localStorage.getItem(k); } catch (e) {   } return v === null && k in zapas ? zapas[k] : v; }, zapisz: function (k, v) { zapas[k] = String(v); try { localStorage.setItem(k, v); } catch (e) {   } } };
  const T = window.T || function (s) { return s; };
  H.classList.add('js');
  $$('.przelacz-ruch').forEach(function (b) { if (H.dataset.ruch === 'mniej') $('span', b).textContent = T('więcej ruchu'); b.addEventListener('click', function () { const na = H.dataset.ruch === 'mniej' ? 'zwykly' : 'mniej'; let trwale = false; pamiec.zapisz('ruch', na); try { trwale = localStorage.getItem('ruch') === na; } catch (e) {   } location.href = location.pathname + (na === 'mniej' && !trwale ? '?ruch=mniej' : ''); }); });
  $$('.przelacz-jezyk').forEach(function (b) { b.addEventListener('click', function () { const na = b.hreflang; pamiec.zapisz('jezyk', na); try { sessionStorage.setItem('jezyk', na); } catch (e) {   } const p = [na === 'pl' && 'pl', H.classList.contains('zwykla') && 'zwykla', /[?&]ruch=mniej/.test(location.search) && 'ruch=mniej'].filter(Boolean).join('&'); b.href = b.getAttribute('href').split(/[?#]/)[0] + (p ? '?' + p : '') + location.hash; }); });
  const GLOWNA = location.pathname.replace(/\/(zwykla|me)\/?$/, '/');
  if (H.classList.contains('zwykla') && location.protocol === 'https:' && GLOWNA === '/') history.replaceState(null, '', '/zwykla' + location.hash);
  $$('.przelacz-wersje').forEach(function (b) {
    b.addEventListener('click', function () { const na = H.classList.contains('zwykla') ? 'salon' : 'zwykla'; pamiec.zapisz('wersja', na); location.href = GLOWNA + (na === 'zwykla' ? '?zwykla' : ''); });
  });
  const okno = $('#powiekszenie'), awers = $('.awers', okno), rewers = $('.rewers', okno), ODB = $$('.odbitka a'), RAM = $$('.rama figure > a:not([href^="#"]), .projekt figure > a, .zlota a, .spacery a'), odwr = $('.odwroc-kartke', okno), MAIL = ($('.paski a') || {}).href || ''; let zestaw = ODB, nr = 0, zdjete = null, obok = [];
  function odwroc(tak) { rewers.hidden = !tak; okno.classList.toggle('odwrocona', tak); odwr.textContent = tak ? T('odwróć') : zestaw === ODB ? T('odwróć i napisz') : T('zobacz tył'); }
  const doSali = function (a) { return a.getAttribute('href')[0] === '#'; };
  function pokazObraz(i) {
    nr = (i + zestaw.length) % zestaw.length; okno.classList.toggle('jedno', zestaw.length < 2); const a = zestaw[nr], im = $('img', awers), m = $('img', a), li = a.closest('li') || a.closest('figure'), foto = zestaw === ODB, ramka = a.dataset.ramka;
    im.src = m.currentSrc || m.src; im.alt = doSali(a) ? $('figcaption b', li).textContent + T(', zrzut ekranu') : m.alt.replace(/\. (Powiększ|Enlarge)$/, ''); im.width = (m.width || +m.getAttribute('width')) * 100; im.height = (m.height || +m.getAttribute('height')) * 100;
    const duze = new Image(), ten = a; duze.onload = function () { if (ten === zestaw[nr]) im.src = duze.src; }; duze.src = doSali(a) ? m.src : a.href; if (duze.complete) im.src = duze.src;
    $('figcaption', awers).innerHTML = (foto ? $('.stopka', li) : $('figcaption', li)).innerHTML; $('.licz', okno).textContent = ramka ? $('time', li).textContent : (nr + 1) + ' ' + T('z') + ' ' + zestaw.length; okno.classList.toggle('foto', foto); okno.classList.toggle('bez-tylu', !foto && !$('.rewers', li));
    okno.classList.toggle('w-ramce', !!ramka); if (window.Ramy) window.Ramy[ramka ? 'zmien' : 'zdejmij']($('.oprawa', awers), ramka);
    if (ramka) obok = [1, -1].map(function (k) { const s = new Image(); s.src = zestaw[(nr + k + zestaw.length) % zestaw.length].href; return s; });
    const kiedy = foto ? $('time', li).textContent : ''; $('.stempel-poczty', okno).textContent = kiedy; $('.r-lewa', okno).innerHTML = foto ? $('.stopka', li).innerHTML : $('figcaption', li).innerHTML; $('#kartka-tresc').value = ''; $('.wyslij', okno).dataset.temat = foto ? 'Kartka: zdjęcie z ' + kiedy : 'Kartka: ' + ($('figcaption b', li) || $('time', li)).textContent; odwroc(false);
  }
  function miary() {
    $$('.miara', awers).forEach(function (m) { m.remove(); }); const rowno = !!zestaw[nr].closest('.projekt, .rama'); okno.classList.toggle('rowno', rowno); if (!rowno) return;
    zestaw.forEach(function (a) { const m = document.createElement('figcaption'); m.className = 'miara'; m.inert = true; m.setAttribute('aria-hidden', 'true'); m.innerHTML = $('figcaption', a.closest('li')).innerHTML; $$('a', m).forEach(function (x) { x.removeAttribute('href'); x.classList.replace('otworz', 'otworz-miara'); }); awers.append(m); });
    $('.licz', okno).style.setProperty('--znaki', String(zestaw.length).length * 2 + 3); obok = zestaw.map(function (a) { const s = new Image(); s.src = doSali(a) ? $('img', a).src : a.href; return s; });
  }
  let klawisze = false; addEventListener('keydown', function () { klawisze = true; }, true); addEventListener('pointerdown', function () { klawisze = false; }, true); okno.tabIndex = -1;
  function wezDoReki(i) { zdjete = [i, scrollY]; pokazObraz(i); miary(); okno.showModal(); (klawisze ? $(zestaw.length < 2 ? '.zamknij' : '.nast', okno) : okno).focus(); }
  ODB.concat(RAM).forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.ctrlKey || e.metaKey || !okno.showModal || doSali(a) && !H.classList.contains('zwykla') && !matchMedia('(hover: none)').matches) return; e.preventDefault(); if (a.dataset.niesiona || stos.niesiona) return;
      if (stos.ma && ODB.indexOf(a) >= 0 && e.detail) { zdejmij(ODB.indexOf(a) < stos.n ? -1 : 1); return; }
      zestaw = ODB.indexOf(a) >= 0 ? ODB : RAM.filter(function (x) { return x.closest('.sala') === a.closest('.sala') && !x.closest('.zlota') === !a.closest('.zlota'); }); wezDoReki(zestaw.indexOf(a));
    });
    a.addEventListener('dragstart', function (e) { e.preventDefault(); });
  });
  odwr.addEventListener('click', function () { const na = rewers.hidden, k = $('.kartka', okno); if (spokoj.matches || !k.animate) { odwroc(na); return; } k.animate([{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(90deg)' }], { duration: 170, easing: 'steps(4)' }).onfinish = function () { odwroc(na); k.animate([{ transform: 'rotateY(-90deg)' }, { transform: 'rotateY(0deg)' }], { duration: 170, easing: 'steps(4)' }); if (na && zestaw === ODB && matchMedia('(pointer: fine)').matches) $('#kartka-tresc').focus(); }; });
  $('.wyslij', okno).addEventListener('click', function () { this.href = MAIL.split('?')[0] + '?subject=' + encodeURIComponent(this.dataset.temat) + '&body=' + encodeURIComponent($('#kartka-tresc').value || 'Hej Janek, '); });
  $('.poprz', okno).addEventListener('click', function () { pokazObraz(nr - 1); }); $('.nast', okno).addEventListener('click', function () { pokazObraz(nr + 1); });
  okno.addEventListener('keydown', function (e) { if (e.target.closest('textarea, [contenteditable]')) return; if (e.key === 'ArrowLeft') pokazObraz(nr - 1); if (e.key === 'ArrowRight') pokazObraz(nr + 1); });
  okno.addEventListener('click', function (e) { if (e.target === okno || e.target.classList.contains('w-rekach')) okno.close(); });
  awers.addEventListener('click', function (e) { if (e.target.closest('a[href^="#"]')) okno.close(); });
  let gest = null; awers.addEventListener('touchstart', function (e) { gest = e.touches.length > 1 ? null : [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
  awers.addEventListener('touchend', function (e) { if (!gest) return; const t = e.changedTouches[0], dx = t.clientX - gest[0], dy = t.clientY - gest[1]; gest = null; if (dy > 90 && dy > Math.abs(dx)) okno.close(); else if (Math.abs(dx) > 45) pokazObraz(nr + (dx < 0 ? 1 : -1)); }, { passive: true });
  okno.addEventListener('wheel', function (e) { if (zestaw[nr].dataset.ramka && !e.ctrlKey) e.preventDefault(); }, { passive: false });
  okno.addEventListener('close', function () { if (zestaw === ODB && stos.ma) { stos.n = nr; ulozStos(); } if (!zestaw[nr].offsetParent) return; if (zestaw[nr].dataset.ramka) { nr = zdjete[0]; scrollTo(0, zdjete[1]); } zestaw[nr].focus({ preventScroll: true }); });
  const lawa = $('.lawa'), stos = { ma: false, n: 0, li: $$('.odbitka') };
  stos.li.forEach(function (li, i) { const im = $('img', li), p = document.createElement('img'); p.className = 'pik'; p.alt = ''; p.loading = 'lazy'; p.src = im.dataset.piks; im.after(p); li.dataset.i = i; });
  function los(i, z) { const x = Math.sin((i + 1) * 127.1 + z * 311.7) * 43758.5; return x - Math.floor(x) - .5; }
  function ulozStos() {
    if (!lawa) return; const w = innerWidth, waski = w < 861, N = stos.li.length; stos.ma = !H.classList.contains('zwykla') && pamiec.czytaj('lawa') !== 'rozlozone'; lawa.classList.toggle('stos', stos.ma); lawa.classList.toggle('rozlozone', !stos.ma); $('.rozloz').textContent = stos.ma ? 'rozłóż wszystkie' : 'zbierz w stos';
    stos.li.forEach(function (li, i) {
      const o = i - stos.n, a = $('a', li); li.classList.toggle('wierzch', o === 0); li.classList.toggle('zdjeta', o < 0); li.classList.toggle('daleko', stos.ma && (o > 4 || o < -5)); a.tabIndex = !stos.ma || o === 0 ? 0 : -1; if (stos.ma && o !== 0) li.setAttribute('aria-hidden', 'true'); else li.removeAttribute('aria-hidden');
      if (!stos.ma) return; li.style.transform = ''; li.style.zIndex = o < 0 ? 20 + i : 60 - o;
      const L = waski ? w * .56 : Math.min(w * .315, 500), X = o < 0 ? -L + los(i, 1) * 44 : o === 0 ? 0 : los(i, 2) * 26, Y = o < 0 ? los(i, 3) * 70 + (waski ? 30 : 10) : o === 0 ? 0 : los(i, 4) * 18;
      li.style.setProperty('--tx', X.toFixed(1) + 'px'); li.style.setProperty('--ty', Y.toFixed(1) + 'px'); li.style.setProperty('--rot', (o === 0 ? -.8 + los(i, 5) : los(i, 6) * (o < 0 ? 26 : 11)).toFixed(2) + 'deg'); li.style.setProperty('--sk', o < 0 ? (waski ? .5 : .62) : 1);
    });
    $('.ktora-odbitka').textContent = (stos.n + 1) + ' z ' + N; $('.cofnij').disabled = stos.n === 0; $('.zdejmij span').textContent = stos.n === N - 1 ? 'od początku' : 'zdejmij'; $('.zdejmij .strzalka').hidden = stos.n === N - 1;
  }
  function zdejmij(k) { const N = stos.li.length; stos.n = k > 0 && stos.n === N - 1 ? 0 : Math.max(0, Math.min(N - 1, stos.n + k)); ulozStos(); }
  if (lawa) {
    $('.zdejmij').addEventListener('click', function () { zdejmij(1); }); $('.cofnij').addEventListener('click', function () { zdejmij(-1); });
    $('.zbliska').addEventListener('click', function () { zestaw = ODB; wezDoReki(stos.n); });
    $('.rozloz').addEventListener('click', function () { pamiec.zapisz('lawa', stos.ma ? 'rozlozone' : 'stos'); stos.li.forEach(function (li) { li.style.transform = ''; li.style.zIndex = ''; }); ulozStos(); });
    $('.w-pikselach').addEventListener('change', function (e) { lawa.classList.toggle('piksele', e.target.checked); });
    const pole = $('.odbitki'); let d = null;
    pole.addEventListener('pointerdown', function (e) { if (!stos.ma || e.button) return; d = [e.clientX, e.clientY, 0]; });
    addEventListener('pointermove', function (e) { if (!d) return; const x = e.clientX - d[0], w = stos.li[stos.n]; if (Math.abs(x) > 6) d[2] = 1; if (d[2]) w.style.setProperty('--ciag', x + 'px'); });
    addEventListener('pointerup', function (e) { if (!d) return; const x = e.clientX - d[0], ruszona = d[2]; d = null; stos.li.forEach(function (l) { l.style.removeProperty('--ciag'); }); if (ruszona) { stos.niesiona = 1; setTimeout(function () { stos.niesiona = 0; }, 0); if (Math.abs(x) > 60) zdejmij(x < 0 ? 1 : -1); } });
    addEventListener('pointercancel', function () { d = null; stos.li.forEach(function (l) { l.style.removeProperty('--ciag'); }); });
  }
  const ksf = $('.ks-prawa'); if (ksf) ksf.addEventListener('submit', function (e) { e.preventDefault(); location.href = MAIL.split('?')[0] + '?subject=' + encodeURIComponent('Dopisz mnie do newslettera') + '&body=' + encodeURIComponent('Hej Janek, dopisz mnie, proszę: ' + $('input', ksf).value); });
  const sala = function (id) { const s = id && document.getElementById(id); return s && s.classList.contains('sala') ? s : null; };
  const wMe = function () { return /^\/me\/?$/.test(location.pathname); }, ladnie = location.protocol === 'https:' && GLOWNA === '/'; let naMe = false;
  const zMe = function () { if (wMe()) { naMe = false; history.replaceState(null, '', '/#o-mnie'); } };
  const cel = function () {
    if (wMe() && location.hash.length < 2) return 'o-mnie'; let id = ''; try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) {} if (/^haslo-/.test(id) && document.getElementById(id)) { haslo = id; return 'slownik'; } if (id === 'okno' && !sala(id)) { id = 'naprzeciwko'; history.replaceState(null, '', '#' + id); } return id === 'pokoj' || sala(id) ? id : '';
  }; let haslo = '';
  ulozStos();
  if (H.classList.contains('zwykla')) {
    const otworz = function () { const s = sala(cel()); $$('.esej').forEach(function (e) { e.classList.toggle('tu', e === s); }); if (s) (s.id === 'naprzeciwko' && !s.offsetParent && sala('okno') || s).scrollIntoView(); };
    addEventListener('hashchange', otworz); otworz(); return;
  }
  const NAZWY = { '': 'Janek Puchała' }; $$('.sala').forEach(function (s) { NAZWY[s.id] = $('h2', s).textContent.trim() + ' · Janek Puchała'; });
  let zeton = 0, tu = null, stacja = 'gazetka', skad = '', mamSalon = false, klik = false; const przewiniete = new Map();
  const S = function () { return window.Salon; };
  const KLATKI = JSON.parse(($('#klatki') || { textContent: '{}' }).textContent), PORA = window.Pora && (KLATKI.pory || []).indexOf(window.Pora.obraz) >= 0 ? window.Pora.obraz : '';
  const kadrStaly = function () { const st = stacja === 'wierzba' ? 'wejscie' : stacja; $('#scena').style.backgroundImage = 'url(' + BAZA + 'img/kadry/' + st + (/^(gazetka|wejscie|naprzeciwko)$/.test(st) ? PORA : '') + (innerWidth < innerHeight ? '-pion' : '') + '.png)'; };
  function ustaw(s, st) {
    const p = mamSalon ? S().plan(st) : null, N = st === 'naprzeciwko' && window.Naprzeciwko, kot = N ? N.ustaw(p) : !!p && innerWidth >= 861 && innerHeight >= 600 && innerWidth / innerHeight >= 1.2, esej = s.classList.contains('esej');
    s.classList.toggle('kotwica', kot); s.classList.toggle('plynie', !kot);
    s.style.setProperty('--x', (p ? p.x : innerWidth / 2) + 'px'); s.style.setProperty('--y', (p ? p.y : innerHeight * .78) + 'px'); if (p) s.style.setProperty('--m', p.m.toFixed(2) + 'px');
    if (s.id === 'wierzba' && window.Wierzba) window.Wierzba.uloz();
    H.classList.toggle('stoi', esej ? H.classList.contains('kartkuje') : kot || st === 'teksty');
  }
  let ks = null; const naKsiazke = function () { return !!window.Ksiazka && innerHeight >= 520 && pamiec.czytaj('czytanie') !== 'ciagiem'; };
  function czytaj(s, miejsce) {
    if (ks) { ks.zamknij(); ks = null; } H.classList.toggle('kartkuje', false); wTekscie = miejsce || 0;
    if (s && s.classList.contains('esej') && naKsiazke()) { H.classList.add('kartkuje', 'stoi'); ks = window.Ksiazka.otworz(s, { miejsce: miejsce, spokoj: function () { return spokoj.matches; }, ciagiem: function () { pamiec.zapisz('czytanie', 'ciagiem'); przeloz(); $('.jak-zin', s).focus({ preventScroll: true }); } }); }
  }
  let wTekscie = 0, szer = innerWidth; const tekst = function () { const g = $('.strona-zina > header', tu).getBoundingClientRect().bottom + scrollY; return [g - 24, $('.strona-zina > footer', tu).getBoundingClientRect().top + scrollY - g]; };
  addEventListener('scroll', function () { if (!tu || ks || innerWidth !== szer || !tu.classList.contains('esej')) return; const q = tekst(); wTekscie = scrollY + innerHeight > document.documentElement.scrollHeight - 4 ? 1 : Math.max(0, Math.min(.999, (scrollY - q[0]) / q[1])); }, { passive: true });
  function przeloz() { const zKsiazki = !!ks, m = zKsiazki ? ks.miejsce() : wTekscie; czytaj(tu, m); ustaw(tu, stacja); if (zKsiazki) { const q = tekst(); scrollTo(0, m ? q[0] + m * q[1] : 0); } }
  $$('.jak-zin').forEach(function (b) { b.addEventListener('click', function () { pamiec.zapisz('czytanie', 'zin'); if (tu) { przeloz(); const n = $('.naprzod', tu); if (n) n.focus({ preventScroll: true }); } }); });
  const polka = $('#teksty .ziny'); let ostKolko = 0;
  if (polka) sala('teksty').addEventListener('wheel', function (e) { if (e.ctrlKey || !tu || !tu.classList.contains('plynie') || Math.abs(e.deltaX) >= Math.abs(e.deltaY) || polka.scrollWidth <= polka.clientWidth + 2) return; e.preventDefault(); if (e.timeStamp - ostKolko < 220) return; ostKolko = e.timeStamp; const w = polka.firstElementChild.offsetWidth + 18; polka.scrollBy({ left: e.deltaY > 0 ? w : -w, behavior: spokoj.matches ? 'auto' : 'smooth' }); }, { passive: false });
  function otworzTom() { const t = $('.tom'), w = $('.wieko', t); if (spokoj.matches || !w || !w.animate) return; t.classList.add('otwiera'); const a = w.animate([{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(0deg)', offset: .28 }, { transform: 'rotateY(-180deg)' }], { duration: 1050, easing: 'steps(13, end)', fill: 'both' }); a.onfinish = function () { t.classList.remove('otwiera'); a.cancel(); }; }
  const pig = $('.pigulka'), pigG = $('button', pig);
  function pigOtworz(tak) { pig.classList.toggle('otwarta', tak); pigG.setAttribute('aria-expanded', String(tak)); }
  function pigulka(s) { const a = s && !s.classList.contains('esej') ? $('a[href="#' + (s.dataset.sala || s.id) + '"]', pig) : null; pigOtworz(false); pig.classList.toggle('jest', !!a); $$('a', pig).forEach(function (x) { if (x === a) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); }); if (a) pigG.textContent = a.textContent; }
  pigG.addEventListener('click', function () { pigOtworz(!pig.classList.contains('otwarta')); });
  document.addEventListener('pointerdown', function (e) { if (!pig.contains(e.target)) pigOtworz(false); }, true); pig.addEventListener('click', function (e) { if (e.target.closest('a')) pigOtworz(false); }); pig.addEventListener('focusout', function (e) { if (e.relatedTarget && !pig.contains(e.relatedTarget)) pigOtworz(false); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && pig.classList.contains('otwarta')) { e.stopImmediatePropagation(); pigOtworz(false); pigG.focus(); } }, true);
  async function trasa(o) {
    const id = cel(), moj = ++zeton, zin = tu && tu.classList.contains('esej') ? tu.id : '', s = sala(id), st = s ? (s.dataset.sala || id) : (id === 'pokoj' ? 'wejscie' : 'gazetka'), pierwsza = o && o.pierwsza, wstecz = !klik && !pierwsza; klik = false;
    if (!id && location.hash.length > 1) history.replaceState(null, '', location.pathname + location.search);
    if (window.Licznik) window.Licznik.sala(id); else addEventListener('load', function () { if (window.Licznik) window.Licznik.sala(id); }, { once: true });
    naMe = id === 'o-mnie' && ladnie; if (naMe) history.replaceState(null, '', '/me');
    zdejmijPochylenie(); if (id !== 'pokoj') poWejsciu = ''; pigulka(null); nad = null; document.title = NAZWY[id] || NAZWY['']; if (okno.open) okno.close();
    if (tu) { przewiniete.set(tu.id, scrollY); czytaj(null); tu.classList.remove('tu'); tu = null; }
    const zKartki = id === 'pokoj' && !pierwsza && H.classList.contains('z-gazetka'); if (zKartki) obchod = null;
    H.classList.toggle('z-gazetka', id === ''); H.classList.toggle('rozglada', id === 'pokoj'); if (!s) H.classList.add('stoi'); pokazKlawisze();
    if (st !== stacja) {
      stacja = st; scrollTo(0, 0);
      if (mamSalon) { const g = S().idz(st, { skok: pierwsza }); if (zKartki && !spokoj.matches) setTimeout(function () { if (moj === zeton && mamSalon) S().blysk('naprzeciwko', 1); }, 60); if (id !== '') await g; } else kadrStaly();
      if (moj !== zeton) return;
    }
    if (id === 'pokoj') { if (mamSalon) { S().chodz(true); znaki(); if (poWejsciu === 'kanapa') naprawde(); else if (poWejsciu) S().doRzeczy(poWejsciu); } poWejsciu = ''; if (!pierwsza) { wraca = true; (klawiatura && skad === 'wierzba' && $('.rzecz[data-rzecz="rama"]', poleZ) || $('#mala')).focus({ preventScroll: true }); wraca = false; } }
    else if (s) { s.classList.add('tu'); tu = s; pigulka(s); ustaw(s, st); czytaj(s); if (id === 'slownik') { otworzTom(); $$('.haslo.wskazane').forEach(function (h) { h.classList.remove('wskazane'); }); if (haslo) { const h = document.getElementById(haslo); haslo = ''; h.classList.add('wskazane'); h.scrollIntoView({ block: 'center' }); } } if (id === 'co-u-mnie') ulozStos(); scrollTo(0, wstecz && przewiniete.get(id) || 0); if (!pierwsza) (klawiatura && zin && $('.zin a[href="#' + zin + '"]', s) || $('h2', s)).focus({ preventScroll: true }); }
    else if (!pierwsza && skad) { const a = $('#gazetka .u-spis a[href="#' + skad + '"]'); if (a) a.focus({ preventScroll: true }); }
    if (id) skad = id === 'pokoj' ? id : st;
  }
  const poleZ = $('.znaki'), pole = $('#rozgladanie'); let wraca = false, chodziKrok = false;
  function znaki() {
    if (!poleZ.firstChild) Object.keys(S().MIEJSCA).filter(sala).map(function (id) { return [id, $('h2', document.getElementById(id)).textContent.trim(), true, '#' + id]; }).concat([['rama', sala('wierzba') && $('h2', sala('wierzba')).textContent, sala('wierzba')], ['karteczki:k-spacer', T('karteczka na szybie: idź na spacer'), sala('wierzba')], ['karteczki:k-farmer', T('karteczka na szybie: think like a farmer'), sala('mysl-jak-ogrodnik')], ['karteczki:k-badyle', T('karteczka na szybie: podlej badyle'), true], ['kanapa', T('okulary na kanapie: załóż je i zobacz ten pokój naprawdę'), true], ['muzyka', 'Spotify: ' + MUZYKA.tytul + ', ' + MUZYKA.kto, MUZYKA.tytul]]).forEach(function (q) {
      if (!q[2]) return; const b = document.createElement(q[3] ? 'a' : 'button'), k = q[0].split(':'); if (q[3]) b.href = q[3]; else b.type = 'button'; b.className = 'rzecz'; b.dataset.rzecz = k[0]; b.textContent = q[1];
      b.addEventListener('focus', function () { if (!b.matches(':focus-visible')) return; S().blysk(k[1] || k[0], 4); if (wraca || S().blisko(k[0])) return; if (NAPRAWDE.jest) { NAPRAWDE.nr++; schowajZdjecie(); } S().spojrz(k[0]); S().gest(k[0]); }); b.addEventListener('blur', function () { if (mamSalon) S().blysk(''); }); if (!q[3]) b.addEventListener('click', function () { if (k[1]) zKarteczki(k[1]); else podejdz(k[0]); }); poleZ.appendChild(b);
    });
    if (chodziKrok) return; chodziKrok = true; kiedy = performance.now() + (obchod ? 600 : 0);
    (function krok() {
      if (!H.classList.contains('rozglada') || !mamSalon) { chodziKrok = false; return; }
      const f = document.activeElement, r = f && f.dataset.rzecz && S().obrys(f.dataset.rzecz); if (r) f.style.transform = 'translate(' + Math.round(Math.max(12, Math.min(innerWidth - f.offsetWidth - 12, (Math.max(0, r[0]) + Math.min(innerWidth, r[2]) - f.offsetWidth) / 2))) + 'px,' + Math.round(Math.max(70, Math.min(innerHeight - 150, r[3] + 6))) + 'px)';
      H.classList.toggle('pochylony', S().nachylony()); zdradz(performance.now()); requestAnimationFrame(krok);
    })();
  }
  let kiedy = 0, ostatnia = '', obchod = null; const ZNAKI = ['naprzeciwko', 'kanapa', 'karteczki', 'rama', 'teksty', 'kontakt', 'muzyka'];
  const dziala = function (k) { return !!(sala(k) || DZIALA.indexOf(k) >= 0 || k === 'rama' && sala('wierzba')); };
  function widacRzecz(k) {
    const r = dziala(k) && S().obrys(k); if (!r) return false; const w = Math.min(innerWidth, r[2]) - Math.max(0, r[0]), h = Math.min(innerHeight, r[3]) - Math.max(0, r[1]); return h > 8 && (w > (r[2] - r[0]) / 2 || w > innerWidth / 3) && S().blyszczy(k);
  }
  function zdradz(t) {
    if (t < kiedy || spokoj.matches) return; const f = document.activeElement; if (S().nachylony() || nad || ciag || S().idzie() || document.hidden || f && f.dataset && f.dataset.rzecz) { if (nad && !ciag && !S().nachylony()) wskaz(mysz, pole); kiedy = t + 2500; if (obchod) obchod = []; return; }
    const L = ZNAKI.filter(widacRzecz), od = function (k) { const r = S().obrys(k); return r[0] + r[2]; }; if (!obchod) obchod = L.slice().sort(function (a, b) { return od(a) - od(b); });
    if (obchod.length) { S().blysk(obchod.shift(), 1, 45); kiedy = t + (obchod.length ? 420 : 3400); return; }
    const i = ZNAKI.indexOf(ostatnia), k = L.find(function (x) { return ZNAKI.indexOf(x) > i; }) || L[0]; if (k) { S().gest(k); S().blysk(k, 1); } kiedy = t + (k && k === ostatnia ? 12000 : 3400); ostatnia = k || '';
  }
  const klaw = $('.klawisze'), KLAW = klaw ? $$('button', klaw) : []; let koniecNauki = !klaw || !!pamiec.czytaj('chodzi');
  function pokazKlawisze() { if (klaw) klaw.classList.toggle('jest', !koniecNauki && H.classList.contains('rozglada') && mamSalon && matchMedia('(hover: hover) and (pointer: fine)').matches); }
  function zdajKlawisze() {
    if (koniecNauki || !mamSalon || S().droga() < 1.3) return; koniecNauki = true; pamiec.zapisz('chodzi', '1'); H.classList.add('umie');
    KLAW.forEach(function (b, i) { setTimeout(function () { b.classList.add('zdany'); }, 160 * i); }); setTimeout(function () { klaw.classList.remove('jest'); KLAW.forEach(function (b) { b.classList.remove('zdany', 'wcisniety'); }); }, 160 * 4 + 500);
  }
  KLAW.forEach(function (b) {
    const k = b.dataset.klawisz, trzyma = function (tak) { b.classList.toggle('wcisniety', tak); if (mamSalon) S().pchaj(k, tak); if (!tak) zdajKlawisze(); };
    b.addEventListener('pointerdown', function (e) { if (e.button) return; b.setPointerCapture(e.pointerId); trzyma(true); }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { b.addEventListener(n, function () { if (b.classList.contains('wcisniety')) trzyma(false); }); });
    b.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); trzyma(true); } }); b.addEventListener('keyup', function (e) { if (e.key === ' ' || e.key === 'Enter') trzyma(false); }); b.addEventListener('blur', function () { if (b.classList.contains('wcisniety')) trzyma(false); });
  });
  ['keydown', 'keyup'].forEach(function (n) { addEventListener(n, function (e) { const k = { w: 'w', a: 'a', s: 's', d: 'd', arrowup: 'w', arrowdown: 's' }[(e.key || '').toLowerCase()], b = k && KLAW.find(function (x) { return x.dataset.klawisz === k; }); if (!b || !H.classList.contains('rozglada')) return; b.classList.toggle('wcisniety', n === 'keydown'); if (n === 'keyup') zdajKlawisze(); }); });
  const MUZYKA = JSON.parse(($('#muzyka') || { textContent: '{}' }).textContent || '{}'), DZIALA = ['kanapa', 'karteczki'].concat(MUZYKA.tytul ? 'muzyka' : []);
  const ZAMIAST = { warsztat: 'naprzeciwko', kot: 'naprzeciwko', okno: 'naprzeciwko' };
  let nad = null, mysz = null;
  function wskaz(e, el) {
    if (!mamSalon) return null; let k = S().trafienie(e.clientX, e.clientY); const palcem = e.pointerType !== 'mouse';
    if (k === 'naprzeciwko' && palcem) { const o = S().obrys('karteczki'), z = o && [Math.max(0, 22 - (o[2] - o[0]) / 2), Math.max(0, 22 - (o[3] - o[1]) / 2)]; if (o && e.clientX > o[0] - z[0] && e.clientX < o[2] + z[0] && e.clientY > o[1] - z[1] && e.clientY < o[3] + z[1]) k = 'karteczki'; }
    const z = ZAMIAST[k], ok = k && dziala(k) ? k : z && sala(z) ? z : null; el.style.cursor = ok ? 'pointer' : '';
    const przy = [e.clientX + 12, e.clientY - 14], to = ok === 'karteczki' && S().blisko(ok) ? S().karteczka(e.clientX, e.clientY) || ok : ok;
    if (palcem) { kiedy = Math.max(kiedy, performance.now() + 2500); S().blysk(to, 1, 0, przy); } else if (mysz = { clientX: e.clientX, clientY: e.clientY, pointerType: 'mouse' }, to !== nad) { nad = to; S().blysk(to, 4, 0, przy); const N = window.Naprzeciwko; if (N && N.neon) N.neon.jasno(ok === 'naprzeciwko'); if (ok) S().gest(ok); } return ok;
  }
  function zejdz() {
    if (!nad) return; nad = null; pole.style.cursor = $('#scena').style.cursor = ''; if (!mamSalon) return; S().blysk(''); const N = window.Naprzeciwko; if (N && N.neon) N.neon.jasno(false);
  }
  let ekranPrzed = 0; function monitor(e) { if (!mamSalon || NAPRAWDE.jest || S().trafienie(e.clientX, e.clientY) !== 'zdjecie') { ekranPrzed = 0; return false; } const t = performance.now(), dwa = t - ekranPrzed < 650; ekranPrzed = dwa ? 0 : t; if (dwa) location.href = BAZA + 'zjazd/' + (location.protocol === 'file:' ? 'index.html' : ''); return true; }
  let poWejsciu = ''; const wejdzDo = function (k) { poWejsciu = k; klik = true; location.hash = 'pokoj'; };
  function podejdz(k, e) {
    if (NAPRAWDE.wraca || performance.now() < NAPRAWDE.zajete) return;
    if (NAPRAWDE.jest) { if (NAPRAWDE.tryb === 'szkla') caleZdjecie(); else zPowrotem(); return; } pamiec.zapisz('umie', '1'); H.classList.add('umie'); const chodzi = H.classList.contains('rozglada');
    if (k === 'rama' && sala('wierzba')) k = 'wierzba';
    if (k === 'kanapa') { if (chodzi) naprawde(); else wejdzDo('kanapa'); return; }
    if (k === 'muzyka' || k === 'karteczki') {
      if (!chodzi) { wejdzDo(k); return; } if (!e || !S().blisko(k)) { S().doRzeczy(k); return; }
      const n = k === 'karteczki' && S().karteczka(e.clientX, e.clientY); if (n) zKarteczki(n); else if (k === 'muzyka' && MUZYKA.link) window.open(MUZYKA.link, '_blank', 'noopener'); else S().wyprostuj(); return;
    }
    if (k) { klik = true; location.hash = k; return; }
    if (e && monitor(e)) return;
    if (chodzi && mamSalon && (S().trafienie(e.clientX, e.clientY) || !S().idzDo(e.clientX, e.clientY))) S().wyprostuj();
  }
  const NAPRAWDE = { el: null, jest: false, nr: 0, tryb: '', zajete: 0 }, OPIS = document.createElement('p'), BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  OPIS.className = 'tylko-czytnik'; OPIS.setAttribute('role', 'status'); pole.append(OPIS);
  function maska(ile) {
    const el = NAPRAWDE.el, d = devicePixelRatio || 1, q = Math.max(1, Math.round(S().piksel() * d)), c = document.createElement('canvas'), g = c.getContext('2d'); if (ile > 15) { el.style.maskImage = el.style.webkitMaskImage = 'none'; return; }
    c.width = c.height = 4 * q; BAYER.forEach(function (b, i) { if (b < ile) g.fillRect(i % 4 * q, (i >> 2) * q, q, q); }); const u = 'url(' + c.toDataURL() + ')', w = 4 * q / d + 'px'; el.style.maskImage = el.style.webkitMaskImage = u; el.style.maskSize = el.style.webkitMaskSize = w + ' ' + w;
  }
  function ulozZdjecie() { const r = S().zdjecie(), i = NAPRAWDE.el && NAPRAWDE.el.firstChild; if (r && i) i.style.cssText = 'left:' + r.x + 'px;top:' + r.y + 'px;width:' + r.w + 'px;height:' + r.h + 'px'; return !!r; }
  const OKU = { el: null, x: 0, y: 0, dox: 0, doy: 0, r: 0, q: 3, w: 0, h: 0, ruch: 0 };
  function oprawki() {
    if (!OKU.el) { const e = OKU.el = document.createElement('div'); e.id = 'okulary'; e.setAttribute('aria-hidden', 'true'); for (let i = 0; i < 2; i++) { const z = document.createElement('span'), im = new Image(); z.className = 'szklo'; im.alt = ''; im.src = NAPRAWDE.el.firstChild.src; z.append(im); e.append(z); } e.append(document.createElement('canvas')); $('#scena').append(e); }
    const q = OKU.q = S().piksel(), r = OKU.r = Math.round(Math.min(innerHeight * .235, innerWidth * .208) / q), most = Math.round(r * .27), m = 9, c = OKU.el.lastChild, g = c.getContext('2d'), los = function (i) { const v = Math.sin(i * 91.7) * 43758.5; return v - Math.floor(v); }; OKU.w = c.width = 4 * r + most + 2 * m; OKU.h = c.height = 2 * r + 10; OKU.sr = [m + r, 3 * r + most + m];
    c.style.width = OKU.w * q + 'px'; c.style.height = OKU.h * q + 'px'; const kr = function (k, x, y, w, h) { g.fillStyle = k; g.fillRect(x, y, w || 1, h || 1); }, sy = OKU.sy = r + 5;
    for (let y = 0; y < OKU.h; y++) for (let x = 0; x < OKU.w; x++) OKU.sr.forEach(function (sx) {
      const d = Math.hypot(x + .5 - sx, y + .5 - sy); if (d < r - 1 || d >= r + 4) return; const t = Math.atan2(y - sy, x - sx) * r, plama = los(Math.floor(t / 5) + sx) + los(Math.floor(t / 2)) * .35; kr(d < r || d >= r + 3 ? '#28180f' : plama > 1.12 ? '#d9aa38' : plama > .82 ? '#935f31' : '#55321b', x, y);
    });
    const x0 = OKU.sr[0] + r * .93, x1 = OKU.sr[1] - r * .93, my = sy - r * .36; for (let x = Math.round(x0); x <= x1; x++) { const t = (x - (x0 + x1) / 2) / ((x1 - x0) / 2), y = Math.round(my - 3 * (1 - t * t)); kr('#28180f', x, y, 1, 4); kr('#55321b', x, y + 1, 1, 2); }
    [[OKU.sr[0] - r - m, 1], [OKU.sr[1] + r + 2, -1]].forEach(function (z) { const y = Math.round(sy - r * .34); kr('#28180f', z[0], y, m - 2, 5); kr('#55321b', z[0] + (z[1] > 0 ? 0 : 1), y + 1, m - 3, 3); kr('#f6e6c4', z[0] + 2, y + 2); kr('#f6e6c4', z[0] + 4, y + 2); });
    OKU.sr.forEach(function (sx, i) { for (let k = 0; k < r * .5; k++) { const t = 3.75 + k / r, x = Math.round(sx + Math.cos(t) * (r - 5)), y = Math.round(sy + Math.sin(t) * (r - 5)); kr('#9dbfd6', x, y, 1, 1); } const z = OKU.el.children[i], im = z.firstChild, f = S().zdjecie(); z.style.cssText = 'left:' + (sx - r) * q + 'px;top:' + (sy - r) * q + 'px;width:' + 2 * r * q + 'px;height:' + 2 * r * q + 'px'; if (f) { im.style.width = f.w + 'px'; im.style.height = f.h + 'px'; } });
  }
  function polozOkulary() {
    const q = OKU.q, x = Math.round((OKU.x - OKU.w * q / 2) / q) * q, y = Math.round((OKU.y - OKU.sy * q) / q) * q, f = S().zdjecie(); if (!f) return; OKU.el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
    OKU.sr.forEach(function (sx, i) { OKU.el.children[i].firstChild.style.transform = 'translate3d(' + (f.x - x - (sx - OKU.r) * q) + 'px,' + (f.y - y - (OKU.sy - OKU.r) * q) + 'px,0)'; });
  }
  function doMiejsca(x, y) {
    OKU.dox = x; OKU.doy = y; if (spokoj.matches) { OKU.x = x; OKU.y = y; polozOkulary(); return; } if (OKU.ruch) return;
    (function k() { const dx = OKU.dox - OKU.x, dy = OKU.doy - OKU.y; OKU.x += dx * .2; OKU.y += dy * .2; polozOkulary(); OKU.ruch = Math.abs(dx) + Math.abs(dy) > .8 && OKU.el.classList.contains('jest') ? requestAnimationFrame(k) : 0; })();
  }
  function patrz(e) { const z = OKU.r * OKU.q * .5; doMiejsca(Math.max(z, Math.min(innerWidth - z, e.clientX)), Math.max(z, Math.min(innerHeight - z, e.clientY - (e.pointerType === 'mouse' ? 0 : 90)))); }
  async function zdejmijOkulary() { pole.style.cursor = ''; if (!OKU.el || !OKU.el.classList.contains('jest')) return; if (!spokoj.matches) { doMiejsca(OKU.dox, innerHeight + OKU.h * OKU.q); await spij(300); } OKU.el.classList.remove('jest'); }
  async function naprawde() {
    const nr = ++NAPRAWDE.nr; let el = NAPRAWDE.el; if (!el) { el = NAPRAWDE.el = document.createElement('div'); el.id = 'naprawde'; const i = new Image(); i.alt = ''; i.src = BAZA + 'img/salon/naprawde.jpg' + WERSJA; el.append(i); $('#scena').append(el); S().naKanapie(zPowrotem, function () { NAPRAWDE.nr++; schowajZdjecie(); }); }
    const dl = S().siadaj(), gotowe = el.firstChild.decode().then(function () { return true; }, function () { return false; }); NAPRAWDE.zajete = performance.now() + dl + 260; await spij(dl + (spokoj.matches ? 0 : 260)); const jest = await gotowe; if (!jest) { el.remove(); NAPRAWDE.el = null; if (OKU.el) { OKU.el.remove(); OKU.el = null; } } NAPRAWDE.zajete = 0; if (!jest || nr !== NAPRAWDE.nr || !S().nachylony() || !ulozZdjecie()) return;
    OPIS.textContent = T('Prawdziwy salon na zdjęciu zrobionym z tej kanapy: Vermeer, telewizor i ściany pełne małych ramek'); NAPRAWDE.jest = true; NAPRAWDE.tryb = 'szkla'; zejdz(); oprawki(); pole.style.cursor = 'none'; OKU.x = innerWidth / 2; OKU.y = innerHeight + OKU.h * OKU.q; polozOkulary(); OKU.el.classList.add('jest'); doMiejsca(innerWidth / 2, innerHeight * .47); zachecaj();
  }
  let ISK = null; function gwiazdka(r) {
    const g = ISK.getContext('2d'), w = function (a, b) { const t = 1 - a / r; return t >= 0 && b <= Math.floor(t * t * 2.2 * Math.min(1, r / 9) + .5); }, jest = function (x, y) { x = Math.abs(x); y = Math.abs(y); return w(x, y) || w(y, x); }; g.clearRect(0, 0, 31, 31); if (!r) return;
    for (let y = -15; y < 16; y++) for (let x = -15; x < 16; x++) { const k = jest(x, y) ? '#fdf6e2' : jest(x + 1, y) || jest(x - 1, y) || jest(x, y + 1) || jest(x, y - 1) ? 'rgba(0,0,0,.5)' : ''; if (k) { g.fillStyle = k; g.fillRect(x + 15, y + 15, 1, 1); } }
  }
  async function zachecaj() {
    const nr = NAPRAWDE.nr, el = NAPRAWDE.el, szkla = NAPRAWDE.tryb === 'szkla', q = S().piksel(), trwa = function () { return nr === NAPRAWDE.nr && NAPRAWDE.jest; }; if (!ISK) { ISK = document.createElement('canvas'); ISK.className = 'iskra'; ISK.width = ISK.height = 31; }
    ISK.style.width = ISK.style.height = 31 * q + 'px'; gwiazdka(0); if (szkla) OKU.el.insertBefore(ISK, OKU.el.lastChild); else el.append(ISK);
    const gdzie = function () { const f = S().zdjecie(); if (!f) return; const x = szkla ? (OKU.sr[1] + OKU.r * .72) * q : f.x + f.w * .5375, y = szkla ? (OKU.sy - OKU.r * .72) * q : f.y + f.h * .385; ISK.style.left = x - 15.5 * q + 'px'; ISK.style.top = y - 15.5 * q + 'px'; };
    await spij(szkla ? 900 : 1600); if (!trwa()) return; if (spokoj.matches) { gdzie(); gwiazdka(12); return; }
    for (;;) {
      gdzie(); for (const r of [3, 6, 10, 12, 12, 9, 5, 2, 0]) { gwiazdka(r); await spij(70); if (!trwa()) return; }
      if (szkla) { for (const k of [1, 2, 3, 4, 4, 3, 2, 1]) { maska(k); el.classList.add('jest'); await spij(75); if (!trwa()) return; } el.classList.remove('jest'); }
      await spij(szkla ? 2200 : 3200); if (!trwa()) return;
    }
  }
  async function caleZdjecie() {
    const nr = ++NAPRAWDE.nr, el = NAPRAWDE.el; NAPRAWDE.tryb = 'cale'; NAPRAWDE.zajete = performance.now() + 800; zdejmijOkulary(); maska(0); el.classList.add('jest'); if (!spokoj.matches) for (const k of [1, 2, 3, 5, 7, 9, 11, 13, 15]) { maska(k); await spij(85); if (nr !== NAPRAWDE.nr) return; } maska(16); pole.style.cursor = 'pointer'; zachecaj();
  }
  async function zPowrotem() {
    if (!NAPRAWDE.jest) { NAPRAWDE.nr++; S().wyprostuj(); return; } if (NAPRAWDE.wraca) return; NAPRAWDE.wraca = true; const nr = ++NAPRAWDE.nr; if (NAPRAWDE.tryb === 'szkla') await zdejmijOkulary(); else if (!spokoj.matches) for (const k of [14, 11, 8, 5, 3, 1]) { maska(k); await spij(60); }
    schowajZdjecie(); if (nr === NAPRAWDE.nr && H.classList.contains('rozglada')) S().wyprostuj();
  }
  function schowajZdjecie() { if (NAPRAWDE.el) NAPRAWDE.el.classList.remove('jest'); if (OKU.el) OKU.el.classList.remove('jest'); pole.style.cursor = ''; NAPRAWDE.jest = NAPRAWDE.wraca = false; NAPRAWDE.tryb = ''; NAPRAWDE.zajete = 0; OPIS.textContent = ''; }
  function zdejmijPochylenie() { NAPRAWDE.nr++; schowajZdjecie(); H.classList.remove('pochylony'); }
  const DOKAD = { 'k-spacer': 'wierzba', 'k-farmer': 'mysl-jak-ogrodnik' };
  function zKarteczki(n) { if (n === 'k-badyle') { const daleko = S().blisko('karteczki'); if (daleko) S().naBadyle(); setTimeout(podlej, daleko && !spokoj.matches ? 560 : 0); } else if (sala(DOKAD[n])) { klik = true; location.hash = DOKAD[n]; } }
  function podlej() { const n = Math.min(5, (+pamiec.czytaj('podlane') || 0) + 1); pamiec.zapisz('podlane', Math.min(4, n)); if (mamSalon) S().podlej(n); }
  $('.odejdz').addEventListener('click', zPowrotem);
  const lanc = $('#lancuszek'); function zgas(tak) { H.classList.toggle('zgaszone', tak); lanc.setAttribute('aria-pressed', tak); pamiec.zapisz('swiatlo', tak ? 'nie' : 'tak'); if (mamSalon) S().swiatla(!tak); }
  lanc.addEventListener('click', function () { zgas(!H.classList.contains('zgaszone')); lanc.classList.remove('szarpniety'); void lanc.offsetWidth; lanc.classList.add('szarpniety'); }); if (pamiec.czytaj('swiatlo') === 'nie') zgas(true); if (pamiec.czytaj('umie')) H.classList.add('umie');
  $('#scena').addEventListener('pointermove', function (e) { if (H.classList.contains('z-gazetka') && e.pointerType === 'mouse') wskaz(e, e.currentTarget); });
  $('#scena').addEventListener('click', function (e) { if (H.classList.contains('z-gazetka')) podejdz(wskaz(e, e.currentTarget), e); });
  let ciag = null, start0 = null, palec = null;
  pole.addEventListener('pointerdown', function (e) { if (e.target.closest('a, label, button')) return; const drugi = !!ciag; palec = e.pointerId; ciag = [e.clientX, e.clientY]; start0 = drugi ? null : ciag; pole.setPointerCapture(e.pointerId); });
  pole.addEventListener('pointermove', function (e) { if (ciag && e.pointerId !== palec) return; if (NAPRAWDE.jest) { if (NAPRAWDE.tryb === 'szkla') patrz(e); } else if (!ciag && e.pointerType === 'mouse') { if (e.target.closest('a, label, button')) zejdz(); else wskaz(e, pole); } if (!ciag || !mamSalon) return; if (start0 && Math.hypot(e.clientX - start0[0], e.clientY - start0[1]) > 60) { H.classList.add('umie'); pamiec.zapisz('umie', '1'); } if (!NAPRAWDE.jest) S().obroc(e.clientX - ciag[0], e.clientY - ciag[1]); ciag = [e.clientX, e.clientY]; });
  ['pointerup', 'pointercancel'].forEach(function (n) { pole.addEventListener(n, function (e) { if (e.pointerId !== palec) return; const s0 = start0; ciag = start0 = palec = null; if (n === 'pointerup' && s0 && Math.hypot(e.clientX - s0[0], e.clientY - s0[1]) < 7) podejdz(wskaz(e, pole), e); }); });
  [pole, $('#scena')].forEach(function (x) { x.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') zejdz(); }); });
  function px() { H.style.setProperty('--px', Math.max(2, Math.min(5, S().piksel())) + 'px'); }
  $$('.odbitka').forEach(function (li) {
    let p = null, x = 0, y = 0; const a = $('a', li);
    li.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button || stos.ma) return; p = [e.clientX - x, e.clientY - y, 0]; });
    addEventListener('pointermove', function (e) { if (!p) return; const nx = e.clientX - p[0], ny = e.clientY - p[1]; if (!p[2] && Math.hypot(nx - x, ny - y) < 6) return; p[2] = 1; a.dataset.niesiona = '1'; x = nx; y = ny; li.style.transform = 'translate(' + x + 'px,' + y + 'px)'; li.style.zIndex = 5; });
    addEventListener('pointerup', function () { if (!p) return; const n = p[2]; p = null; if (n) { li.style.zIndex = 1; setTimeout(function () { delete a.dataset.niesiona; }, 0); } });
  });
  let klawiatura = false; ['keydown', 'pointerdown'].forEach(function (n) { addEventListener(n, function () { klawiatura = n === 'keydown'; }, true); });
  addEventListener('hashchange', function () { trasa(); }); addEventListener('popstate', function () { if (wMe() !== naMe) trasa(); });
  addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a[href^="#"]')) { klik = true; zMe(); } }, true);
  addEventListener('keydown', function (e) {
    if (tu && tu.id === 'co-u-mnie' && stos.ma && !H.classList.contains('film') && !okno.open && !e.ctrlKey && !e.metaKey && !e.altKey && !(e.target.closest && e.target.closest('input, textarea, [contenteditable]')) && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); zdejmij(e.key === 'ArrowRight' ? 1 : -1); return; }
    if (e.key !== 'Escape' || okno.open) return; if (H.classList.contains('rozglada') && mamSalon && S().nachylony()) { zPowrotem(); return; } klik = true;
    zMe(); if (tu) location.hash = $('.wroc', tu).hash; else if (location.hash) location.hash = '';
  });
  let poObrocie = 0;
  addEventListener('resize', function () { const obrocony = innerWidth !== szer, m = innerWidth + 'x' + innerHeight; szer = innerWidth; clearTimeout(poObrocie); poObrocie = setTimeout(function () { if (innerWidth + 'x' + innerHeight !== m) dispatchEvent(new Event('resize')); }, 450);
    if (tu) { if (obrocony && tu.classList.contains('esej') && !!ks !== naKsiazke()) przeloz(); else { ustaw(tu, stacja); if (ks) ks.uloz(); } if (tu.id === 'co-u-mnie') ulozStos(); } if (mamSalon) px(); else if (H.classList.contains('bez-salonu')) kadrStaly(); });
  spokoj.addEventListener('change', function () { if (mamSalon) S().spokojnie(spokoj.matches); });
  addEventListener('beforeprint', function () { if (tu) { czytaj(null); tu.classList.remove('kotwica'); tu.classList.add('plynie'); H.classList.remove('stoi'); } }); addEventListener('afterprint', function () { if (tu) ustaw(tu, stacja); });
  function skrypt(u) { return new Promise(function (ok, zle) { const s = document.createElement('script'); s.src = BAZA + u + WERSJA; s.async = false; s.onload = ok; s.onerror = function () { zle(new Error('nie wczytano ' + u)); }; document.head.appendChild(s); }); }
  function bezSalonu() { H.classList.add('bez-salonu'); const k = $('#gazetka .u-salon'), w = sala('wierzba'); if (k && w) { k.setAttribute('href', '#wierzba'); $('b', k).textContent = $('h2', w).textContent.trim().toLowerCase(); } }
  function naRogi(w, h, r) {
    const P = [[0, 0], [w, 0], [w, h], [0, h]], A = []; P.forEach(function (p, i) { const x = p[0], y = p[1], u = r[i][0], v = r[i][1]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u], [0, 0, 0, x, y, 1, -v * x, -v * y, v]); });
    for (let i = 0; i < 8; i++) { let m = i; for (let k = i + 1; k < 8; k++) if (Math.abs(A[k][i]) > Math.abs(A[m][i])) m = k; const t = A[i]; A[i] = A[m]; A[m] = t; for (let k = 0; k < 8; k++) if (k !== i) { const f = A[k][i] / A[i][i]; for (let j = i; j < 9; j++) A[k][j] -= f * A[i][j]; } }
    const c = A.map(function (w1, i) { return w1[8] / w1[i]; }); naRogi.skos = Math.abs(c[6]) * w + Math.abs(c[7]) * h; return 'matrix3d(' + [c[0], c[3], 0, c[6], c[1], c[4], 0, c[7], 0, 0, 1, 0, c[2], c[5], 0, 1].map(function (v) { return v.toFixed(8); }).join() + ')';
  }
  const ostre = document.createElement('div'), OSTRE = {}; ostre.id = 'ostre'; ostre.setAttribute('aria-hidden', 'true'); $('#scena').prepend(ostre);
  const PERSP = (function () { const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:0;top:0;width:100px;height:100px;visibility:hidden;transform-origin:0 0;transform:matrix3d(1,0,0,.005,0,1,0,0,0,0,1,0,0,0,0,1)'; document.body.append(d); const w = d.getBoundingClientRect().width; d.remove(); return Math.abs(w - 66.67) < 3; })();
  function dodajOstre(k, el, w, h) { el.style.width = w + 'px'; el.style.height = h + 'px'; ostre.append(el); OSTRE[k] = { el: el, w: w, h: h, gotowe: false, jest: false }; return OSTRE[k]; }
  function polozOstre(k, R) {
    const o = OSTRE[k]; if (!o || !o.gotowe) return false; const x = R && R.map(function (r) { return r[0]; }), y = R && R.map(function (r) { return r[1]; }), widac = !!R && Math.max.apply(0, x) > 0 && Math.min.apply(0, x) < innerWidth && Math.max.apply(0, y) > 0 && Math.min.apply(0, y) < innerHeight && Math.abs(x[1] - x[0]) + Math.abs(y[3] - y[0]) > 6;
    const t = widac && naRogi(o.w, o.h, R), da = widac && (PERSP || naRogi.skos < .05); if (da !== o.jest) { o.jest = da; o.el.style.visibility = da ? 'visible' : ''; } if (da) o.el.style.transform = t; return !!R && (da || !widac);
  }
  async function wlaczSalon(poCzym) {
    const pliki = ['three.min.js', 'tekstury.js', 'miniatury.js', 'salon.js'];
    if (poCzym) {
      pliki.forEach(function (u) { const l = document.createElement('link'); l.rel = 'preload'; l.as = 'script'; l.href = BAZA + u + WERSJA; document.head.appendChild(l); });
      await poCzym; await spij(900);
    }
    if (!document.createElement('canvas').getContext('webgl2')) throw new Error('brak WebGL2');
    await Promise.all(pliki.map(skrypt)); const zgaszone = H.classList.contains('zgaszone');
    await S().start($('#scena canvas'), { spokoj: spokoj.matches, podlane: +pamiec.czytaj('podlane') || 0, bukiet: JSON.parse($('#bukiet').textContent), ciemno: zgaszone, naWolno: function () { mamSalon = false; zdejmijPochylenie(); H.classList.remove('gotowy'); bezSalonu(); kadrStaly(); if (tu) ustaw(tu, stacja); }, zrzut: /[?&]zrzut/.test(location.search),
      naUtrate: function () { mamSalon = false; zdejmijPochylenie(); H.classList.remove('gotowy'); kadrStaly(); if (tu) ustaw(tu, stacja); },
      naPowrot: function () { mamSalon = true; H.classList.add('gotowy'); S().idz(stacja, { skok: true }); if (stacja === 'wejscie') { S().chodz(true); znaki(); pokazKlawisze(); } if (tu) ustaw(tu, stacja); } });
    S().ostre(polozOstre); S().naIskre(function (x, y) { const e = document.elementFromPoint(x, y); return !!e && (e === pole || !!e.closest('#scena')); });
    Object.keys(S().KARTKI).forEach(function (n) { const i = new Image(), o = dodajOstre(n, i, 400, 400); i.alt = ''; i.src = BAZA + 'img/karteczki/' + S().KARTKI[n].plik + '.jpg' + WERSJA; i.decode().then(function () { o.gotowe = true; S().rysuj(); }).catch(Boolean); });
    if (MUZYKA.tytul) { const m = document.createElement('div'), om = dodajOstre('muzyka', m, 1000, 625), ok = document.createElement('img'), d = function (el, k, x) { const e = document.createElement(el); e.className = k; e.textContent = x; m.append(e); }; m.className = 'plansza-muzyki'; ok.alt = ''; if (MUZYKA.okladka) ok.src = MUZYKA.okladka; else ok.className = 'brak-okladki'; m.append(ok); d('i', 'pm-kiedy', MUZYKA.kiedy); d('b', 'pm-tytul', MUZYKA.tytul); d('span', 'pm-kto', MUZYKA.kto); d('em', 'pm-skad', 'Spotify'); Promise.race([ok.src ? ok.decode().catch(Boolean) : 0, spij(4000)]).then(function () { om.gotowe = true; S().rysuj(); }); }
    mamSalon = true; if (H.classList.contains('zgaszone') !== zgaszone) S().swiatla(zgaszone); px(); S().naZmiane(function () {
      if (tu) ustaw(tu, stacja); if (NAPRAWDE.jest) { ulozZdjecie(); if (NAPRAWDE.tryb === 'szkla') { oprawki(); doMiejsca(innerWidth / 2, innerHeight * .47); } } else if (S().blisko('karteczki')) S().doRzeczy('karteczki');
    });
  }
  async function wejsciePrzezDrzwi() {
    try { sessionStorage.setItem('przez-drzwi', '1'); } catch (e) {   }
    const D = $('#drzwi'), sc = $('.scenka', D), pas = $('.pas', D), pion = innerWidth <= innerHeight, n = pion ? 'pion' : 'poziom', N = KLATKI[n], zaOknem = PORA && ((KLATKI.okno || {})[n] || {})[PORA];
    const obraz = function (f) { const i = new Image(); i.src = BAZA + 'img/drzwi/' + f; return i.decode().catch(Boolean); }, a = innerWidth / innerHeight; let koniec = false, przerwij = null; const stop = function (e) { if (e.type === 'keydown' && /^(Shift|Control|Alt|Meta|Tab)$/.test(e.key)) return; koniec = true; if (przerwij) przerwij(); }; const po = 'salon-' + (a > 1.7 || pion ? n : a < 1.46 ? 'waski' : 'sredni') + PORA + '.png'; obraz(po).then(function (zle) { if (!zle) H.style.setProperty('--po-drzwiach', 'url("' + BAZA + 'img/drzwi/' + po + '")'); });
    let widok = null; const okno = zaOknem ? obraz('okno-' + n + PORA + '.png').then(function (zle) { if (zle) return; widok = document.createElement('div'); widok.className = 'za-oknem'; widok.style.cssText = 'left:' + zaOknem[0] + '%;top:' + zaOknem[1] + '%;width:' + zaOknem[2] + '%;height:' + zaOknem[3] + '%;background-image:url("' + BAZA + 'img/drzwi/okno-' + n + PORA + '.png")'; pas.append(widok); }) : null;
    ['click', 'wheel', 'touchmove'].forEach(function (t) { D.addEventListener(t, stop, { passive: true }); }); addEventListener('keydown', stop);
    await Promise.race([Promise.all([obraz(n + '-tlo.png'), obraz(n + '-pas.png'), okno]), spij(1500)]);
    if (!H.classList.contains('przed-drzwiami')) { removeEventListener('keydown', stop); return; }
    H.dataset.drzwi = 'ida'; const HOLD = 100, OTW = 1300, KROK = 1150, start = HOLD + OTW * .62, KL = OTW / N;
    await new Promise(function (ok) {
      setTimeout(ok, 4000);
      przerwij = ok; let t = 0, przed = 0; (function klatka() {
        const teraz = performance.now(); t += przed ? Math.min(34, teraz - przed) : 0; przed = teraz; const i = Math.max(0, Math.min(N - 1, Math.floor((t - HOLD) / KL))), f = Math.max(0, Math.min(1, (t - start) / KROK)), z = 1 + Math.pow(f, 2.1) * 3.6;
        pas.style.backgroundPosition = (i / (N - 1) * 100) + '% 0'; if (widok) widok.style.backgroundPosition = pas.style.backgroundPosition; if (f > 0) sc.style.transform = 'scale(' + z.toFixed(3) + ')';
        if (koniec || f >= .8) ok(); if (!koniec && f < 1) requestAnimationFrame(klatka);
      })();
    });
    removeEventListener('keydown', stop); H.classList.add('po-drzwiach', 'z-gazetka'); H.classList.remove('przed-drzwiami');
  }
  (async function () {
    const id = cel(), przezDrzwi = !id && H.classList.contains('przed-drzwiami'); if (!id) { H.classList.add('stoi'); if (!przezDrzwi) H.classList.add('z-gazetka'); if (location.hash.length > 1) history.replaceState(null, '', location.pathname + location.search); }
    const wejscie = przezDrzwi ? wejsciePrzezDrzwi() : null;
    const salon = wlaczSalon(wejscie).catch(function (e) { console.warn('Salon się nie włączył, zostają nieruchome kadry.', e); bezSalonu(); });
    if (id) { await Promise.race([salon, spij(1400)]); await trasa({ pierwsza: true }); }
    if (wejscie) { await wejscie; await salon; H.classList.remove('laduje'); if (!mamSalon) { kadrStaly(); H.classList.remove('po-drzwiach'); return; } S().idz(stacja, { skok: true }); if (stacja === 'wejscie') { S().chodz(true); znaki(); pokazKlawisze(); } if (tu) ustaw(tu, stacja); await new Promise(requestAnimationFrame); H.classList.add('gotowy'); H.classList.remove('po-drzwiach'); px(); return; }
    await salon; H.classList.remove('laduje');
    if (!mamSalon) { kadrStaly(); if (tu) ustaw(tu, stacja); return; }
    const wchodzi = stacja === 'gazetka' && !spokoj.matches; S().idz(wchodzi ? 'prog' : stacja, { skok: true }); if (stacja === 'wejscie') { S().chodz(true); znaki(); pokazKlawisze(); } if (tu) { ustaw(tu, stacja); if (ks) ks.uloz(); }
    if (wchodzi) S().idz('gazetka');
    if (!spokoj.matches && stacja === 'gazetka') { for (const w of [18, 26, 40, 64, 110]) { S().wiersze(w); H.classList.add('gotowy'); await spij(w < 60 ? 120 : 90); if (stacja !== 'gazetka') break; } S().wiersze(0); px(); }
    H.classList.add('gotowy');
  })();
})();
