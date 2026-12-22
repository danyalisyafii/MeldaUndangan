/* Merapikan rekaman suara: buang jeda di awal/akhir, ratakan volume, simpan sebagai MP3
   supaya lancar diputar di Android, iPhone, dan laptop. Pembuat MP3: lamejs (LGPL-3.0). */
window.Suara = (() => {
  const RATE = 44100;
  let lib;
  const load = () => lib || (lib = new Promise((ok, no) => { if (window.lamejs) return ok(window.lamejs); const s = document.createElement("script"); s.src = "mp3.js"; s.onload = () => (window.lamejs ? ok(window.lamejs) : no(new Error("mp3"))); s.onerror = () => { lib = null; no(new Error("mp3")); }; document.head.append(s); }));
  async function rapikan(blob, onStep) {
    const L = await load(), AC = window.AudioContext || window.webkitAudioContext, ac = new AC();
    let src; try { src = await ac.decodeAudioData(await blob.arrayBuffer()); } finally { ac.close?.(); }
    const off = new OfflineAudioContext(1, Math.ceil(src.duration * RATE), RATE), n = off.createBufferSource(), hp = off.createBiquadFilter(), cp = off.createDynamicsCompressor();
    n.buffer = src; hp.type = "highpass"; hp.frequency.value = 75; cp.threshold.value = -26; cp.ratio.value = 2.6; cp.attack.value = 0.008; cp.release.value = 0.28;
    n.connect(hp).connect(cp).connect(off.destination); n.start(); const x = (await off.startRendering()).getChannelData(0);
    const W = 882, rms = []; for (let i = 0; i + W <= x.length; i += W) { let s = 0; for (let k = i; k < i + W; k++) s += x[k] * x[k]; rms.push(Math.sqrt(s / W)); }
    const top = [...rms].sort((a, b) => a - b)[Math.floor(rms.length * 0.95)] || 0; if (top < 0.0008) throw new Error("hening");
    const gate = top * 0.08; let a = rms.findIndex((v) => v > gate), b = rms.length - 1; while (b > a && rms[b] <= gate) b--;
    const from = Math.max(0, a * W - RATE * 0.2), to = Math.min(x.length, (b + 1) * W + RATE * 0.35), cut = x.subarray(Math.floor(from), Math.floor(to));
    let peak = 0; for (const v of cut) peak = Math.max(peak, Math.abs(v)); const g = Math.min(0.9 / peak, 0.22 / top * 1.6), F = RATE * 0.02, pcm = new Int16Array(cut.length);
    for (let i = 0; i < cut.length; i++) pcm[i] = Math.max(-1, Math.min(1, cut[i] * g * Math.min(1, i / F, (cut.length - i) / F))) * 32767;
    const enc = new L.Mp3Encoder(1, RATE, 96), out = [], B = 1152; for (let i = 0; i < pcm.length; i += B) { const d = enc.encodeBuffer(pcm.subarray(i, i + B)); if (d.length) out.push(new Uint8Array(d)); if (i % (B * 120) === 0) { onStep?.(i / pcm.length); await new Promise((r) => setTimeout(r)); } }
    const e = enc.flush(); if (e.length) out.push(new Uint8Array(e)); return { blob: new Blob(out, { type: "audio/mpeg" }), dur: pcm.length / RATE };
  }
  return { rapikan, load };
})();
