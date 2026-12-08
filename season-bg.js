'use strict';
// Jahreszeiten-Landschaft für die Hub-Seite (Maxi D. Studio): Horizont-Silhouetten, die sich nach deutscher Zeit
// (Europe/Berlin, über FESTE) automatisch ändern – jedes Jahr, für immer.
// Weihnachtszeit (1.12.–6.1.): Schneehügel, Tannen mit blinkenden Lichterketten, Stern, Schneemann, Geschenke (24.–26.12.)
// Winter: verschneite Tannen · Frühling: Blütenbäume · Ostern: bunte Eier · Sommer: Sonne, Laubbäume, Glühwürmchen
// Herbst: rote/orange Bäume · Halloween: Kürbisse mit Gesichtern, großer Mond · Tageszeit: Morgen/Tag/Abend/Nacht.
// Test: ?datum=2026-12-24 (wie bei feste.js)
(function () {
  let I = null, scene = null, lastKey = '';
  const rnd = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
  function info() { try { return window.FESTE ? FESTE.info() : null; } catch (e) { return null; } }
  function theme(f) {
    if (!f) return 'none';
    if (f.halloween) return 'halloween';
    if (f.xmas) return 'xmas';
    if (f.ostern) return 'ostern';
    return f.season; // winter, fruehling, sommer, herbst
  }
  function build(f) {
    const t = theme(f), r = rnd(1234 + (f ? f.m * 31 + f.y : 0));
    const S = { t, f, hills: [], trees: [], extras: [], fire: [] };
    const ground = { xmas: '#dfe9f5', winter: '#d4e0ee', fruehling: '#2f6a3a', ostern: '#3a7a40', sommer: '#3a6a2a', herbst: '#5a3a1e', halloween: '#1a1024', none: '#111' }[t];
    for (let k = 0; k < 3; k++) { const pts = []; const amp = 30 + k * 16, base = 0.5 - k * 0.18; for (let i = 0; i <= 24; i++) pts.push(base * 0 + Math.sin(i * 0.7 + k * 2.1) * 0.5 + Math.sin(i * 1.9 + k) * 0.25); S.hills.push({ pts, amp, k, col: ground }); }
    const nT = t === 'none' ? 0 : 14;
    for (let i = 0; i < nT; i++) S.trees.push({ x: r(), s: 0.6 + r() * 0.8, k: Math.floor(r() * 2), ph: r() * 6.28 });
    if (t === 'xmas') { S.extras.push({ kind: 'snowman', x: 0.13 + r() * 0.1 }); if (f.weihnachten) for (let i = 0; i < 6; i++) S.extras.push({ kind: 'gift', x: r(), c: ['#e8384f', '#2fbf71', '#ffd84a', '#6ad0ff'][i % 4] }); S.extras.push({ kind: 'house', x: 0.72 + r() * 0.1 }); }
    if (t === 'ostern') for (let i = 0; i < 12; i++) S.extras.push({ kind: 'egg', x: r(), c: ['#ff8ac8', '#8ad8ff', '#ffe07a', '#9aff8a', '#c8a0ff'][i % 5] });
    if (t === 'halloween') for (let i = 0; i < 7; i++) S.extras.push({ kind: 'pumpkin', x: r(), s: 0.7 + r() * 0.6 });
    if (t === 'sommer') for (let i = 0; i < 40; i++) S.fire.push({ x: r(), y: r(), ph: r() * 6.28 });
    return S;
  }
  function sky(f) { const h = f ? f.h : 12; // Horizont-Leuchten je nach Tageszeit
    if (h >= 6 && h < 9) return ['rgba(255,150,120,', .22]; if (h >= 9 && h < 17) return ['rgba(120,180,255,', .16]; if (h >= 17 && h < 21) return ['rgba(255,120,60,', .24]; return ['rgba(60,80,180,', .14]; }

  // Zeichnet in den Hub-Hintergrund (wird von drawBg aufgerufen)
  window.SEASON_DRAW = function (g, W, H, T, smx, hz) {
    const key = (() => { const f = info(); I = f; return f ? f.y + '-' + f.m + '-' + f.d + '-' + theme(f) : 'x'; })();
    if (key !== lastKey || !scene) { lastKey = key; scene = build(I); }
    const S = scene, t = S.t; if (t === 'none') return;
    const night = !I || I.h >= 20 || I.h < 6;
    // Himmel am Horizont
    const [sc, sa] = sky(I); const gl = g.createLinearGradient(0, hz - H * 0.35, 0, hz); gl.addColorStop(0, sc + '0)'); gl.addColorStop(1, sc + sa + ')'); g.fillStyle = gl; g.fillRect(0, hz - H * 0.35, W, H * 0.35);
    // Mond / Sonne
    const off = (smx - 0.5) * 30;
    if (t === 'halloween' || night) { const mx = W * 0.82 - off, my = hz - H * 0.3, mr = t === 'halloween' ? Math.min(W, H) * 0.09 : Math.min(W, H) * 0.045; const mg = g.createRadialGradient(mx, my, mr * 0.2, mx, my, mr * 3); mg.addColorStop(0, t === 'halloween' ? 'rgba(255,170,60,.35)' : 'rgba(220,230,255,.25)'); mg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = mg; g.fillRect(mx - mr * 3, my - mr * 3, mr * 6, mr * 6); g.fillStyle = t === 'halloween' ? '#ffb347' : '#eef2ff'; g.beginPath(); g.arc(mx, my, mr, 0, 7); g.fill(); if (t !== 'halloween') { g.fillStyle = 'rgba(6,5,10,.9)'; g.beginPath(); g.arc(mx + mr * 0.45, my - mr * 0.2, mr * 0.9, 0, 7); g.fill(); } }
    else if (t === 'sommer') { const sx = W * 0.78 - off, sy = hz - H * 0.12, sr = Math.min(W, H) * 0.1; const sg = g.createRadialGradient(sx, sy, sr * 0.3, sx, sy, sr * 3.5); sg.addColorStop(0, 'rgba(255,200,80,.5)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sg; g.fillRect(sx - sr * 4, sy - sr * 4, sr * 8, sr * 8); g.fillStyle = '#ffcf5a'; g.beginPath(); g.arc(sx, sy, sr, 0, 7); g.fill(); }
    // Hügel (3 Ebenen, Parallaxe)
    const dark = (c, a) => { g.globalAlpha = a; g.fillStyle = c; };
    for (let k = S.hills.length - 1; k >= 0; k--) { const h = S.hills[k], par = (smx - 0.5) * (20 + k * 25), y0 = hz - 8 - (2 - k) * 22; g.beginPath(); g.moveTo(-50, hz + 4);
      for (let i = 0; i <= 24; i++) { const x = -50 + (W + 100) * i / 24 - par; g.lineTo(x, y0 - h.pts[i] * h.amp); } g.lineTo(W + 50, hz + 4); g.closePath();
      dark(h.col, (t === 'xmas' || t === 'winter') ? 0.16 + k * 0.1 : 0.32 + k * 0.14); g.fill(); }
    g.globalAlpha = 1;
    // Bäume
    const treeY = hz - 4, par0 = (smx - 0.5) * 60;
    for (const tr of S.trees) { const x = tr.x * W - par0, s = tr.s * Math.min(1.4, H / 700), hgt = 70 * s;
      if (t === 'xmas' || t === 'winter') { // Tannen
        g.globalAlpha = 0.85; g.fillStyle = '#123a26'; g.beginPath(); g.moveTo(x, treeY - hgt); g.lineTo(x - hgt * 0.38, treeY); g.lineTo(x + hgt * 0.38, treeY); g.fill();
        g.fillStyle = 'rgba(240,248,255,.85)'; for (let j = 0; j < 3; j++) { const yy = treeY - hgt * (0.82 - j * 0.28), w = hgt * (0.1 + j * 0.11); g.beginPath(); g.moveTo(x, yy - 3); g.lineTo(x - w, yy + 4); g.lineTo(x + w, yy + 4); g.fill(); }
        if (t === 'xmas') { for (let j = 0; j < 9; j++) { const fy = 0.2 + j * 0.085, lx = x + (j % 2 ? 1 : -1) * hgt * 0.38 * fy * 0.95 * ((j * 37 % 10) / 10), ly = treeY - hgt * (1 - fy); const on = Math.sin(T * 3 + j * 1.7 + tr.ph) > -0.2; g.globalAlpha = on ? 1 : 0.25; g.fillStyle = ['#ff4a5a', '#ffd84a', '#4ad8ff', '#7aff8a'][j % 4]; g.beginPath(); g.arc(lx, ly, 2.2 * s + 0.5, 0, 7); g.fill(); }
          g.globalAlpha = 0.7 + Math.sin(T * 2 + tr.ph) * 0.3; g.fillStyle = '#ffe680'; g.font = Math.round(14 * s + 6) + 'px serif'; g.textAlign = 'center'; g.fillText('★', x, treeY - hgt + 2); g.textAlign = 'left'; }
      } else if (t === 'halloween') { g.globalAlpha = 0.9; g.strokeStyle = '#0c0812'; g.lineWidth = 3 * s; g.beginPath(); g.moveTo(x, treeY); g.lineTo(x, treeY - hgt * 0.8); g.moveTo(x, treeY - hgt * 0.5); g.lineTo(x - hgt * 0.3, treeY - hgt * 0.85); g.moveTo(x, treeY - hgt * 0.62); g.lineTo(x + hgt * 0.28, treeY - hgt * 0.95); g.stroke(); }
      else { const crown = { fruehling: ['#ffb8d8', '#ffd0e4'], ostern: ['#ffc8e0', '#fff0a0'], sommer: ['#2f7a2a', '#3f9a36'], herbst: ['#d8641e', '#e8a020'] }[t] || ['#2f7a2a', '#3f9a36'];
        g.globalAlpha = 0.85; g.fillStyle = '#3a2416'; g.fillRect(x - 2.5 * s, treeY - hgt * 0.5, 5 * s, hgt * 0.5); g.fillStyle = crown[tr.k]; g.beginPath(); g.arc(x, treeY - hgt * 0.62, hgt * 0.3, 0, 7); g.arc(x - hgt * 0.18, treeY - hgt * 0.5, hgt * 0.2, 0, 7); g.arc(x + hgt * 0.18, treeY - hgt * 0.5, hgt * 0.2, 0, 7); g.fill(); } }
    g.globalAlpha = 1;
    // Extras
    for (const e of S.extras) { const x = e.x * W - par0;
      if (e.kind === 'snowman') { g.fillStyle = '#f4f8ff'; g.beginPath(); g.arc(x, treeY - 14, 14, 0, 7); g.arc(x, treeY - 36, 10, 0, 7); g.fill(); g.fillStyle = '#111'; g.fillRect(x - 9, treeY - 52, 18, 4); g.fillRect(x - 6, treeY - 64, 12, 12); g.fillStyle = '#ff8a2a'; g.beginPath(); g.moveTo(x, treeY - 37); g.lineTo(x + 9, treeY - 35); g.lineTo(x, treeY - 34); g.fill(); g.fillStyle = '#e8384f'; g.fillRect(x - 10, treeY - 28, 20, 4); }
      else if (e.kind === 'gift') { g.fillStyle = e.c; g.fillRect(x - 8, treeY - 14, 16, 14); g.fillStyle = '#fff'; g.fillRect(x - 1.5, treeY - 14, 3, 14); g.fillRect(x - 8, treeY - 8, 16, 3); }
      else if (e.kind === 'house') { g.globalAlpha = 0.9; g.fillStyle = '#2a1a14'; g.fillRect(x - 26, treeY - 34, 52, 34); g.fillStyle = '#f4f8ff'; g.beginPath(); g.moveTo(x - 32, treeY - 32); g.lineTo(x, treeY - 56); g.lineTo(x + 32, treeY - 32); g.fill(); g.fillStyle = 'rgba(255,200,90,' + (0.7 + Math.sin(T * 1.3) * 0.2) + ')'; g.fillRect(x - 18, treeY - 24, 10, 10); g.fillRect(x + 8, treeY - 24, 10, 10); g.globalAlpha = 1; }
      else if (e.kind === 'egg') { g.fillStyle = e.c; g.beginPath(); g.ellipse(x, treeY - 7, 5.5, 7.5, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(x - 5, treeY - 8, 10, 2); }
      else if (e.kind === 'pumpkin') { const s = e.s * 12; g.fillStyle = '#e8701a'; g.beginPath(); g.ellipse(x, treeY - s, s * 1.3, s, 0, 0, 7); g.fill(); g.fillStyle = '#2a5a1a'; g.fillRect(x - 2, treeY - s * 2.1, 4, s * 0.4); const fl = 0.6 + Math.sin(T * 8 + e.x * 20) * 0.3; g.fillStyle = 'rgba(255,230,90,' + fl + ')'; g.beginPath(); g.moveTo(x - s * 0.6, treeY - s * 1.2); g.lineTo(x - s * 0.3, treeY - s * 1.5); g.lineTo(x - s * 0.1, treeY - s * 1.2); g.moveTo(x + s * 0.6, treeY - s * 1.2); g.lineTo(x + s * 0.3, treeY - s * 1.5); g.lineTo(x + s * 0.1, treeY - s * 1.2); g.fill(); g.fillRect(x - s * 0.6, treeY - s * 0.75, s * 1.2, s * 0.25); } }
    // Glühwürmchen (Sommernacht) und Schneedecke am Boden
    if (t === 'sommer' && night) for (const p of S.fire) { const a = 0.3 + 0.7 * Math.abs(Math.sin(T * 2 + p.ph)); g.fillStyle = 'rgba(220,255,120,' + a + ')'; g.fillRect(p.x * W + Math.sin(T + p.ph) * 10, hz - 10 - p.y * H * 0.2, 2, 2); }
    if (t === 'xmas' || t === 'winter') { const sg = g.createLinearGradient(0, hz, 0, H); sg.addColorStop(0, 'rgba(230,240,255,.14)'); sg.addColorStop(1, 'rgba(230,240,255,.03)'); g.fillStyle = sg; g.fillRect(0, hz, W, H - hz); }
    g.globalAlpha = 1;
  };
})();
