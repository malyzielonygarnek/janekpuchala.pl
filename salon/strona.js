// Zachowanie strony. Treść jest w HTML-u; ten plik dokłada salon i wchodzenie do eksponatów.
(function () {
  'use strict';
  const H = document.documentElement, $ = function (s, k) { return (k || document).querySelector(s); }, $$ = function (s, k) { return Array.from((k || document).querySelectorAll(s)); };
  const spij = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  const spokoj = matchMedia('(prefers-reduced-motion: reduce)'), BAZA = new URL('.', document.currentScript.src).href, WERSJA = new URL(document.currentScript.src).search;     // pliki leżą obok tego skryptu. Wersję (?v=...) dopisuje do adresów narzedzia/paczka.py
  const zapas = {}, pamiec = { czytaj: function (k) { let v = null; try { v = localStorage.getItem(k); } catch (e) { /* zablokowana */ } return v === null && k in zapas ? zapas[k] : v; }, zapisz: function (k, v) { zapas[k] = String(v); try { localStorage.setItem(k, v); } catch (e) { /* tryb prywatny */ } } };      // gdy przeglądarka blokuje zapis, wybór działa do zamknięcia karty
  H.classList.add('js');

  // ------------------------------------------------------------ przełącznik wersji
  $$('.przelacz-wersje').forEach(function (b) {
    b.addEventListener('click', function () { const na = H.classList.contains('zwykla') ? 'salon' : 'zwykla'; pamiec.zapisz('wersja', na); location.href = location.pathname + (na === 'zwykla' ? '?zwykla' : ''); });
  });

  // ------------------------------------------------------------ rzecz wzięta do ręki: odbitka, rama albo spacer z wierzbą, także ten ze złotej ramy. Odwrócona odbitka jest kartką do Janka
  const okno = $('#powiekszenie'), awers = $('.awers', okno), rewers = $('.rewers', okno), ODB = $$('.odbitka a'), RAM = $$('.rama figure > a:not([href^="#"]), .projekt figure > a:not([href^="#"]), .zlota a, .spacery a'), odwr = $('.odwroc-kartke', okno), MAIL = ($('.paski a') || {}).href || ''; let zestaw = ODB, nr = 0, zdjete = null, obok = [];
  function odwroc(tak) { rewers.hidden = !tak; okno.classList.toggle('odwrocona', tak); odwr.textContent = tak ? 'odwróć' : zestaw === ODB ? 'odwróć i napisz' : 'zobacz tył'; }
  function pokazObraz(i) {
    nr = (i + zestaw.length) % zestaw.length; okno.classList.toggle('jedno', zestaw.length < 2); const a = zestaw[nr], im = $('img', awers), m = $('img', a), li = a.closest('li') || a.closest('figure'), foto = zestaw === ODB, ramka = a.dataset.ramka;
    im.src = m.currentSrc || m.src; im.alt = m.alt.replace(', zrzut ekranu. Powiększ', ', zrzut ekranu'); im.width = (m.width || +m.getAttribute('width')) * 100; im.height = (m.height || +m.getAttribute('height')) * 100;
    const duze = new Image(), ten = a; duze.onload = function () { if (ten === zestaw[nr]) im.src = duze.src; }; duze.src = a.href; if (duze.complete) im.src = duze.src;
    $('figcaption', awers).innerHTML = (foto ? $('.stopka', li) : $('figcaption', li)).innerHTML; $('.licz', okno).textContent = ramka ? $('time', li).textContent : (nr + 1) + ' z ' + zestaw.length; okno.classList.toggle('foto', foto); okno.classList.toggle('bez-tylu', !foto && !$('.rewers', li));
    okno.classList.toggle('w-ramce', !!ramka); if (window.Ramy) window.Ramy[ramka ? 'zmien' : 'zdejmij']($('.oprawa', awers), ramka);      // wierzba zostaje w swojej ramie, a zamiast licznika czytnik ekranu słyszy datę
    if (ramka) obok = [1, -1].map(function (k) { const s = new Image(); s.src = zestaw[(nr + k + zestaw.length) % zestaw.length].href; return s; });      // sąsiednie spacery czekają gotowe, żeby przy strzałkach zmieniała się tylko pora roku
    const kiedy = foto ? $('time', li).textContent : ''; $('.stempel-poczty', okno).textContent = kiedy; $('.r-lewa', okno).innerHTML = foto ? $('.stopka', li).innerHTML : $('figcaption', li).innerHTML; $('#kartka-tresc').value = ''; $('.wyslij', okno).dataset.temat = foto ? 'Kartka: zdjęcie z ' + kiedy : 'Kartka: ' + ($('figcaption b', li) || $('time', li)).textContent; odwroc(false);
  }
  function wezDoReki(i) { zdjete = [i, scrollY]; pokazObraz(i); okno.showModal(); $(zestaw.length < 2 ? '.zamknij' : '.nast', okno).focus(); }
  ODB.concat(RAM).forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.ctrlKey || e.metaKey || !okno.showModal) return; e.preventDefault(); if (a.dataset.niesiona || stos.niesiona) return;
      if (stos.ma && ODB.indexOf(a) >= 0 && e.detail) { zdejmij(ODB.indexOf(a) < stos.n ? -1 : 1); return; }
      zestaw = ODB.indexOf(a) >= 0 ? ODB : RAM.filter(function (x) { return x.closest('.sala') === a.closest('.sala') && !x.closest('.zlota') === !a.closest('.zlota'); }); wezDoReki(zestaw.indexOf(a));      // złotej ramy się nie przewija: otwiera się sama, a strzałki chodzą tylko po starszych spacerach
    });
    a.addEventListener('dragstart', function (e) { e.preventDefault(); });
  });
  odwr.addEventListener('click', function () { const na = rewers.hidden, k = $('.kartka', okno); if (spokoj.matches || !k.animate) { odwroc(na); return; } k.animate([{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(90deg)' }], { duration: 170, easing: 'steps(4)' }).onfinish = function () { odwroc(na); k.animate([{ transform: 'rotateY(-90deg)' }, { transform: 'rotateY(0deg)' }], { duration: 170, easing: 'steps(4)' }); if (na && zestaw === ODB && matchMedia('(pointer: fine)').matches) $('#kartka-tresc').focus(); }; });
  $('.wyslij', okno).addEventListener('click', function () { this.href = MAIL.split('?')[0] + '?subject=' + encodeURIComponent(this.dataset.temat) + '&body=' + encodeURIComponent($('#kartka-tresc').value || 'Hej Janek, '); });
  $('.poprz', okno).addEventListener('click', function () { pokazObraz(nr - 1); }); $('.nast', okno).addEventListener('click', function () { pokazObraz(nr + 1); });
  okno.addEventListener('keydown', function (e) { if (e.target.closest('textarea, [contenteditable]')) return; if (e.key === 'ArrowLeft') pokazObraz(nr - 1); if (e.key === 'ArrowRight') pokazObraz(nr + 1); });
  okno.addEventListener('click', function (e) { if (e.target === okno || e.target.classList.contains('w-rekach')) okno.close(); });
  let gest = null; awers.addEventListener('touchstart', function (e) { gest = e.touches.length > 1 ? null : [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
  awers.addEventListener('touchend', function (e) { if (!gest) return; const t = e.changedTouches[0], dx = t.clientX - gest[0], dy = t.clientY - gest[1]; gest = null; if (dy > 90 && dy > Math.abs(dx)) okno.close(); else if (Math.abs(dx) > 45) pokazObraz(nr + (dx < 0 ? 1 : -1)); }, { passive: true });
  okno.addEventListener('wheel', function (e) { if (zestaw[nr].dataset.ramka && !e.ctrlKey) e.preventDefault(); }, { passive: false });      // ściana z wierzbą pod spodem stoi
  okno.addEventListener('close', function () { if (zestaw === ODB && stos.ma) { stos.n = nr; ulozStos(); } if (!zestaw[nr].offsetParent) return; if (zestaw[nr].dataset.ramka) { nr = zdjete[0]; scrollTo(0, zdjete[1]); } zestaw[nr].focus({ preventScroll: true }); });      // na ścianę z wierzbą wraca się dokładnie tam, skąd się zdjęło ramkę

  // ------------------------------------------------------------ ława: stos odbitek. Ostra jest ta, którą trzymasz, reszta leży w pikselach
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
    $('.ktora-odbitka').textContent = (stos.n + 1) + ' z ' + N; $('.cofnij').disabled = stos.n === 0; $('.zdejmij').textContent = stos.n === N - 1 ? 'od początku' : 'zdejmij →';
  }
  function zdejmij(k) { const N = stos.li.length; stos.n = k > 0 && stos.n === N - 1 ? 0 : Math.max(0, Math.min(N - 1, stos.n + k)); ulozStos(); }
  if (lawa) {
    $('.zdejmij').addEventListener('click', function () { zdejmij(1); }); $('.cofnij').addEventListener('click', function () { zdejmij(-1); });
    $('.zbliska').addEventListener('click', function () { zestaw = ODB; wezDoReki(stos.n); });
    $('.rozloz').addEventListener('click', function () { pamiec.zapisz('lawa', stos.ma ? 'rozlozone' : 'stos'); stos.li.forEach(function (li) { li.style.transform = ''; li.style.zIndex = ''; }); ulozStos(); });
    $('.w-pikselach').addEventListener('change', function (e) { lawa.classList.toggle('piksele', e.target.checked); });
    const pole = $('.odbitki'); let d = null;                 // przeciągnięcie zdejmuje odbitkę; działa też palcem
    pole.addEventListener('pointerdown', function (e) { if (!stos.ma || e.button) return; d = [e.clientX, e.clientY, 0]; });
    addEventListener('pointermove', function (e) { if (!d) return; const x = e.clientX - d[0], w = stos.li[stos.n]; if (Math.abs(x) > 6) d[2] = 1; if (d[2]) w.style.setProperty('--ciag', x + 'px'); });
    addEventListener('pointerup', function (e) { if (!d) return; const x = e.clientX - d[0], ruszona = d[2]; d = null; stos.li.forEach(function (l) { l.style.removeProperty('--ciag'); }); if (ruszona) { stos.niesiona = 1; setTimeout(function () { stos.niesiona = 0; }, 0); if (Math.abs(x) > 60) zdejmij(x < 0 ? 1 : -1); } });
    addEventListener('pointercancel', function () { d = null; stos.li.forEach(function (l) { l.style.removeProperty('--ciag'); }); });
  }

  const ksf = $('.ks-prawa'); if (ksf) ksf.addEventListener('submit', function (e) { e.preventDefault(); location.href = MAIL.split('?')[0] + '?subject=' + encodeURIComponent('Dopisz mnie do newslettera') + '&body=' + encodeURIComponent('Hej Janek, dopisz mnie, proszę: ' + $('input', ksf).value); });

  // ------------------------------------------------------------ adresy: nieznany albo zepsuty prowadzi do kartki
  const sala = function (id) { const s = id && document.getElementById(id); return s && s.classList.contains('sala') ? s : null; };
  const cel = function () {                      // stary adres #okno prowadzi do okien naprzeciwko, bo to ta sama sala „na warsztacie”
    let id = ''; try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) {} if (/^haslo-/.test(id) && document.getElementById(id)) { haslo = id; return 'slownik'; } if (id === 'okno' && !sala(id)) { id = 'naprzeciwko'; history.replaceState(null, '', '#' + id); } return id === 'pokoj' || sala(id) ? id : '';
  }; let haslo = '';
  ulozStos();
  if (H.classList.contains('zwykla')) {
    const otworz = function () { const s = sala(cel()); $$('.esej').forEach(function (e) { e.classList.toggle('tu', e === s); }); if (s) (s.id === 'naprzeciwko' && !s.offsetParent && sala('okno') || s).scrollIntoView(); };      // gdy wróci też sala „okno”, blok jest tu schowany, bo spis jest ten sam
    addEventListener('hashchange', otworz); otworz(); return;
  }

  // ------------------------------------------------------------ salon
  const NAZWY = { '': 'Janek Puchała' }; $$('.sala').forEach(function (s) { NAZWY[s.id] = $('h2', s).textContent.trim() + ' · Janek Puchała'; });
  let zeton = 0, tu = null, stacja = 'gazetka', skad = '', mamSalon = false, klik = false; const przewiniete = new Map();
  const S = function () { return window.Salon; };
  // nieruchome obrazy, na których widać okno, mają wersję na każdą porę roku: gazetka-lato.png, salon-pion-lato.png. Dopisek podaje pora.js, a zbuduj.py wpisuje, które wersje są na dysku. W święta, i gdy wersji pory nie ma, zostaje obraz bez dopisku
  const KLATKI = JSON.parse(($('#klatki') || { textContent: '{}' }).textContent), PORA = window.Pora && (KLATKI.pory || []).indexOf(window.Pora.obraz) >= 0 ? window.Pora.obraz : '';
  const kadrStaly = function () { const st = stacja === 'wierzba' ? 'wejscie' : stacja; $('#scena').style.backgroundImage = 'url(' + BAZA + 'img/kadry/' + st + (/^(gazetka|wejscie|naprzeciwko)$/.test(st) ? PORA : '') + (innerWidth < innerHeight ? '-pion' : '') + '.png)'; };

  function ustaw(s, st) {                       // przypina ostre rzeczy do ściany; gdy byłyby za małe do czytania, układa je jedna pod drugą
    const p = mamSalon ? S().plan(st) : null, N = st === 'naprzeciwko' && window.Naprzeciwko, kot = N ? N.ustaw(p) : !!p && innerWidth >= 861 && innerHeight >= 600 && innerWidth / innerHeight >= 1.2, esej = s.classList.contains('esej');      // blok naprzeciwko sam sprawdza, czy jego okna się mieszczą, także na telefonie
    s.classList.toggle('kotwica', kot); s.classList.toggle('plynie', !kot);
    s.style.setProperty('--x', (p ? p.x : innerWidth / 2) + 'px'); s.style.setProperty('--y', (p ? p.y : innerHeight * .78) + 'px'); if (p) s.style.setProperty('--m', p.m.toFixed(2) + 'px');
    if (s.id === 'wierzba' && window.Wierzba) window.Wierzba.uloz();
    H.classList.toggle('stoi', esej ? H.classList.contains('kartkuje') : kot || st === 'teksty'); dalejCzeka();
  }

  let ks = null; const naKsiazke = function () { return !!window.Ksiazka && innerHeight >= 520 && pamiec.czytaj('czytanie') !== 'ciagiem'; };
  function czytaj(s, miejsce) {                 // esej otwiera się jak zin; na życzenie i na niskich ekranach jako zwykły, długi tekst
    if (ks) { ks.zamknij(); ks = null; } H.classList.toggle('kartkuje', false); wTekscie = miejsce || 0;
    if (s && s.classList.contains('esej') && naKsiazke()) { H.classList.add('kartkuje', 'stoi'); ks = window.Ksiazka.otworz(s, { miejsce: miejsce, spokoj: function () { return spokoj.matches; }, ciagiem: function () { pamiec.zapisz('czytanie', 'ciagiem'); czytaj(s); ustaw(s, stacja); scrollTo(0, 0); $('.jak-zin', s).focus(); } }); }
  }
  // telefon obrócony w trakcie czytania: w poziomie książeczka nie mieści się na ekranie, więc jest długi tekst, a po powrocie do pionu znów książeczka. Zawsze w tym samym miejscu
  let wTekscie = 0, szer = innerWidth; const tekst = function () { const g = $('.strona-zina > header', tu).getBoundingClientRect().bottom + scrollY; return [g - 24, $('.strona-zina > footer', tu).getBoundingClientRect().top + scrollY - g]; };      // miejsce w długim tekście od 0 do 1; gdzie tekst się zaczyna i ile ma pikseli
  addEventListener('scroll', function () { if (!tu || ks || innerWidth !== szer || !tu.classList.contains('esej')) return; const q = tekst(); wTekscie = scrollY + innerHeight > document.documentElement.scrollHeight - 4 ? 1 : Math.max(0, Math.min(.999, (scrollY - q[0]) / q[1])); }, { passive: true });
  function przeloz() { const zKsiazki = !!ks, m = zKsiazki ? ks.miejsce() : wTekscie; czytaj(tu, m); ustaw(tu, stacja); if (zKsiazki) { const q = tekst(); scrollTo(0, m ? q[0] + m * q[1] : 0); } }
  // półka w tak wąskim oknie, że ziny się na niej nie mieszczą: kółko myszy przesuwa ją o jeden zin
  const polka = $('#teksty .ziny'); let ostKolko = 0;
  if (polka) sala('teksty').addEventListener('wheel', function (e) { if (e.ctrlKey || !tu || !tu.classList.contains('plynie') || Math.abs(e.deltaX) >= Math.abs(e.deltaY) || polka.scrollWidth <= polka.clientWidth + 2) return; e.preventDefault(); if (e.timeStamp - ostKolko < 220) return; ostKolko = e.timeStamp; const w = polka.firstElementChild.offsetWidth + 18; polka.scrollBy({ left: e.deltaY > 0 ? w : -w, behavior: spokoj.matches ? 'auto' : 'smooth' }); }, { passive: false });
  $$('.jak-zin').forEach(function (b) { b.addEventListener('click', function () { pamiec.zapisz('czytanie', 'zin'); if (tu) { czytaj(tu); const n = $('.naprzod', tu); if (n) n.focus(); } }); });
  function otworzTom() { const t = $('.tom'), w = $('.wieko', t); if (spokoj.matches || !w || !w.animate) return; t.classList.add('otwiera'); const a = w.animate([{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(0deg)', offset: .28 }, { transform: 'rotateY(-180deg)' }], { duration: 1050, easing: 'steps(13, end)', fill: 'both' }); a.onfinish = function () { t.classList.remove('otwiera'); a.cancel(); }; }

  const KOLEJ = ['co-u-mnie', 'teksty', 'okno', 'naprzeciwko', 'warsztat', 'praca', 'kontakt', 'o-mnie', 'slownik', 'ksiega', 'glosnik'].filter(sala), dal = $('.dalej-sale a');
  function dalejCzeka() { const blok = tu && tu.id === 'naprzeciwko' && tu.classList.contains('kotwica'); dal.parentNode.classList.toggle('czeka', (innerWidth < 861 || !!tu && tu.classList.contains('plynie')) && (blok ? window.Naprzeciwko.postep < .97 : document.documentElement.scrollHeight - innerHeight - scrollY > 80)); }      // na telefonie i wszędzie, gdzie sala się przewija, taśma pokazuje się na jej końcu, a nie na tekście; koniec bloku to ulica
  addEventListener('scroll', dalejCzeka, { passive: true }); addEventListener('resize', dalejCzeka); addEventListener('przewija', dalejCzeka);
  function dalej(s) { if (s) dalejCzeka(); const i = s ? KOLEJ.indexOf(s.dataset.sala || s.id) : -1; dal.parentNode.classList.toggle('jest', i >= 0 && !s.classList.contains('esej')); if (i < 0) return; const n = KOLEJ[(i + 1) % KOLEJ.length]; dal.href = '#' + n; dal.textContent = (i === KOLEJ.length - 1 ? 'od początku: ' : 'dalej: ') + $('h2', document.getElementById(n)).textContent.trim() + ' →'; }

  async function trasa(o) {
    const id = cel(), moj = ++zeton, zin = tu && tu.classList.contains('esej') ? tu.id : '', s = sala(id), st = s ? (s.dataset.sala || id) : (id === 'pokoj' ? 'wejscie' : 'gazetka'), pierwsza = o && o.pierwsza, wstecz = !klik && !pierwsza; klik = false;
    if (!id && location.hash.length > 1) history.replaceState(null, '', location.pathname + location.search);
    if (id === 'wierzba' && !pierwsza) { const w = $('.wroc', s), k = H.classList.contains('z-gazetka'); w.setAttribute('href', k ? '#' : '#pokoj'); $('.dl', w).textContent = k ? ' do kartki' : ' do salonu'; }      // ze ściany z wierzbą wraca się tam, skąd się weszło
    dalej(null); schowajTabliczke(); $$('.rzecz.jest', poleZ).forEach(function (r) { r.classList.remove('jest'); }); document.title = NAZWY[id] || NAZWY['']; if (okno.open) okno.close();
    if (tu) { przewiniete.set(tu.id, scrollY); czytaj(null); tu.classList.remove('tu'); tu = null; }
    H.classList.toggle('z-gazetka', id === ''); H.classList.toggle('rozglada', id === 'pokoj'); if (!s) H.classList.add('stoi');
    if (st !== stacja) {
      stacja = st; scrollTo(0, 0);
      if (mamSalon) { const g = S().idz(st, { skok: pierwsza }); if (id !== '') await g; } else kadrStaly();
      if (moj !== zeton) return;
    }
    if (id === 'pokoj') { if (mamSalon && S().wysokosc() > 1.5) wzrost.kaczka = false; wzrost(); if (mamSalon) { S().chodz(true); znaki(); } if (!pierwsza) { wraca = true; (skad === 'wierzba' && $('.rzecz[data-rzecz="rama"]', poleZ) || $('#mala')).focus({ preventScroll: true }); wraca = false; } }
    else if (s) { s.classList.add('tu'); tu = s; ustaw(s, st); czytaj(s); dalej(s); requestAnimationFrame(dalejCzeka); if (id === 'slownik') { otworzTom(); $$('.haslo.wskazane').forEach(function (h) { h.classList.remove('wskazane'); }); if (haslo) { const h = document.getElementById(haslo); haslo = ''; h.classList.add('wskazane'); h.scrollIntoView({ block: 'center' }); } } if (id === 'co-u-mnie') ulozStos(); scrollTo(0, wstecz && przewiniete.get(id) || 0); if (!pierwsza) (klawiatura && zin && $('.zin a[href="#' + zin + '"]', s) || $('h2', s)).focus({ preventScroll: true }); }
    else if (!pierwsza && skad) { const a = $('#gazetka .u-spis a[href="#' + skad + '"]'); if (a) a.focus({ preventScroll: true }); }
    if (id) skad = id === 'pokoj' ? id : st;
  }

  // chodzenie: znaki nad eksponatami, przeciąganie
  const poleZ = $('.znaki'), pole = $('#rozgladanie'); let zn = null, wraca = false;      // wraca: po powrocie ze ściany z wierzbą głowa zostaje tam, gdzie była
  function znaki() {
    if (!zn) zn = Object.keys(S().MIEJSCA).filter(sala).map(function (id) { const a = document.createElement('a'); a.href = '#' + id; a.innerHTML = $('h2', document.getElementById(id)).innerHTML; poleZ.appendChild(a); return { a: a, id: id, p: S().MIEJSCA[id], w: 0 }; });
    if (!$('.rzecz', poleZ)) $$('#tabliczki li').forEach(function (l) {      // z klawiatury: Tab obchodzi też rzeczy, głowa się do nich obraca, a Enter robi to samo co klik
      const b = document.createElement('button'), k = l.dataset.rzecz; b.type = 'button'; b.className = 'rzecz'; b.dataset.rzecz = k; b.textContent = $('b', k === 'rama' && sala('wierzba') || l).textContent;
      b.addEventListener('focus', function () { if (!wraca && b.matches(':focus-visible')) S().spojrz(k); }); b.addEventListener('click', function () { podejdz(k); }); poleZ.appendChild(b);
    });
    (function krok() {
      if (!H.classList.contains('rozglada')) return; const kar = $('#mala').getBoundingClientRect(), nadKartka = kar.width ? kar.top - kar.height * .36 : Infinity;      // gdzie zaczyna się kaczka, która siedzi na złożonej kartce
      const f = $('.rzecz.jest', poleZ) || document.activeElement, r = f && f.dataset.rzecz && S().obrys(f.dataset.rzecz); if (r) f.style.transform = 'translate(' + Math.round(Math.max(12, Math.min(innerWidth - f.offsetWidth - 12, (r[0] + r[2] - f.offsetWidth) / 2))) + 'px,' + Math.round(Math.max(70, Math.min(innerHeight - 150, r[3] + 6))) + 'px)';
      const L = [], P = [];                       // czego nie widać, to czeka przy krawędzi ze strzałką
      zn.forEach(function (z) {
        const e = S().naEkran(z.p[0], z.p[1], z.p[2]); z.w = z.w || z.a.offsetWidth; const ok = e && e.x > z.w / 2 + 8 && e.x < innerWidth - z.w / 2 - 8 && e.y > 70 && e.y < innerHeight - (innerWidth < 861 ? 176 : 100), k = S().kierunek(z.p[0], z.p[1], z.p[2]);
        z.a.classList.toggle('w-lewo', !ok && k < 0); z.a.classList.toggle('w-prawo', !ok && k >= 0);
        if (ok) z.a.style.transform = 'translate(' + Math.round(e.x) + 'px,' + Math.round(e.y) + 'px) translate(-50%,-50%)'; else (k < 0 ? L : P).push([Math.abs(k), z.a]);
      });
      [L, P].forEach(function (T, s) { T.sort(function (a, b) { return a[0] - b[0]; }).forEach(function (t, i) { const y = Math.round(innerHeight * .3 + i * 42); t[1].style.transform = 'translate(' + (!s ? 12 : y + 44 > nadKartka ? Math.round(kar.left) - 6 : innerWidth - 12) + 'px,' + y + 'px)' + (s ? ' translate(-100%,0)' : ''); }); });      // na telefonie trzymanym poziomo kartka sięga wysoko, więc znak staje obok niej, a nie pod spodem
      requestAnimationFrame(krok);
    })();
  }
  // przedmiot pod kursorem: w pokoju i zza gazetki. Klik podchodzi do niego
  const RZECZY = {}; $$('#tabliczki li').forEach(function (l) { RZECZY[l.dataset.rzecz] = l.innerHTML; }); if (RZECZY.lampa) RZECZY.lampion0 = RZECZY.lampion1 = RZECZY.lampa;      // lampiony to też małe światła
  const ZAMIAST = { warsztat: 'naprzeciwko', praca: 'naprzeciwko', okno: 'naprzeciwko' };      // gdy sala jest w archiwum, ramy z projektami i biurko prowadzą tam, gdzie projekty są teraz
  function wskaz(e, el) {
    if (!mamSalon) return null; const wPokoju = H.classList.contains('rozglada'); if (wPokoju && S().kaczkaPod(e.clientX, e.clientY) >= 0) { el.style.cursor = 'pointer'; return 'mala-kaczka'; }
    const k = S().trafienie(e.clientX, e.clientY), z = ZAMIAST[k], ok = k && (sala(k) || RZECZY[k]) ? k : z && sala(z) ? z : null; el.style.cursor = ok ? 'pointer' : ''; if (zn) zn.forEach(function (z) { z.a.classList.toggle('jest', z.id === ok); }); const p = sala('wierzba') && $('.rzecz[data-rzecz="rama"]', poleZ); if (p) p.classList.toggle('jest', ok === 'rama'); return ok;      // złota rama to też wejście, więc podpisuje się jak inne sale
  }
  const chmurka = document.createElement('div'); chmurka.className = 'chmurka'; chmurka.setAttribute('role', 'status'); document.body.appendChild(chmurka); let chT = 0;
  function schowajTabliczke() { chmurka.classList.remove('jest'); clearTimeout(chT); }
  function tabliczka(h, k) { chmurka.innerHTML = h; przyRzeczy(k); chmurka.classList.add('jest'); clearTimeout(chT); chT = setTimeout(schowajTabliczke, 7000); }
  function przyRzeczy(k) {                       // na starcie środek zajmuje kartka, więc tabliczka staje przy swojej rzeczy, w wolnym pasie z tej samej strony: pod nią albo obok
    const o = k && H.classList.contains('z-gazetka') && mamSalon && S().obrys(k), c = o && $('.u-kartka').getBoundingClientRect(), lewa = o && o[0] + o[2] < c.left + c.right, a = o && !lewa ? c.right + 20 : 20, wolne = o ? (lewa ? c.left - 20 : innerWidth - 20) - a : 0, w = Math.min(wolne, 330); chmurka.classList.toggle('przy', w > 138); chmurka.removeAttribute('style'); if (w <= 138) return;
    chmurka.style.width = w + 'px'; const h = chmurka.offsetHeight, pod = o[0] < a + wolne && o[2] > a; chmurka.style.left = Math.round(Math.max(a, Math.min(a + wolne - w, (o[0] + o[2] - w) / 2))) + 'px'; chmurka.style.top = Math.round(Math.max(lewa ? 20 : 120, Math.min(innerHeight - h - 70, pod ? o[3] + 12 : (o[1] + o[3] - h) / 2))) + 'px';
  }
  function wzrost() { const p = $('.wzrost'), h = mamSalon && H.classList.contains('rozglada') ? S().wysokosc() : 1.58; p.hidden = h > 1.5 && h < 1.7 && !wzrost.kaczka; $('.zeskocz').hidden = !wzrost.kaczka || h < .3; }
  function podejdz(k, e) {
    pamiec.zapisz('umie', '1'); H.classList.add('umie');
    if (k === 'mala-kaczka') { wzrost.kaczka = true; S().oczamiKaczki(S().kaczkaPod(e.clientX, e.clientY)); tabliczka('<b>Oczami kaczki</b> <span>Tak wygląda salon z jej miejsca.</span>'); setTimeout(wzrost, 1000); return; }
    if (k === 'rama' && sala('wierzba')) k = 'wierzba';      // złota rama na kanapie wprowadza na ścianę z wierzbą
    if (k && RZECZY[k]) { if (k === 'konewka') podlej(); if (RZECZY[k] === RZECZY.lampa) zgas(!H.classList.contains('zgaszone')); if (k === 'bukiet') S().trac(); tabliczka(RZECZY[k], k); return; }
    if (k) { klik = true; location.hash = k; return; }
    schowajTabliczke(); if (H.classList.contains('rozglada') && mamSalon && !S().trafienie(e.clientX, e.clientY)) S().idzDo(e.clientX, e.clientY);      // schowana sala to nadal mebel, a nie podłoga
  }
  function podlej() { const d = new Date().toDateString(); if (pamiec.czytaj('podlane-kiedy') !== d) { pamiec.zapisz('podlane-kiedy', d); pamiec.zapisz('podlane', Math.min(4, (+pamiec.czytaj('podlane') || 0) + 1)); } }
  $('.zeskocz').addEventListener('click', function () { S().zeskocz(); setTimeout(wzrost, 800); }); $('.wstan').addEventListener('click', function () { wzrost.kaczka = false; S().wstan(); setTimeout(wzrost, 1000); });

  // łańcuszek: gaśnie światło, zostaje papierowa lampa, okno i ciemna zieleń
  const lanc = $('#lancuszek'); function zgas(tak) { H.classList.toggle('zgaszone', tak); lanc.setAttribute('aria-pressed', tak); pamiec.zapisz('swiatlo', tak ? 'nie' : 'tak'); if (mamSalon) S().swiatla(!tak); }
  lanc.addEventListener('click', function () { zgas(!H.classList.contains('zgaszone')); lanc.classList.remove('szarpniety'); void lanc.offsetWidth; lanc.classList.add('szarpniety'); }); if (pamiec.czytaj('swiatlo') === 'nie') zgas(true); if (pamiec.czytaj('umie')) H.classList.add('umie');
  $('#scena').addEventListener('pointermove', function (e) { if (H.classList.contains('z-gazetka') && e.pointerType === 'mouse') wskaz(e, e.currentTarget); });
  $('#scena').addEventListener('click', function (e) { if (H.classList.contains('z-gazetka')) podejdz(wskaz(e, e.currentTarget), e); });
  let ciag = null, start0 = null;
  pole.addEventListener('pointerdown', function (e) { if (e.target.closest('a, label, button')) return; ciag = [e.clientX, e.clientY]; start0 = ciag; pole.setPointerCapture(e.pointerId); });
  pole.addEventListener('pointermove', function (e) { if (!ciag && e.pointerType === 'mouse' && !e.target.closest('a, label, button')) wskaz(e, pole); if (!ciag || !mamSalon) return; if (start0 && Math.hypot(e.clientX - start0[0], e.clientY - start0[1]) > 60) { H.classList.add('umie'); pamiec.zapisz('umie', '1'); } S().obroc(e.clientX - ciag[0], e.clientY - ciag[1]); ciag = [e.clientX, e.clientY]; });
  ['pointerup', 'pointercancel'].forEach(function (n) { pole.addEventListener(n, function (e) { const s0 = start0; ciag = start0 = null; if (n === 'pointerup' && s0 && Math.hypot(e.clientX - s0[0], e.clientY - s0[1]) < 7) podejdz(wskaz(e, pole), e); }); });
  function px() { H.style.setProperty('--px', Math.max(2, Math.min(5, S().piksel())) + 'px'); }

  // odbitki da się przesuwać po ławie (myszką; palec przewija)
  $$('.odbitka').forEach(function (li) {
    let p = null, x = 0, y = 0; const a = $('a', li);
    li.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button || stos.ma) return; p = [e.clientX - x, e.clientY - y, 0]; });
    addEventListener('pointermove', function (e) { if (!p) return; const nx = e.clientX - p[0], ny = e.clientY - p[1]; if (!p[2] && Math.hypot(nx - x, ny - y) < 6) return; p[2] = 1; a.dataset.niesiona = '1'; x = nx; y = ny; li.style.transform = 'translate(' + x + 'px,' + y + 'px)'; li.style.zIndex = 5; });
    addEventListener('pointerup', function () { if (!p) return; const n = p[2]; p = null; if (n) { li.style.zIndex = 1; setTimeout(function () { delete a.dataset.niesiona; }, 0); } });
  });

  let klawiatura = false; ['keydown', 'pointerdown'].forEach(function (n) { addEventListener(n, function () { klawiatura = n === 'keydown'; }, true); });      // kto chodzi klawiaturą, po odłożeniu zina stoi na półce przy tym zinie
  addEventListener('hashchange', function () { trasa(); });
  addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a[href^="#"]')) klik = true; }, true);
  addEventListener('keydown', function (e) {
    if (tu && tu.id === 'co-u-mnie' && stos.ma && !H.classList.contains('film') && !okno.open && !e.ctrlKey && !e.metaKey && !e.altKey && !(e.target.closest && e.target.closest('input, textarea, [contenteditable]')) && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); zdejmij(e.key === 'ArrowRight' ? 1 : -1); return; }
    if (e.key !== 'Escape' || okno.open) return; klik = true;
    if (tu) location.hash = $('.wroc', tu).hash; else if (location.hash) location.hash = '';
  });
  let poObrocie = 0;
  addEventListener('resize', function () { const obrocony = innerWidth !== szer, m = innerWidth + 'x' + innerHeight; szer = innerWidth; clearTimeout(poObrocie); poObrocie = setTimeout(function () { if (innerWidth + 'x' + innerHeight !== m) dispatchEvent(new Event('resize')); }, 450);      // w Chrome i w aplikacjach na iPhonie prawdziwe wymiary przychodzą po cichu, chwilę po zdarzeniu (WebKit 267545)
    if (tu) { if (obrocony && tu.classList.contains('esej') && !!ks !== naKsiazke()) przeloz(); else { ustaw(tu, stacja); if (ks) ks.uloz(); } if (tu.id === 'co-u-mnie') ulozStos(); } if (mamSalon) px(); else if (H.classList.contains('bez-salonu')) kadrStaly(); });
  spokoj.addEventListener('change', function () { if (mamSalon) S().spokojnie(spokoj.matches); });
  addEventListener('beforeprint', function () { if (tu) { czytaj(null); tu.classList.remove('kotwica'); tu.classList.add('plynie'); H.classList.remove('stoi'); } }); addEventListener('afterprint', function () { if (tu) ustaw(tu, stacja); });

  function skrypt(u) { return new Promise(function (ok, zle) { const s = document.createElement('script'); s.src = BAZA + u + WERSJA; s.async = false; s.onload = ok; s.onerror = function () { zle(new Error('nie wczytano ' + u)); }; document.head.appendChild(s); }); }
  function bezSalonu() { H.classList.add('bez-salonu'); const k = $('#gazetka .u-salon'), w = sala('wierzba'); if (k && w) { k.setAttribute('href', '#wierzba'); $('b', k).textContent = $('h2', w).textContent.trim().toLowerCase(); } }      // bez 3D po salonie się nie chodzi, więc kanapa na kartce prowadzi do wierzby, która na niej stoi
  async function wlaczSalon(poCzym) {
    const pliki = ['three.min.js', 'tekstury.js', 'miniatury.js', 'salon.js'];
    if (poCzym) {                                // drzwi się otwierają: pliki tylko się pobierają. Uruchomienie salonu blokuje przeglądarkę, więc czeka, aż kartka się rozłoży
      pliki.forEach(function (u) { const l = document.createElement('link'); l.rel = 'preload'; l.as = 'script'; l.href = BAZA + u + WERSJA; document.head.appendChild(l); });
      await poCzym; await spij(900);
    }
    if (!document.createElement('canvas').getContext('webgl2')) throw new Error('brak WebGL2');
    await Promise.all(pliki.map(skrypt)); const zgaszone = H.classList.contains('zgaszone');
    await S().start($('#scena canvas'), { spokoj: spokoj.matches, podlane: +pamiec.czytaj('podlane') || 0, bukiet: JSON.parse($('#bukiet').textContent), ciemno: zgaszone, naWolno: function () { mamSalon = false; H.classList.remove('gotowy'); bezSalonu(); kadrStaly(); if (tu) ustaw(tu, stacja); }, zrzut: /[?&]zrzut/.test(location.search),
      naUtrate: function () { mamSalon = false; H.classList.remove('gotowy'); kadrStaly(); if (tu) ustaw(tu, stacja); },
      naPowrot: function () { mamSalon = true; H.classList.add('gotowy'); S().idz(stacja, { skok: true }); if (stacja === 'wejscie') { S().chodz(true); znaki(); } if (tu) ustaw(tu, stacja); } });
    mamSalon = true; if (H.classList.contains('zgaszone') !== zgaszone) S().swiatla(zgaszone); px(); S().naZmiane(function () { if (tu) ustaw(tu, stacja); });
  }
  // drzwi: widać je i od razu się otwierają, krok do środka i jest strona. Salon doczytuje się w tym czasie, nic na niego nie czeka
  function naRogi(w, h, r) {                     // przekształcenie, które kładzie prostokąt w x h na cztery rogi (tabliczka jedzie razem ze skrzydłem)
    const P = [[0, 0], [w, 0], [w, h], [0, h]], A = []; P.forEach(function (p, i) { const x = p[0], y = p[1], u = r[i][0], v = r[i][1]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u], [0, 0, 0, x, y, 1, -v * x, -v * y, v]); });
    for (let i = 0; i < 8; i++) { let m = i; for (let k = i + 1; k < 8; k++) if (Math.abs(A[k][i]) > Math.abs(A[m][i])) m = k; const t = A[i]; A[i] = A[m]; A[m] = t; for (let k = 0; k < 8; k++) if (k !== i) { const f = A[k][i] / A[i][i]; for (let j = i; j < 9; j++) A[k][j] -= f * A[i][j]; } }
    const c = A.map(function (w1, i) { return w1[8] / w1[i]; }); return 'matrix3d(' + [c[0], c[3], 0, c[6], c[1], c[4], 0, c[7], 0, 0, 1, 0, c[2], c[5], 0, 1].map(function (v) { return v.toFixed(6); }).join() + ')';
  }
  async function wejsciePrzezDrzwi() {
    try { sessionStorage.setItem('przez-drzwi', '1'); } catch (e) { /* tryb prywatny */ }
    const D = $('#drzwi'), sc = $('.scenka', D), pas = $('.pas', D), sz = $('.szyld', D), pion = innerWidth <= innerHeight, n = pion ? 'pion' : 'poziom', R = KLATKI[n], N = R.length, zaOknem = PORA && ((KLATKI.okno || {})[n] || {})[PORA];
    const obraz = function (f) { const i = new Image(); i.src = BAZA + 'img/drzwi/' + f; return i.decode().catch(Boolean); }, a = innerWidth / innerHeight; let koniec = false, przerwij = null; const stop = function (e) { if (e.type === 'keydown' && /^(Shift|Control|Alt|Meta|Tab)$/.test(e.key)) return; koniec = true; if (przerwij) przerwij(); }; const po = 'salon-' + (a > 1.7 || pion ? n : a < 1.46 ? 'waski' : 'sredni') + PORA + '.png'; obraz(po).then(function (zle) { if (!zle) H.style.setProperty('--po-drzwiach', 'url("' + BAZA + 'img/drzwi/' + po + '")'); });      // te same progi co postawBukiet() w salon.js: bez tego bukiet przeskoczyłby, gdy salon ożywa
    let widok = null; const okno = zaOknem ? obraz('okno-' + n + PORA + '.png').then(function (zle) { if (zle) return; widok = document.createElement('div'); widok.className = 'za-oknem'; widok.style.cssText = 'left:' + zaOknem[0] + '%;top:' + zaOknem[1] + '%;width:' + zaOknem[2] + '%;height:' + zaOknem[3] + '%;background-image:url("' + BAZA + 'img/drzwi/okno-' + n + PORA + '.png")'; pas.append(widok); }) : null;      // przez otwarte drzwi widać okno w głębi pokoju: poza świętami leży na nim łatka z właściwą porą
    ['click', 'wheel', 'touchmove'].forEach(function (t) { D.addEventListener(t, stop, { passive: true }); }); addEventListener('keydown', stop);
    await Promise.race([Promise.all([obraz(n + '-tlo.png'), obraz(n + '-pas.png'), okno]), spij(1500)]);
    const HOLD = 100, OTW = 1300, KROK = 1150, start = HOLD + OTW * .62, KL = OTW / N; let w = 0, h = 0;      // tempo wejścia w milisekundach: chwila bez ruchu, otwieranie, krok do środka
    await new Promise(function (ok) {
      setTimeout(ok, 4000);                      // bezpiecznik: nikt nie utknie przed drzwiami, nawet gdy przeglądarka stoi
      przerwij = ok; let t = 0, przed = 0; (function klatka() {      // zegar liczy pokazane klatki: gdy przeglądarka się zatnie, drzwi czekają, zamiast przeskoczyć
        const teraz = performance.now(); t += przed ? Math.min(34, teraz - przed) : 0; przed = teraz; const i = Math.max(0, Math.min(N - 1, Math.floor((t - HOLD) / KL))), f = Math.max(0, Math.min(1, (t - start) / KROK)), z = 1 + Math.pow(f, 2.1) * 3.6;
        const H1 = innerHeight; w = w || sz.offsetWidth; h = h || sz.offsetHeight; pas.style.backgroundPosition = (i / (N - 1) * 100) + '% 0'; if (widok) widok.style.backgroundPosition = pas.style.backgroundPosition; if (f > 0) sc.style.transform = 'scale(' + z.toFixed(3) + ')';
        sz.style.transform = naRogi(w, h, R[i].map(function (p) { return [p[0] * H1 * z + innerWidth / 2, ((p[1] - .46) * z + .46) * H1]; })); sz.style.visibility = 'visible';      // tabliczka jedzie ze skrzydłem do końca
        if (koniec || f >= .8) ok(); if (!koniec && f < 1) requestAnimationFrame(klatka);      // ostatni kawałek kroku widać już przez przenikanie do salonu
      })();
    });
    removeEventListener('keydown', stop); H.classList.add('po-drzwiach', 'z-gazetka'); H.classList.remove('przed-drzwiami');
  }

  (async function () {                            // najpierw treść, salon wyostrza się za nią
    const id = cel(), przezDrzwi = !id && H.classList.contains('przed-drzwiami'); if (!id) { H.classList.add('stoi'); if (!przezDrzwi) H.classList.add('z-gazetka'); if (location.hash.length > 1) history.replaceState(null, '', location.pathname + location.search); }
    const wejscie = przezDrzwi ? wejsciePrzezDrzwi() : null;
    const salon = wlaczSalon(wejscie).catch(function (e) { console.warn('Salon się nie włączył, zostają nieruchome kadry.', e); bezSalonu(); });
    if (id) { await Promise.race([salon, spij(1400)]); await trasa({ pierwsza: true }); }
    if (wejscie) { await wejscie; await salon; H.classList.remove('laduje'); if (!mamSalon) { kadrStaly(); H.classList.remove('po-drzwiach'); return; } S().idz(stacja, { skok: true }); if (stacja === 'wejscie') { S().chodz(true); znaki(); } if (tu) ustaw(tu, stacja); await new Promise(requestAnimationFrame); H.classList.add('gotowy'); H.classList.remove('po-drzwiach'); px(); return; }
    await salon; H.classList.remove('laduje');
    if (!mamSalon) { kadrStaly(); if (tu) ustaw(tu, stacja); return; }
    const wchodzi = stacja === 'gazetka' && !spokoj.matches; S().idz(wchodzi ? 'prog' : stacja, { skok: true }); if (stacja === 'wejscie') { S().chodz(true); znaki(); } if (tu) { ustaw(tu, stacja); if (ks) ks.uloz(); }
    if (wchodzi) S().idz('gazetka');
    if (!spokoj.matches && stacja === 'gazetka') { for (const w of [18, 26, 40, 64, 110]) { S().wiersze(w); H.classList.add('gotowy'); await spij(w < 60 ? 120 : 90); if (stacja !== 'gazetka') break; } S().wiersze(0); px(); }
    H.classList.add('gotowy');
  })();
})();
