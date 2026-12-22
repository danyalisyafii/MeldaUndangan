/* Template photobooth — digambar langsung di kanvas 720 x 900 */
window.Booth = (() => {
  const TAU = Math.PI * 2;
  const rnd = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const tint = (h, k) => { const n = parseInt(h.slice(1), 16), f = (v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k); return `rgb(${f(n >> 16 & 255)},${f(n >> 8 & 255)},${f(n & 255)})`; };
  const dot = (c, x, y, a, b, f, r = 0) => { c.beginPath(); c.ellipse(x, y, a, b, r, 0, TAU); c.fillStyle = f; c.fill(); };
  function rose(c, x, y, r, col) {
    dot(c, x, y, r * 1.06, r * 1.06, tint(col, -0.35));
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + x; dot(c, x + Math.cos(a) * r * 0.45, y + Math.sin(a) * r * 0.45, r * 0.55, r * 0.5, i % 2 ? col : tint(col, 0.1)); }
    dot(c, x - r * 0.08, y - r * 0.1, r * 0.5, r * 0.48, tint(col, 0.22));
    c.strokeStyle = tint(col, -0.3); c.lineWidth = Math.max(0.6, r * 0.09); c.lineCap = "round";
    [[0.24, 0.3, 4.6], [0.5, 2.4, 5.8], [0.72, 0.2, 2.6]].forEach(([k, a, b]) => { c.beginPath(); c.arc(x, y, r * k, a, b); c.stroke(); });
  }
  function bunch(c, x, y, R, cols, s) {
    const q = rnd(s * 91), it = [];
    for (let i = 0; i < 16; i++) { const a = q() * TAU, d = R * (0.75 + q() * 0.35); dot(c, x + Math.cos(a) * d, y + Math.sin(a) * d, R * 0.24, R * 0.1, i % 2 ? "#5f8a43" : "#7fa758", a); }
    for (let i = 0; i < 15; i++) { const a = q() * TAU, d = Math.sqrt(q()) * R * 0.78; it.push([x + Math.cos(a) * d, y + Math.sin(a) * d, R * (0.2 + q() * 0.14), cols[i % cols.length], d]); }
    it.sort((a, b) => b[4] - a[4]).forEach((i) => rose(c, i[0], i[1], i[2], i[3]));
  }
  const heart = (c, x, y, s, f) => { c.beginPath(); c.moveTo(x, y + s); c.bezierCurveTo(x - s * 1.7, y - s * 0.3, x - s * 0.8, y - s * 1.4, x, y - s * 0.4); c.bezierCurveTo(x + s * 0.8, y - s * 1.4, x + s * 1.7, y - s * 0.3, x, y + s); c.fillStyle = f; c.fill(); };
  const T = (c, s, x, y, f, col, al = "center", m = 640) => { c.font = f; c.fillStyle = col; c.textAlign = al; c.textBaseline = "middle"; c.fillText(s, x, y, m); };
  const SE = 'Playfair Display", Georgia, serif', S = (n, w = "italic 700") => `${w} ${n}px "${SE}`, N = (n, w = 700) => `${w} ${n}px Nunito, system-ui, sans-serif`;
  const bg = (c, f) => { c.fillStyle = f; c.fillRect(0, 0, 720, 900); };
  const box = (c, x, y, w, h, col, l) => { c.strokeStyle = col; c.lineWidth = l; c.strokeRect(x, y, w, h); };
  const foot = (c, d, y, a, b, g) => { T(c, "The Wedding of", 360, y, S(26, "italic 600"), g); T(c, d.names, 360, y + 52, S(56), a); T(c, d.sub, 360, y + 108, N(24), b); };
  const PINK = ["#f49ab4", "#fbd6df", "#ffffff", "#e8738f"], RED = ["#c4182c", "#e23a4b", "#97142a", "#f08a98", "#fff1ec"];

  const list = [
    { id: "mawar", name: "Mawar Merah", shots: [[70, 96, 580, 570]], bg: (c) => { bg(c, "#7d1424"); for (let x = 0; x < 720; x += 36) { c.fillStyle = "rgba(40,0,8,.25)"; c.fillRect(x + 20, 0, 12, 900); } box(c, 62, 88, 596, 586, "#e6c06a", 9); }, top: (c, d) => { [[86, 74, 62], [190, 54, 50], [300, 62, 42], [420, 62, 42], [530, 54, 50], [634, 74, 62], [58, 662, 48], [662, 662, 48]].forEach((p, i) => bunch(c, ...p, RED, i + 3)); foot(c, d, 736, "#fff3dc", "#f6cdbd", "#e6c06a"); } },
    { id: "bunga", name: "Bunga Pastel", shots: [[60, 60, 600, 610]], bg: (c) => { bg(c, "#fff6f2"); box(c, 24, 24, 672, 852, "#f4b9c6", 5); }, top: (c, d) => { [[64, 70, 66], [150, 44, 38], [656, 660, 70], [570, 692, 40], [662, 62, 42], [58, 664, 44]].forEach((p, i) => bunch(c, ...p, PINK, i + 20)); foot(c, d, 738, "#5a2f3a", "#9a6b75", "#d95d76"); } },
    { id: "polaroid", name: "Polaroid", shots: [[60, 60, 600, 610]], bg: (c) => bg(c, "#fff"), top: (c, d) => { box(c, 4, 4, 712, 892, "#e2dcd2", 8); foot(c, d, 734, "#2d2622", "#75695f", "#a08d7c"); } },
    { id: "emas", name: "Emas Malam", shots: [[72, 72, 576, 590]], bg: (c) => { bg(c, "#171d38"); const r = rnd(8); for (let i = 0; i < 110; i++) dot(c, r() * 720, r() * 900, 1 + r() * 2, 1 + r() * 2, "rgba(245,212,140,.75)"); }, top: (c, d) => { box(c, 20, 20, 680, 860, "#e6b95c", 7); box(c, 34, 34, 652, 832, "rgba(230,185,92,.55)", 2); box(c, 72, 72, 576, 590, "#e6b95c", 5); foot(c, d, 730, "#fef3c7", "#cbd5e1", "#f5c15d"); } },
    { id: "film", name: "Strip Film", shots: [[96, 60, 256, 320, 0, "none"], [368, 60, 256, 320, 0, "grayscale(1) contrast(1.1)"], [96, 396, 256, 320, 0, "sepia(.5)"], [368, 396, 256, 320, 0, "saturate(1.35) brightness(1.08)"]], bg: (c) => { bg(c, "#1c1a1f"); c.fillStyle = "#f4efe4"; for (let y = 26; y < 880; y += 48) [28, 658].forEach((x) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, 34, 26, 6) : c.rect(x, y, 34, 26); c.fill(); }); }, top: (c, d) => { T(c, d.names, 360, 776, S(50), "#fdf4dc", "center", 540); T(c, d.sub, 360, 832, N(23), "#c9bfae", "center", 540); } },
    { id: "koran", name: "Koran", shots: [[50, 216, 620, 440, 0, "grayscale(1) contrast(1.12)"]], bg: (c) => bg(c, "#f1ead9"), top: (c, d) => { c.fillStyle = "#2a2622"; c.fillRect(50, 150, 620, 4); c.fillRect(50, 196, 620, 2); T(c, "KABAR BAHAGIA", 360, 92, S(76, "700"), "#2a2622"); T(c, `Edisi Spesial  •  ${d.date}`, 360, 176, S(21, "600"), "#4a443c", "center", 600); T(c, `${d.names} Resmi Menikah!`, 360, 698, S(42, "700"), "#2a2622"); T(c, d.sub, 360, 746, S(24, "italic 600"), "#5a5348"); for (let k = 0; k < 3; k++) for (let i = 0; i < 6; i++) { c.fillStyle = "rgba(42,38,34,.32)"; c.fillRect(50 + k * 212, 782 + i * 16, i === 5 ? 110 : 196, 5); } } },
    { id: "majalah", name: "Majalah", shots: [[0, 0, 720, 900]], bg: (c) => bg(c, "#333"), top: (c, d) => { const g = c.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, "rgba(20,8,12,.55)"); g.addColorStop(0.28, "rgba(20,8,12,0)"); g.addColorStop(0.62, "rgba(20,8,12,0)"); g.addColorStop(1, "rgba(20,8,12,.8)"); c.fillStyle = g; c.fillRect(0, 0, 720, 900); T(c, "BAHAGIA", 360, 98, S(136, "700"), "#fff8ea", "center", 660); T(c, "Edisi Pernikahan", 48, 190, N(24), "#ffe3b0", "left"); T(c, d.names, 48, 738, S(62), "#fff", "left", 620); T(c, d.sub, 48, 800, N(27), "#ffe3b0", "left", 620); } },
    { id: "batik", name: "Batik Klasik", shots: [[92, 92, 536, 560]], bg: (c) => { bg(c, "#5b3419"); c.strokeStyle = "#dcae6c"; c.lineWidth = 3; for (let y = 0; y < 920; y += 34) for (let x = (y / 34 % 2) * 17; x < 740; x += 34) for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; c.beginPath(); c.ellipse(x + Math.cos(a) * 8, y + Math.sin(a) * 8, 8, 4, a, 0, TAU); c.stroke(); } c.fillStyle = "#fff6e6"; c.fillRect(66, 66, 588, 768); box(c, 66, 66, 588, 768, "#c99a45", 6); }, top: (c, d) => { box(c, 92, 92, 536, 560, "#8a5a2b", 4); foot(c, d, 698, "#5b3419", "#8a6a48", "#b5832f"); } },
    { id: "pantai", name: "Pantai", shots: [[62, 62, 596, 580]], bg: (c) => { bg(c, "#c9eef2"); [["#8fd9e2", 640], ["#4fbccb", 690], ["#fbe6b4", 742]].forEach(([col, y], i) => { c.beginPath(); c.moveTo(0, 900); for (let x = 0; x <= 720; x += 20) c.lineTo(x, y + Math.sin(x / 62 + i * 2) * 14); c.lineTo(720, 900); c.fillStyle = col; c.fill(); }); }, top: (c, d) => { box(c, 62, 62, 596, 580, "#fff", 16); foot(c, d, 750, "#0e5f70", "#7a6235", "#c2764a"); } },
    { id: "scrap", name: "Scrapbook", shots: [[96, 92, 528, 540, -0.045]], bg: (c) => { bg(c, "#d9b98d"); const r = rnd(4); for (let i = 0; i < 260; i++) dot(c, r() * 720, r() * 900, 2 + r() * 5, 1, "rgba(120,80,40,.16)", r() * 3); c.save(); c.translate(360, 372); c.rotate(-0.045); c.fillStyle = "#fffdf6"; c.fillRect(-290, -302, 580, 622); c.restore(); }, top: (c, d) => { [[170, 78, -0.5, "#f3a9b8"], [566, 62, 0.45, "#a9d5c4"]].forEach(([x, y, a, col]) => { c.save(); c.translate(x, y); c.rotate(a); c.globalAlpha = 0.85; c.fillStyle = col; c.fillRect(-64, -18, 128, 36); c.restore(); }); heart(c, 96, 716, 24, "#c8384c"); heart(c, 632, 690, 18, "#e58a97"); heart(c, 650, 748, 12, "#c8384c"); foot(c, d, 734, "#5a3420", "#7d5a3c", "#a8432f"); } },
    { id: "tiket", name: "Tiket VIP", shots: [[70, 176, 580, 460]], bg: (c) => { bg(c, "#f6d9c9"); c.fillStyle = "#fffaf2"; c.fillRect(36, 36, 648, 828); c.fillStyle = "#b3172b"; c.fillRect(36, 36, 648, 112); [[36, 672], [684, 672]].forEach(([x, y]) => dot(c, x, y, 24, 24, "#f6d9c9")); c.strokeStyle = "#d8b8a6"; c.lineWidth = 4; c.setLineDash([14, 12]); c.beginPath(); c.moveTo(70, 672); c.lineTo(650, 672); c.stroke(); c.setLineDash([]); }, top: (c, d) => { T(c, "TIKET TAMU VIP", 360, 92, N(46, 800), "#fff6e4"); T(c, d.names, 70, 726, S(46), "#6b1420", "left", 440); T(c, d.sub, 70, 780, N(23), "#8c6256", "left", 440); c.fillStyle = "#2a2022"; const r = rnd(6); for (let x = 540; x < 646;) { const w = 2 + r() * 6; c.fillRect(x, 704, w, 116); x += w + 3 + r() * 4; } } },
    { id: "minimal", name: "Minimalis", shots: [[110, 110, 500, 560]], bg: (c) => { bg(c, "#f7f4ee"); box(c, 40, 40, 640, 820, "#b9ad9b", 2); }, top: (c, d) => { T(c, d.names, 360, 742, S(52, "italic 600"), "#3c352d"); c.fillStyle = "#b9ad9b"; c.fillRect(320, 784, 80, 2); T(c, d.sub, 360, 816, N(22, 500), "#857a6b"); } },
    { id: "cinta", name: "Penuh Cinta", shots: [[80, 80, 560, 570]], bg: (c) => { bg(c, "#f7c4cd"); const r = rnd(12); for (let i = 0; i < 60; i++) heart(c, r() * 720, r() * 900, 8 + r() * 14, i % 3 ? "rgba(255,255,255,.6)" : "rgba(214,60,88,.45)"); }, top: (c, d) => { box(c, 80, 80, 560, 570, "#fff", 14); heart(c, 360, 74, 38, "#d6334f"); foot(c, d, 724, "#8f1d34", "#a8465a", "#d6334f"); } },
  ];

  const FILTER = { Normal: "none", Hangat: "sepia(.24) saturate(1.22) brightness(1.04)", "Hitam putih": "grayscale(1) contrast(1.1)", Vintage: "sepia(.55) contrast(.95)", Cerah: "brightness(1.14) saturate(1.15)" };
  function cover(c, s, x, y, w, h, mir) {
    const sw = s.videoWidth || s.naturalWidth || s.width, sh = s.videoHeight || s.naturalHeight || s.height; if (!sw) return;
    let a = sw, b = sh; if (sw / sh > w / h) a = sh * w / h; else b = sw * h / w;
    c.save(); if (mir) { c.translate(2 * x + w, 0); c.scale(-1, 1); } c.drawImage(s, (sw - a) / 2, (sh - b) / 2, a, b, x, y, w, h); c.restore();
  }
  function draw(cv, id, src, o) {
    const c = cv.getContext("2d"), f = list.find((x) => x.id === id) || list[0];
    c.setTransform(cv.width / 720, 0, 0, cv.height / 900, 0, 0);
    c.save(); f.bg(c); c.restore();
    f.shots.forEach(([x, y, w, h, r = 0, fl]) => {
      c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(r); c.beginPath(); c.rect(-w / 2, -h / 2, w, h); c.clip();
      if (src) { c.filter = fl || FILTER[o.filter] || "none"; cover(c, src, -w / 2, -h / 2, w, h, o.mirror); }
      else { const g = c.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, "#ffe3d3"); g.addColorStop(1, "#f0a9a0"); c.fillStyle = g; c.fillRect(-w / 2, -h / 2, w, h); const k = Math.min(w, h) / 420; [[-70, "#3b2a2a"], [70, "#fffaf2"]].forEach(([dx, col]) => { dot(c, dx * k, 210 * k, 92 * k, 150 * k, col); dot(c, dx * k, -12 * k, 58 * k, 62 * k, "#2f1d18"); dot(c, dx * k, 8 * k, 45 * k, 50 * k, "#f0c39c"); [-16, 16].forEach((e) => dot(c, (dx + e) * k, 6 * k, 4 * k, 5 * k, "#2f1d18")); c.strokeStyle = "#a8432f"; c.lineWidth = 4 * k; c.lineCap = "round"; c.beginPath(); c.arc(dx * k, 20 * k, 13 * k, 0.35, 2.8); c.stroke(); }); }
      c.restore();
    });
    c.save(); f.top(c, o); c.restore();
    if (src && o.stickers) { const [x, y, w, h] = f.shots[0]; c.font = "62px system-ui"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#000"; o.stickers.forEach((s, i) => c.fillText(s, i % 2 ? x + w - 56 : x + 56, i > 1 ? y + h - 56 : y + 60)); }
    c.setTransform(1, 0, 0, 1, 0, 0);
  }
  return { list, draw, filters: Object.keys(FILTER), css: FILTER };
})();
