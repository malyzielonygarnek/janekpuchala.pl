(function () {
  'use strict';
  const T = window.THREE;
  if (!T) return;
  const W = 4.4, D = 5.6, H = 2.7;
  const ZACH = .715, OX = .4; let przesun = 0;
  const PI = Math.PI;
  const PALETA = [
    '#0c110e', '#161f19', '#21322a', '#2c4636', '#3d5e48', '#577a4e', '#7f9c58', '#b1bd78',
    '#170e09', '#28180f', '#3c2415', '#55321b', '#734624', '#935f31', '#b17d45', '#c99a60', '#dcb67e', '#ecd2a2', '#f6e6c4', '#fdf6e2',
    '#4a180f', '#762814', '#a03d1b', '#c65a28', '#e38140', '#f2aa62',
    '#a87a22', '#d9aa38', '#f7d65f',
    '#10172b', '#1d3157', '#2b569c', '#5688c4', '#9dbfd6',
    '#34342f', '#5f5b52', '#918b7d', '#c8c1b0',
    '#e58a9d', '#5fb9cf', '#8fd0e0', '#8b2430', '#d04a3c',
    '#b02e78',
  ];
  function losuj(z) { let s = z >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function kolor(h) { return new T.Color(h).convertSRGBToLinear(); }
  function M(x, y, z, ry, rx, rz, sx, sy, sz) {
    const m = new T.Matrix4();
    m.compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx || 0, ry || 0, rz || 0, 'YXZ')),
      new T.Vector3(sx || 1, sy || sx || 1, sz || sx || 1));
    return m;
  }
  const wiadra = {}; let rosnie = '';
  function dodaj(mat, geo, hex, m, o) {
    o = o || {}; if (rosnie && !o.grupa) o = Object.assign({}, o, { grupa: rosnie });
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    if (m) g.applyMatrix4(m);
    const k = (o.grupa || '') + '|' + mat;
    const w = wiadra[k] || (wiadra[k] = { mat: mat, grupa: o.grupa || '', p: [], n: [], u: [], c: [] });
    const p = g.attributes.position.array, n = g.attributes.normal.array, u = g.attributes.uv ? g.attributes.uv.array : null;
    const c = hex && hex.isColor ? hex : kolor(hex || '#ffffff');
    for (let i = 0, j = 0; i < p.length; i += 3, j += 2) {
      w.p.push(p[i] + przesun, p[i + 1], p[i + 2]); w.n.push(n[i], n[i + 1], n[i + 2]);
      if (o.uv) {
        const ax = Math.abs(n[i]), ay = Math.abs(n[i + 1]), az = Math.abs(n[i + 2]);
        let a, b;
        if (ay >= ax && ay >= az) { a = p[i]; b = p[i + 2]; } else if (ax >= az) { a = p[i + 2]; b = p[i + 1]; } else { a = p[i]; b = p[i + 1]; }
        if (o.obrot) { const t = a; a = b; b = t; }
        w.u.push(a / o.uv, b / o.uv);
      } else w.u.push(u ? u[j] : 0, u ? u[j + 1] : 0);
      const v = o.jas ? o.jas : o.cien ? 1 - o.cien * (1 - Math.min(1, Math.max(0, (p[i + 1] - o.y0) / (o.y1 - o.y0)))) : 1;
      w.c.push(c.r * v, c.g * v, c.b * v);
    }
  }
  function pud(mat, hex, x0, x1, y0, y1, z0, z1, o) {
    dodaj(mat, new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), hex, M((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), o);
  }
  function wal(mat, hex, x, y0, y1, z, r0, r1, seg, o) {
    dodaj(mat, new T.CylinderGeometry(r1, r0, y1 - y0, seg || 8), hex, M(x, (y0 + y1) / 2, z), o);
  }
  function pret(mat, hex, a, b, r, o) {
    const A = new T.Vector3(a[0], a[1], a[2]), B = new T.Vector3(b[0], b[1], b[2]);
    const d = B.clone().sub(A), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize());
    const m = new T.Matrix4().compose(A.add(B).multiplyScalar(.5), q, new T.Vector3(1, 1, 1));
    dodaj(mat, new T.CylinderGeometry(r, r, d.length(), 6), hex, m, o);
  }
  function poduszka(w, h, d, r, s) {
    const g = new T.BoxGeometry(w, h, d, s || 5, s || 5, s || 5), p = g.attributes.position, n = g.attributes.normal;
    const v = new T.Vector3(), c = new T.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      c.set(T.MathUtils.clamp(v.x, -w / 2 + r, w / 2 - r), T.MathUtils.clamp(v.y, -h / 2 + r, h / 2 - r), T.MathUtils.clamp(v.z, -d / 2 + r, d / 2 - r));
      v.sub(c); if (v.lengthSq() < 1e-9) v.fromBufferAttribute(n, i); v.normalize();
      n.setXYZ(i, v.x, v.y, v.z); p.setXYZ(i, c.x + v.x * r, c.y + v.y * r, c.z + v.z * r);
    }
    return g;
  }
  function plotno(w, h, rys, powt) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    rys(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c);
    t.encoding = T.sRGBEncoding; t.magFilter = T.NearestFilter; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4;
    if (powt) t.wrapS = t.wrapT = T.RepeatWrapping;
    return t;
  }
  function piksele(w, h, f) {
    return plotno(w, h, function (g) {
      const im = g.createImageData(w, h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const c = f(x, y), i = (y * w + x) * 4;
        im.data[i] = c[0]; im.data[i + 1] = c[1]; im.data[i + 2] = c[2]; im.data[i + 3] = 255;
      }
      g.putImageData(im, 0, 0);
    }, true);
  }
  function hasz(a, b) { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); }
  function mieszaj(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function tekParkiet() {
    const kol = 4, N = 8;
    return piksele(256, 256, function (x, y) {
      const u = x / 256 * kol, c = Math.floor(u), f = u - c;
      const t = ((y / 256 * N + (c % 2 ? f : 1 - f) * 1.0) % N + N) % N, i = Math.floor(t), g = t - i;
      const h = hasz(i + 1, c + 3), z = hasz(Math.floor(x / 3), y >> 3) * .10;
      let k = mieszaj([122, 74, 38], [172, 112, 62], h * .75 + z);
      if (g < .07 || f < .02 || f > .98) k = [70, 40, 20];
      return k;
    });
  }
  function tekSztruks() {
    return piksele(64, 8, function (x) {
      const s = .5 + .5 * Math.cos(x / 64 * 2 * PI * 8);
      return mieszaj([148, 58, 26], [226, 112, 54], s);
    });
  }
  function tekSloje(a, b, gest) {
    return piksele(256, 256, function (x, y) {
      const f = Math.sin(y / 256 * 2 * PI * gest + Math.sin(x / 256 * 2 * PI) * 1.6 + 1.2 * Math.sin(y / 256 * 2 * PI * 3));
      const s = .5 + .5 * f, z = hasz(y, x >> 5) * .35;
      return mieszaj(a, b, Math.min(1, s * .65 + z));
    });
  }
  function tekTkanina(a, b) {
    return piksele(32, 32, function (x, y) { return mieszaj(a, b, ((x + y) % 4 < 2 ? .25 : .6) + hasz(x, y) * .3); });
  }
  function tekLustro() {
    return plotno(48, 48, function (g, w, h) {
      const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#6f8f98'); gr.addColorStop(.5, '#b9c4b8'); gr.addColorStop(1, '#4a6470'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = '#3a2c26'; g.fillRect(27, 20, 14, 28); g.fillStyle = '#8a6a4a'; g.fillRect(0, 36, 48, 12); g.fillStyle = '#f6e6c4'; g.beginPath(); g.arc(17, 24, 5, 0, 7); g.fill();
      g.fillStyle = 'rgba(253,246,226,.75)'; g.beginPath(); g.moveTo(6, 30); g.lineTo(30, 2); g.lineTo(37, 2); g.lineTo(6, 38); g.fill();
    });
  }
  function tekNumer() {
    return plotno(96, 64, function (g, w, h) {
      g.fillStyle = '#fbf8f0'; g.fillRect(0, 0, w, h); g.fillStyle = '#d04a3c'; g.fillRect(9, 6, 8, 6); g.fillStyle = '#5f5b52'; g.fillRect(21, 7, 44, 4); for (let i = 0; i < 5; i++) g.fillRect(8 + i * 17, 56, 11, 3);
      g.strokeStyle = '#33317a'; g.lineWidth = 6.5; g.lineJoin = g.lineCap = 'round'; g.beginPath();
      g.moveTo(10, 25); g.lineTo(16, 20); g.lineTo(16, 48);
      g.moveTo(40, 21); g.quadraticCurveTo(28, 26, 28, 40); g.ellipse(35, 40, 7, 8, 0, PI, PI * 3);
      g.moveTo(63, 27); g.ellipse(57, 27, 6, 6.5, 0, 0, PI * 2); g.moveTo(64.5, 41); g.ellipse(57, 41, 7.5, 7.5, 0, 0, PI * 2);
      g.moveTo(88, 29); g.ellipse(81, 28, 7, 8, 0, 0, PI * 2); g.moveTo(88, 29); g.quadraticCurveTo(88, 43, 77, 48); g.stroke();
      g.fillStyle = '#b8b2a4'; [[4, 4], [92, 4], [4, 60], [92, 60]].forEach(function (p) { g.fillRect(p[0] - 1.5, p[1] - 1.5, 3, 3); });
    });
  }
  function tekDeska() {
    const S = [[.34, .1], [.7, .24], [.24, .4], [.62, .56], [.3, .72], [.74, .88]];
    return piksele(64, 160, function (x, y) {
      let u = x / 64, v = 1 - y / 160, k = 0; S.forEach(function (s) { const d = Math.hypot((u - s[0]) * 1.1, (v - s[1]) * 2.6); u += .09 * Math.exp(-d * 8) * (u > s[0] ? 1 : -1); k = Math.max(k, d < .05 ? 1 : d < .12 ? .5 : 0); });
      const e = x < 2 || x > 61 || y < 2 ? .8 : 1; return mieszaj(mieszaj([214, 160, 98], [252, 226, 176], .5 + .5 * Math.sin(u * 30 + Math.sin(v * 7) * 1.4)), [104, 58, 28], k).map(function (c) { return c * e; });
    });
  }
  const NAPISY = {}; function napis(id, w, h, rys) { NAPISY[id] = plotno(w, h, rys); return 'napis:' + id; }
  function nazwaSali(id, zapas) { const h = document.querySelector('#' + id + ' h2'); return (h && h.textContent.trim() || zapas).toUpperCase(); }
  const SZKIC = !!window.SZKIC && !window.SZKIC.dokladka;
  function tekPapier() { return piksele(16, 16, function (x, y) { const z = hasz(x, y) * 14; return [252 - z, 244 - z, 224 - z]; }); }
  function tekNoc() {
    return plotno(256, 192, function (g, w, h) {
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#0f1730'); gr.addColorStop(.6, '#1c2c52'); gr.addColorStop(1, '#2b3f63');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      const r = losuj(11);
      [[8, 62, 74, '#121a2c'], [92, 34, 58, '#172238'], [162, 74, 86, '#111829']].forEach(function (b) {
        g.fillStyle = b[3]; g.fillRect(b[0], b[1], b[2], h);
        for (let y = b[1] + 8; y < h - 40; y += 13) for (let x = b[0] + 6; x < b[0] + b[2] - 8; x += 12) {
          const q = r(); if (q < .36) { g.fillStyle = q < .2 ? '#f2b45e' : (q < .29 ? '#f7dc9a' : '#5b8fd0'); g.fillRect(x, y, 6, 7); }
        }
      });
      g.fillStyle = '#0b120f';
      for (let i = 0; i < 46; i++) { const x = r() * w, y = h - 34 + r() * 26; g.beginPath(); g.arc(x, y, 9 + r() * 13, 0, 7); g.fill(); }
    });
  }
  function lisc(mat, hex, x, y, z, ry, rx, dl, sz, zal) { dodaj(mat, listek(dl, sz, zal), hex, M(x, y, z, ry, rx)); }
  function listek(dl, sz, zal) {
    const g = new T.BufferGeometry(), f = (zal === undefined ? .25 : zal) * sz, p = [], K = [[0, 0], [.16, .74], [.42, 1], [.74, .66], [1, 0]];
    for (let s = -1; s < 2; s += 2) for (let i = 0; i < 4; i++) {
      const a = K[i], b = K[i + 1], w = function (k) { return [s * k[1] * sz / 2, f * k[1], k[0] * dl]; }, c = function (k) { return [0, -dl * .1 * k[0] * k[0], k[0] * dl]; };
      const A = w(a), B = w(b), Ca = c(a), Cb = c(b); A[1] += Ca[1]; B[1] += Cb[1];
      if (s < 0) p.push(...Ca, ...A, ...B, ...Ca, ...B, ...Cb); else p.push(...Ca, ...B, ...A, ...Ca, ...Cb, ...B);
    }
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g;
  }
  const ZIEL = ['#4d7a3e', '#5f8d47', '#3c6738', '#77a254'];
  function doniczka(hex, x, y, z, r, h) { wal('kolor', hex, x, y, y + h, z, r * .78, r, 10); wal('kolor', '#2a1b12', x, y + h - .012, y + h + .002, z, r * .9, r * .9, 10); }
  function aloes(x, y, z, sk, n, ziarno) {
    const r = losuj(ziarno);
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), a = i * 2.4 + r() * .3, nach = -1.35 + t * 1.0, dl = sk * (.42 + .2 * Math.sin(t * PI) + r() * .06), sz = sk * .125, p = [x + Math.sin(a) * .012, y, z + Math.cos(a) * .012], m = M(p[0], p[1], p[2], a, nach), K = [[0, 1], [.35, .8], [.7, .42], [1, 0]], w = [];
      for (let j = 0; j < 3; j++) { const A = K[j], B = K[j + 1], q = function (k, s) { return [s * k[1] * sz / 2, k[1] * sz * (s ? .3 : 0) + dl * .16 * k[0] * k[0], k[0] * dl]; }, d = function (k) { return [0, q(k, 0)[1] - k[1] * sz * .35, k[0] * dl]; }; [-1, 1].forEach(function (s) { w.push(...q(A, 0), ...q(A, s), ...q(B, s), ...q(A, 0), ...q(B, s), ...q(B, 0), ...d(A), ...q(A, s), ...q(B, s), ...d(A), ...q(B, s), ...d(B)); if (j) dodaj('kolor', new T.BoxGeometry(.006, .006, .006), '#ecd2a2', m.clone().multiply(M(...q(A, s)))); }); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(w, 3)); g.computeVertexNormals(); dodaj('lisc', g, ['#6f9a6a', '#4f7f5a', '#86ac78'][i % 3], m);
    }
  }
  function wPudle(q, G, m) { if (G) { q[0] = Math.max(G[0] + m, Math.min(G[1] - m, q[0])); q[2] = Math.max(G[2] + m, Math.min(G[3] - m, q[2])); } return q; }
  function zamia(x, y, z, sk, n, ziarno, G) {
    const r = losuj(ziarno);
    for (let i = 0; i < n; i++) {
      const a = i / n * 2 * PI + r(), dl = sk * (.75 + r() * .5), wyg = .35 + r() * .5; let p = null;
      for (let j = 0; j <= 9; j++) {
        const t = j / 9, o = Math.sin(t * PI / 2 * wyg * 1.6) * dl * .62, q = [x + Math.sin(a) * o, y + t * dl * (1 - .25 * t * wyg), z + Math.cos(a) * o]; wPudle(q, G, (.1 * sk + .02) * Math.min(1, t * 3));
        if (p) pret('kolor', '#5c7a3c', p, q, .006 * sk + .002);
        if (j > 1) for (let s = -1; s < 2; s += 2) lisc('lisc', ZIEL[(i + j) % 4], q[0], q[1], q[2], a + s * 1.15, -.35 + r() * .2, .13 * sk + .03, .055 * sk + .015);
        p = q;
      }
    }
  }
  function sansewieria(x, y, z, sk, n, ziarno, G) {
    const r = losuj(ziarno);
    for (let i = 0; i < n; i++) {
      const a = r() * 2 * PI, q = r() * .05 * sk, x0 = x + Math.sin(a) * q, z0 = z + Math.cos(a) * q; let k = .1 + r() * .24; const dl = sk * (.6 + r() * .5);
      if (G) { const c = wPudle([x0 + Math.sin(a) * dl * k, 0, z0 + Math.cos(a) * dl * k], G, .02); k = Math.min(k, Math.max(0, (c[0] - x0) * Math.sin(a) + (c[2] - z0) * Math.cos(a)) / dl); }
      lisc('lisc', i % 3 ? '#4f7746' : '#9aac5c', x0, y, z0, a, -PI / 2 + k, dl, .055 * sk + .02, .5);
    }
  }
  function sercowe(x, y, z, sk, n, ziarno, G) {
    const r = losuj(ziarno);
    for (let i = 0; i < n; i++) {
      const a = i * 2.4 + r() * .6, w = sk * (.35 + r() * .75), o = sk * (.12 + r() * .34), q = [x + Math.sin(a) * o, y + w, z + Math.cos(a) * o], k = Math.min(.042, .1 * sk) * (.35 + .65 * (i * .618 % 1)), d = [x + Math.sin(a) * k, y - .012, z + Math.cos(a) * k]; wPudle(q, G, .2 * sk);
      const s = [d[0] + (q[0] - d[0]) * .3, d[1] + w * .58, d[2] + (q[2] - d[2]) * .3]; pret('kolor', '#587a3f', d, s, .004 * sk + .002); pret('kolor', '#587a3f', s, q, .0035 * sk + .002);
      lisc('lisc', ZIEL[i % 4], q[0], q[1], q[2], a, .35 + r() * .5, .2 * sk, .17 * sk, .12);
    }
  }
  function zwis(P, ziarno, barwy, sz, ry, od, co) {
    const r = losuj(ziarno), K = new T.CatmullRomCurve3(P.map(function (q) { return new T.Vector3(q[0], q[1], q[2]); }), false, 'centripetal'), N = Math.ceil(K.getLength() / .045); let p = null, nr = 0;
    for (let i = 0; i <= N; i++) {
      const q = K.getPointAt(i / N), v = q.toArray(); if (p) pret('kolor', '#5d7b40', p, v, .0036); p = v; if (i % (co || 2) || i / N < (od || 0)) continue;
      const s = (nr++ % 2 ? 1 : -1) * (.55 + r() * .5), d = sz * (.85 + r() * .4) * (i === N ? .7 : 1), m = M(v[0], v[1], v[2], ry, PI / 2 - .32 - r() * .2).multiply(M(0, 0, 0, s)); dodaj('lisc', listek(d, d * .82, .15), barwy[nr % barwy.length], m);
    }
  }
  const GB = { grupa: 'bukiet' }, w3 = function (x, y, z) { return new T.Vector3(x, y, z); }, GORA = w3(0, 1, 0);
  function barwa(h, j) { const c = kolor(h), f = Math.min(1, 3 * Math.max(0, c.b - c.g) / Math.max(c.r, c.b, .001)); j = (j || 1) * 1.3; return c.setRGB(c.r * j, c.g * j, c.b * j * (1 + 2.4 * f)); }
  function bryla(c, p, m) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); dodaj('kwiat', g, c, m, GB); }
  function wieniec(m, c, n, a, b, sz, P, obr, r) {
    const p = [];
    for (let i = 0; i < n; i++) {
      const k = (i + obr + (r() - .5) * .3) / n * 2 * PI, s = Math.sin(k), o = Math.cos(k), d = (b - a) * (.92 + r() * .14), h = (r() - .5) * .004;
      const q = function (e, w) { const R = a + d * e[0]; w *= e[1] * sz / 2; return [s * R + o * w, e[2] + h * e[0], o * R - s * w]; };
      for (let j = 1; j < P.length; j++) { const A = q(P[j - 1], -1), B = q(P[j - 1], 1), C = q(P[j], 1), E = q(P[j], -1); p.push(...A, ...B, ...C, ...A, ...C, ...E); }
    }
    bryla(c, p, m);
  }
  function falbana(m, c, n, R, h0, h1, obr, r) {
    const p = [], E = []; for (let i = 0; i < n * 2; i++) { const k = (i + obr) / n * PI, q = R * (i % 2 ? .95 + r() * .12 : .7 + r() * .14); E.push([Math.sin(k) * q, h1 + ((i % 2 ? .1 : -.14) + (r() - .5) * .16) * R, Math.cos(k) * q]); }
    E.forEach(function (e, i) { p.push(0, h0, 0, ...e, ...E[(i + 1) % E.length]); }); bryla(c, p, m);
  }
  const KULKA = Array.from(new T.IcosahedronGeometry(1, 0).attributes.position.array), ZIARNKO = Array.from(new T.OctahedronGeometry(1, 0).attributes.position.array);
  function kulki(m, c, L) {
    const p = []; L.forEach(function (q) { const K = q[3] < .0056 ? ZIARNKO : KULKA; for (let i = 0; i < K.length; i += 3) p.push(q[0] + K[i] * q[3], q[1] + K[i + 1] * q[3] * (q[4] || 1), q[2] + K[i + 2] * q[3]); }); bryla(c, p, m);
  }
  function guz(m, c, r, h, y) { dodaj('kwiat', new T.IcosahedronGeometry(1, 1), c, m.clone().multiply(M(0, y || 0, 0, 0, 0, 0, r, h, r)), GB); }
  function luk(A, B, C) { return function (t) { const u = 1 - t; return A.clone().multiplyScalar(u * u).addScaledVector(B, 2 * u * t).addScaledVector(C, t * t); }; }
  function lodyga(c, L, g, g1) {
    const p = [], S = []; for (let i = 0; i <= 6; i++) { const q = L(i / 6), w = g + ((g1 || g) - g) * i / 6; S.push([0, 1, 2].map(function (j) { return [q.x + Math.sin(j * 2.094) * w, q.y, q.z + Math.cos(j * 2.094) * w]; })); }
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const A = S[i][j], B = S[i][(j + 1) % 3], C = S[i + 1][(j + 1) % 3], E = S[i + 1][j]; p.push(...A, ...B, ...C, ...A, ...C, ...E); }
    bryla(c, p);
  }
  function ku(q, d, obr, sk) { const m = new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(GORA, d.clone().normalize())).multiply(M(0, 0, 0, obr || 0, 0, 0, sk || 1)); m.elements[12] = q.x; m.elements[13] = q.y; m.elements[14] = q.z; return m; }
  function odnoga(q, d, c, dl, sz, zal) { const m = new T.Matrix4().lookAt(d, w3(0, 0, 0), GORA); m.setPosition(q); dodaj('kwiat', listek(dl, sz, zal), c, m, GB); }
  function pary(L, r, ile, od, do_, c, dl, sz, wGore) {
    for (let i = 0; i < ile; i++) { const t = od + (do_ - od) * i / Math.max(1, ile - 1), q = L(t), a = i * 1.57 + r(); for (let s = 0; s < 2; s++) { const k = a + s * PI; odnoga(q, w3(Math.sin(k), wGore + r() * .3, Math.cos(k)), barwa(c, .85 + r() * .35), dl * (.8 + r() * .4), sz, .2); } }
  }
  const KWIATY = {
    gerbera: { r: .052, w: .82, s: .95, p: .8, lod: '#8fae62', g: .0042, gl: function (m, k, s, r) {
      wieniec(m, barwa(k[0], .5), 15, .01, .05, .019, [[0, .5, -.003], [.5, 1, 0], [1, .5, -.004]], .5, r); wieniec(m, barwa(k[0], .9), 15, .01, .058, .0165, [[0, .45, 0], [.5, 1, .004], [.88, .85, .001], [1, .3, -.003]], 0, r); wieniec(m, barwa(k[0], .58), 13, .01, .034, .0165, [[0, .5, .004], [1, .8, .007]], 0, r); wieniec(m, barwa(k[0], 1.08), 13, .01, .044, .0145, [[0, .45, .006], [.55, 1, .011], [1, .35, .01]], .5, r);
      wieniec(m, barwa(k[1]), 12, .006, .024, .009, [[0, .7, .01], [1, .6, .015]], 0, r); guz(m, barwa(s), .015, .008, .013); guz(m, barwa(s, .5), .007, .004, .02); } },
    gozdzik: { r: .031, w: .8, s: .95, p: .45, lod: '#7d9a78', g: .0032, gl: function (m, k, s, r, L) {
      dodaj('kwiat', new T.CylinderGeometry(.011, .006, .028, 6), barwa('#7d9a68'), m.clone().multiply(M(0, -.012, 0)), GB);
      falbana(m, barwa(k[0], .9), 9, .034, 0, .004, 0, r); falbana(m, barwa(k[0], .45), 8, .029, .003, .011, .5, r); falbana(m, barwa(k[1]), 8, .029, .007, .018, .2, r); falbana(m, barwa(k[0], .5), 7, .021, .01, .023, .6, r); falbana(m, barwa(k[0]), 6, .02, .013, .029, 0, r); falbana(m, barwa(k[1], .95), 4, .011, .018, .035, .7, r); pary(L, r, 3, .3, .8, '#86a37e', .06, .008, .7); } },
    gipsowka: { r: .05, w: .86, s: .85, p: .2, miekki: .55, lod: '#7f9c58', g: .0024, gl: function (m, k, s, r) {
      const P = []; for (let i = 0; i < 34; i++) { const a = r() * 2 * PI, q = Math.sqrt(r()) * .062; P.push([Math.sin(a) * q, .012 + r() * .05 * (1 - q * q * 160), Math.cos(a) * q, .0062 + r() * .0032]); }
      const G = []; for (let i = 0; i < 9; i++) { const e = P[i * 3]; G.push(0, -.055, 0, e[0] - .0016, e[1], e[2], e[0] + .0016, e[1], e[2] + .001); } bryla(barwa('#7f9c58'), G, m); kulki(m, barwa(k[0], 1.12), P.slice(0, 22)); kulki(m, barwa(k[1], .92), P.slice(22)); } },
    roza: { r: .034, w: .8, s: .9, p: .55, lod: '#577a4e', g: .0036, gl: function (m, k, s, r, L) {
      wieniec(m, barwa('#577a4e'), 5, .003, .024, .009, [[0, 1, -.001], [1, .1, -.008]], 0, r); wieniec(m, barwa(k[1]), 5, .006, .037, .04, [[0, .5, 0], [.5, 1, .006], [.88, 1.02, .019], [1, .72, .02]], 0, r);
      wieniec(m, barwa(k[0]), 5, .005, .028, .036, [[0, .5, .002], [.5, 1, .016], [.9, .95, .032], [1, .7, .034]], .5, r); wieniec(m, barwa(k[0], .78), 4, .004, .018, .026, [[0, .6, .004], [.6, 1, .026], [1, .8, .041]], .2, r); guz(m, barwa(k[0], .55), .011, .014, .029); pary(L, r, 3, .35, .85, '#3f6a42', .05, .032, .35); } },
    tulipan: { r: .032, w: .84, s: .85, p: .12, lod: '#9db978', g: .0042, gl: function (m, k, s, r, L) {
      const P = [[0, .35, 0], [.8, 1, .013], [1, 1, .03], [.86, .74, .05], [.62, .1, .064]]; wieniec(m, barwa(k[0], .86), 3, .002, .025, .044, P, .5, r); wieniec(m, barwa(k[0]), 3, .002, .028, .044, P, 0, r); wieniec(m, barwa(k[1]), 3, .024, .0285, .016, [[0, .4, .02], [.6, 1, .038], [0, .2, .061]], 0, r);
      for (let i = 0; i < 2; i++) { const a = r() * 6.28; odnoga(L(.12 + i * .1), w3(Math.sin(a), 1.5 + r(), Math.cos(a)), barwa(i ? '#6f9468' : '#7fa27a'), .19 + r() * .05, .036, .3); } } },
    piwonia: { r: .056, w: .74, s: .9, p: .6, lod: '#577a4e', g: .0042, gl: function (m, k, s, r, L) {
      wieniec(m, barwa(k[0], .8), 7, .008, .062, .05, [[0, .4, -.002], [.5, 1, .002], [.85, 1, .013], [1, .6, .018]], 0, r); wieniec(m, barwa(k[0]), 7, .008, .053, .046, [[0, .4, .002], [.5, 1, .014], [.85, 1, .031], [1, .6, .035]], .5, r);
      falbana(m, barwa(k[0], .9), 9, .043, .008, .036, 0, r); falbana(m, barwa(k[1]), 8, .034, .018, .047, .5, r); falbana(m, barwa(k[1], 1.12), 6, .022, .03, .056, .3, r); falbana(m, barwa(k[0], .86), 4, .011, .04, .061, 0, r); pary(L, r, 3, .4, .9, '#3f6a42', .085, .03, .3); } },
    slonecznik: { r: .1, w: .92, s: .9, p: 1, lod: '#7f9c58', g: .006, gl: function (m, k, s, r, L) {
      wieniec(m, barwa(k[0], .8), 17, .034, .094, .025, [[0, .7, -.002], [.45, 1, .002], [1, .06, -.006]], .5, r); wieniec(m, barwa(k[0]), 17, .034, .085, .024, [[0, .7, .004], [.45, 1, .01], [1, .06, .006]], 0, r);
      guz(m, barwa(s), .043, .013, .006); guz(m, barwa(s, 1.9), .027, .009, .013); guz(m, barwa('#577a4e', .8), .012, .006, .019); pary(L, r, 2, .3, .5, '#4d7a3e', .12, .09, .1); } },
    chryzantema: { r: .046, w: .74, s: .95, p: .6, lod: '#577a4e', g: .0038, gl: function (m, k, s, r, L) {
      [[19, .049, -.003, -.008], [16, .042, .004, .002], [13, .032, .01, .012], [9, .021, .015, .02]].forEach(function (q, i) { wieniec(m, barwa(i % 2 ? k[1] : k[0], i ? 1 : .82), q[0], .005, q[1], .0115, [[0, .6, q[2]], [.6, 1, q[2] + .004], [1, .45, q[3]]], i * .5, r); }); guz(m, barwa(s), .008, .006, .021); pary(L, r, 3, .4, .85, '#4a7046', .055, .034, .4); } },
    santini: { r: .05, w: .74, s: 1.12, p: .4, lod: '#577a4e', g: .003, gl: function (m, k, s, r, L) {
      const n = 5; for (let i = 0; i < n + 1; i++) {
        const a = i * 1.2566 + r() * .5, o = i === n ? 0 : .03 + r() * .008, q = w3(Math.sin(a) * o, (i === n ? .026 : .006) + r() * .014, Math.cos(a) * o), g = m.clone().multiply(ku(q, w3(q.x * 16, 1, q.z * 16), r() * 6, 1));
        bryla(barwa('#6b8b52'), [0, -.045, 0, q.x - .0015, q.y, q.z, q.x + .0015, q.y, q.z + .001], m); wieniec(g, barwa(k[0], .45), 9, .003, .02, .012, [[0, .6, -.001], [1, .9, -.002]], .5, r); wieniec(g, barwa(k[0]), 11, .003, .02, .0088, [[0, .6, .001], [.6, 1, .004], [1, .7, .001]], 0, r); wieniec(g, barwa(k[1]), 11, .0165, .023, .0085, [[0, .8, .003], [1, .5, .0005]], 0, r); wieniec(g, barwa(k[0], .62), 7, .002, .0125, .009, [[0, .7, .005], [1, .8, .0095]], .5, r); guz(g, barwa(s), .0052, .004, .009);
      }
      pary(L, r, 4, .35, .85, '#41684a', .045, .03, .45); } },
    dziurawiec: { r: .04, w: .95, s: .95, p: .15, lod: '#734624', g: .003, gl: function (m, k, s, r, L) {
      const J = [], Z = [], G = []; [[0, .03, 0], [.03, .012, .012], [-.026, .016, .016], [.004, .008, -.03]].forEach(function (g) { G.push(0, -.05, 0, g[0] - .002, g[1], g[2], g[0] + .002, g[1], g[2] + .001); for (let i = 0; i < 4; i++) { const a = i * 1.6 + r(), o = i ? .012 : 0; J.push([g[0] + Math.sin(a) * o, g[1] + (i ? .004 + r() * .008 : .016), g[2] + Math.cos(a) * o, .0082, 1.25]); Z.push([g[0] + Math.sin(a) * o, g[1] - .006, g[2] + Math.cos(a) * o, .0055, .6]); } });
      bryla(barwa('#734624'), G, m); kulki(m, barwa('#7f9c58'), Z); kulki(m, barwa(k[0]), J); kulki(m, barwa(k[1], 1.3), J.map(function (j) { return [j[0] - .002, j[1] + .004, j[2] + .004, .0034]; })); pary(L, r, 3, .5, .95, '#4d7a3e', .056, .032, .35); } },
    eukaliptus: { r: .03, w: .92, s: 1.25, p: 0, rola: 'boki', lod: '#8a7a5c', g: .003, gl: function (m, k, s, r, L) {
      for (let i = 0; i < 9; i++) { const t = .3 + i * .083, q = L(Math.min(1, t)), sk = .024 * (1.15 - t * .55), a = i * 1.9; for (let j = 0; j < 2; j++) { const b = a + j * PI, d = w3(Math.sin(b), .25, Math.cos(b)), e = q.clone().addScaledVector(d, sk * .9); dodaj('kwiat', new T.CircleGeometry(sk, 7), barwa(k[j], .85 + r() * .3), ku(e, w3(d.x * .5 + (r() - .5), .9, d.z * .5 + .8)).multiply(M(0, 0, 0, 0, -PI / 2)), GB); } } } },
    trawa: { r: .03, w: 1.2, s: .95, p: 0, rola: 'tyl', lod: '#9db35c', g: .0022, gl: function (m, k, s, r, L, i) {
      if (i % 3 === 2) { const q = L(.4), d = L(1).sub(q); odnoga(q, d.normalize(), barwa(k[0], .8), .24, .013, .2); return; }
      const P = []; for (let j = 0; j < 22; j++) { const t = .62 + j / 22 * .42, q = L(t), a = j * 2.4, o = i % 3 ? .004 : .011 * (1.1 - (t - .62) * 1.6); P.push([q.x + Math.sin(a) * o, q.y, q.z + Math.cos(a) * o, i % 3 ? .0062 * (1.25 - Math.abs(t - .83) * 3) : .0046, i % 3 ? 1.9 : 1]); } kulki(null, barwa(k[0]), P.filter(function (q, j) { return j % 2; })); kulki(null, barwa(k[1]), P.filter(function (q, j) { return !(j % 2); })); } },
    bazie: { r: .036, w: 1.42, s: .8, p: 0, rola: 'tyl', lod: '#6b3f20', g: .0034, gl: function (m, k, s, r, L) {
      const P = [], C = []; for (let j = 0; j < 12; j++) { const t = .34 + j * .058, q = L(t), a = j * 2.5, x = q.x + Math.sin(a) * .008, z = q.z + Math.cos(a) * .008; P.push([x, q.y + .012, z, .0078, 1.9]); C.push([x, q.y - .002, z, .006, 1]); } kulki(null, barwa(s), C); kulki(null, barwa(k[0]), P); kulki(null, barwa(k[1], 1.2), P.map(function (q) { return [q[0] - .002, q[1] + .004, q[2] + .003, .0045, 1.7]; })); } },
    kula: { r: .048, w: .96, s: .75, p: .1, rola: 'srodek', lod: '#7f9c58', g: .0044, gl: function (m, k, s, r) {
      guz(m, barwa(k[0], .62), .035, .034); const p = []; for (let i = 0; i < 150; i++) { const y = 1 - (i + .5) / 75, q = Math.sqrt(1 - y * y), a = i * 2.39996, d = [Math.sin(a) * q, y, Math.cos(a) * q], t = [Math.cos(a) * .0052, 0, -Math.sin(a) * .0052], R = .033, E = .043 + r() * .005; p.push(d[0] * R + t[0], d[1] * R, d[2] * R + t[2], d[0] * R - t[0], d[1] * R, d[2] * R - t[2], d[0] * E, d[1] * E + .002, d[2] * E); }
      bryla(barwa(k[1], .95), p.slice(0, 540), m); bryla(barwa(k[0]), p.slice(540), m); } },
    przetacznik: { r: .028, w: 1.22, s: .8, p: 0, rola: 'tyl', lod: '#7f9c58', g: .0028, gl: function (m, k, s, r, L) {
      const A = [], B = []; for (let j = 0; j < 30; j++) { const t = .6 + j / 30 * .42, q = L(t), a = j * 2.4, o = .0105 * (1.12 - (t - .6) * 2.1); (j % 3 ? A : B).push([q.x + Math.sin(a) * o, q.y, q.z + Math.cos(a) * o, Math.max(.0028, .0066 * (1.1 - (t - .6) * 1.6))]); } kulki(null, barwa(k[0]), A); kulki(null, barwa(k[1]), B); pary(L, r, 2, .4, .55, '#4d7a3e', .06, .014, .6); } },
  };
  const WAZONY = {
    wysoki: { P: [[0, 0], [.036, 0], [.041, .012], [.05, .1], [.053, .165], [.05, .205], [.046, .232], [.05, .24]], n: .038, a: .2, b: .33, min: .3 },
    niski: { P: [[0, 0], [.045, 0], [.062, .02], [.07, .055], [.064, .09], [.056, .108], [.06, .115]], n: .046, a: .15, b: .16, min: .02 },
    sloik: { P: [[0, 0], [.042, 0], [.045, .01], [.045, .12], [.036, .135], [.036, .152], [.039, .155]], n: .03, a: .18, b: .23, min: .2 },
    butelka: { P: [[0, 0], [.036, 0], [.039, .01], [.039, .13], [.016, .175], [.014, .23], [.017, .236]], n: .01, a: .13, b: .3, min: .35 },
  };
  function bukiet(D) {
    if (!D || !D.k) return;
    const r = losuj(65), V = WAZONY[D.w[0]] || WAZONY.wysoki, szklo = D.w[0] === 'sloik' || D.w[0] === 'butelka', Hw = V.P[V.P.length - 1][1], WZ = { grupa: 'wazon' };
    const tocz = function (P, c, a, b, n) { dodaj('kwiat', new T.LatheGeometry(P.map(function (q) { return new T.Vector2(q[0], q[1]); }), n, a, b), c, null, WZ); };
    tocz(V.P, barwa(D.w[1], .6), 0, 2 * PI, 14); tocz(V.P.slice(2, -1).map(function (q) { return [q[0] + .0012, q[1]]; }), barwa(D.w[1], szklo ? 1 : 1.35), -.75, .3, 2);
    wal('kwiat', '#0c110e', 0, Hw - .008, Hw - .006, 0, V.n, V.n, 10, WZ);
    const K = D.k.filter(function (q) { return KWIATY[q[0]]; }), rola = function (q) { return KWIATY[q[0]].rola || 'masa'; }, ile = K.filter(function (q) { return rola(q) === 'masa'; }).length;
    const KEPY = { masa: [[], [[0, .9, .3]], [[.6, .6, .42], [-.42, .72, .5]], [[.8, .62, .26], [.12, .6, .6], [-.72, .78, .1]], [[.78, .5, .28], [-.2, .5, .75], [-.66, .8, .1], [.25, .95, -.1]]][Math.min(4, ile)], tyl: ile ? [[-.42, 1, -.12], [-.06, 1, -.34], [.4, 1, -.3]] : [[0, 1, 0]], boki: [[0, .5, .1]], srodek: [[-.24, 1, .34], [.4, .9, .1], [-.5, .9, 0]] }, nr = { masa: 0, tyl: 0, boki: 0, srodek: 0 };
    const pole = K.reduce(function (x, q) { const k = KWIATY[q[0]]; return x + q[1] * k.r * k.r; }, 0), f = Math.min(1.1, Math.max(.45, Math.sqrt(pole) / Math.cbrt(V.a * V.a * V.b) * 1.06)), I = [];
    K.forEach(function (q, g) {
      const k = KWIATY[q[0]], ro = rola(q), t = KEPY[ro][nr[ro]++ % KEPY[ro].length], os = w3(t[0], t[1], t[2]).normalize(), Q = new T.Quaternion().setFromUnitVectors(GORA, os), sz = Math.sqrt(q[1] * k.r * k.r / pole) * 1.4;
      for (let i = 0; i < q[1]; i++) {
        const th = sz * Math.sqrt((i + .2) / q[1]), fi = i * 2.4 + g * 1.3, u = w3(Math.sin(th) * Math.cos(fi), Math.cos(th), Math.sin(th) * Math.sin(fi)).applyQuaternion(Q); if (ro === 'boki') u.set(ile ? (i % 2 ? 1 : -1) * (.6 + r() * .5) : (i + .5) / q[1] * 2.2 - 1.1, .5 + r() * .5, r() * .9 - .3);
        const h = { k: k, u: u, i: i, c: q[2][i % q[2].length], s: q[3] || '#d9aa38', a: V.a * f * k.s * (.9 + r() * .16), b: V.b * (.7 + .3 * f) * k.w * (.88 + r() * .2), ro: k.r * (k.miekki || .86), p: w3(0, 0, 0) }; h.dom = ro === 'boki' ? null : w3(os.x * h.a, Hw + .02 + os.y * h.b, os.z * h.a); I.push(h);
      }
    });
    const naKopule = function (h) { h.u.y = Math.max(V.min, h.u.y); h.u.normalize(); h.p.set(h.u.x * h.a, Hw + .02 + h.u.y * h.b, h.u.z * h.a); }; I.forEach(naKopule);
    for (let n = 0; n < 70; n++) {
      if (n < 50) I.forEach(function (h) { if (h.dom) h.p.lerp(h.dom, h.k.rola === 'tyl' ? .008 : .03); });
      for (let i = 0; i < I.length; i++) for (let j = i + 1; j < I.length; j++) { const A = I[i], B = I[j], d = A.p.clone().sub(B.p), o = d.length() || .001, m = A.ro + B.ro; if (o < m) { d.multiplyScalar((m - o) / o * .45); if (A.k.rola !== 'srodek') A.p.add(d); if (B.k.rola !== 'srodek') B.p.sub(d); } }
      I.forEach(function (h) { h.u.set(h.p.x / h.a, (h.p.y - Hw - .02) / h.b, h.p.z / h.a); naKopule(h); });
    }
    I.forEach(function (h) {
      const o = Math.hypot(h.u.x, h.u.z) || 1, z = V.n * .7 * Math.min(1, o * 1.6) / o, A = w3(h.u.x * z, Hw - .03, h.u.z * z), B = w3(A.x + (h.p.x - A.x) * .28, Hw + (h.p.y - Hw) * .62, A.z + (h.p.z - A.z) * .28), L = luk(A, B, h.p), d = h.p.clone().sub(B).normalize().lerp(w3(h.u.x * .8, .45, h.u.z * .5 + .75).normalize(), h.k.p);
      lodyga(barwa(h.k.lod, .55 + r() * .2), L, h.k.g, h.k.g * .8); h.k.gl(ku(h.p, d, r() * 6.28), h.c, h.s, r, L, h.i);
    });
    const szer = V.b < .2 ? 1.5 : 1; for (let i = 0; i < 8 + 12 * f * szer; i++) { const k = i * 2.4 + r(), o = (.3 + r() * .6) * szer, q = w3(Math.sin(k) * V.n * .8, Hw - .004 + r() * .05 / szer, Math.cos(k) * V.n * .8); odnoga(q, w3(Math.sin(k) * o, .55 + r() * .8, Math.cos(k) * o), barwa(['#3f6a42', '#4d7a3e', '#5f8d47', '#33553f'][i % 4], .7), (.07 + r() * .07) * (.6 + f * .5), (.026 + r() * .014) * szer, .22); }
    for (let i = 0; i < 3 && I.length > 4; i++) { const k = .5 + i * 1.3 + r() * .5, o = .085 + r() * .05, h = I[i * 2]; dodaj('kwiat', listek(.02, .013, .3), barwa(h.c[0], .8), M(Math.sin(k) * o, .003, Math.cos(k) * o, r() * 6), WZ); }
  }
  function kaczka(x, y, z, ry, sk, grupa) {
    sk = sk || 1; const o = grupa && grupa.grupa ? grupa : { grupa: grupa || '' }, m0 = M(x, y, z, ry, 0, 0, sk);
    const cz = function (r, px, py, pz, sx, sy, sz, hex) { dodaj('kolor', new T.IcosahedronGeometry(r, 1), hex, m0.clone().multiply(M(px, py, pz, 0, 0, 0, sx, sy, sz)), o); };
    cz(.03, 0, .024, -.004, 1, .82, 1.25, '#f9d24a'); cz(.02, 0, .058, .014, 1, 1, 1, '#fbdc62');
    cz(.011, 0, .055, .035, 1.1, .55, 1, '#f0852a'); cz(.013, 0, .034, -.04, .7, .7, 1, '#f9d24a');
  }
  const WYM = window.WYMIARY || {};
  function obraz(n, sciana, a, y, o) {
    o = Object.assign(sciana === 'z' ? { grupa: 'zachod' } : {}, o); const w = (o.w || (WYM[n] || [.4])[0]) * (o.sk || 1), h = (WYM[n] ? WYM[n][1] / WYM[n][0] * w : w), g = .022;
    const m = sciana === 'z' ? M(ZACH + g / 2, y, a, PI / 2, 0, o.krzywo || 0) : sciana === 'p' ? M(a, y, D - g / 2, PI, 0, o.krzywo || 0)
      : sciana === 'w' ? M(W - g / 2, y, a, -PI / 2, 0, o.krzywo || 0) : M(a, y, g / 2, 0, 0, o.krzywo || 0);
    dodaj('kolor', new T.BoxGeometry(w, h, g), o.rama || '#2a1b12', m, { grupa: o.grupa });
    const pl = new T.PlaneGeometry(w, h); pl.translate(0, 0, g / 2 + .002);
    dodaj('obraz:' + n, pl, '#ffffff', m, { grupa: o.grupa });
    if (o.kaczka !== undefined) {
      const k = o.kaczka * w / 2;
      if (sciana === 'z') kaczka(ZACH + .03, y + h / 2, a - k, PI / 2, 1.15, { grupa: 'zachod' }); else if (sciana === 'p') kaczka(a - k, y + h / 2, D - .03, PI, 1.15);
      else kaczka(W - .03, y + h / 2, a + k, -PI / 2, 1.15);
    }
  }
  const LAWA = { x0: .72, x1: 2.12, z0: 3.28, z1: 3.98, y: .54, przesun: .56 };
  const GLO = [4.02, .97, 4.92];
  const KOT = [2.74 + OX, 1.74];
  const WIERZBA = { y: 1.6, z: 2.42 };
  const EKRANY = { zdjecie: { x: 4.25, y: 1.05, z: 1.45, ry: 0, w: .64, h: .36, d: 1.4 }, muzyka: { x: 4.06, y: 1.05, z: .8, ry: .86, w: .42, h: .2625, d: 1.05 } };
  const LAMPA = { x: .98, z: .36 };
  const LUZEM = function (w, h) { return w > 860 && h > 599 && w / h >= 1.2 ? 0 : Math.max(.4, Math.min(1, (w - 32) / 432)); };
  const OG = (function () {
    const p = 1 / 662.58, t = innerWidth <= 860, j = LUZEM(innerWidth, innerHeight) || innerHeight / 900, r = window.devicePixelRatio || 1, f = Math.max(t ? 17 : 14.5, 17 * j) / j;
    return { px: p, lewa: 3.52 + 275 * p, gora: 1.38 + 340 * p, w: 432 * p, h: (t ? 274 : 290) * p, dl: (10.82 * f + 34 + 16 * Math.max(1, Math.round(2 * j * r + .2)) / r / j) * p, pismo: f, wyzej: t ? 7 : 0, krzywo: t ? .0105 : .0192, wisi: [1.5, .8, .3, -.25, .55, 0, -.5, -1.3].slice(0, innerWidth < 340 ? 6 : t ? 7 : 8) };
  })();
  const NIEB = function () { return M(3.2, 1.71, D - .0286, PI - .137, 0, -.038); };
  const BADYLE = { parapet: .995, stol: .87, stolik: .22, regal: 2.03, pnacze: 1.9, schodek: .66, szafka: .75 };
  const STOLEK = .2;
  const KARTKI = {
    'k-spacer': { x: 3.352, y: 1.222, krzywo: -.016, kolor: '#f3a08c', plik: 'idz-na-spacer' }, 'k-farmer': { x: 3.446, y: 1.214, krzywo: -.12, kolor: '#b9e0a0', plik: 'think-like-a-farmer' }, 'k-badyle': { x: 3.54, y: 1.218, krzywo: -.05, kolor: '#f3a08c', plik: 'podlej-badyle' },
  }, KARTKA = .088;
  const mKartki = function (n) { return M(KARTKI[n].x, KARTKI[n].y, .016, 0, 0, KARTKI[n].krzywo); };
  const ZINY = { ile: 5, sz: .28, wys: .4, krok: .302, pas: .15 };
  const REGAL = { x0: 3.97, z0: 3.42, z1: 5.0, y: .80, gora: 1.44, wys: 1.9 };
  function zbuduj() {
    pud('parkiet', '#ffffff', 0, W, -.05, 0, 0, D, { uv: .72 });
    pud('kolor', '#e9d9bb', 0, W, H, H + .05, 0, D);
    pud('kolor', '#ecdcbd', ZACH - .05, ZACH, 0, H, 0, D); pud('kolor', '#ecdcbd', W, W + .05, 0, H, 0, D);
    pud('kolor', '#ecdcbd', 0, 3.02, 0, H, D, D + .05);
    pud('kolor', '#ecdcbd', 4.02, W, 0, H, D, D + .05); pud('kolor', '#ecdcbd', 3.02, 4.02, 2.1, H, D, D + .05);
    const L = '#5a3a20';
    pud('kolor', L, ZACH, ZACH + .018, 0, .09, 0, D); pud('kolor', L, W - .018, W, 0, .09, 0, D); pud('kolor', L, 0, 3.02, 0, .09, D - .018, D);
    przesun = OX;
    const pn = function (x0, x1, y0, y1) { pud('kolor', '#ecdcbd', x0, x1, y0, y1, -.05, 0); };
    pn(0, .92, 0, H); pn(3.28, W, 0, H); pn(.92, 3.28, 2.42, H); pn(.92, 2.46, 0, .88);
    const OK = '#efe6d0';
    [[.92, 1.66, .88], [1.70, 2.44, .88], [2.48, 3.28, .06]].forEach(function (o) {
      const x0 = o[0], x1 = o[1], y0 = o[2], r = .055;
      pud('kolor', OK, x0, x0 + r, y0, 2.42, -.03, .02); pud('kolor', OK, x1 - r, x1, y0, 2.42, -.03, .02);
      pud('kolor', OK, x0, x1, y0, y0 + r, -.03, .02); pud('kolor', OK, x0, x1, 2.42 - r, 2.42, -.03, .02);
      if (y0 < .5) pud('kolor', OK, x0 + r, x1 - r, y0, .62, -.03, .005);
    });
    dodaj('noc', new T.PlaneGeometry(2.5, 2.5), '#ffffff', M(2.1, 1.4, -.12), { grupa: 'noc' }); przesun = 0;
    const kt = function (hex, x, y, w, h, z) { dodaj('swiec', new T.PlaneGeometry(w, h), hex, M(KOT[0] + x, KOT[1] + y, -.115 + z), { grupa: 'noc' }); };
    kt('#28180f', 0, 0, .27, .33, 0); kt('#f2b45e', 0, 0, .24, .3, .001); kt('#28180f', 0, .04, .012, .22, .002); kt('#161f19', .005, -.09, .13, .12, .003); kt('#161f19', -.012, -.005, .1, .075, .003); kt('#161f19', -.048, .04, .026, .034, .003); kt('#161f19', .024, .04, .026, .034, .003); kt('#161f19', .085, -.125, .06, .022, .003);
    przesun = OX; pud('kolor', '#a8402c', .86, 2.5, .845, .885, 0, .24);
    for (let i = 0; i < 15; i++) pud('kolor', i % 2 ? '#2f5a48' : '#3b6b56', 1.0 + i * .094, 1.072 + i * .094, .14, .74, .03, .12);
    pud('kolor', '#28503f', .9, 3.7, 2.5, 2.53, .1, .13);
    for (let i = 0; i < 9; i++) pud('kolor', i % 2 ? '#264537' : '#325846', 3.27 + i * .05, 3.325 + i * .05, .04, 2.5, .07 + (i % 2) * .035, .13 + (i % 2) * .035);
    przesun = 0; Object.keys(KARTKI).forEach(function (n) { const k = KARTKI[n]; dodaj('foto:' + n, new T.PlaneGeometry(KARTKA, KARTKA), k.kolor, mKartki(n), { grupa: 'szyba' }); }); dodaj('kolor', new T.PlaneGeometry(.076, .076), '#d8487a', M(2.88, 1.19, .0215, 0, 0, .01), { grupa: 'szyba' });
    const P = .885; przesun = OX;
    [['#c9a070', 1.02, .13, .075, .12], ['#b85c34', 1.24, .12, .06, .1], ['#e9ddc4', 1.47, .13, .08, .13], ['#7d3f63', 1.74, .12, .062, .1], ['#a87a44', 1.97, .13, .075, .12], ['#dcd2bb', 2.24, .12, .07, .11]].forEach(function (d) { doniczka(d[0], d[1], P, d[2], d[3], d[4]); });
    const SZ = [0, 9, .025, 9]; rosnie = 'parapet'; sansewieria(1.02, P + .11, .13, .5, 9, 3, SZ); sercowe(1.24, P + .1, .12, .36, 9, 4, SZ); zamia(1.47, P + .12, .13, .52, 6, 5, SZ); sercowe(1.74, P + .1, .12, .44, 10, 6, SZ); sansewieria(1.97, P + .11, .13, .46, 8, 7, SZ); sercowe(2.24, P + .1, .12, .4, 9, 8, SZ); rosnie = ''; doniczka('#a03d1b', 2.105, P, .175, .046, .075); rosnie = 'parapet'; aloes(2.105, P + .068, .175, .24, 15, 3); rosnie = '';
    kaczka(2.40, P, .12, 1.9, 2, { grupa: 'patrzy', jas: 1.7 }); [-1, 1].forEach(function (b) { dodaj('kolor', new T.IcosahedronGeometry(.0034, 1), '#161f19', M(2.40, P, .12, 1.9, 0, 0, 2).multiply(M(b * .0155, .0635, .0235)), { grupa: 'patrzy' }); });
    if (window.Pora && window.Pora.snieg) {
      const cz = function (geo, hex, py, pz, sy) { dodaj('kolor', geo, hex, M(2.40, P, .12, 1.9, 0, 0, 2).multiply(M(0, .07, .011, 0, -.24)).multiply(M(0, py, pz, 0, 0, 0, 1, sy, 1)), { grupa: 'patrzy', jas: 1.3 }); };
      cz(new T.SphereGeometry(.0185, 12, 6, 0, PI * 2, 0, PI / 2), '#d04a3c', .003, 0, 1.15); cz(new T.CylinderGeometry(.0198, .0198, .0075, 12), '#fdf6e2', .002, 0, 1); cz(new T.IcosahedronGeometry(.0078, 1), '#fdf6e2', .028, 0, 1);
    }
    przesun = 0; [.06, .115].forEach(function (x) { wal('kolor', '#28503f', ZACH + x, 0, H, .07, .017, .017, 7); }); pud('kolor', '#28503f', ZACH + .035, ZACH + .14, 1.42, 1.47, .045, .095);
    przesun = .68;
    const LX = LAMPA.x - .68, LZ = LAMPA.z; wal('kolor', '#28503f', LX, 0, .02, LZ, .13, .13, 14); wal('kolor', '#2f5f4a', LX, .02, 1.42, LZ, .012, .012, 6);
    pret('kolor', '#2f5f4a', [LX, 1.42, LZ], [LX + .1, 1.5, LZ + .09], .011); pret('kolor', '#2f5f4a', [LX + .1, 1.5, LZ + .09], [LX + .17, 1.42, LZ + .15], .011);
    const kl = new T.SphereGeometry(.115, 14, 7, 0, 2 * PI, 0, PI / 2); dodaj('klosz', kl, '#2f6a50', M(LX + .18, 1.30, LZ + .16));
    dodaj('swiec', new T.IcosahedronGeometry(.055, 1), '#fff1c9', M(LX + .18, 1.30, LZ + .16)); przesun = 0;
    [.765, 1.48, 2.195].forEach(function (x, i) {
      const w = .705;
      dodaj('sztruks', poduszka(w, .24, .92, .07), '#ffffff', M(x + w / 2, .33, 2.28), { uv: .32 });
      dodaj('sztruks', poduszka(w, .56, .26, .09), '#f2f2f2', M(x + w / 2, .64, 1.86, 0, -.13), { uv: .32 });
      pud('kolor', '#28180f', x + .05, x + w - .05, .04, .22, 1.9, 2.68);
    });
    dodaj('kolor', poduszka(.5, .15, .42, .07), '#55321b', M(1.04, .53, 2.36, .35, .1)); dodaj('kolor', poduszka(.52, .16, .44, .075), '#4a2b18', M(1.22, .62, 2.12, -.3, .75));
    dodaj('kolor', poduszka(.55, .15, .5, .07), '#5d3820', M(2.56, .53, 2.38, -.4, .06), { grupa: 'poducha' });
    (function () {
      const o = { grupa: 'okulary' }, m = M(2.57, .606, 2.43, .2, -.62, 0, .72), w = function (a) { return w3(a[0], a[1], a[2]).applyMatrix4(m).toArray(); }, pr = function (a, b, k, r) { pret('kolor', k, w(a), w(b), r, o); }, R = .048, X = .064, N = 16;
      NAPISY.nadrukSzklo = plotno(12, 12, function (g) { g.fillStyle = '#7fa3b0'; g.fillRect(0, 0, 12, 12); g.fillStyle = '#b9cfd2'; g.fillRect(0, 0, 12, 5); g.fillStyle = '#fdf6e2'; for (let i = 0; i < 8; i++) g.fillRect(8 - i, i + 1, 3, 1); });
      [-1, 1].forEach(function (s) {
        dodaj('nadrukSzklo', new T.CircleGeometry(R - .002, N), kolor('#ffffff').multiplyScalar(1.25), m.clone().multiply(M(s * X, .056, 0)), o);
        for (let i = 0; i < N; i++) { const q = function (n) { const a = n * 2 * PI / N; return [s * X + Math.cos(a) * R, .056 + Math.sin(a) * R, .002]; }; pr(q(i), q(i + 1.15), [0, 5, 6, 11].indexOf(i) >= 0 ? '#f7d65f' : [2, 8, 13].indexOf(i) >= 0 ? '#55321b' : '#b17d45', .0068); }
        pr([s * (X + R), .072, 0], [s * (X + R - .004), .034, -.105], '#b17d45', .0055); pr([s * (X + R - .004), .034, -.105], [s * (X + R - .008), -.004, -.135], '#935f31', .0055);
      }); pr([-X + R - .004, .078, .002], [0, .086, .003], '#b17d45', .0066); pr([0, .086, .003], [X - R + .004, .078, .002], '#b17d45', .0066);
    })();
    [[.44, .07, .3, '#918b7d', 2.44, .925, 1.86, .12, .05, .05], [.34, .06, .26, '#a39c8c', 2.52, .945, 1.9, -.35, .12, -.1], [.3, .05, .2, '#857f72', 2.36, .9, 1.98, .3, .5, .12], [.2, .045, .18, '#a39c8c', 2.55, .86, 2.03, -.2, .85, -.2]].forEach(function (k) { dodaj('kolor', poduszka(k[0], k[1], k[2], k[1] * .48), k[3], M(k[4], k[5], k[6], k[7], k[8], k[9])); });
    przesun = .62; (function () {
      const x0 = .5, x1 = 1.72, z0 = .86, z1 = 1.52, y = .75; let z = (z0 + z1) / 2 - .19;
      pud('fornir', '#ffffff', x0, x1, y - .03, y, z0, z1, { uv: .9 }); pud('kolor', '#5a341a', x0 + .05, x1 - .05, y - .1, y - .03, z0 + .05, z1 - .05);
      [[x0 + .07, z0 + .07], [x1 - .07, z0 + .07], [x0 + .07, z1 - .07], [x1 - .07, z1 - .07]].forEach(function (n) { pud('kolor', '#5a341a', n[0] - .024, n[0] + .024, 0, y - .03, n[1] - .024, n[1] + .024); });
      [['#2f6b4c', .085], ['#fdf6e2', .01], ['#161f19', .022], ['#8b2430', .05], ['#fdf6e2', .01], ['#161f19', .026], ['#fdf6e2', .01], ['#8b2430', .05], ['#161f19', .022], ['#fdf6e2', .01], ['#2f6b4c', .085]].forEach(function (k) {
        pud('kolor', k[0], x0 - .008, x1 + .008, y, y + .006, z, z + k[1]); pud('kolor', k[0], x0 - .014, x0 - .008, y - .12, y + .006, z, z + k[1]); pud('kolor', k[0], x1 + .008, x1 + .014, y - .12, y + .006, z, z + k[1]); z += k[1];
      });
      const krz = function (x, zz, ry) {
        const m0 = M(x, 0, zz, ry), a = function (g, hex, m) { dodaj('kolor', g, hex, m0.clone().multiply(m)); };
        [[-.18, -.18, .88], [.18, -.18, .88], [-.18, .18, .43], [.18, .18, .43]].forEach(function (n) { a(new T.BoxGeometry(.036, n[2], .036), '#a56b38', M(n[0], n[2] / 2, n[1])); });
        a(poduszka(.42, .07, .4, .03), '#2c4636', M(0, .46, .01)); a(poduszka(.36, .25, .05, .02), '#33553f', M(0, .75, -.19, 0, -.06)); a(new T.BoxGeometry(.34, .03, .02), '#a56b38', M(0, .2, -.18));
      };
      krz(.86, .74, 0); krz(1.36, .75, .05); krz(1.14, 1.37, PI); krz(.56, 1.2, PI / 2);
      [['#34342f', .66, 1.32, .07, .11], ['#2c4636', .9, 1.28, .085, .13], ['#e9ddc4', 1.16, 1.34, .065, .1], ['#22221f', 1.46, 1.28, .09, .14]].forEach(function (d) { doniczka(d[0], d[1], y + .006, d[2], d[3], d[4]); });
      rosnie = 'stol'; sansewieria(.66, y + .11, 1.32, .34, 8, 31); zamia(.9, y + .13, 1.28, .36, 5, 32); sercowe(1.16, y + .1, 1.34, .26, 8, 33); sercowe(1.46, y + .14, 1.28, .38, 11, 34); rosnie = '';
    })(); przesun = 0;
    (function () {
      const m = M(W - .02, WIERZBA.y, WIERZBA.z, -PI / 2), jest = ((window.MINIATURY || {}).wierzba || []).length, b = function (w, h, x, y, hex, gl) { dodaj('kolor', new T.BoxGeometry(w, h, gl || .035), hex, m.clone().multiply(M(x, y, 0))); };
      if (jest) { dodaj('kolor', new T.BoxGeometry(.66, .5, .03), '#3a2011', m); dodaj('wierzba:0', new T.PlaneGeometry(.7 * 254 / 236, .57 * 210 / 192), kolor('#ffffff').multiplyScalar(1.15), m.clone().multiply(M(0, 0, .018))); }
      else { b(.6, .055, 0, .215, '#d9aa38'); b(.6, .055, 0, -.215, '#a87a22'); b(.055, .4, -.272, 0, '#c99a60'); b(.055, .4, .272, 0, '#a87a22'); dodaj('kolor', new T.PlaneGeometry(.5, .39), '#f6e6c4', m.clone().multiply(M(0, 0, -.008))); }
      const y = WIERZBA.y + .375, z = WIERZBA.z; pud('kolor', '#a87a22', W - .012, W, y - .02, y + .04, z - .05, z + .05); pret('kolor', '#a87a22', [W - .01, y + .01, z], [W - .12, y + .045, z], .009); dodaj('kolor', new T.CylinderGeometry(.026, .026, .34, 10), '#d9aa38', M(W - .13, y + .035, z, 0, PI / 2)); dodaj('swiec', new T.BoxGeometry(.03, .006, .31), '#fff1c4', M(W - .13, y + .009, z));
    })();
    przesun = STOLEK; (function () { const m = M(2.52, .474, 3.94, .22), kg = { grupa: 'ksiega' }; dodaj('kolor', new T.BoxGeometry(.33, .012, .23), '#1d3157', m, kg); [-1, 1].forEach(function (s) { dodaj('kolor', new T.BoxGeometry(.15, .014, .21), '#fdf6e2', m.clone().multiply(M(s * .078, .01, 0, 0, 0, s * .05)), kg); }); for (let i = 0; i < 5; i++) dodaj('kolor', new T.PlaneGeometry(.11, .006), '#c99a60', m.clone().multiply(M(.08, .021, -.07 + i * .032, 0, -PI / 2)), kg); pret('kolor', '#161f19', [2.66, .5, 4.02], [2.74, .487, 3.93], .006, kg); })(); przesun = 0;
    pud('kolor', '#161f19', 1.38, 2.18, .69, 1.16, 5.33, 5.36); pud('swiec', '#1c2b26', 1.41, 2.15, .725, 1.13, 5.325, 5.33); pud('kolor', '#28180f', 1.6, 1.98, .645, .66, 5.24, 5.44); pud('kolor', '#28180f', 1.73, 1.85, .655, .7, 5.33, 5.37);
    (function () {
      const q = losuj(91), K = ['#f7d65f', '#e58a9d', '#f7d65f', '#9fdcec', '#e58a9d', '#7f9c58'];
      for (let i = 0; i < 10; i++) dodaj('kolor', new T.PlaneGeometry(.075, .075), K[i % 6], M(3.7 + q() * .5, .7575 + i * .0004, .6 + q() * 1.3, (q() - .5) * 1.4, -PI / 2));
      for (let i = 0; i < 9; i++) dodaj('kolor', new T.PlaneGeometry(.075, .075), K[(i * 5 + 1) % 6], M(4.02 + (i % 3) * .11 + q() * .03, 1.66 - Math.floor(i / 3) * .2 - q() * .06, REGAL.z0 - .004, PI, 0, (q() - .5) * .3));
    })();
    dodaj('lustro', new T.CircleGeometry(.158, 22), '#ffffff', M(ZACH + .02, 1.67, 1.15, PI / 2), { grupa: 'zachod' }); dodaj('kolor', new T.TorusGeometry(.166, .019, 6, 22), '#28503f', M(ZACH + .022, 1.67, 1.15, PI / 2), { grupa: 'zachod' });
    dodaj('numer', new T.PlaneGeometry(.255, .17), '#ffffff', M(4.13, .9, REGAL.z0 - .005, PI, 0, .05));
    [[3.7, 2.25, 1, .3], [3.55, 2.5, .74, 1.4]].forEach(function (l, n) {
      const m = M(l[0], .004, l[1], l[3], 0, 0, l[2]), R = [.062, .104, .132, .146, .143, .124, .094, .056], y = function (i) { return .014 + i * .054; }, biel = function (j) { return kolor('#ffffff').setRGB(1.4 * j, 1.62 * j, 2.15 * j); }, d = function (a, b) { pret('kolor', '#161f19', w3(a[0], a[1], a[2]).applyMatrix4(m).toArray(), w3(b[0], b[1], b[2]).applyMatrix4(m).toArray(), .0045); };
      for (let i = 0; i < 7; i++) { dodaj('papier', new T.LatheGeometry([[R[i], y(i)], [(R[i] + R[i + 1]) / 2 + .008, y(i + .5)], [R[i + 1], y(i + 1)]].map(function (q) { return new T.Vector2(q[0], q[1]); }), 16), biel(1), m); if (i) dodaj('papier', new T.CylinderGeometry(R[i] + .004, R[i] + .004, .011, 16), biel(.84), m.clone().multiply(M(0, y(i), 0))); }
      [[.066, .008], [.06, .396]].forEach(function (o) { dodaj('kolor', new T.CylinderGeometry(o[0], o[0], .016, 12), '#28180f', m.clone().multiply(M(0, o[1], 0))); }); if (n) return; d([-.046, .4, 0], [-.034, .48, 0]); d([-.034, .48, 0], [.034, .48, 0]); d([.034, .48, 0], [.046, .4, 0]);
    });
    (function () {
      const x = 1.25, z = 5.3, y = .735, o = { grupa: 'zonkile' }, b = function (w, h, d, k, m) { dodaj('kolor', new T.BoxGeometry(w, h, d), k, m, o); }; wal('kolor', '#c99a60', x, y, y + .085, z, .026, .024, 9, o); for (let i = 0; i < 4; i++) wal('kolor', '#935f31', x, y + .012 + i * .02, y + .017 + i * .02, z, .0268, .0268, 9, o);
      [[-.016, .3, .1], [.018, -.5, -.1], [.002, 1.4, .16]].forEach(function (l) { b(.026, .125, .007, '#577a4e', M(x + l[0], y + .145, z, l[1], 0, l[2])); });
      [[-.034, .262, '#f7d65f', '#e38140', .18], [.032, .242, '#fdf6e2', '#e38140', -.2], [.004, .292, '#f7d65f', '#c65a28', 0]].forEach(function (k) {
        const m = M(x + k[0], y + k[1], z - .012, PI + k[4], -.12); pret('kolor', '#7f9c58', [x + k[0] * .4, y + .08, z], [x + k[0], y + k[1], z], .004, o);
        for (let i = 0; i < 3; i++) b(.062, .02, .006, k[2], m.clone().multiply(M(0, 0, 0, 0, 0, i * PI / 3))); dodaj('kolor', new T.CylinderGeometry(.012, .008, .02, 7), k[3], m.clone().multiply(M(0, 0, .012, 0, PI / 2)), o);
      });
    })();
    dodaj('deska', new T.BoxGeometry(.345, 1.02, .018), kolor('#ffffff').multiplyScalar(1.7), M(4.205, .512, 5.532, 0, .07)); pud('kolor', '#a56b38', 4.06, 4.33, .02, .4, 5.415, 5.44); pud('kolor', '#34342f', 4.085, 4.305, .045, .375, 5.412, 5.416);
    pud('dywan', '#ffffff', 1.2, 3.0, 0, .014, 2.82, 4.9, { uv: .3 });
    const l = LAWA; przesun = l.przesun;
    pud('fornir', '#ffffff', l.x0, l.x1, l.y - .035, l.y, l.z0, l.z1, { uv: .9 });
    pud('kolor', '#5a341a', l.x0 + .08, l.x1 - .08, l.y - .09, l.y - .035, l.z0 + .07, l.z1 - .07);
    [[l.x0 + .1, l.z0 + .1], [l.x1 - .1, l.z0 + .1], [l.x0 + .1, l.z1 - .1], [l.x1 - .1, l.z1 - .1]].forEach(function (n) { wal('kolor', '#6b3f20', n[0], 0, l.y - .04, n[1], .016, .026, 8); });
    const gd = { grupa: 'lawa' };
    wal('kolor', '#d9b06a', 2.0, l.y, l.y + .1, 3.38, .045, .072, 10); wal('kolor', '#5a341a', 2.0, l.y + .1, l.y + .17, 3.38, .072, .042, 10); wal('kolor', '#d9b06a', 2.0, l.y + .17, l.y + .2, 3.38, .042, .056, 10);
    wal('kolor', '#c65a28', 1.72, l.y, l.y + .085, 3.4, .034, .038, 10);
    przesun = 0; bukiet(kwiaty); przesun = l.przesun;
    const r = losuj(5);
    for (let i = 0; i < 9; i++) {
      const x = 1.02 + (i % 5) * .19 + r() * .05, z = 3.44 + Math.floor(i / 5) * .24 + r() * .07, a = (r() - .5) * .8, y = l.y + .002 + i * .0012;
      dodaj('kolor', new T.PlaneGeometry(.15, .2), '#fdf6e2', M(x, y, z, a, -PI / 2), gd);
      dodaj('odbitka:' + i, new T.PlaneGeometry(.126, .168), '#ffffff', M(x, y + .0006, z, a, -PI / 2), gd);
    }
    const zs = M(1.94, l.y + .009, 3.74, .34); dodaj('kolor', new T.BoxGeometry(.2, .016, .27), '#2c4636', zs, gd); dodaj('kolor', new T.BoxGeometry(.192, .01, .262), '#fdf6e2', zs.clone().multiply(M(.006, 0, 0)), gd); dodaj('kolor', new T.PlaneGeometry(.1, .05), '#fdf6e2', zs.clone().multiply(M(0, .0088, -.04, 0, -PI / 2)), gd); dodaj('kolor', new T.PlaneGeometry(.012, .27), '#a03d1b', zs.clone().multiply(M(.078, .0088, 0, 0, -PI / 2)), gd);
    przesun = STOLEK;
    dodaj('kolor', poduszka(.34, .035, .3, .014), '#c08a50', M(2.52, .44, 3.95, .3));
    [[-.12, -.1], [.12, -.1], [-.12, .1], [.12, .1]].forEach(function (n) { pret('kolor', '#b17d45', [2.52 + n[0], .43, 3.95 + n[1]], [2.52 + n[0] * 1.35, 0, 3.95 + n[1] * 1.35], .012); });
    fotel(1.23, 4.5, 1.85); szachy(M(1.23, 0, 4.5, 1.85).multiply(M(0, .497, .04, 0, .05)));
    przesun = .6; pret('kolor', '#28180f', [1.95, H, 3.0], [1.95, 2.36, 3.0], .006); wal('kolor', '#170e09', 1.95, H - .06, H, 3.0, .03, .03, 8);
    dodaj('kolor', new T.SphereGeometry(.19, 16, 11), '#f6e6c4', M(1.95, 2.18, 3.0, 0, 0, 0, 1, .93, 1)); przesun = 0;
    pud('kolor', '#22221f', 3.62, 4.36, .725, .755, .5, 2.02);
    [.72, 1.8].forEach(function (z) {
      [[3.74, z - .16], [3.74, z + .16], [4.26, z - .16], [4.26, z + .16]].forEach(function (n) { pret('kolor', '#dcb67e', [n[0], .72, z], [n[0], 0, n[1]], .017); });
      pud('kolor', '#c99a60', 3.7, 4.3, .69, .725, z - .025, z + .025); pud('kolor', '#c99a60', 3.72, 4.28, .24, .265, z - .13, z + .13);
    });
    Object.keys(EKRANY).forEach(function (n) {
      const E = EKRANY[n], m = M(E.x, E.y, E.z, E.ry), c = function (g, k, x, y, z) { dodaj('kolor', g, k, m.clone().multiply(M(x, y, z || 0)), { grupa: 'monitor' }); }, dol = .757 - E.y; c(new T.BoxGeometry(.018, E.h + .03, E.w + .03), '#161f19', 0, 0);
      if (n === 'muzyka') { c(new T.BoxGeometry(.27, .014, E.w + .03), '#5f5b52', -.13, -E.h / 2 - .02); c(new T.BoxGeometry(.2, .006, E.w - .05), '#28180f', -.14, -E.h / 2 - .011); c(new T.BoxGeometry(.24, -dol - E.h / 2 - .03, E.w - .1), '#c99a60', -.12, (dol - E.h / 2 - .03) / 2); }
      else { c(new T.BoxGeometry(.03, .2, .05), '#5f5b52', .03, -.2); c(new T.BoxGeometry(.18, .012, .26), '#5f5b52', .02, dol + .006); c(new T.BoxGeometry(.004, .075, .075), '#f7d65f', -.013, -E.h / 2 - .03, -.11); }
      if (n === 'zdjecie') {
        const ek = function (w, h, k, y, z, d) { dodaj('kolor', new T.PlaneGeometry(w, h), k, m.clone().multiply(M(d, y, z, -PI / 2)), { grupa: 'monitor' }); }; ek(E.w, E.h, '#10181a', 0, 0, -.0105); ek(.05, E.h * .8, '#21322a', .02, -.2, -.0112); ek(.016, E.h * .8, '#21322a', .02, -.14, -.0112); return;
      }
      dodaj('foto:' + n, new T.PlaneGeometry(E.w, E.h), '#ffffff', m.clone().multiply(M(-.0105, 0, 0, -PI / 2)), { grupa: 'foto' });
    });
    dodaj('kolor', new T.BoxGeometry(.14, .016, .42), '#34342f', M(3.9, .764, 1.4)); dodaj('kolor', poduszka(.09, .03, .06, .014), '#5f5b52', M(3.88, .77, 1.7));
    const KX = 3.76, KZ = 1.4; rosnie = 'krzeslo';
    wal('kolor', '#161f19', KX, .06, .44, KZ, .022, .022, 6); dodaj('kolor', poduszka(.46, .08, .46, .035), '#21322a', M(KX, .48, KZ)); dodaj('kolor', poduszka(.05, .52, .42, .022), '#1a2620', M(KX - .22, .86, KZ, 0, 0, .12));
    for (let i = 0; i < 5; i++) pret('kolor', '#161f19', [KX, .07, KZ], [KX + Math.sin(i * 1.257) * .25, .035, KZ + Math.cos(i * 1.257) * .25], .014); rosnie = '';
    pud('kolor', '#2c4636', 3.92, 4.34, .5, .53, 2.42, 3.16);
    [[3.95, 2.45], [4.31, 2.45], [3.95, 3.13], [4.31, 3.13]].forEach(function (n) { pud('kolor', '#26392d', n[0] - .018, n[0] + .018, 0, .5, n[1] - .018, n[1] + .018); });
    dodaj('swiec', new T.SphereGeometry(.15, 14, 10), '#ffdf9c', M(4.12, .76, 2.66, 0, 0, 0, 1, 1.25, 1)); wal('kolor', '#28180f', 4.12, .53, .59, 2.66, .06, .06, 10);
    const gl = { grupa: 'ziny' };
    if (document.getElementById('glosnik')) {
    wal('glosnik', '#c8c1b0', GLO[0], REGAL.y, REGAL.y + .17, GLO[2], .06, .06, 14, gl); wal('swiec', '#5fb9cf', GLO[0], REGAL.y + .165, REGAL.y + .176, GLO[2], .056, .056, 14, gl); wal('kolor', '#918b7d', GLO[0], REGAL.y + .174, REGAL.y + .18, GLO[2], .044, .044, 14, gl);
    }
    doniczka('#3c2415', 4.17, 0, 2.23, .12, .24); rosnie = 'stolik'; zamia(4.17, .22, 2.23, .74, 7, 21, [3.9, W - .01, 2.03, 2.41]); rosnie = '';
    regal();
    const dr = { grupa: 'drzwi' }, ram = '#e9dfc7';
    pud('kolor', ram, 3.02, 3.1, 0, 2.1, D - .04, D + .07); pud('kolor', ram, 3.94, 4.02, 0, 2.1, D - .04, D + .07); pud('kolor', ram, 3.02, 4.02, 2.04, 2.12, D - .04, D + .07);
    pud('kolor', '#efe6d0', 3.1, 3.94, .01, 2.04, D - .003, D + .028, dr);
    (function () {
      const f = new T.PlaneGeometry(.84, 2.03), t = new T.PlaneGeometry(.84, 2.03), u = t.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, 1 - u.getX(i));
      dodaj('obraz:drzwi', f, '#ffffff', M(3.52, 1.025, D + .03), dr); dodaj('obraz:drzwi', t, '#ffffff', M(3.52, 1.025, D - .005, PI), dr);
      dodaj('szyba:0', new T.PlaneGeometry(.588, 1.225), '#ffffff', M(3.499, 1.335, D + .033), dr);
      pret('kolor', '#a87a22', [3.165, 1.115, D + .06], [3.29, 1.12, D + .06], .009, dr); pret('kolor', '#a87a22', [3.875 - .71, 1.115, D - .035], [3.29, 1.12, D - .035], .009, dr);
    })();
    const ko = { grupa: 'korytarz' }, X0 = 2.2, X1 = 4.62, Z1 = D + 3;
    pud('parkiet', '#e8dccb', X0 - .6, X1 + .5, -.05, 0, D + .05, Z1, { uv: .72, grupa: 'korytarz' }); pud('kolor', '#2a1710', X0 - .6, 3.02, 0, H, D + .05, D + .06, ko); pud('kolor', '#2a1710', 4.02, X1 + .5, 0, H, D + .05, D + .06, ko); pud('kolor', '#3c2115', 3.02, 4.02, 2.12, H, D + .05, D + .06, ko);
    pud('kolor', '#2a1710', X0 - .05, X0, 0, H, D, Z1, ko); pud('kolor', '#5a4a3a', X0 - .6, X1 + .5, H, H + .05, D, Z1, ko);
    pud('kolor', ram, X0, X0 + .03, 0, 2.08, D + .5, D + 1.5, ko); pud('kolor', '#4a2b18', X0 + .03, X0 + .035, .8, 1.95, D + .66, D + 1.34, ko);
    pud('kolor', '#efe6d0', 4.3, X1 + .4, 0, 2.3, D + .12, D + 1.35, ko); pud('kolor', '#c8c1b0', 4.295, 4.3, .02, 2.28, D + .72, D + .73, ko);
    if (innerWidth > innerHeight) { plecak(4.295, 1.72, D + .8, ko); torba(4.295, 1.86, D + .36, ko); } else plecak(4.17, 1.76, D + .06, ko, true);
    [[2.68, .5], [2.83, .46]].forEach(function (k) { dodaj('kolor', poduszka(.09, .03, .25, .014), '#161f19', M(k[0], .02, D + k[1], .18), ko); dodaj('kolor', poduszka(.1, .05, .08, .02), '#24302a', M(k[0] + .01, .045, D + k[1] - .04, .18), ko); });
    pud('szafka', '#ffffff', .97, 2.43, .16, .62, 5.14, 5.52, { uv: .7 }); pud('kolor', '#5a341a', .95, 2.45, .62, .645, 5.12, 5.54);
    pud('kolor', '#2a180d', 1.69, 1.705, .18, .6, 5.13, 5.145); [[1.05, 5.2], [2.35, 5.2], [1.05, 5.46], [2.35, 5.46]].forEach(function (n) { wal('kolor', '#6b3f20', n[0], 0, .17, n[1], .013, .024, 8); });
    doniczka('#2b569c', 2.35, .645, 5.34, .085, .13); rosnie = 'szafka'; sercowe(2.35, .76, 5.34, .5, 11, 31, [2.19, 2.72, 5.0, 5.59]); rosnie = '';
    doniczka('#9dbfd6', 1.08, .645, 5.43, .06, .1); rosnie = 'szafka'; sansewieria(1.08, .74, 5.43, .34, 8, 32, [.97, 1.3, 5.2, 5.58]); rosnie = '';
    pud('kolor', '#762814', 1.18, 1.44, .645, .675, 5.24, 5.42); pud('kolor', '#d9aa38', 1.2, 1.43, .675, .7, 5.25, 5.41); pud('kolor', '#2c4636', 1.19, 1.45, .7, .735, 5.24, 5.42);
    kaczka(1.12, .645, 5.19, PI + .4, 1.5);
    (function () {
      const X = 2.67, Z = 5.56, CZE = '#8b2430', NOG = '#7d212b', d = function (x0, x1, y0, y1, f0, f1, k) { pud('kolor', k || NOG, X + x0, X + x1, y0, y1, Z - f1, Z - f0); };
      const belka = function (a, b, sx, sf) {
        const g = new T.BoxGeometry(sx, 1, sf).toNonIndexed(), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const q = p.getY(i) < 0 ? a : b; p.setXYZ(i, X + q[0] + p.getX(i), q[1], Z - q[2] + p.getZ(i)); } g.computeVertexNormals(); dodaj('kolor', g, NOG);
      };
      d(-.19, .19, .474, .5, .012, .256, CZE); d(-.05, .05, .5, .5005, .12, .146, '#2a0d10');
      d(-.208, .208, .225, .25, .238, .392, CZE);
      [-1, 1].forEach(function (s) {
        belka([s * .192, 0, .02], [s * .158, .474, .046], .04, .034); belka([s * .175, .185, .244], [s * .158, .474, .214], .04, .034); belka([s * .194, 0, .378], [s * .182, .225, .362], .04, .034);
        d(s * .158 - .009, s * .158 + .009, .43, .474, .046, .214); d(s * .177 - .009, s * .177 + .009, .183, .225, .036, .362);
      });
      d(-.158, .158, .43, .474, .205, .223); d(-.158, .158, .43, .474, .037, .055); d(-.182, .182, .183, .225, .353, .371); d(-.177, .177, .183, .225, .027, .045);
      doniczka('#161f19', X, .5, Z - .134, .1, .16); rosnie = 'schodek'; sercowe(X, .65, Z - .134, .46, 13, 33, [2.2, 2.98, 4.9, 5.59]); rosnie = '';
    })();
    const RX = .836, RZ = 5.478;
    wal('swiec', '#ffe2a6', RX, .68, 1.62, RZ, .1, .1, 12); for (let i = 0; i < 8; i++) wal('kolor', '#c99a60', RX, .74 + i * .115, .746 + i * .115, RZ, .104, .104, 12, { grupa: 'bezcienia' }); wal('kolor', '#28180f', RX, .02, .68, RZ, .014, .014, 6); wal('kolor', '#28180f', RX, 0, .02, RZ, .108, .108, 12);
    sciany();
    if (window.SZKIC) window.SZKIC({ T: T, M: M, dodaj: dodaj, pud: pud, wal: wal, pret: pret, poduszka: poduszka, kolor: kolor, napis: napis, W: W, D: D, H: H, ZACH: ZACH, OX: OX, REGAL: REGAL, WIERZBA: WIERZBA });
  }
  function plecak(x, y, z, o, naScianie) {
    const w = function (n, h, t) { return naScianie ? [x + t, y + h, z + n] : [x - n, y + h, z + t]; }, ry = naScianie ? PI / 2 : 0, H = -.66;
    const pas = function (P, r, k) { for (let i = 1; i < P.length; i++) pret('kolor', k || '#21262a', w.apply(0, P[i - 1]), w.apply(0, P[i]), r, o); }, bryla = function (g, hex, n, h, t, rz) { const q = w(n, h, t); dodaj('kolor', g, hex, M(q[0], q[1], q[2], ry, 0, rz || 0), o); };
    const g = poduszka(.18, .52, .38, .06, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = (p.getY(i) + .26) / .52; p.setX(i, p.getX(i) * (1 - .5 * t * t)); p.setZ(i, p.getZ(i) * (1 - .24 * Math.pow(Math.max(0, t), 2.2))); p.setY(i, p.getY(i) - .03 * Math.cos(p.getZ(i) * 8) * (1 - t)); } g.computeVertexNormals();
    bryla(g, '#3b3b37', .11, H, 0, naScianie ? 0 : .04); bryla(poduszka(.07, .23, .27, .035), '#4a4a45', .2, H - .1, 0);
    pas([[.232, H + .02, -.12], [.232, H + .02, .12]], .007, '#c8c1b0'); pas([[.15, H + .2, -.15], [.15, H + .2, .15]], .006, '#918b7d');
    bryla(new T.BoxGeometry(.012, .06, .11), '#f6e6c4', .238, H - .07, 0); bryla(new T.BoxGeometry(.014, .026, .11), '#2b569c', .239, H - .087, 0); bryla(new T.BoxGeometry(.015, .012, .11), '#c65a28', .2395, H - .068, 0);
    pas([[.01, 0, 0], [.05, H + .28, .05]], .018); pas([[.01, 0, 0], [.04, H + .24, -.04]], .012); pas([[0, 0, 0], [.035, 0, 0]], .014, '#918b7d');
    pas([[.07, H + .2, -.15], [.1, H + .05, -.235], [.1, H - .13, -.24], [.07, H - .25, -.15]], .016);
    pas([[.13, H + .23, -.09], [.17, H + .34, -.075], [.18, H + .345, .01], [.13, H + .23, .03]], .011, '#5f5b52');
    pas([[.1, H - .27, .06], [.12, H - .35, .08], [.1, H - .35, .12], [.09, H - .26, .13]], .007);
  }
  function torba(x, y, z, o) {
    const g = poduszka(.12, .26, .34, .05, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = (p.getY(i) + .13) / .26; p.setZ(i, p.getZ(i) * (1 - .45 * t * t)); p.setY(i, p.getY(i) - .05 * Math.cos(p.getZ(i) * 8) * (1 - t)); } g.computeVertexNormals();
    dodaj('kolor', g, '#a9502a', M(x - .07, y - .6, z), o); pret('kolor', '#762814', [x - .128, y - .56, z - .1], [x - .128, y - .56, z + .1], .005, o);
    [[-.1, .1], [.1, -.02]].forEach(function (s) { pret('kolor', '#8a3a1c', [x - .012, y, z], [x - .07, y - .5, z + s[0]], .014, o); }); wal('kolor', '#5f5b52', x - .02, y - .012, y + .012, z, .014, .014, 8, o);
  }
  function szachy(m0) {
    const b = .05, a = function (g, hex, x, y, z) { dodaj('kolor', g, hex, m0.clone().multiply(M(x, y, z))); }, pole = function (l, r) { return [(l - 3.5) * b, (3.5 - r) * b]; };
    a(new T.BoxGeometry(b * 8 + .03, .022, b * 8 + .03), '#55321b', 0, .011, 0); a(new T.BoxGeometry(b * 8, .002, b * 8), '#ecd2a2', 0, .023, 0);
    for (let l = 0; l < 8; l++) for (let r = 0; r < 8; r++) if ((l + r) % 2 === 0) { const q = pole(l, r); a(new T.BoxGeometry(b, .002, b), '#734624', q[0], .0245, q[1]); }
    const fig = function (l, r, h, hex) { const q = pole(l, r); a(new T.CylinderGeometry(h > .05 ? .011 : .009, .018, h, 7), hex, q[0], .025 + h / 2, q[1]); a(new T.SphereGeometry(h > .05 ? .014 : .012, 7, 5), hex, q[0], .025 + h, q[1]); };
    [['#fdf6e2', 0, 1], ['#161f19', 7, 6]].forEach(function (k, i) { [.055, .06, .068, .088, .098, .068, .06, .055].forEach(function (h, l) { fig(l, k[1], h, k[0]); fig(l, !i && l === 3 ? 3 : k[2], .036, k[0]); }); });
  }
  function fotel(x, z, ry) {
    const m0 = M(x, 0, z, ry), a = function (mat, geo, hex, m, o) { dodaj(mat, geo, hex, m0.clone().multiply(m), o); };
    a('tkanina', poduszka(.56, .13, .56, .05), '#ffffff', M(0, .43, .02, 0, .05), { uv: .12 }); a('tkanina', poduszka(.54, .66, .11, .05), '#ffffff', M(0, .82, -.3, 0, -.22), { uv: .12 });
    [-1, 1].forEach(function (s) {
      a('kolor', poduszka(.055, .035, .56, .016), '#a56b38', M(s * .325, .63, .02, 0, .04));
      const n = function (p, q) { const A = new T.Vector3(p[0], p[1], p[2]).applyMatrix4(m0), B = new T.Vector3(q[0], q[1], q[2]).applyMatrix4(m0); pret('kolor', '#8a5529', A.toArray(), B.toArray(), .017); };
      n([s * .32, .63, .24], [s * .3, 0, .3]); n([s * .32, .63, -.18], [s * .3, 0, -.36]);
    });
  }
  function saturn(x, y0, z) {
    const B = '#fdf6e2', C = '#161f19', S = '#918b7d', w = function (k, a, b, r0, r1) { wal('kolor', k, x, y0 + a, y0 + b, z, r0, r1 || r0, 12); };
    const pola = function (a, b, r, ile, ob) { for (let i = 0; i < ile; i++) dodaj('kolor', new T.CylinderGeometry(r, r, b - a, 4, 1, true, ob + i * 2 * PI / ile, PI / ile), C, M(x, y0 + (a + b) / 2, z)); };
    pud('kolor', C, x - .085, x + .085, y0, y0 + .012, z - .085, z + .085); [[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (d) { wal('kolor', S, x + d[0] * .026, y0 + .012, y0 + .05, z + d[1] * .026, .017, .008, 7); });
    w(B, .05, .3, .05); pola(.055, .105, .0508, 4, PI / 4); pola(.19, .24, .0508, 4, 0); w(C, .3, .318, .0505); w(B, .318, .46, .05); w(C, .46, .474, .0505); w(B, .474, .515, .05, .034); w(B, .515, .6, .034); pola(.52, .555, .0348, 4, PI / 4); w(C, .6, .61, .0345); w(B, .61, .648, .034, .02); w(S, .648, .69, .02); w(B, .69, .712, .02, .006); w(C, .712, .765, .0045);
    for (let i = 0; i < 4; i++) { const k = i * PI / 2 + PI / 4; dodaj('kolor', new T.BoxGeometry(.034, .05, .006), i % 2 ? B : S, M(x + Math.cos(k) * .062, y0 + .07, z - Math.sin(k) * .062, k)); }
    [.36, .385, .41].forEach(function (h) { pud('kolor', '#a03d1b', x - .0525, x - .05, y0 + h, y0 + h + .016, z - .009, z + .009); });
  }
  function regal() {
    const r = REGAL, C = '#3a2114', C2 = '#2b170e';
    pud('ciemne', '#ffffff', r.x0 + .39, W, 0, r.wys, r.z0, r.z1, { uv: .8 });
    pud('ciemne', '#ffffff', r.x0, W, 0, r.wys, r.z0, r.z0 + .03, { uv: .8 }); pud('ciemne', '#ffffff', r.x0, W, 0, r.wys, r.z1 - .03, r.z1, { uv: .8 });
    pud('ciemne', '#ffffff', r.x0 - .012, W, r.y - .032, r.y, r.z0, r.z1, { uv: .8 }); pud('ciemne', '#ffffff', r.x0 - .006, W, r.gora, r.gora + .03, r.z0, r.z1, { uv: .8 });
    pud('ciemne', '#ffffff', r.x0 - .012, W, r.wys - .03, r.wys, r.z0, r.z1, { uv: .8 });
    pud('ciemne', '#ffffff', r.x0 + .012, W, .06, r.y - .03, r.z0, r.z1, { uv: .8, obrot: true });
    [1, 2].forEach(function (i) { const z = r.z0 + (r.z1 - r.z0) * i / 3; pud('kolor', '#160b06', r.x0 + .006, r.x0 + .014, .08, r.y - .05, z - .004, z + .004); });
    [.3, 1.3].forEach(function (z) { wal('kolor', '#d9aa38', r.x0, .47, .5, r.z0 + z, .012, .012, 8); });
    const q = losuj(77), K = ['#a03d1b', '#2c4636', '#d9aa38', '#ecd2a2', '#1d3157', '#762814', '#5688c4', '#fdf6e2', '#577a4e', '#8b2430', '#c8c1b0', '#e38140'];
    let z = r.z0 + .06;
    while (z < r.z1 - .3) { const g = .018 + q() * .03, h = .2 + q() * .16; if (q() < .07) { z += .05; continue; } pud('kolor', K[Math.floor(q() * K.length)], r.x0 + .1 + q() * .03, W - .02, r.gora + .03, r.gora + .03 + h, z, z + g); z += g + .002; }
    kaczka(r.x0 + .12, r.gora + .03, r.z1 - .16, -PI / 2, 1.6); kaczka(r.x0 + .15, r.gora + .03, r.z1 - .26, -PI / 2 + .5, 1.2);
    saturn(4.13, r.wys, 4.76);
    const SX = 4.1, SZA = 3.545, pr = function (h) { return .078 + .022 * h / .17; }; doniczka('#b9ab8b', SX, r.wys, SZA, .1, .17); for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { const h = .018 + j * .036; dodaj('kolor', new T.CylinderGeometry(pr(h + .033) + .0015, pr(h) + .0015, .033, 2, 1, true, (i + j % 2 / 2) * PI / 3, PI / 6), '#161f19', M(SX, r.wys + h + .0165, SZA)); }
    const SR = ['#3d5e48', '#6f8a70', '#577a4e', '#7f9a80'], G0 = [r.x0 - .2, W - .01, 3.2, 3.95]; rosnie = 'regal'; sercowe(SX, r.wys + .165, SZA, .24, 9, 51, G0);
    [[-.075, .8, -.02, 52], [.03, .42, .03, 53], [.13, 1.15, .03, 54]].forEach(function (v) {
      const x = SX + v[0], k = SX + v[0] * .45, y = r.wys, b = r.z0 - .012, e = [x + v[2] * .3, y + .012, b]; rosnie = 'regal'; zwis([[k, y + .155, SZA - .03], [k, y + .2, SZA - .075], [SX + v[0] * .7, y + .165, SZA - .112], [x, y + .05, b + .012], e], v[3], SR, .07, PI, .5);
      rosnie = 'pnacze'; const P = [e, [x + v[2], y - .06, b - .006]], n = Math.ceil(v[1] / .2); for (let i = 1; i <= n; i++) P.push([x + v[2] * (i % 2 ? 1 : -1) * (1 + i * .25), y - .06 - (v[1] - .06) * i / n, b - .008]); zwis(P, v[3] + 9, SR, .085, PI, 0, 3);
    });
    rosnie = ''; doniczka('#fdf6e2', 4.14, r.wys, 4.12, .1, .15); doniczka('#e58a9d', 4.15, r.wys, 4.42, .08, .13); rosnie = 'regal'; sercowe(4.14, r.wys + .14, 4.12, .4, 12, 41, [3.7, W - .01, 3.8, 4.5]); sercowe(4.15, r.wys + .12, 4.42, .34, 10, 42, [3.7, W - .01, 4.1, 4.67]);
    (function () { const x = 4.06, z = 3.83, y = r.wys, b = r.x0 - .014; rosnie = ''; doniczka('#3f6f6a', x, y, z, .072, .12); rosnie = 'regal'; sercowe(x, y + .115, z, .2, 9, 43, [3.85, 4.3, 3.66, 4.0]); const e = [b, y + .012, z + .03];
      zwis([[x - .02, y + .11, z], [x - .055, y + .15, z + .005], [x - .085, y + .1, z + .012], [b + .014, y + .03, z + .024], e], 44, ZIEL, .06, -PI / 2, .5); rosnie = 'pnacze'; zwis([e, [b - .008, y - .07, z + .05], [b - .01, y - .2, z + .03], [b - .01, y - .34, z + .075], [b - .01, y - .5, z + .05]], 45, ZIEL, .09, -PI / 2); rosnie = ''; })();
    const slowo = nazwaSali('teksty', 'teksty'), G = 420, { ile: ILE, sz: SZ, wys: WYS, krok: KROK, pas: PAS } = ZINY;
    for (let i = 0; i < ILE; i++) {
      const c = (r.z0 + r.z1) / 2 + (i - (ILE - 1) / 2) * KROK, o = { grupa: 'zin' + i };
      dodaj('kolor', new T.BoxGeometry(.012, WYS, SZ), '#ecd2a2', M(4.08, r.y + WYS / 2, c), o);
      dodaj('zin:' + i, new T.PlaneGeometry(SZ, WYS), '#ffffff', M(4.073, r.y + WYS / 2, c, -PI / 2), o); if (SZKIC) continue;
      NAPISY['nadruk' + i] = plotno(Math.round(SZ * G), Math.round(PAS * G), function (g, w, h) {
        g.fillStyle = '#f6e6c4'; g.fillRect(0, 0, w, h); g.fillStyle = '#a03d1b'; g.font = '700 ' + Math.round(h * 1.16) + 'px "Poltawski Nowy", Georgia, serif'; g.textBaseline = 'alphabetic';
        const ile = Array.from({ length: ILE }, function (_, k) { return Math.floor(slowo.length / ILE) + ([4, 0, 3, 1, 2].indexOf(k) < slowo.length % ILE ? 1 : 0); }), od = ile.slice(0, i).reduce(function (a, b) { return a + b; }, 0), L = slowo.substr(od, ile[i]).split(''), sz = L.map(function (l) { return g.measureText(l).width; }), luz = (w - sz.reduce(function (a, b) { return a + b; }, 0)) / (L.length + 1); let x = luz; L.forEach(function (l, k) { g.fillText(l, x, h * .9); x += sz[k] + luz; });
      });
      dodaj('nadruk' + i, new T.PlaneGeometry(SZ, PAS), kolor('#ffffff').multiplyScalar(1.25), M(4.0722, r.y + WYS - PAS / 2, c, -PI / 2), o);
    }
    pud('kolor', C, r.x0 + .3, r.x0 + .39, r.y, r.gora, r.z0, r.z1); pud('kolor', C2, r.x0 + .02, r.x0 + .3, r.gora - .004, r.gora, r.z0, r.z1);
  }
  const OMN = { z: 2.08, y: 1.72, s: .36 };
  const CZ = '#161f19', JASNA = '#c99a60', ORZECH = '#55321b', ZLOTO = '#a87a22', SREBRO = '#c8c1b0';
  function sciany() {
    [['nad1', 3.797, 2.306, CZ], ['nad2', 3.529, 2.227, CZ], ['nad3', 3.252, 2.315, CZ], ['olejny', 2.97, 2.45, ZLOTO], ['piwko', 2.965, 2.215, ORZECH], ['wazon', 2.71, 2.33, ZLOTO], ['zegar', 2.72, 2.09, ZLOTO], ['bzdury', 2.815, 1.745, '#dcb67e', .5], ['bukiecik', 2.61, 1.88, '#762814'], ['zolty', 2.606, 1.714, SREBRO], ['mapa', 2.7, 1.448, JASNA, , -.09], ['sukulent', 2.72, .98, JASNA],
      ['vermeer', 2.12, 1.856, ZLOTO, .75], ['domek', 2.445, 1.165, JASNA], ['gracz', 2.17, 1.29, ORZECH, .5], ['ziolo1', 2.36, .86, '#28180f'], ['kapusta', 1.854, 1.262, SREBRO], ['kotek', 1.622, 1.444, '#c65a28'], ['portrecik', 1.653, 2.052, '#d9aa38'], ['kaczka', 1.479, 1.783, ORZECH, .6], ['niebieski', 1.382, 2.076, '#dcb67e', .6],
      ['pan', 1.492, 2.32, '#dcb67e'], ['ziolo2', 1.232, 2.332, '#28180f'], ['kwiaty', .965, 2.343, SREBRO], ['kreza', 1.017, 1.956, CZ], ['kot', 1.252, 1.32, CZ], ['zielona', 1.14, .875, '#577a4e']].forEach(function (o) { obraz(o[0], 'p', o[1], o[2], { rama: o[3], kaczka: o[4], krzywo: o[5] }); });
    [['osmiornica', 4.979, 1.925, CZ], ['mysz', 4.549, 2.113, '#28180f'], ['litera', 4.176, 2.106, JASNA], ['spacer', 3.608, 1.914, CZ], ['wiewiorka', 4.438, 1.718, CZ], ['pinezki', 4.123, 1.671, CZ], ['rysunek', 5.118, 1.5, '#1d3157'], ['hamak', 4.745, 1.464, JASNA, .15], ['ciemny', 5.127, 1.138, '#3c2415'], ['klif', 4.74, 1.035, '#28180f'],
      ['dynia', 4.339, 1.25, '#28180f'], ['ryby', 3.906, 1.167, CZ], ['klocki', 3.458, 1.1, '#28180f'], ['maly', 3.1, 1.206, CZ]].forEach(function (o) { obraz(o[0], 'z', o[1] - .17, o[2] - .05, { rama: o[3], kaczka: o[4] }); });
    [['srebrna', .93, 1.27, SREBRO], ['flaga', .62, 2.0, '#935f31']].forEach(function (o) { obraz(o[0], 'z', o[1], o[2], { rama: o[3] }); });
    (function () {
      const y = 1.135, z = .5, p = function (w, h, dy, k, n) { dodaj('kolor', new T.BoxGeometry(.012 + n * .002, h, w), k, M(ZACH + .008, y + dy, z)); }; p(.4, .55, 0, CZ, 0); p(.37, .52, 0, '#ecd2a2', 1); p(.29, .43, 0, '#5fb9cf', 2); p(.29, .1, -.02, '#b1bd78', 3); p(.29, .17, -.13, '#2c4636', 3);
    })();
    dodaj('kolor', new T.PlaneGeometry(.075, .075), '#e58a9d', M(ZACH + .03, 1.5, 3.93, PI / 2, 0, .06)); dodaj('kolor', new T.PlaneGeometry(.075, .075), '#e58a9d', M(2.9, 1.585, D - .03, PI, 0, -.05));
    obraz('okienny', 'n', 1.1, 1.76, { rama: CZ }); obraz('brazowy', 'n', 1.12, 1.36, { rama: '#28180f' });
    obraz('drzewa', 'w', 1.18, 1.72, { rama: '#6b3a1c', kaczka: .5 }); obraz('pomidory', 'w', 2.98, 1.52, { rama: JASNA });
    [[1.83, 1.78, '#5fb9cf', -.05], [1.94, 1.77, '#e58a9d', .04], [3.02, 1.86, '#f7d65f', .03]].forEach(function (k) { dodaj('kolor', new T.PlaneGeometry(.075, .075), k[2], M(W - .004, k[1], k[0], -PI / 2, 0, k[3])); });
    const kt = { grupa: 'kartki' }; [[OG.lewa - .012, OG.gora - .01, .7], [OG.lewa - OG.w + .012, OG.gora + .004, -.65]].forEach(function (t) { dodaj('kolor', new T.PlaneGeometry(.13, .04), kolor('#eadbc0').multiplyScalar(1.3), M(t[0], t[1], D - .044, PI, 0, t[2]), kt); });
    if (document.getElementById('slownik')) { const f0 = M(1.16, .535, 4.3, 1.42, .05), tm = { grupa: 'tom' }; dodaj('kolor', new T.BoxGeometry(.46, .045, .32), '#762814', f0, tm); dodaj('kolor', new T.BoxGeometry(.43, .05, .29), '#fdf6e2', f0.clone().multiply(M(0, .006, 0)), tm); dodaj('kolor', new T.BoxGeometry(.012, .052, .29), '#b17d45', f0.clone().multiply(M(0, .008, 0)), tm); }
  }
  let wziete = '';
  function tekOgloszenia(G, sz, wy, dl, x) {
    const K = G * OG.px, $ = function (q) { return document.querySelector('.ogloszenie ' + q); }, h = $('h3'), em = h && h.querySelector('em'), li = $('.paski'), R = window.RYSUNKI_PASKOW, PAP = '#fdf6e2', TUSZ = '#1b0f08', RDZA = '#882c08';
    const duze = em ? em.textContent : h ? '' : 'Napisz mi\u00a0maila.', T2 = (h ? em ? h.textContent.split(duze) : ['', h.textContent] : ['W\u00a0jakiejkolwiek sprawie?', '']).map(function (t) { return t.trim(); }), adres = li ? li.querySelector('a').textContent : 'ogrod@janekpuchala.pl';
    return plotno(sz, wy + dl, function (g) {
      const kr = function (px, styl) { g.font = (styl || '') + '600 ' + (px * K).toFixed(1) + 'px "Poltawski Nowy", Georgia, serif'; }, pis = function (t, a, b, px, kol, styl) { kr(px, styl); g.fillStyle = g.strokeStyle = kol; g.lineWidth = px * K * .03; g.lineJoin = 'round'; g.fillText(t, a * K, b * K, (425 - a) * K); g.strokeText(t, a * K, b * K, (425 - a) * K); }, Y = -OG.wyzej;
      g.fillStyle = TUSZ; g.fillRect(0, 0, sz, wy + dl); g.fillStyle = PAP; g.fillRect(1, 1, sz - 2, wy - 1); g.fillStyle = '#d2bfa4'; g.fillRect(sz / 2 - 2, 1, 2, wy - 1); g.fillRect(1, Math.round(wy * .53), sz - 2, 2);
      const zlam = function (t, sz, px, styl) { kr(px, styl); const L = ['']; t.split(' ').reverse().forEach(function (w) { const n = L[0] ? w + ' ' + L[0] : w; if (L[0] && g.measureText(n).width > sz * K) L.unshift(w); else L[0] = n; }); return L; }, B = zlam(duze, 378, 75, 'italic ');
      pis(T2[0], 39, 66 + Y, 32, TUSZ); B.forEach(function (t, i) { pis(t, 36, 142 + Y + i * 69, 75, RDZA, 'italic '); }); zlam(T2[1], 270, 32).forEach(function (t, i) { pis(t, 42, 188 + Y + (B.length - 1) * 69 + i * 36, 32, TUSZ); });
      pis(li ? li.dataset.oderwij : 'oderwij', 307, 259 + Y * 1.5, 21, RDZA, 'italic ');
      for (let i = 0; i < OG.wisi.length; i++) {
        const a = x(i), b = x(i + 1) - a, r = R ? R.rysunki[i] : null, x0 = a + Math.round(b / 2) - 8, y0 = wy + dl - 6; g.fillStyle = PAP; g.fillRect(a + 1, wy, b - 2, dl - 1); g.save(); g.translate(a + b / 2, wy); g.rotate(PI / 2); pis(adres, 13, .3 * OG.pismo, OG.pismo, TUSZ); g.restore();
        if (!r) { g.fillStyle = ['#f7d65f', '#3d5e48', '#c65a28', TUSZ, '#577a4e', '#c65a28', '#2b569c', '#e38140'][i]; g.fillRect(x0 + 3, y0 - 11, 10, 10); } else r.forEach(function (w, y) { for (let k = 0; k < w.length; k++) if (w[k] !== '.') { g.fillStyle = w[k] === 'b' ? '#1a4fc0' : R.kolory[w[k]]; g.fillRect(x0 + k, y0 - r.length + y, 1, 1); } });
      }
    });
  }
  function ogloszenie() {
    const G = 300, sz = Math.round(OG.w * G), wy = Math.round(OG.h * G), dl = Math.round(OG.dl * G), N = OG.wisi.length, x = function (i) { return Math.round(i * sz / N); }, baza = M(OG.lewa - OG.w / 2, OG.gora, D - .02, PI, 0, OG.krzywo), JAS = [1.9, 2.02, 2.06];
    const druk = new T.MeshLambertMaterial({ vertexColors: true, map: tekOgloszenia(G, sz, wy, dl, x), shadowSide: T.FrontSide }), gladki = new T.MeshLambertMaterial({ vertexColors: true, shadowSide: T.FrontSide });
    const wieszaj = function (g, mat, kol, m, i) {
      const n = g.attributes.position.count, k = []; for (let a = 0; a < n; a++) k.push.apply(k, kol.length > 3 ? kol.slice(a * 3, a * 3 + 3) : kol); g.setAttribute('color', new T.Float32BufferAttribute(k, 3)); g.computeVertexNormals(); g.applyMatrix4(m);
      const s = new T.Mesh(g, mat); s.castShadow = s.receiveShadow = true; s.frustumCulled = false; s.userData.pasek = i; scena.add(s); siatki.kartki.push(s);
    };
    const plat = function (w, h, u0, u1, v0, v1, m, luk, i) {
      const g = new T.PlaneGeometry(w, h, 1, luk ? 5 : 1), p = g.attributes.position, u = g.attributes.uv; g.translate(0, -h / 2, 0);
      for (let k = 0; k < p.count; k++) { const t = Math.max(0, -p.getY(k) / h); p.setZ(k, luk * Math.pow(t, 1.4)); u.setXY(k, u0 + (u1 - u0) * u.getX(k), v1 + (v0 - v1) * t); } wieszaj(g, druk, JAS, baza.clone().multiply(m), i);
    };
    plat(OG.w, OG.h, 0, 1, dl / (wy + dl), 1, M(0, 0, 0), 0); OG.wisi.forEach(function (kat, i) { plat((x(i + 1) - x(i)) / G, OG.dl, x(i) / sz, x(i + 1) / sz, 0, dl / (wy + dl), M((x(i) + x(i + 1)) / 2 / G - OG.w / 2, -OG.h, .003, 0, 0, -kat * PI / 180), .018 + hasz(i, 7) * .05, i); });
    const p = [], k = [], pap = kolor('#fdf6e2').toArray().map(function (v, i) { return v * JAS[i]; }), tusz = kolor('#28180f').toArray();
    for (let a = 0; a < sz; a += 2) { const i = Math.floor(a / sz * N), d = 2 + Math.floor(hasz(i, 3) * 6 + hasz(a >> 1, i) * 5), l = a / G - OG.w / 2, r = l + 2 / G; [[0, d, pap], [d, d + 1, tusz]].forEach(function (q) { const g = -OG.h - q[0] / G, e = -OG.h - q[1] / G; p.push(l, g, 0, l, e, 0, r, e, 0, l, g, 0, r, e, 0, r, g, 0); for (let n = 0; n < 6; n++) k.push.apply(k, q[2]); }); }
    const st = new T.BufferGeometry(); st.setAttribute('position', new T.Float32BufferAttribute(p, 3)); wieszaj(st, gladki, k, baza);
    [[0, 0, .25, .18, 0, [.3, 1.35, 2.9]], [.0, .024, .09, .012, .001, tusz], [.032, -.012, .145, .024, .001, tusz]].forEach(function (b) { wieszaj(new T.PlaneGeometry(b[2], b[3]), gladki, b[5], NIEB().multiply(M(b[0], b[1], b[4])), 'niebieska'); });
    [['.publicznie', 3.175, 1.46, .23, .0314, [2.3, 1.45, .06], 'niebieska'], ['.prywatnie', 4.018, 1.62, .18, .045, [.55, 1.2, .5], 'zielona', .05]].forEach(function (q) {
      if (document.querySelector('.karteczki') ? !document.querySelector('.karteczki ' + q[0]) : q[0] !== '.prywatnie') return;
      const m = M(q[1], q[2], D - (q[7] || .0286), PI - .137, 0, q[4]), tlo = q[5];
      [[0, 0, .25, q[3], 0, tlo], [0, .024, .09, .012, .001, tusz], [.012, -.012, .11, .024, .001, tusz]].forEach(function (b) { wieszaj(new T.PlaneGeometry(b[2], b[3]), gladki, b[5], m.clone().multiply(M(b[0], b[1], b[4])), q[6]); });
    });
  }
  function paski() {
    let s = null; try { s = JSON.parse(localStorage.getItem('paski')); } catch (e) {   } const o = (s && Array.isArray(s.o) ? s.o : []).concat(s && +s.k ? [] : [1, 5]);
    siatki.kartki.forEach(function (m) { if (o.indexOf(m.userData.pasek) >= 0 || m.userData.pasek === 'niebieska' && gdzie === 'o-mnie' && !ruch) m.visible = false; }); const w = o.join() + siatki.kartki[0].visible; if (w !== wziete) { wziete = w; renderer.shadowMap.needsUpdate = true; }
  }
  function wejscie(pion) { return pion ? { p: [3.0, 1.6, 4.4], l: [2.5, 1.0, 1.2], fov: 66 } : { p: [3.0, 1.58, 4.5], l: [2.95, 1.12, 1.5], fov: 60 }; }
  function kadr(id, a) {
    const pion = a < 1;
    switch (id) {
      case 'co-u-mnie': return pion ? { p: [1.98, 1.62, 4.3], l: [1.98, .62, 3.55], fov: 60 } : { p: [1.98, 1.66, 4.42], l: [1.98, .56, 3.42], fov: 48 };
      case 'teksty': { const s = (REGAL.z0 + REGAL.z1) / 2, d = pion ? 1.25 : Math.max(1.32, 1.86 / a * 1.05); return { p: [4.08 - d, 1.1, s], l: [4.08, 1.1, s], fov: pion ? 52 : 44, plan: { o: [4.08, REGAL.y, s], x: [0, 0, 1] } }; }
      case 'warsztat': { const d = pion ? 2.5 : Math.max(2.05, 3.0 / a * 1.12); return { p: [ZACH + d, 1.6, 3.62], l: [ZACH, 1.6, 3.62], fov: 46, plan: { o: [ZACH + .03, 1.62, 3.62], x: [0, 0, -1] } }; }
      case 'o-mnie': {
        const h = H0 || 900, R = h > 860 ? 251 : h > 700 ? 204 : 190, m = Math.min(h * a / 2.57, (h - R) / 1.13, 560), d = pion ? 2.3 : .03 + h / .849 / m, y = pion ? 1.55 : 2.15 + ((h - R - 1.13 * m) / 2 + 96 - h / 2) / m;
        const q = function (v) { return OMN.y + (v - 1.615) * OMN.s; }; return { p: [ZACH + d * OMN.s, q(y), OMN.z], l: [ZACH, q(y), OMN.z], fov: 46, plan: { o: [ZACH + .03 * OMN.s, q(1.55), OMN.z], x: [0, 0, -1], s: OMN.s } };
      }
      case 'slownik': return { p: [1.54, 1.38, 4.42], l: [1.2, .47, 4.32], fov: pion ? 56 : 46 };
      case 'praca': return pion ? { p: [2.8, 1.62, 1.16], l: [4.05, .78, 1.16], fov: 62 } : { p: [2.92, 1.66, 1.16], l: [4.02, .74, 1.16], fov: 52 };
      case 'kontakt': {
        const j = LUZEM(W0 || 1600, H0 || 1000), m = j / OG.px, x = j ? OG.lewa - OG.w / 2 : 3.52, y = j ? OG.gora - (H0 / 2 - (W0 > 860 ? 106 : 84)) / m : 1.38 + Math.max(0, 125 / (H0 || 1000) - .166), d = j ? H0 / m / 2 / Math.tan(28 * PI / 180) + .022 : 1.62;
        return { p: [x, y, D - d], l: [x, y, D], fov: j ? 56 : 46, plan: { o: [3.52, 1.38, D - .02], x: [-1, 0, 0] } };
      }
      case 'glosnik': return pion ? { p: [3.02, 1.2, 4.5], l: [4.02, .72, 4.86], fov: 58 } : { p: [3.0, 1.18, 4.42], l: [4.02, .92, 5.12], fov: 46 };
      case 'ksiega': return { p: [2.44 + STOLEK, 1.36, 4.42], l: [2.51 + STOLEK, .47, 3.92], fov: pion ? 56 : 46 };
      case 'okno': return { p: [2.72 + OX, 1.56, pion ? 1.5 : 1.24], l: [2.72 + OX, 1.56, 0], fov: pion ? 52 : 46, plan: { o: [2.72 + OX, 1.5, .03], x: [1, 0, 0] } };
      case 'naprzeciwko': { const d = pion ? .915 / a : 1.02, x = OX + (pion ? 2.888 : 2.62 - Math.max(0, a - 1.6) * .42), y0 = pion ? .66 + .4245 * d : 1.23, y = y0 - (blok ? pochyl * d / blok.f : 0); return { p: [x, y, d], l: [x, y, 0], y0: y0, fov: pion ? 46 : 52, plan: { o: [x, y, 0], x: [1, 0, 0] } }; }
      case 'korytarz': return { p: [3.52, 1.42, D + (pion ? 2.36 : 2.45)], l: [3.52, pion ? 1.12 : 1.08, D], fov: pion ? 66 : 52, plan: { o: [3.52, 1.42, D + .04], x: [1, 0, 0] } };
      case 'prog': return pion ? { p: [3.5, 1.66, 5.36], l: [3.0, 1.9, 1.5], fov: 74 } : { p: [3.6, 1.68, 5.36], l: [3.9, 1.2, 2.2], fov: 60 };
      case 'gazetka': return pion ? { p: [3.42, 1.72, 5.3], l: [1.7, -.35, 1.5], fov: 74 } : { p: [3.52, 1.72, 5.3], l: [1.72, .12, 1.7], fov: 58 };
      case 'wierzba': { const d = Math.min(.4035, .53 / a) * 1.178; return { p: [W - .04 - d, WIERZBA.y, WIERZBA.z], l: [W, WIERZBA.y, WIERZBA.z], fov: 46 }; }
      default: return miejsce && gdzie === 'wejscie' ? miejsce : wejscie(pion);
    }
  }
  const GRUPY = { 'co-u-mnie': 'lawa', teksty: 'ziny', warsztat: 'projekty', slownik: 'tom', 'o-mnie': 'zachod', kontakt: 'kartki', ksiega: 'ksiega', okno: 'szyba', naprzeciwko: 'szyba' };
  let renderer, scena, kam, cel, plansza, post, canvas, W0 = 0, H0 = 0, piks = 3, wiersze = 0;
  let start = null, gotowe = false, spokoj = false, chodzenie = false, doRys = true, reflektor, ambient, zegarT = 0;
  const siatki = {}, oczy = [], sluchacze = [], lampy = []; let podlane = 0, ciemno = false, zawias = null, kwiaty = null;
  let poza = { p: new T.Vector3(), yaw: 0, pitch: 0, roll: 0, fov: 50 }, ruch = null, gdzie = 'gazetka', utrata = false;
  function lut() {
    const N = 32, dane = new Uint8Array(N * N * N * 4), lab = function (r, g, b) {
      const f = function (c) { return c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); }; r = f(r); g = f(g); b = f(b);
      const l = Math.cbrt(.4122 * r + .5363 * g + .0515 * b), m = Math.cbrt(.2119 * r + .6807 * g + .1074 * b), s = Math.cbrt(.0883 * r + .2817 * g + .63 * b);
      return [.2105 * l + .7936 * m - .0041 * s, 1.978 * l - 2.4286 * m + .4506 * s, .0259 * l + .7828 * m - .8087 * s];
    };
    const P = PALETA.map(function (h) { const c = parseInt(h.slice(1), 16), r = c >> 16, g = c >> 8 & 255, b = c & 255; return { r: r, g: g, b: b, l: lab(r / 255, g / 255, b / 255) }; });
    for (let b = 0; b < N; b++) for (let g = 0; g < N; g++) for (let r = 0; r < N; r++) {
      const c = lab(r / 31, g / 31, b / 31); let best = 0, bd = 9;
      for (let i = 0; i < P.length; i++) { const q = P[i].l, d = (c[0] - q[0]) * (c[0] - q[0]) * 1.1 + ((c[1] - q[1]) * (c[1] - q[1]) + (c[2] - q[2]) * (c[2] - q[2])) * 2.2; if (d < bd) { bd = d; best = i; } }
      const i = (g * N * N + b * N + r) * 4; dane[i] = P[best].r; dane[i + 1] = P[best].g; dane[i + 2] = P[best].b; dane[i + 3] = 255;
    }
    const t = new T.DataTexture(dane, N * N, N, T.RGBAFormat); t.magFilter = t.minFilter = T.NearestFilter; t.needsUpdate = true; return t;
  }
  const FRAG = [
    'precision highp float; precision highp sampler2D;',
    'uniform sampler2D tK, tG, tL; uniform vec2 uR; uniform float uN, uF, uSiew, uJas; uniform vec4 uI[3]; out vec4 wy;',
    'float lin(float d){ float z=d*2.-1.; return 2.*uN*uF/(uF+uN-z*(uF-uN)); }',
    'float bay(ivec2 p){ int x=p.x&3, y=p.y&3; int m[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5); return (float(m[y*4+x])+.5)/16.; }',
    'bool ramie(float a, float b, float r){ float t=1.-a/r; return t>=0. && b<=floor(t*t*2.2*min(1.,r/9.)+.5); }',
    'bool gwiazda(vec2 o, float r){ o=abs(o); return ramie(o.x,o.y,r) || ramie(o.y,o.x,r); }',
    'int iskra(ivec2 p){ for(int i=0;i<3;i++){ vec4 s=uI[i]; if(s.w<.5 || lin(texelFetch(tG,ivec2(s.xy),0).r)<s.z) continue; vec2 o=vec2(p-ivec2(s.xy)); float r=floor(s.w); if(max(abs(o.x),abs(o.y))>r+2.) return 0;',
    '    if(gwiazda(o,r)) return 1; if(s.w>r && (o==vec2(-r-2.,r-1.) || o==vec2(r-1.,r+2.) || o==vec2(r+1.,2.-r))) return 2; vec2 e=vec2(1.,0.); return gwiazda(o+e,r) || gwiazda(o-e,r) || gwiazda(o+e.yx,r) || gwiazda(o-e.yx,r) ? 3 : 0; } return 0; }',
    'void main(){',
    '  ivec2 p=ivec2(gl_FragCoord.xy), mx=ivec2(uR)-1; int z=iskra(p); if(z==1 || z==2){ wy=z==1 ? vec4(.992,.965,.886,1.) : vec4(.969,.839,.373,1.); return; }',
    '  vec4 k0=texelFetch(tK,p,0); if(k0.a>5.){ wy=vec4(0.,0.,0.,z==3 ? .5 : 0.); return; } vec3 c=k0.rgb; float d=lin(texelFetch(tG,p,0).r); ivec2 b=p; if(k0.a<0.){ int n=int(-k0.a-.5); b+=ivec2(n&3,n>>2); }',
    '  float ao=0., r=.22*uR.y/max(d,.3);',
    '  for(int i=0;i<14;i++){ float a=float(i)*2.4+float((p.x&1)+(p.y&1)*2)*.8, q=r*sqrt((float(i)+.5)/14.);',
    '    float e=lin(texelFetch(tG,clamp(p+ivec2(cos(a)*q,sin(a)*q),ivec2(0),mx),0).r), k=d-e; ao+=smoothstep(.015,.09,k)*(1.-smoothstep(.18,.5,k)); }',
    '  c*=1.-.62*ao/14.*1.7;',
    '  c*=uJas; c=c*(1.+c*.12)/(1.+c*.62);',
    '  c=pow(clamp(c,0.,1.),vec3(1./2.2));',
    '  vec2 v=(gl_FragCoord.xy/uR-.5); c*=1.-dot(v,v)*.42;',
    '  c+=(bay(b)-.5)*uSiew; c=clamp(c,0.,1.);',
    '  ivec3 q=ivec3(c*31.+.5); wy=vec4(texelFetch(tL,ivec2(q.b*32+q.r,q.g),0).rgb,1.);',
    '  if(z==3) wy.rgb*=.5;',
    '}'].join('\n');
  function materialy(gotoweTek) {
    const lam = function (o) { return new T.MeshLambertMaterial(Object.assign({ vertexColors: true }, o)); };
    const mapy = {
      parkiet: tekParkiet(), sztruks: tekSztruks(), fornir: tekSloje([118, 66, 32], [176, 112, 62], 9), ciemne: tekSloje([46, 25, 15], [82, 48, 29], 11),
      szafka: tekSloje([176, 104, 44], [222, 154, 82], 7), tkanina: tekTkanina([48, 92, 88], [78, 128, 118]), dywan: tekTkanina([38, 24, 16], [66, 44, 30]), lustro: tekLustro(), numer: tekNumer(), deska: tekDeska(), papier: tekPapier(),
    };
    return function (n) {
      if (n === 'kolor' || n === 'glosnik') return lam({});
      if (n === 'lisc') return lam({ side: T.DoubleSide });
      if (n === 'kwiat') { const m = lam({ side: T.DoubleSide }); m.onBeforeCompile = function (s) { s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n reflectedLight.indirectDiffuse *= 2.6;'); }; return m; }
      if (n === 'papier') { const m = lam({ map: mapy.papier }); m.onBeforeCompile = function (s) { s.uniforms.zar = ZAR; s.fragmentShader = 'uniform vec2 zar;\n' + s.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n reflectedLight.directDiffuse *= zar.y; reflectedLight.indirectDiffuse = reflectedLight.indirectDiffuse * zar.y + diffuseColor.rgb * mix(vec3(.62, .2, .04), vec3(2.1, 1.14, .37), pow(max(dot(geometry.normal, geometry.viewDir), 0.), 1.7)) * zar.x;'); }; return m; }
      if (n === 'klosz') return lam({ side: T.DoubleSide });
      if (n === 'swiec') return new T.MeshBasicMaterial({ vertexColors: true });
      if (n === 'noc') return new T.MeshBasicMaterial({ map: tekNoc() });
      if (mapy[n]) return lam({ map: mapy[n] });
      if (n.indexOf('nadruk') === 0) return lam({ map: NAPISY[n] });
      if (n.indexOf('napis') === 0) return n.indexOf('napisSwieci') ? lam({ map: NAPISY[n.slice(6)], alphaTest: .5, side: T.DoubleSide }) : new T.MeshBasicMaterial({ map: NAPISY[n.slice(12)], alphaTest: .5, side: T.DoubleSide, vertexColors: true });
      const [rodzaj, k] = n.split(':'), t = gotoweTek[(rodzaj === 'obraz' || rodzaj === 'foto' ? '' : rodzaj + ':') + k];
      if (rodzaj === 'foto') { const m = lam(t ? { map: t } : KARTKI[k] ? {} : { color: 0x141a17 }), d = DZIURY[k] = { value: 0 }; m.onBeforeCompile = function (s) { s.uniforms.dziura = d; s.fragmentShader = 'uniform float dziura;\n' + s.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n gl_FragColor.a = 1. + dziura * 8.;'); }; return m; }
      if (t && rodzaj === 'szyba') return new T.MeshBasicMaterial({ map: t, vertexColors: true });
      return t ? lam({ map: t, alphaTest: rodzaj === 'wierzba' ? .5 : 0 }) : lam({ color: 0xb17d45 });
    };
  }
  function wczytaj() {
    const zr = Object.assign({}, window.OBRAZY || {}); const m = window.MINIATURY || {};
    (m.odbitki || []).forEach(function (u, i) { zr['odbitka:' + i] = u; }); (m.projekty || []).forEach(function (u, i) { zr['projekt:' + i] = u; }); (m.portret || []).forEach(function (u, i) { zr['portret:' + i] = u; }); (m.ziny || []).forEach(function (u, i) { zr['zin:' + i] = u; }); (m.szyba || []).forEach(function (u, i) { zr['szyba:' + i] = u; }); (m.wierzba || []).forEach(function (u, i) { zr['wierzba:' + i] = u; });
    const wyn = {};
    return Promise.all(Object.keys(zr).map(function (n) {
      return new Promise(function (ok) {
        const im = new Image();
        im.onload = function () { const t = new T.Texture(im); t.encoding = T.sRGBEncoding; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.needsUpdate = true; wyn[n] = t; ok(); };
        im.onerror = ok; im.src = zr[n];
      });
    }).concat(document.fonts && document.fonts.load ? Promise.race([Promise.all(['', 'italic '].map(function (k) { return document.fonts.load(k + '600 20px "Poltawski Nowy"', 'Napisz mi maila. ąśżć'); })).catch(Boolean), new Promise(function (ok) { setTimeout(ok, 1200); })]) : [])).then(function () { return wyn; });
  }
  function lampa(hex, moc, zasieg, x, y, z, cien) {
    const l = new T.PointLight(kolor(hex), moc, zasieg, 1.6); l.position.set(x, y, z);
    if (cien) { l.castShadow = true; l.shadow.mapSize.set(cien, cien); l.shadow.bias = -.004; l.shadow.normalBias = .02; l.shadow.radius = 2.2; l.shadow.camera.near = .06; l.shadow.camera.far = 7; }
    l.userData.moc = moc; l.userData.p = [x, y, z]; lampy.push(l); scena.add(l); return l;
  }
  function wystartuj(cv, opcje) {
    canvas = cv; opcje = opcje || {}; spokoj = !!opcje.spokoj; podlane = opcje.podlane || 0; ciemno = !!opcje.ciemno; naWolno = opcje.naWolno; kwiaty = opcje.bukiet;
    try {
      const gl = cv.getContext('webgl2', { antialias: false, alpha: true, powerPreference: 'low-power', preserveDrawingBuffer: !!opcje.zrzut });
      if (!gl) return Promise.reject(new Error('brak WebGL2'));
      renderer = new T.WebGLRenderer({ canvas: cv, context: gl, antialias: false, alpha: true });
    } catch (e) { return Promise.reject(e); }
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); utrata = true; const dojazd = ruch; ruch = null; (opcje.naUtrate || Boolean)(); if (dojazd) dojazd.ok(); });
    cv.addEventListener('webglcontextrestored', function () { utrata = false; if (koniec) return; renderer.shadowMap.needsUpdate = true; zmierz(); doRys = true; (opcje.naPowrot || Boolean)(); });
    renderer.setPixelRatio(1); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
    const oddech = function () { return new Promise(function (ok) { setTimeout(ok, 0); }); };
    return wczytaj().then(async function (tek) {
      scena = new T.Scene(); scena.background = kolor('#10172b'); kam = new T.PerspectiveCamera(50, 1, .06, 17); kam.rotation.order = 'YXZ';
      zbuduj(); await oddech();
      const mat = materialy(tek), mm = {}; await oddech();
      Object.keys(wiadra).forEach(function (k) {
        const w = wiadra[k], g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(w.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(w.n, 3));
        g.setAttribute('uv', new T.Float32BufferAttribute(w.u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(w.c, 3));
        const m = new T.Mesh(g, mm[w.mat] || (mm[w.mat] = mat(w.mat)));
        const swieci = w.mat === 'swiec' || w.mat.indexOf('napisSwieci') === 0 || w.mat === 'noc' || w.mat === 'klosz' || w.grupa === 'bezcienia';
        m.userData.mat = w.mat; m.castShadow = !swieci; m.receiveShadow = !(w.mat === 'swiec' || w.mat === 'noc' || w.mat === 'papier'); m.frustumCulled = false;
        scena.add(m); (siatki[w.grupa] || (siatki[w.grupa] = [])).push(m); delete wiadra[k];
      });
      for (let i = 0; i < ZINY.ile; i++) { siatki.ziny = (siatki.ziny || []).concat(siatki['zin' + i]); } ogloszenie(); await oddech();
      zawias = new T.Group(); zawias.position.set(3.94, 0, D + .01); scena.add(zawias); ['drzwi', 'kartki'].forEach(function (g) { (siatki[g] || []).forEach(function (m) { m.position.set(-3.94, 0, -D - .01); zawias.add(m); }); }); (siatki.korytarz || []).forEach(function (m) { m.castShadow = false; m.visible = false; });
      lampa('#ffd49a', 2.3, 6.2, LAMPA.x + .2, 1.24, LAMPA.z + .2, 512); lampa('#ffb058', 1.9, 5.6, 3.98, .84, 2.68, 512); lampa('#ffbd70', 1.6, 5.2, 1.06, 1.15, 5.16, 512);
      lampa('#ffdca8', .7, 3.0, 3.8, 1.5, .55, 0); lampa('#ffc888', .42, 3.2, 3.2, 1.95, 4.5, 0);
      ambient = new T.HemisphereLight(kolor('#ffdcae'), kolor('#5a4030'), .27); scena.add(ambient);
      reflektor = new T.PointLight(kolor('#ffe3b4'), 0, 4, 1.4); scena.add(reflektor);
      [[1.44, 1.27, 1.49, .8, '#ffd9a0'], [4.1, .78, 2.66, 1.0, '#ffb65e']].forEach(poswiata);
      zrobOczy(); urosnij(1 + .09 * podlane);
      plansza = new T.Scene(); const pk = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); plansza.userData.k = pk;
      post = new T.ShaderMaterial({
        glslVersion: T.GLSL3, depthTest: false, depthWrite: false, vertexShader: 'void main(){ gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: FRAG,
        uniforms: { tK: { value: null }, tG: { value: null }, tL: { value: lut() }, uR: { value: new T.Vector2(1, 1) }, uN: { value: .06 }, uF: { value: 17 }, uSiew: { value: .115 }, uJas: { value: 1.0 }, uI: { value: [new T.Vector4(), new T.Vector4(), new T.Vector4()] } },
      });
      const q = new T.Mesh(new T.PlaneGeometry(2, 2), post); q.frustumCulled = false; plansza.add(q);
      renderer.shadowMap.needsUpdate = true;
      gotowe = true; swiatla(!ciemno); start = performance.now(); ustawPoze(kadr(gdzie, 1.6)); zmierz(); window.addEventListener('resize', function () { zmierz(); if (!ruch && !chodzenie) ustawPoze(kadr(gdzie, W0 / H0)); powiadom(); });
      await oddech(); await programy(renderer.getContext());
      requestAnimationFrame(petla);
    });
  }
  function programy(gl) {
    const e = gl.getExtension('KHR_parallel_shader_compile'); renderer.debug.checkShaderErrors = false;
    renderer.setRenderTarget(cel); renderer.compile(scena, kam); renderer.setRenderTarget(null); renderer.compile(plansza, plansza.userData.k);
    return new Promise(function (ok) { const t0 = performance.now(); (function czy() { if (!e || performance.now() - t0 > 8000 || renderer.info.programs.every(function (p) { return gl.getProgramParameter(p.program, e.COMPLETION_STATUS_KHR); })) ok(); else setTimeout(czy, 30); })(); });
  }
  let stoi = '';
  function postawBukiet() {
    const a = W0 / H0, st = a < 1 && gdzie !== 'ksiega', q = st ? [2.5 + STOLEK, 3.93, .4] : a >= 1 && a < 1.46 ? [.8 + LAWA.przesun, 3.53, .3] : a <= 1.7 ? [.84 + LAWA.przesun, 3.77, .3] : [.79 + LAWA.przesun, 3.9, .3], y = st ? .458 : LAWA.y, sk = st ? .92 : 1.2; if (!siatki.bukiet || stoi === '' + q) return; stoi = '' + q;
    siatki.wazon.concat(siatki.bukiet).forEach(function (m) { m.position.set(q[0], y, q[1]); m.rotation.y = q[2]; m.scale.setScalar(sk); }); siatki.ksiega.forEach(function (m) { m.visible = !st; });
    BRYLY.bukiet = [q[0] - .17 * sk, y, q[1] - .17 * sk, q[0] + .17 * sk, y + .55 * sk, q[1] + .17 * sk]; renderer.shadowMap.needsUpdate = true; doRys = true;
  }
  function przechyl(m, kat, y, z) { const b = m.userData.baza || (m.userData.baza = m.position.clone()), C = Math.cos(kat), S = Math.sin(kat); m.rotation.x = kat; m.position.set(b.x, b.y + y - y * C + z * S, b.z + z - y * S - z * C); }
  const GESTY = {
    teksty: [9, 85, function (n) { for (let i = 0; i < ZINY.ile; i++) siatki['zin' + i].forEach(function (m) { m.position.y = [0, .018, .032, .018][n - i] || 0; }); }],
    kontakt: [13, 75, function (n) { siatki.kartki.forEach(function (m) { const i = m.userData.pasek; if (typeof i === 'number') przechyl(m, [0, .14, .34, .4, .22, .08][n - i] || 0, OG.gora - OG.h, D - .023); }); }],
    kanapa: [8, 75, function (n) { siatki.poducha.forEach(function (m) { m.position.y = [0, .022, .04, .026, .006, 0][n] || 0; }); siatki.okulary.forEach(function (m) { m.position.y = [0, .02, .052, .068, .058, .03, 0, .008][n] || 0; }); }],
  }, trwa = {};
  function miejscaIskry(k) {
    const na = function (m, x, y, z, g, l) { const v = w3(x, y, z).applyMatrix4(m); return [v.x, v.y, v.z, g, l]; }, E = EKRANY[k], b = BRYLY[k];
    if (E) { const m = M(E.x, E.y, E.z, E.ry); return [1, -1].map(function (s) { return na(m, -.02, E.h / 2 - .015, s * (E.w / 2 - .015)); }); }
    if (k === 'kanapa') { const m = M(2.57, .606, 2.43, .2, -.62, 0, .72); return [na(m, .098, .09, .01, 'okulary'), na(m, -.03, .09, .01, 'okulary'), na(M(2.56, .53, 2.38, -.4, .06), .22, .07, .18, 'poducha')]; }
    if (k === 'teksty') return [[4, .13], [0, -.13], [3, .13], [1, .13], [2, .13]].map(function (q) { return [4.06, REGAL.y + ZINY.wys - .012, (REGAL.z0 + REGAL.z1) / 2 + (q[0] - (ZINY.ile - 1) / 2) * ZINY.krok + q[1], 'zin' + q[0]]; });
    if (k === 'kontakt') return [[OG.lewa - OG.w + .01, OG.gora, D - .06], [OG.lewa - .01, OG.gora - .01, D - .06], [OG.lewa - OG.w + .01, OG.gora - OG.h, D - .06]];
    if (k === 'rama') return [[-1, 1], [1, -1], [1, 1]].map(function (q) { return [W - .06, WIERZBA.y + q[1] * .275, WIERZBA.z + q[0] * .34]; });
    if (KARTKI[k]) return [[KARTKI[k].x + KARTKA * .42, KARTKI[k].y + KARTKA * .42, .03]];
    if (k === 'karteczki') return ['k-badyle', 'k-spacer', 'k-farmer'].map(function (n) { return [KARTKI[n].x + KARTKA * .42, KARTKI[n].y + KARTKA * .42, .03]; });
    if (k === 'naprzeciwko') return [[2.74, 2.27, .03], [1.42, 1.9, .03], [3.52, 2.0, .03]];
    return b ? [[(b[0] + b[3]) / 2, b[4], (b[2] + b[5]) / 2, '', .3]] : null;
  }
  const BLYSK = [.25, .5, .85, 1, 1, .75, .45, .2]; let iskra = null, gasnie = 0;
  const widok = function () { return [poza.p.x, poza.p.y, poza.p.z, poza.yaw, poza.pitch, poza.fov].join(); };
  function blysk(k, razy, dl, przy) {
    if (przy) przy = przy.concat(widok()); clearTimeout(gasnie); if (iskra) { iskra = null; doRys = true; } let m = k && gotowe && miejscaIskry(k), od = 0; if (!m) return;
    if (przy) m = m.map(function (q) { const e = naEkran(q[0], q[1], q[2]); return [e ? Math.hypot(e.x - przy[0], e.y - przy[1]) : 1e6, q]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (z) { return z[1]; });
    if (spokoj) { iskra = { m: m, od: 0, f: 1, przy: przy }; doRys = true; if (razy === 1) gasnie = setTimeout(blysk, 700); return; }
    (function klatka(n) { iskra = n < BLYSK.length ? { m: m, od: od, f: BLYSK[n], przy: przy } : null; doRys = true; if (iskra) gasnie = setTimeout(klatka, dl || 70, n + 1); else if (--razy > 0) { od++; gasnie = setTimeout(klatka, 800, 0); } })(0);
  }
  let naIskre = null;
  function pikselIskry(q) {
    const g = q[3] && siatki[q[3]], v = w3(q[0], q[1] + (g && g[0] ? g[0].position.y : 0), q[2]).applyMatrix4(kam.matrixWorldInverse), dal = -v.z; if (dal < .15) return null; v.applyMatrix4(kam.projectionMatrix);
    const x = Math.floor((v.x * .5 + .5) * cel.width), y = Math.floor((v.y * .5 + .5) * cel.height); if (x < 5 || y < 5 || x > cel.width - 6 || y > cel.height - 6 || naIskre && !naIskre((x + .5) * piks, (cel.height - y - .5) * piks)) return null;
    return [x, y, dal - (q[4] || .08), T.MathUtils.clamp(.09 * cel.height / 2 / Math.tan(kam.fov * PI / 360) / dal, 6, 12)];
  }
  function ulozIskre() {
    const I = post.uniforms.uI.value, L = [], p = iskra && iskra.przy && iskra.przy[2] === widok() && iskra.przy; if (iskra) for (let i = 0; i < iskra.m.length && L.length < (p ? 2 : 3); i++) { const q = pikselIskry(iskra.m[(i + iskra.od) % iskra.m.length]); if (q) L.push(q); } if (p) L.push([Math.floor(p[0] / piks), cel.height - 1 - Math.floor(p[1] / piks), -1, 8]);
    I.forEach(function (v, i) { const q = L[i]; if (q) v.set(q[0], q[1], q[2], Math.max(1, Math.round(q[3] * iskra.f)) + (iskra.f === 1 ? .3 : 0)); else v.w = 0; });
  }
  function blyszczy(k) { naEkran(0, 0, 0); return (miejscaIskry(k) || []).some(function (q) { return pikselIskry(q); }); }
  function gest(k) {
    if (!gotowe || spokoj || trwa[k]) return; if (k === 'naprzeciwko') { const N = window.Naprzeciwko; if (N && N.neon) N.neon.mignij(); return; }
    const G = GESTY[k]; if (!G) return; trwa[k] = true; (function krok(n) { G[2](n); doRys = true; if (n < G[0]) setTimeout(krok, G[1], n + 1); else trwa[k] = false; })(1);
  }
  function zmierz() {
    if (!gotowe) return;
    W0 = canvas.parentElement.clientWidth || innerWidth; H0 = canvas.parentElement.clientHeight || innerHeight;
    const dpr = window.devicePixelRatio || 1, wie = wiersze || Math.max(170, Math.min(300, H0 / 3)), px = Math.max(1, Math.round(H0 / wie * dpr)) / dpr, w = Math.max(8, Math.ceil(W0 / px)), h = Math.max(6, Math.ceil(H0 / px));
    piks = px;
    renderer.setSize(w, h, false); canvas.style.width = (w * px) + 'px'; canvas.style.height = (h * px) + 'px';
    if (cel) cel.dispose();
    cel = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, minFilter: T.NearestFilter, magFilter: T.NearestFilter }); cel.depthTexture = new T.DepthTexture(w, h); cel.depthTexture.type = T.UnsignedIntType;
    post.uniforms.tK.value = cel.texture; post.uniforms.tG.value = cel.depthTexture; post.uniforms.uR.value.set(w, h);
    kam.aspect = w / h; kam.updateProjectionMatrix(); postawBukiet(); ustawBlok(); doRys = true;
  }
  function katy(p, l) { const x = l[0] - p[0], y = l[1] - p[1], z = l[2] - p[2]; return { yaw: Math.atan2(-x, -z), pitch: Math.atan2(y, Math.hypot(x, z)) }; }
  function ustawPoze(k) { const a = katy(k.p, k.l); poza.p.set(k.p[0], k.p[1], k.p[2]); poza.yaw = a.yaw; poza.pitch = a.pitch; poza.fov = k.fov; doRys = true; }
  let golaSciana = false;
  function widoczne() { const gola = gdzie === 'o-mnie'; if (gola !== golaSciana) { golaSciana = gola; renderer.shadowMap.needsUpdate = true; }
    Object.values(GRUPY).forEach(function (g) { (siatki[g] || []).forEach(function (m) { m.visible = !(GRUPY[gdzie] === g && (!ruch || gdzie === 'naprzeciwko' || gdzie === 'o-mnie')); }); }); paski(); (siatki.korytarz || []).forEach(function (m) { m.visible = gdzie === 'korytarz'; }); siatki.zonkile.forEach(function (m) { m.visible = gdzie !== 'o-mnie' || W0 > H0; }); if (W0 < H0 && gdzie !== 'ksiega') siatki.ksiega.forEach(function (m) { m.visible = false; }); mruga = ''; ustawBlok(); doRys = true; }
  function swiatlo() {
    const s = { 'co-u-mnie': [1.98, 1.5, 3.9, 1.0], teksty: [3.0, 1.75, 4.2, .75], warsztat: [2.2, 2.2, 3.62, .85], 'o-mnie': [1.6, 2.2, 2.4, .5], slownik: [1.6, 1.5, 4.2, .55], praca: [3.0, 1.9, 1.3, .5], kontakt: [3.4, 1.9, 4.3, .9], ksiega: [2.7, 1.5, 4.4, .8], okno: [3.3, 1.9, 1.2, .5], naprzeciwko: [3.3, 1.9, 1.2, .1], korytarz: [3.3, 2.15, D + 1.5, .95] }[gdzie];
    if (s) { reflektor.position.set(s[0], s[1], s[2]); reflektor.intensity = s[3] * (ciemno ? .3 : 1); } else reflektor.intensity = 0;
    if (!ruch) przygas = przySzybie(); natezenia();
  }
  let przygas = 0, blaskLampionow = 0; const przySzybie = function () { return gdzie === 'naprzeciwko' ? 1 : 0; }, ZOSTAJE = [.17, .12, .12, 0, .12];
  function natezenia() {
    const tu = gdzie === 'naprzeciwko'; lampy.forEach(function (l, i) { l.intensity = (!ciemno ? l.userData.moc : i === 1 ? l.userData.moc * .8 : i === 3 ? 1.15 * blaskLampionow : 0) * (1 - (1 - ZOSTAJE[i]) * przygas); }); ambient.intensity = (ciemno ? .1 : .27) * (1 - .63 * przygas);
    reflektor.distance = tu ? .92 : 4; reflektor.color.set(tu ? '#ffcf8a' : '#ffe3b4').convertSRGBToLinear(); ambient.color.set(tu ? '#ffb877' : '#ffdcae').convertSRGBToLinear(); if (tu) { reflektor.position.set(OX + (W0 < H0 ? 2.56 : 2.04), W0 < H0 ? .92 : 1.02, .42); reflektor.intensity = 2.5 * przygas * (ciemno ? .35 : 1); }
  }
  let blok = null, lupa = false, wychyl = 0, pochyl = 0, skrawek = null;
  function ktoPatrzy() {
    const d = gdzie === 'naprzeciwko' && W0 < H0; siatki.patrzy.forEach(function (m) { if (d !== m.position.x > 0) { m.position.set(d ? .26 : 0, d ? -.225 : 0, d ? -.1 : 0); renderer.shadowMap.needsUpdate = true; } });
    siatki.krzeslo.forEach(function (m) { m.visible = !d || !!ruch; }); natezenia();
  }
  function ustawBlok() {
    ktoPatrzy();
    const N = window.Naprzeciwko, przy = gdzie === 'naprzeciwko', dla = cel ? [cel.width, cel.height, piks].join() : ''; if (!N || !cel) return;
    siatki.noc.forEach(function (m) { m.visible = false; }); oczy.forEach(function (m) { m.visible = !przy || !!ruch; }); if (!document.getElementById('okno')) delete BRYLY.okno;
    if (!blok || przy && (blok.dla !== dla || blok.warstwy !== N.warstwy())) {
      const k = kadr('naprzeciwko', W0 / H0), w = cel.width, h = cel.height, f = h / 2 / Math.tan(k.fov * PI / 360), X = function (x, z) { return w / 2 + (x - k.p[0]) / (k.p[2] - z) * f; },
        szyby = [[.975, 1.605, .935], [1.755, 2.385, .935], [2.535, 3.225, .62]].map(function (o) { o = [o[0] + OX, o[1] + OX, o[2]]; return { a: Math.max(X(o[0], -.03), X(o[0], .02)), b: Math.min(X(o[1], -.03), X(o[1], .02)), d: h / 2 + (k.y0 - o[2]) / (k.p[2] + .03) * f }; });
      if (blok) blok.m.forEach(function (m) { scena.remove(m); m.material.uniforms.t.value.dispose(); m.material.dispose(); m.geometry.dispose(); }); let zPokoju = 0; const metr = (k.p[2] + 6) / f, L = N.plotno(w, h, piks, szyby, latka, function (y) { return zPokoju = Math.max(-40, Math.min(140, Math.round(((W0 < H0 ? 2.15 : 2.26) - k.y0) / metr + y - h / 2))); });
      blok = { dla: dla, warstwy: L, w: w, h: h, f: f, przy: true, m: L.map(function (l) {
        const t = new T.CanvasTexture(l.c), s = (k.p[2] - l.z) / f; t.magFilter = T.NearestFilter; t.minFilter = T.LinearMipmapLinearFilter;
        const m = new T.Mesh(new T.PlaneGeometry(l.c.width * s, l.c.height * s), new T.ShaderMaterial({ uniforms: { t: { value: t }, z: { value: 1 } }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
          fragmentShader: 'varying vec2 u; uniform sampler2D t; uniform float z; void main(){ vec4 k=texture2D(t,u); if(k.a<.5) discard; vec3 y=pow(k.rgb/k.a,vec3(2.2)), a=1.-.62*y; gl_FragColor=vec4((sqrt(a*a+.48*y)-a)/.24,z); }' }));
        m.frustumCulled = false; m.userData.l = l; scena.add(m); return m;
      }), x: 0, s: 0 }; const q = N.kot(), c = kadr('wejscie', W0 / H0).p, o = OX + (W0 < H0 ? 2.07 : 2.88), s = metr; blok.zPokoju = zPokoju; blok.bok = q ? c[0] + (o - c[0]) * (c[2] + 6) / c[2] - k.p[0] - (q[0] + q[2] / 2 - w / 2) * s : 0; przesunBlok(0, pochyl);
    }
    const skad = gdzie === 'gazetka' ? 'gazetka' : 'wejscie'; if (!SZKIC && N.neon && blok.neon !== dla + skad) {
      const c = (skad === 'gazetka' ? kadr(skad, W0 / H0) : wejscie(W0 < H0)).p, m = blok.m[1].userData, l = m.l, dal = (c[2] - l.z) / c[2], gora = c[1] + (2.365 - c[1]) * dal; blok.neon = dla + skad;
      N.neon.ustaw(nazwaSali('naprzeciwko', 'projekty'), [[1.375, 2.005], [2.155, 2.785]].map(function (s) { return s.map(function (e) { return (c[0] + (e - c[0]) * dal - m.x - blok.bok) / m.s + l.c.width / 2 + l.x; }); }), l.y + l.c.height / 2 + (m.y + N.przes(l, blok.zPokoju) * m.s - gora) / m.s);
    }
    if (!ruch) ulozWarstwy(przy ? 0 : blok.bok, przy ? N.s : blok.zPokoju); blok.m[3].visible = przy; if (blok.przy !== przy) { blok.przy = przy; const t = blok.m[1].material.uniforms.t.value; t.generateMipmaps = !przy; if (!przy) t.needsUpdate = true; }
    BRYLY.naprzeciwko = [.97 + OX, .9, -.1, 3.23 + OX, 2.37, -.05];
  }
  function przesunBlok(wx, n) {
    if (!blok) return 0; wychyl = wx; pochyl = n; const k = kadr('naprzeciwko', W0 / H0), tu = gdzie === 'naprzeciwko' && !ruch; let dx = 0;
    blok.m.forEach(function (m) { const l = m.userData.l, s = (k.p[2] - l.z) / blok.f, x = Math.round(-wx / s); m.userData.s = s; m.userData.dx = x; m.userData.x = k.p[0] + wx + (l.x + x + l.c.width / 2 - blok.w / 2) * s; m.userData.y = k.p[1] - (l.y + l.c.height / 2 - blok.h / 2) * s; if (l.n === 'blok') dx = x; });
    if (tu) poza.p.y = k.p[1]; ulozWarstwy(blok.x, tu ? window.Naprzeciwko.s : blok.s); return dx;
  }
  function ulozWarstwy(x, s) {
    const N = window.Naprzeciwko; blok.x = x; blok.s = s; doRys = true;
    blok.m.forEach(function (m) {
      const u = m.userData, l = u.l, y = N.przes(l, s), r = (-u.dx & 3) + 4 * (-y & 3); m.position.set(u.x + x, u.y + y * u.s, l.z); m.material.uniforms.z.value = r ? -1 - r : 1; if (l.n !== 'blok') return;
      const q = N.kot(), a = q && m.position.x + (q[0] - l.x - l.c.width / 2) * u.s, b = q && m.position.y - (q[1] - l.y - l.c.height / 2) * u.s; if (!q) return; BRYLY.kot = [a, b - q[3] * u.s, l.z - .05, a + q[2] * u.s, b, l.z + .05]; oczy.forEach(function (o, i) { o.position.set(a + (q[4] + i * 6) * u.s, b - 15 * u.s, l.z + .012); o.scale.setScalar(u.s * 115); });
    });
  }
  function latka(x, y, w, h) {
    if (!blok || !gotowe) return; const t = blok.m[1].material.uniforms.t.value, c = (skrawek = skrawek || new T.CanvasTexture(document.createElement('canvas'))).image; c.width = w; c.height = h; c.getContext('2d', { willReadFrequently: true }).drawImage(t.image, -x, -y);
    renderer.copyTextureToTexture(new T.Vector2(x, t.image.height - y - h), skrawek, t); doRys = true;
  }
  const ZAR = { value: new T.Vector2(0, 1) }, DZIURY = {};
  function lampiony(v) {
    const l = lampy[3]; blaskLampionow = v; ZAR.value.set(v, ciemno ? .38 : 1); doRys = true;
    if (ciemno) l.position.set(3.62, .36, 2.38); else l.position.fromArray(l.userData.p); natezenia();
  }
  function swiatla(tak) {
    ciemno = !tak; if (!gotowe) return; post.uniforms.uJas.value = tak ? 1 : .92; swiatlo(); doRys = true;
    const mig = !tak && !spokoj && start; lampiony(tak || mig ? 0 : 1); if (mig) [.7, .2, .2, .9, .6, 1].forEach(function (v, i) { setTimeout(function () { if (ciemno) lampiony(v); }, 360 + i * 90); });
  }
  let miejsce = null;
  function idz(id, o) {
    o = o || {}; if (!gotowe) { gdzie = id; return Promise.resolve(); }
    const prosto = id === 'wierzba' || gdzie === 'wierzba'; if (id === 'wierzba' && chodzenie) { const n = nachylony || !!krok, x = n ? -.12 : poza.pitch, c = Math.cos(x), w = n && !wolneMiejsce(poza.p.x, poza.p.z) ? wolneObok(poza.p.x, poza.p.z) : [poza.p.x, poza.p.z], p = [w[0], n ? 1.58 : poza.p.y, w[1]]; miejsce = { p: p, l: [p[0] - Math.sin(poza.yaw) * c, p[1] + Math.sin(x), p[2] - Math.cos(poza.yaw) * c], fov: n ? 56 : poza.fov }; } else if (id !== 'wejscie') miejsce = null;
    chodzenie = nachylony = prostuje = false; krok = null; if (siedzi) wstan(); poza.roll = 0; gdzie = id; blysk(''); postawBukiet(); poza.p.x += wychyl; wychyl = 0; const k = kadr(id, W0 / H0), zLupy = lupa; if (lupa) przybliz(0, 0, 1);
    if (o.skok || spokoj || zLupy) { const dojazd = ruch; ruch = null; if (dojazd) dojazd.ok(); ustawPoze(k); widoczne(); swiatlo(); powiadom(); return Promise.resolve(); }
    const a = katy(k.p, k.l), p0 = poza.p.clone(), p1 = new T.Vector3(k.p[0], k.p[1], k.p[2]);
    let dy = a.yaw - poza.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    const odl = p0.distanceTo(p1), dl = Math.min(1500, 620 + odl * 190 + Math.abs(dy) * 130), sr = p0.clone().add(p1).multiplyScalar(.5);
    if (odl > 1.2 && !prosto) { sr.x = sr.x * .55 + 2.75 * .45; sr.z = sr.z * .7 + 3.3 * .3; sr.y = Math.max(sr.y, 1.45); }
    return new Promise(function (ok) {
      ruch = { t0: performance.now(), dl: dl, p0: p0, sr: sr, p1: p1, y0: poza.yaw, dy: dy, x0: poza.pitch, x1: a.pitch, f0: poza.fov, f1: k.fov, ok: ok, r0: reflektor.intensity, g0: przygas, b0: blok ? [blok.x, blok.s] : 0 };
      widoczne(); swiatlo();
    });
  }
  function drzwi(kat) { zawias.rotation.y = -kat; renderer.shadowMap.needsUpdate = true; doRys = true; }
  function poswiata(o) {
    const m = new T.Mesh(new T.PlaneGeometry(o[3] * 1.5, o[3] * 1.5), new T.ShaderMaterial({
      transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { k: { value: kolor(o[4]) } },
      vertexShader: 'varying vec2 u; void main(){ u=uv*2.-1.; vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.); c.xy+=position.xy; c.z-=.17; gl_Position=projectionMatrix*c; }',
      fragmentShader: 'varying vec2 u; uniform vec3 k; void main(){ float d=max(0.,1.-length(u)); gl_FragColor=vec4(k*d*d*d*.5,1.); }' }));
    m.position.set(o[0], o[1], o[2]); m.frustumCulled = false; m.renderOrder = 5; scena.add(m);
  }
  function zrobOczy() {
    const oko = new T.PlaneGeometry(.02, .02), zl = new T.MeshBasicMaterial({ color: kolor('#f7d65f') }); [-.034, .01].forEach(function (x) { const m = new T.Mesh(oko, zl); m.position.set(KOT[0] + x, KOT[1] + .002, -.108); scena.add(m); oczy.push(m); });
  }
  let mruga = '';
  function mrugnij(t) {
    const tak = t > 0 && t % 4700 <= 190, widac = gdzie !== 'naprzeciwko' || !!ruch, st = tak + '|' + widac; if (st === mruga) return; mruga = st;
    oczy.forEach(function (o) { o.visible = !tak && widac; }); if (blok && !ruch) window.Naprzeciwko.mrugaj(tak); doRys = true;
  }
  function naBadyle() {
    if (!chodzenie) return; const p = [3.1, 1.5, 1.56], a = katy(p, [2.0, 1.2, .13]); nachylony = prostuje = false; plynnie(new T.Vector3(p[0], p[1], p[2]), a.yaw, a.pitch, 56, 620);
  }
  let uroslo = 1, rosna = 0;
  function urosnij(o) { uroslo = o; Object.keys(BADYLE).forEach(function (g) { (siatki[g] || []).forEach(function (m) { m.scale.y = o; m.position.y = BADYLE[g] * (1 - o); }); }); renderer.shadowMap.needsUpdate = true; doRys = true; }
  function podlej(ile) {
    const od = uroslo, do_ = 1 + .09 * Math.min(4, ile), moje = ++rosna; if (spokoj) { urosnij(do_); return; }
    [.25, .6, 1, 1.35, 1.12, .92, 1].forEach(function (k, i) { setTimeout(function () { if (moje === rosna) urosnij(od + (Math.max(do_ - od, .03) * k) * (i === 6 && do_ <= od ? 0 : 1)); }, i * 105); });
  }
  const ZYWE = ['wejscie', 'gazetka', 'prog', 'glosnik'];
  const klaw = {}; let ostatni = 0, klatki = [], wolno = 0;
  let koniec = false;
  function petla(t) {
    if (koniec) return; requestAnimationFrame(petla);
    if (document.hidden || utrata) return;
    const dt = Math.min(.06, (t - ostatni) / 1000);
    if (ruch) {
      let f = Math.min(1, (t - ruch.t0) / ruch.dl); const e = f < .5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2, i = 1 - e;
      poza.p.set(i * i * ruch.p0.x + 2 * i * e * ruch.sr.x + e * e * ruch.p1.x, i * i * ruch.p0.y + 2 * i * e * ruch.sr.y + e * e * ruch.p1.y, i * i * ruch.p0.z + 2 * i * e * ruch.sr.z + e * e * ruch.p1.z);
      poza.yaw = ruch.y0 + ruch.dy * e; poza.pitch = ruch.x0 + (ruch.x1 - ruch.x0) * e; poza.fov = ruch.f0 + (ruch.f1 - ruch.f0) * e; doRys = true; const g = ruch.g0 + (przySzybie() - ruch.g0) * Math.min(3, Math.floor(f * 4)) / 3; if (g !== przygas) { przygas = g; natezenia(); } if (blok) { const tam = gdzie === 'naprzeciwko' ? [0, window.Naprzeciwko.s] : [blok.bok, blok.zPokoju], b = ruch.b0 || tam; ulozWarstwy(b[0] + (tam[0] - b[0]) * e, b[1] + (tam[1] - b[1]) * e); }
      if (f >= 1) { const ok = ruch.ok; ruch = null; ustawPoze(kadr(gdzie, W0 / H0)); widoczne(); powiadom(); ok(); }
    } else if (chodzenie) idzKlawiszami(dt);
    const zywe = (ZYWE.indexOf(gdzie) >= 0 || chodzenie || ruch) && !spokoj;
    if (zywe && t - zegarT > 60) { zegarT = t; mrugnij(t); }
    if (!doRys) { ostatni = t; return; }
    if (ruch || chodzenie) { klatki.push(t - ostatni); if (klatki.length > 24) { klatki.sort(function (a, b) { return a - b; }); if (klatki[12] > 58 && wolno >= 2 && naWolno) { const w = naWolno; naWolno = null; koniec = true; if (ruch) { const ok = ruch.ok; ruch = null; ok(); } w(); return; } if (klatki[12] > 58 && wolno < 2 && !wiersze) { wolno++; wiersze = Math.max(120, Math.round(H0 / piks * .72)); zmierz(); wiersze = 0; } klatki = []; } }
    ostatni = t; doRys = false; rysuj();
  }
  function rysuj() {
    kam.position.copy(poza.p); kam.position.x += wychyl; kam.rotation.set(poza.pitch, poza.yaw, poza.roll); if (kam.fov !== poza.fov) { kam.fov = poza.fov; kam.updateProjectionMatrix(); }
    ulozOstre(); renderer.setRenderTarget(cel); renderer.render(scena, kam); ulozIskre();
    renderer.setRenderTarget(null); renderer.render(plansza, plansza.userData.k);
  }
  let naOstre = null; const OSTRE = {}, RZECZY_OSTRE = {};
  function dopiszOstra(n, m, w, h, d, fov, q) { RZECZY_OSTRE[n] = { m: m, w: w, h: h, d: d, fov: fov, q: q || {} }; OSTRE[n] = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(function (r) { return new T.Vector3(r[0] * w / 2, r[1] * h / 2, 0).applyMatrix4(m).toArray(); }); }
  ['muzyka'].forEach(function (n) { const E = EKRANY[n]; dopiszOstra(n, M(E.x, E.y, E.z, E.ry).multiply(M(-.0115, 0, 0, -PI / 2)), E.w, E.h, E.d); });
  Object.keys(KARTKI).forEach(function (n) { dopiszOstra(n, mKartki(n), KARTKA, KARTKA, .6); });
  RZECZY_OSTRE.karteczki = { m: M(3.446, 1.218, .016), w: .32, h: .11, d: .6, q: { stoi: [3.43, 1.36, .78], patrz: [3.43, 1.235, .016], pole: .32 } };
  function ulozOstre() {
    if (!naOstre) return; kam.updateMatrixWorld();
    Object.keys(OSTRE).forEach(function (k) {
      const V = OSTRE[k].map(function (p) { return new T.Vector3(p[0], p[1], p[2]).applyMatrix4(kam.matrixWorldInverse); }), przed = V.every(function (v) { return v.z < -.07; }), R = przed && V.map(function (v) { v.applyMatrix4(kam.projectionMatrix); return [(v.x * .5 + .5) * W0, (-v.y * .5 + .5) * H0]; });
      const nie = !!KARTKI[k] && gdzie === 'naprzeciwko'; if (DZIURY[k]) DZIURY[k].value = naOstre(k, nie ? null : R) && !nie ? 1 : 0;
    });
  }
  const PRZESZKODY = [[ZACH, 2.48, .1, 1.66], [ZACH, 2.94, 1.6, 2.85], [1.22, 2.76, 3.2, 4.06], [3.6, 4.4, .4, 2.35], [3.84, 4.4, 2.3, 5.1], [ZACH, 1.68, 4.06, 4.98], [ZACH, 2.95, 4.98, 5.6], [3.56, 3.7, 1.14, 1.66], [2.5, 2.94, 3.85, 4.26], [3.43, 3.86, 2.1, 2.62]];
  function wolneMiejsce(x, z) { if (x < ZACH + .25 || x > W - .25 || z < .42 || z > D - .25) return false; return !PRZESZKODY.some(function (p) { return x > p[0] - .1 && x < p[1] + .1 && z > p[2] - .1 && z < p[3] + .1; }); }
  function idzKlawiszami(dt) {
    const f = (klaw.w || klaw.arrowup ? 1 : 0) - (klaw.s || klaw.arrowdown ? 1 : 0), b = (klaw.d ? 1 : 0) - (klaw.a ? 1 : 0), o = (klaw.arrowleft ? 1 : 0) - (klaw.arrowright ? 1 : 0);
    if (!f && !b && !o) return; if (siedzi && naKanapie) { naKanapie(); return; } if (!wolneMiejsce(poza.p.x, poza.p.z)) { if (!wracam) { const q = wolneObok(poza.p.x, poza.p.z); nachylony = false; wracam = true; plynnie(new T.Vector3(q[0], 1.58, q[1]), poza.yaw, -.12, 56, 360); setTimeout(function () { wracam = false; }, 380); } return; } if (wracam || krok && !nachylony && (poza.roll || poza.p.y < 1.5 || poza.fov < 54)) return; krok = null; const v = 1.5 * dt; poza.yaw += o * 1.7 * dt; if (nachylony) { prostuje = true; const t = Math.min(1, dt * 7); poza.fov += (56 - poza.fov) * t; poza.p.y += (1.58 - poza.p.y) * t; poza.pitch += (-.12 - poza.pitch) * t; if (Math.abs(poza.p.y - 1.58) < .004 && poza.fov > 55) { poza.p.y = 1.58; nachylony = false; } }
    const dx = (-Math.sin(poza.yaw) * f + Math.cos(poza.yaw) * b) * v, dz = (-Math.cos(poza.yaw) * f - Math.sin(poza.yaw) * b) * v;
    const x0 = poza.p.x, z0 = poza.p.z; if (wolneMiejsce(poza.p.x + dx, poza.p.z)) poza.p.x += dx; if (wolneMiejsce(poza.p.x, poza.p.z + dz)) poza.p.z += dz; droga += Math.hypot(poza.p.x - x0, poza.p.z - z0); doRys = true;
  }
  let wracam = false; function wolneObok(x, z) { for (let r = .05; r < 2.6; r += .05) for (let i = 0; i < 24; i++) { const a = i * PI / 12, q = [x + Math.sin(a) * r, z + Math.cos(a) * r]; if (wolneMiejsce(q[0], q[1])) return q; } return [3.0, 4.5]; }
  let droga = 0; const pchaj = function (k, tak) { klaw[k] = !!tak; };
  function chodz(tak) { chodzenie = !!tak; if (tak && !wolneMiejsce(poza.p.x, poza.p.z)) { poza.p.set(3.0, 1.58, 4.5); } doRys = true; }
  function obroc(dx, dy) { if (!chodzenie || siedzi) return; poza.yaw += dx * .0042; poza.pitch = T.MathUtils.clamp(poza.pitch + dy * .0036, -1.1, .8); doRys = true; }
  window.addEventListener('keydown', function (e) { if (chodzenie && !e.ctrlKey && !e.metaKey && !e.altKey && !(e.target.closest && e.target.closest('input, textarea, [contenteditable]'))) { const k = e.key.toLowerCase(); klaw[k] = true; if (/^arrow/.test(k)) e.preventDefault(); } });
  window.addEventListener('keyup', function (e) { klaw[e.key.toLowerCase()] = false; });
  window.addEventListener('blur', function () { Object.keys(klaw).forEach(function (k) { klaw[k] = false; }); });
  function naEkran(x, y, z) {
    kam.position.copy(poza.p); kam.rotation.set(poza.pitch, poza.yaw, poza.roll); kam.fov = poza.fov; kam.updateProjectionMatrix(); kam.updateMatrixWorld();
    const v = new T.Vector3(x, y, z).project(kam); if (v.z > 1) return null; return { x: (v.x * .5 + .5) * W0, y: (-v.y * .5 + .5) * H0 };
  }
  function plan(id) {
    const k = kadr(id || gdzie, W0 / H0); if (!k.plan) return null; const st = { p: poza.p.clone(), yaw: poza.yaw, pitch: poza.pitch, fov: poza.fov }; ustawPoze(k);
    const o = k.plan.o, a = naEkran(o[0], o[1], o[2]), b = naEkran(o[0] + k.plan.x[0] * .5, o[1], o[2] + k.plan.x[2] * .5);
    poza.p.copy(st.p); poza.yaw = st.yaw; poza.pitch = st.pitch; poza.fov = st.fov; return a && b ? { x: a.x, y: a.y, m: Math.abs(b.x - a.x) * 2 * (k.plan.s || 1) } : null;
  }
  function kierunek(x, y, z) {
    const a = Math.atan2(-(x - poza.p.x), -(z - poza.p.z)) - poza.yaw; return -Math.atan2(Math.sin(a), Math.cos(a));
  }
  const BRYLY = { 'co-u-mnie': [1.22, .38, 3.2, 2.76, .78, 4.06], teksty: [3.9, 0, 3.42, 4.4, 1.92, 4.96], praca: [3.5, .55, .4, 4.4, 1.32, 2.1], kontakt: [3.02, 0, 5.5, 4.02, 2.12, 5.64], slownik: [.8, .28, 3.94, 1.56, 1.15, 4.66], glosnik: [3.92, .8, 4.83, 4.12, 1.02, 5.0], ksiega: [2.32 + STOLEK, .4, 3.78, 2.74 + STOLEK, .56, 4.12],
    okno: [2.5 + OX, 1.38, -.02, 2.94 + OX, 1.54, .04], kot: [2.56 + OX, 1.56, -.2, 2.92 + OX, 1.94, 0], rama: [W - .16, WIERZBA.y - .32, WIERZBA.z - .38, W + .02, WIERZBA.y + .44, WIERZBA.z + .38], zdjecie: [4.14, .8, 1.1, 4.38, 1.28, 1.8], muzyka: [3.84, .88, .58, 4.28, 1.2, 1.04], kanapa: [ZACH, .2, 1.75, 2.92, .95, 2.76], stol: [1.08, .6, .8, 2.4, .8, 1.58],
    karteczki: [3.28, 1.14, 0, 3.61, 1.3, .03], badyle: [.93 + OX, .89, .02, 2.36 + OX, 1.55, .3] };
  if (!document.getElementById('glosnik')) delete BRYLY.glosnik;
  function trafienie(x, y) {
    if (!gotowe) return null; naEkran(0, 0, 0); const ray = new T.Raycaster(); ray.setFromCamera(new T.Vector2(x / W0 * 2 - 1, 1 - y / H0 * 2), kam); let kto = null, bl = 99;
    Object.keys(BRYLY).forEach(function (k) { const b = BRYLY[k], q = ray.ray.intersectBox(new T.Box3(new T.Vector3(b[0], b[1], b[2]), new T.Vector3(b[3], b[4], b[5])), new T.Vector3()); if (q) { const d = q.distanceTo(kam.position); if (d < bl) { bl = d; kto = k; } } });
    (({ 'co-u-mnie': ['bukiet'], ksiega: ['bukiet'], naprzeciwko: ['kot'], praca: ['zdjecie', 'muzyka'] })[kto] || []).forEach(function (na) { const b = BRYLY[na]; if (b && ray.ray.intersectBox(new T.Box3(new T.Vector3(b[0], b[1], b[2]), new T.Vector3(b[3], b[4], b[5])), new T.Vector3())) kto = na; });
    return kto;
  }
  function karteczka(x, y) {
    let kto = null, bl = 1e6; Object.keys(KARTKI).forEach(function (n) { const a = naEkran(KARTKI[n].x, KARTKI[n].y, .016), b = naEkran(KARTKI[n].x + KARTKA / 2, KARTKI[n].y, .016); if (!a || !b) return; const r = Math.abs(b.x - a.x) * 1.12, d = Math.max(Math.abs(x - a.x), Math.abs(y - a.y)); if (d < r && d < bl) { bl = d; kto = n; } }); return kto;
  }
  function obrys(k) {
    const b = BRYLY[k], X = [], Y = []; for (let i = 0; b && i < 8; i++) { const e = naEkran(b[i & 1 ? 3 : 0], b[i & 2 ? 4 : 1], b[i & 4 ? 5 : 2]); if (!e) return null; X.push(e.x); Y.push(e.y); } return b ? [Math.min.apply(0, X), Math.min.apply(0, Y), Math.max.apply(0, X), Math.max.apply(0, Y)] : null;
  }
  function spojrz(k) {
    const b = BRYLY[k]; if (!b || !chodzenie) return; const byl = nachylony, q = byl && !wolneMiejsce(poza.p.x, poza.p.z) ? wolneObok(poza.p.x, poza.p.z) : [poza.p.x, poza.p.z], p = new T.Vector3(q[0], byl ? 1.58 : poza.p.y, q[1]), a = katy(p.toArray(), [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2]);
    nachylony = prostuje = false; plynnie(p, a.yaw, T.MathUtils.clamp(a.pitch, -.9, .5), byl ? 56 : poza.fov, 420);
  }
  const plynnie = function (p1, yaw, pitch, fov, dl, roll) {
    roll = roll || 0; if (siedzi && !roll) wstan(); if (spokoj) { poza.p.copy(p1); if (yaw !== null) { poza.yaw = yaw; poza.pitch = pitch; } poza.roll = roll; poza.fov = fov; doRys = true; return; }
    const p0 = poza.p.clone(), y0 = poza.yaw, x0 = poza.pitch, f0 = poza.fov, r0 = poza.roll, t0 = performance.now(); let dy = yaw === null ? 0 : yaw - y0; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); const moje = krok = {};
    (function k() { if (krok !== moje || !chodzenie) return; const f = Math.min(1, (performance.now() - t0) / dl), e = f * f * (3 - 2 * f); poza.p.lerpVectors(p0, p1, e); poza.yaw = y0 + dy * e; if (yaw !== null) poza.pitch = x0 + (pitch - x0) * e; poza.fov = f0 + (fov - f0) * e; poza.roll = r0 + (roll - r0) * e; doRys = true; if (f < 1) requestAnimationFrame(k); else krok = null; })();
  };
  let krok = null, naWolno = null, naKanapie = null, poWstaniu = null;
  function idzDo(x, y) {
    naEkran(0, 0, 0); const ray = new T.Raycaster(); ray.setFromCamera(new T.Vector2(x / W0 * 2 - 1, 1 - y / H0 * 2), kam); const d = ray.ray.direction, o = ray.ray.origin; if (d.y > -.04) return false;
    const t = -o.y / d.y; let cx = o.x + d.x * t, cz = o.z + d.z * t; for (let i = 0; i < 24 && !wolneMiejsce(cx, cz); i++) { cx += (poza.p.x - cx) * .12; cz += (poza.p.z - cz) * .12; } if (!wolneMiejsce(cx, cz)) return false;
    const byl = nachylony, p1 = new T.Vector3(cx, 1.58, cz); nachylony = false; plynnie(p1, byl ? poza.yaw : null, -.12, 54, 260 + poza.p.distanceTo(p1) * 330); return true;
  }
  let nachylony = false, prostuje = false;
  function doRzeczy(k) {
    const E = RZECZY_OSTRE[k]; if (!E || !chodzenie) return false; const q = W0 < H0 && E.q.pion ? Object.assign({}, E.q, E.q.pion) : E.q, sr = new T.Vector3().setFromMatrixPosition(E.m), c = q.patrz ? new T.Vector3().fromArray(q.patrz) : sr.clone(), n = new T.Vector3(0, 0, 1).transformDirection(E.m), p = q.stoi ? new T.Vector3().fromArray(q.stoi) : sr.clone().addScaledVector(n, q.d || E.d); if (!q.stoi) { p.x = T.MathUtils.clamp(p.x, .2, W - .2); p.z = T.MathUtils.clamp(p.z, .3, D - .2); p.y = T.MathUtils.clamp(p.y + E.d * .08, .35, 2.2); } E.stad = p.distanceTo(sr);
    const a = katy(p.toArray(), c.toArray()), d = p.distanceTo(c), f = q.pole ? Math.max(q.pole, E.w * 1.12 / (W0 / H0)) : Math.max(E.h * 1.5, E.w * 1.35 / (W0 / H0)); nachylony = true; prostuje = false;
    if (q.patrz) { const b = new T.Vector3(Math.cos(a.yaw), 0, -Math.sin(a.yaw)), o = sr.clone().sub(c).dot(b), l = Math.max(0, f * W0 / H0 / 2 - E.w * .64); if (Math.abs(o) > l) p.addScaledVector(b, o - Math.sign(o) * l); }
    plynnie(p, a.yaw, a.pitch, E.fov || T.MathUtils.clamp(2 * Math.atan(f / 2 / d) * 180 / PI, 14, 60), 760); return true;
  }
  const APARAT = { p: [1.448, 1.045, 2.858], yaw: 3.35121, pitch: .23335, roll: .04189, f: 852, w: 2000, h: 1500 }; let siedzi = false;
  const katAparatu = function () { return 2 * Math.atan(Math.min(APARAT.h / 2, APARAT.w / 2 / (W0 / H0)) / 1.02 / APARAT.f) * 180 / PI; };
  function siadaj() { if (!chodzenie) return 0; blysk(''); const dl = 1500; nachylony = siedzi = true; prostuje = false; siatki.wazon.concat(siatki.bukiet, siatki.okulary).forEach(function (m) { m.visible = false; }); plynnie(new T.Vector3(APARAT.p[0], APARAT.p[1], APARAT.p[2]), APARAT.yaw, APARAT.pitch, katAparatu(), dl, APARAT.roll); return spokoj ? 0 : dl; }
  function zdjecie() { if (!siedzi) return null; const k = katAparatu(); if (Math.abs(poza.fov - k) > .01 && !krok) { poza.fov = k; doRys = true; } const s = H0 / 2 / Math.tan(k * PI / 360) / APARAT.f; return { x: W0 / 2 - APARAT.w / 2 * s, y: H0 / 2 - APARAT.h / 2 * s, w: APARAT.w * s, h: APARAT.h * s }; }
  function wstan() { siedzi = false; siatki.wazon.concat(siatki.bukiet, siatki.okulary).forEach(function (m) { m.visible = true; }); doRys = true; if (poWstaniu) poWstaniu(); }
  function blisko(k) { const E = RZECZY_OSTRE[k]; return !!E && nachylony && !prostuje && poza.p.distanceTo(new T.Vector3().setFromMatrixPosition(E.m)) < Math.max(E.d, E.stad || 0) * 1.35; }
  function wyprostuj() {
    if (!nachylony || !chodzenie) return false; const x = poza.p.x + Math.sin(poza.yaw) * .55, z = poza.p.z + Math.cos(poza.yaw) * .55, q = wolneMiejsce(x, z) ? [x, z] : wolneObok(x, z); nachylony = false; plynnie(new T.Vector3(q[0], 1.58, q[1]), poza.yaw, -.12, 56, 460); return true;
  }
  function przybliz(x, y, k) { if (k > 1) kam.setViewOffset(W0, H0, x, y, W0 / k, H0 / k); else kam.clearViewOffset(); lupa = k > 1; doRys = true; }
  function powiadom() { sluchacze.forEach(function (f) { f(gdzie); }); }
  window.Salon = {
    start: wystartuj, idz: idz, chodz: chodz, pchaj: pchaj, idzie: function () { return Object.keys(klaw).some(function (k) { return klaw[k]; }); }, droga: function () { return droga; }, obroc: obroc, plan: plan, naEkran: naEkran, kierunek: kierunek, drzwi: drzwi, trafienie: trafienie, obrys: obrys, rogi: function (k) { return OSTRE[k] && OSTRE[k].map(function (p) { return naEkran(p[0], p[1], p[2]); }); }, spojrz: spojrz, karteczka: karteczka, KARTKI: KARTKI, podlej: podlej, naBadyle: naBadyle, siadaj: siadaj, zdjecie: zdjecie, naKanapie: function (f, g) { naKanapie = f; poWstaniu = g; }, doRzeczy: doRzeczy, blisko: blisko, wyprostuj: wyprostuj, nachylony: function () { return nachylony && !prostuje; }, idzDo: idzDo, gest: gest, blysk: blysk, blyszczy: blyszczy, naIskre: function (f) { naIskre = f; }, swiatla: swiatla, naZmiane: function (f) { sluchacze.push(f); }, ostre: function (f) { naOstre = f; doRys = true; },
    wiersze: function (n) { wiersze = n || 0; zmierz(); }, piksel: function () { return piks; }, spokojnie: function (t) { blysk(''); spokoj = !!t; mrugnij(0); doRys = true; },
    odswiezBlok: function () { if (blok) { if (blok.przy) blok.m[3].material.uniforms.t.value.needsUpdate = true; doRys = true; } }, przesunBlok: przesunBlok, przybliz: przybliz,
    gdzie: function () { return gdzie; }, wRuchu: function () { return !!ruch; }, PALETA: PALETA, rysuj: function () { doRys = false; rysuj(); }, stan: function () { return { piks: piks, w: cel && cel.width, h: cel && cel.height, tris: renderer && renderer.info.render.triangles, poza: poza, iskra: post && post.uniforms.uI.value }; },
    MIEJSCA: { 'co-u-mnie': [1.98, .62, 3.62], teksty: [4.0, 1.2, 4.2], warsztat: [ZACH + .04, 1.66, 3.62], praca: [4.05, 1.05, 1.2], kontakt: [3.52, .95, 5.58], slownik: [1.2, .56, 4.3], glosnik: [4.02, 1.08, 4.92], ksiega: [2.52 + STOLEK, .58, 3.94], okno: [2.72 + OX, 1.46, .02], naprzeciwko: [2.1 + OX, 2.4, .02] },
  };
})();
