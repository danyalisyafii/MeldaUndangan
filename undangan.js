(() => {
"use strict";
// ===================== UTIL =====================
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2;
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } } };
let toastT; const toast = (t) => { const e = $("#toast"); e.textContent = t; e.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove("on"), 2800); };
const query = new URLSearchParams(location.search), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fmtDate = (d, o = { weekday: "long", day: "numeric", month: "long", year: "numeric" }) => { const x = new Date(`${d}T12:00:00`); return isNaN(x) ? d : x.toLocaleDateString("id-ID", o); };

// ===================== DATA & PENYIMPANAN =====================
// Undangan per acara (Melda Hub): undangan.meldasolutions.com/budi-rania atau ?u=budi-rania. Tanpa alamat itu: undangan contoh.
const INV = (() => { const p = /^https?:$/.test(location.protocol) ? location.pathname.split("/").filter(Boolean) : [], a = (query.get("u") || (p.length === 1 && !p[0].includes(".") ? p[0] : "")).toLowerCase(); return /^[a-z0-9-]{1,60}$/.test(a) ? a : ""; })();
// Kunci pengisian datang di belakang tanda #, disimpan selama tab ini terbuka, lalu dihapus dari alamat supaya tidak ikut terbagikan.
const KEY = (() => {
  if (!INV) return ""; const n = "undangan_kunci_" + INV, h = /[#&]kunci=([a-z0-9]{20,100})/i.exec(location.hash)?.[1];
  try { if (h) { sessionStorage.setItem(n, h); history.replaceState(null, "", location.pathname + location.search); } return h || sessionStorage.getItem(n) || ""; } catch { return h || ""; }
})();
if (INV) for (const k of Object.keys(window.DATA_AWAL)) if (!/Style$/.test(k)) window.DATA_AWAL[k] = "";      // undangan per acara mulai kosong
const DEF = Object.assign({ groomPhoto: "", bridePhoto: "", prewedPhotos: [], fotoPos: {}, giftAccounts: [], musicMode: "none", musicVer: 0, voiceFrom: "bride", voiceVer: 0, voiceDur: 0, latar: "taman", dekor: "jawa" }, window.DATA_AWAL);
if (DEF.musicUrl) DEF.musicMode = "link";
const CKEY = INV ? "undangan_acara_" + INV : "undangan_v7", OLD = INV ? null : store.get("undangan_iso_config_v3", null);
const cfg = { ...DEF };
const nama = () => (cfg.groomNick || cfg.brideNick ? `${cfg.groomNick} & ${cfg.brideNick}` : "Nama Mempelai");
const IMG_OK = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/, AUD_OK = /^data:audio\/[\w.+-]+;base64,[A-Za-z0-9+/=]+$/;
function apply(data) {
  if (!data || typeof data !== "object") return;
  for (const k of Object.keys(DEF)) {
    const v = data[k];
    if (k === "prewedPhotos") { if (Array.isArray(v)) cfg[k] = v.filter((p) => IMG_OK.test(p)).slice(0, 6); }
    else if (k === "fotoPos") cfg[k] = Object.fromEntries(Object.entries(v && typeof v === "object" ? v : {}).filter(([n, p]) => /^\w{1,20}$/.test(n) && Array.isArray(p) && p.length === 3 && p.every(Number.isFinite)).slice(0, 8));
    else if (k === "giftAccounts") { if (Array.isArray(v)) cfg[k] = v.filter((a) => a && a.bank && a.no && a.name).slice(0, 3).map((a) => ({ bank: String(a.bank).slice(0, 30), no: String(a.no).slice(0, 34), name: String(a.name).slice(0, 48) })); }
    else if (k === "groomPhoto" || k === "bridePhoto") { if (typeof v === "string") cfg[k] = IMG_OK.test(v) ? v : ""; }
    else if (typeof v === typeof DEF[k]) cfg[k] = v;
  }
}
const saved = store.get(CKEY, null);
if (saved) apply(saved); else if (OLD) { const { musicMode, voiceVer, musicVer, groomStyle, brideStyle, ...rest } = OLD; apply(rest); }

const SB = (INV ? window.SUPABASE_HUB : window.SUPABASE) || {}, online = Boolean(SB.url && SB.anonKey), admin = INV ? Boolean(KEY) : query.has("admin"), owner = !online || admin;
document.body.classList.toggle("guest", !owner);
async function api(path, body) {
  const r = await fetch(SB.url.trim().replace(/\/+$/, "") + "/rest/v1/" + path, { method: body ? "POST" : "GET", headers: { apikey: SB.anonKey.trim(), ...(SB.anonKey.trim().startsWith("eyJ") ? { Authorization: `Bearer ${SB.anonKey.trim()}` } : {}), "Content-Type": "application/json", ...(body && !path.startsWith("rpc") ? { Prefer: "return=minimal" } : {}) }, body: body ? JSON.stringify(body) : undefined, ...(body || !AbortSignal.timeout ? {} : { signal: AbortSignal.timeout(15000) }) });
  if (!r.ok) throw new Error(`Supabase ${r.status} ${INV ? await r.text().catch(() => "") : ""}`);
  const t = await r.text(); return t ? JSON.parse(t) : null;
}
// Semua baca-tulis lewat sini: undangan per acara memakai fungsi inv_* di Supabase Hub, undangan contoh memakai tabel u_*.
const baca = (what) => api("rpc/inv_read", { p_slug: INV, p_what: what }), kirim = (kind, row) => api("rpc/inv_send", { p_slug: INV, p_kind: kind, p_row: row });
const net = INV ? {
  head: async () => { const r = await baca("versi"); if (r?.error) throw new Error("tidak ada"); return r.updated_at; },
  full: () => baca("isi"), media: (id) => baca(id),
  save: (id, pass, data) => api("rpc/inv_save", { p_slug: INV, p_key: KEY, p_part: id, p_data: data }),
  wishes: () => baca("ucapan"), photos: () => baca("foto"), guests: () => baca("tamu"),
  wish: (w) => kirim("ucapan", w), photo: (p) => kirim("foto", p), seat: (g) => kirim("tamu", g),
} : {
  head: async () => (await api("u_config?id=eq.utama&select=updated_at"))[0]?.updated_at,
  full: async () => (await api("u_config?id=eq.utama&select=data,updated_at"))[0],
  media: async (id) => (await api(`u_config?id=eq.${id}&select=data`))[0]?.data,
  save: (id, pass, data) => api("rpc/simpan_undangan", { p_id: id, p_pass: pass, p_data: data }),
  wishes: () => api("u_wishes?select=name,status,message&order=id.desc&limit=60"), photos: () => api("u_photos?select=name,caption,img&order=id.desc&limit=12"),
  guests: () => api("u_guests?select=id,name,char_id,greeting,x,y&order=joined_at.desc&limit=14"),
  wish: (w) => api("u_wishes", w), photo: (p) => api("u_photos", p),
  seat: (g) => api("rpc/simpan_tamu", { p_id: g.id, p_name: g.name, p_char: g.char_id, p_greeting: g.greeting, p_x: g.x, p_y: g.y }),
};
if (INV) $("#pub input").remove();      // kuncinya sudah dari Melda Hub, tidak perlu kata sandi
let dirty = online && admin && store.get(CKEY + "_kotor", false), version = online && saved ? store.get(CKEY + "_versi", "") : "";
function setDirty(v) { dirty = v; store.set(CKEY + "_kotor", v); const on = online && admin && v; $("#pub").hidden = !on; document.body.classList.toggle("adabar", on); }
function save() {
  if (!owner) return;
  if (!store.set(CKEY, cfg)) toast("Penyimpanan browser penuh. Kurangi jumlah foto.");
  if (online && admin) setDirty(true);
  sync();
}
// Tirai pembuka: nama baru tampil setelah data dari Supabase sampai
const veil = online ? document.createElement("div") : null;
if (veil) {
  veil.id = "tirai"; veil.setAttribute("role", "status"); veil.innerHTML = '<b aria-hidden="true">💌</b><p>Membuka undangan…</p><button type="button" hidden>Coba lagi</button>';
  const st = document.createElement("style"); st.textContent = "#tirai{position:fixed;inset:0;z-index:45;background:#35090f;color:#fff3df;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;text-align:center;font-weight:700;transition:opacity .45s}#tirai.pergi{opacity:0;pointer-events:none}#tirai b{font-size:3.4rem;animation:denyut 1.1s ease-in-out infinite}#tirai button{border:0;border-radius:12px;background:#e0b455;color:#35090f;font-weight:800;padding:12px 22px}@keyframes denyut{50%{transform:scale(1.14)}}";
  document.head.append(st); document.body.append(veil);
}
const unveil = () => { if (!veil || veil.classList.contains("pergi")) return; veil.classList.add("pergi"); setTimeout(() => veil.remove(), 500); };
async function firstPull() {
  const [b, p, t] = [$("b", veil), $("p", veil), $("button", veil)]; b.hidden = false; t.hidden = true; p.textContent = "Membuka undangan…";
  if (saved && (!INV || version || admin)) setTimeout(unveil, 2500);      // tamu lama: pakai simpanan kalau internet lambat
  try { if (!(await pull())) { veil.firstChild.textContent = "💌"; p.textContent = "Undangan ini belum diterbitkan oleh mempelai."; return; } await Promise.race([Promise.all([gSrc(), bSrc()].map((n) => img(n).decode().catch(() => {}))), new Promise((ok) => setTimeout(ok, 2500))]); unveil(); }
  catch (e) { if (e?.message === "tidak ada") { p.textContent = "Undangan tidak ditemukan. Periksa lagi alamatnya."; return; } if (saved) return unveil(); b.hidden = true; t.hidden = false; p.textContent = "Undangan belum bisa dimuat. Cek internetmu, lalu coba lagi."; t.onclick = firstPull; }
}
// true = ada yang bisa ditampilkan (sudah terbit, atau dibuka oleh pengisinya)
async function pull() {
  if (!online || dirty) return true;
  const h = await net.head();
  if (!h) { if (admin && !INV) setDirty(true); return !INV || admin; }
  if (h === version) return true;
  const d = await net.full();
  if (dirty) return true; version = d.updated_at; apply(d.data); store.set(CKEY + "_versi", store.set(CKEY, cfg) ? version : ""); sync(); return true;
}

// ===================== AUDIO (lagu & suara) =====================
const kv = (k, v) => new Promise((ok) => { let q; try { q = indexedDB.open("undangan_v7", 1); } catch { return ok(null); } q.onupgradeneeded = () => q.result.createObjectStore("kv"); q.onerror = () => ok(null); q.onsuccess = () => { const s = q.result.transaction("kv", "readwrite").objectStore("kv"), r = v === undefined ? s.get(k) : s.put(v, k); r.onsuccess = () => ok(r.result || null); r.onerror = () => ok(null); }; });
const MAX_AUDIO = 2600000;
function slot(id, verKey) {
  const kid = INV ? INV + ":" + id : id;
  const s = { url: "", ver: -1, pending: false };
  s.load = async () => {
    const v = cfg[verKey]; if (!v) return ""; if (s.ver === v) return s.url;
    let r = await kv(kid);
    if ((!r || r.ver !== v) && online) { r = await net.media(id); if (r && AUD_OK.test(r.audio || "")) kv(kid, { ver: r.ver, audio: r.audio }); }
    if (!r || !AUD_OK.test(r.audio || "")) return "";
    const b = await (await fetch(r.audio)).blob(); s.url = URL.createObjectURL(b); s.ver = v; return s.url;
  };
  s.put = (blob) => new Promise((ok, no) => {
    if (blob.size > MAX_AUDIO) return no(new Error(`File ${(blob.size / 1e6).toFixed(1)} MB, terlalu besar untuk diunggah di sini (maksimal 2,6 MB). Untuk lagu besar, taruh filenya di GitHub lalu pilih "Nama file atau link MP3".`));
    const c = new Blob([blob], { type: (blob.type || "audio/mpeg").split(";")[0] }), rd = new FileReader();
    rd.onerror = () => no(new Error("File gagal dibaca."));
    rd.onload = async () => { if (!AUD_OK.test(rd.result)) return no(new Error("Format tidak didukung. Pakai MP3 atau M4A.")); const v = Date.now(); await kv(kid, { ver: v, audio: rd.result, pending: true }); cfg[verKey] = v; s.pending = true; ok(); };
    rd.readAsDataURL(c);
  });
  s.push = async (pass) => { const r = await kv(kid); if (!s.pending || !cfg[verKey] || !r) return true; const ok = await net.save(id, pass, { ver: r.ver, audio: r.audio }); if (ok) { s.pending = false; kv(kid, { ver: r.ver, audio: r.audio }); } return ok; };
  kv(kid).then((r) => { if (r?.pending && r.ver === cfg[verKey]) s.pending = true; });
  return s;
}
const song = slot("lagu", "musicVer"), voice = slot("suara", "voiceVer");
const songEl = new Audio(), voiceEl = new Audio(); songEl.loop = true; songEl.volume = 0.55;
let musicOn = false, duck = false;
songEl.addEventListener("play", () => { if (duck) songEl.pause(); });
async function setMusic(on, quiet) {
  musicOn = false; if (!on) { songEl.pause(); return btnMusic(); }
  try {
    const u = cfg.musicMode === "link" ? (/^https:\/\//i.test(cfg.musicUrl) || /^[\w./ -]+\.(mp3|m4a|ogg|wav)$/i.test(cfg.musicUrl) ? cfg.musicUrl : "") : cfg.musicMode === "file" ? await song.load() : "";
    if (!u) { if (!quiet) toast(owner ? "Belum ada lagu. Tambahkan lewat menu Atur." : "Undangan ini tidak memakai lagu."); return btnMusic(); }
    if (songEl.dataset.u !== u) { songEl.src = u; songEl.dataset.u = u; }
    musicOn = true; await songEl.play();
  } catch { if (!duck) { musicOn = false; if (!quiet) toast("Lagu tidak bisa diputar."); } }
  btnMusic();
}
const btnMusic = () => { $("#btnMusic").textContent = musicOn ? "🔊" : "🔇"; };
document.addEventListener("visibilitychange", () => { if (document.hidden) songEl.pause(); else if (musicOn && !duck) songEl.play().catch(() => {}); });
let actx; const blip = (f, d = 0.14, v = 0.05) => { try { actx = actx || new AudioContext(); const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(actx.destination); o.start(t); o.stop(t + d); } catch {} };
const chime = () => [523, 659, 784].forEach((f, i) => setTimeout(() => blip(f, 0.25), i * 80));

// ===================== KARAKTER =====================
const GUESTS = [["batik", "Batik", "m"], ["jas", "Jas Formal", "m"], ["koko", "Koko & Peci", "m"], ["beskap", "Beskap Jawa", "m"], ["kebaya", "Kebaya", "f"], ["gaun", "Gaun Pesta", "f"], ["hijab", "Gamis Hijab", "f"], ["midi", "Dress Midi", "f"]].map(([id, name, g]) => ({ id, name, g }));
const GROOM = [["tux", "Tuxedo"], ["beskap", "Beskap Jawa"], ["peci", "Jas & Peci"], ["minang", "Adat Minang"]], BRIDE = [["gaun", "Gaun & Veil"], ["kebaya", "Kebaya Jawa"], ["hijab", "Gaun Hijab"], ["minang", "Suntiang Minang"]];
const imgs = {}, img = (n) => { if (!imgs[n]) { imgs[n] = new Image(); imgs[n].decoding = "async"; imgs[n].src = `aset/${n}.webp`; } return imgs[n]; };
const ready = (i) => i.complete && i.naturalWidth > 0;
const gSrc = () => `pria-${GROOM.some((g) => g[0] === cfg.groomStyle) ? cfg.groomStyle : "tux"}`, bSrc = () => `wanita-${BRIDE.some((g) => g[0] === cfg.brideStyle) ? cfg.brideStyle : "gaun"}`;
const CW = 240, CH = 340, FOOT = 326, BODY = 300, FR = 12, IDLE = 3;
const shade = {};
function shadowOf(id) {           // siluet untuk bayangan
  if (shade[id]) return shade[id]; const s = img(`tamu-${id}`); if (!ready(s)) return null;
  const c = document.createElement("canvas"); c.width = CW * FR / 2; c.height = CH; const x = c.getContext("2d"); x.scale(0.5, 0.5); x.drawImage(s, 0, 0); x.globalCompositeOperation = "source-in"; x.fillStyle = "#20301a"; x.fillRect(0, 0, 9999, 9999); return (shade[id] = c);
}

// ===================== PETA =====================
const W = 1400, H = 787.5, small = Math.min(innerWidth, innerHeight) < 700;
let mapImg = null, tutupImg = null, V = null;      // V: tempat selain taman (lokasi.js)
const OCC = [{"n":"air","x":585.84,"y":335.64,"w":231.05,"h":203.71,"b":505},{"n":"lampuL","x":269.34,"y":239.94,"w":55.37,"h":136.72,"b":358},{"n":"lampuR","x":1072.56,"y":239.94,"w":55.37,"h":136.72,"b":358},{"n":"lampu3","x":523.63,"y":583.79,"w":58.11,"h":164.06,"b":729},{"n":"lampu4","x":817.58,"y":583.79,"w":58.11,"h":164.06,"b":729},{"n":"pot1","x":472.36,"y":442.97,"w":66.99,"h":82.03,"b":507},{"n":"pot2","x":576.95,"y":504.49,"w":66.99,"h":84.08,"b":570},{"n":"pot3","x":757.42,"y":504.49,"w":66.31,"h":84.08,"b":570},{"n":"pot4","x":857.91,"y":442.97,"w":65.62,"h":82.03,"b":506},{"n":"top1","x":553.71,"y":563.96,"w":71.78,"h":117.58,"b":662},{"n":"top2","x":775.88,"y":563.96,"w":71.78,"h":117.58,"b":662},{"n":"potL","x":307.62,"y":359.57,"w":66.31,"h":88.18,"b":430},{"n":"potR","x":1023.34,"y":361.62,"w":64.26,"h":88.87,"b":432},{"n":"kamera","x":1087.6,"y":165.43,"w":73.83,"h":110.06,"b":257},{"n":"meja1","x":887.99,"y":431.35,"w":157.91,"h":120.31,"b":520},{"n":"meja2","x":983.69,"y":481.93,"w":151.76,"h":119.63,"b":574},{"n":"meja3","x":817.58,"y":511.33,"w":153.12,"h":118.26,"b":598},{"n":"meja4","x":933.79,"y":558.5,"w":159.96,"h":123.05,"b":650},{"n":"meja5","x":1093.75,"y":533.89,"w":153.81,"h":115.53,"b":618},{"n":"kado","x":301.46,"y":378.71,"w":116.21,"h":127.83,"b":485},{"n":"tali","x":297.36,"y":485.35,"w":94.34,"h":114.16,"b":583},{"n":"gapura","x":593.36,"y":525.68,"w":238.57,"h":222.85,"b":722},{"n":"jembatan","x":235.84,"y":575.59,"w":151.76,"h":138.09,"b":706}];
const TREE = [{"n":"p1","x":0,"y":0,"w":193.0,"h":186.0},{"n":"p2","x":205,"y":0,"w":220.0,"h":128.0},{"n":"p3","x":138,"y":0,"w":104.0,"h":78.0},{"n":"p4","x":410,"y":0,"w":100.0,"h":72.0},{"n":"p5","x":979,"y":0,"w":212.0,"h":123.0},{"n":"p6","x":1220,"y":0,"w":180.0,"h":176.0},{"n":"p7","x":1290,"y":232,"w":110.0,"h":136.0},{"n":"p8","x":0,"y":248,"w":100.0,"h":144.0},{"n":"p9","x":0,"y":518,"w":108.0,"h":148.0},{"n":"c1","x":406,"y":68,"w":42.0,"h":108.0},{"n":"c2","x":484,"y":32,"w":52.0,"h":128.0},{"n":"c3","x":860,"y":30,"w":60.0,"h":124.0},{"n":"c4","x":951,"y":68,"w":42.0,"h":108.0},{"n":"s1","x":93,"y":726,"w":184.0,"h":61.0}];
TREE.forEach((t, i) => { t.p = i * 1.7; t.a = t.n[0] === "c" ? 2.2 : t.n[0] === "s" ? 1.3 : t.n === "p9" ? 5 : 3.4; });
const swanImg = [], swans = [{ p: 0, w: 43.1, h: 34.9 }, { p: Math.PI, w: 44.1, h: 34.5 }];
// Area yang bisa dilewati
const WALK = [
  [[240,222],[345,232],[338,262],[352,292],[312,300],[300,292],[232,300],[229,262],[190,236]],
  [[318,300],[352,288],[390,312],[400,352],[428,396],[485,426],[560,438],[610,420],[640,405],[650,430],[612,455],[600,480],[540,478],[478,462],[415,436],[368,402],[344,365],[336,330]],
  [[652,545],[748,545],[750,787],[650,787]],
  [[562,724],[860,730],[1010,742],[1010,748],[562,746]],
  [[664,232],[736,232],[757,430],[643,430]],
  [[592,212],[650,208],[750,208],[810,212],[800,230],[738,240],[662,240],[600,230]],
  [[1048,290],[1100,285],[1092,310],[1062,330],[1055,370],[1040,400],[985,432],[925,455],[870,480],[800,480],[788,440],[760,420],[840,436],[915,424],[970,395],[1000,350],[1010,320]],
  [[1042,262],[1062,238],[1100,222],[1145,215],[1235,240],[1200,258],[1165,268],[1150,285],[1100,295],[1046,295]],
  [[835,602],[838,545],[850,518],[876,508],[905,470],[960,448],[1030,452],[1036,482],[1110,522],[1180,548],[1250,566],[1290,546],[1330,549],[1290,582],[1180,642],[1080,658],[860,652]],
  [[520,503],[560,500],[600,540],[560,548],[500,560],[430,592],[372,618],[318,600],[345,572],[400,548],[460,522]],
  [[316,592],[368,612],[258,688],[204,670]],
  [[204,668],[256,690],[230,712],[180,735],[90,770],[0,780],[0,745],[60,735],[130,700]],
  [[400,440],[470,464],[530,486],[505,512],[440,522],[400,545],[345,566],[322,548],[240,552],[170,562],[140,560],[225,530],[300,505],[330,498],[402,500],[412,480]],
];
const RING = [[700, 486, 172, 84]], BLOCK = [[700, 482, 106, 46], [507, 506, 17, 8], [610, 570, 16, 8], [790, 570, 16, 8], [890, 506, 17, 8], [1125, 250, 22, 12], [328, 582, 8, 5], [967, 505, 58, 26], [1058, 560, 56, 26], [892, 588, 58, 26], [1013, 638, 62, 26], [1169, 606, 58, 26], [297, 358, 6, 4], [812, 660, 22, 12], [604, 724, 24, 9], [797, 724, 24, 9]];
const CELL = 5, NX = Math.ceil(W / CELL), NY = Math.ceil(H / CELL);
let RUANG = { walk: WALK, ring: RING, block: BLOCK, blockP: [] };
const mkGrid = () => {
  const c = document.createElement("canvas"); c.width = NX; c.height = NY; const x = c.getContext("2d", { willReadFrequently: true });
  x.scale(1 / CELL, 1 / CELL); const pl = (l) => l.forEach((p) => { x.beginPath(); p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.fill(); }); x.fillStyle = "#fff"; pl(RUANG.walk);
  const el = (l) => l.forEach(([a, b, r, s]) => { x.beginPath(); x.ellipse(a, b, r, s, 0, 0, TAU); x.fill(); }); el(RUANG.ring); x.fillStyle = "#000"; el(RUANG.block); pl(RUANG.blockP);
  const d = x.getImageData(0, 0, NX, NY).data, g = new Uint8Array(NX * NY); for (let i = 0; i < g.length; i++) g[i] = d[i * 4] > 110 && d[i * 4 + 3] > 110 ? 1 : 0; return g;
};
let grid = mkGrid();
const free = (x, y) => { const i = Math.floor(x / CELL), j = Math.floor(y / CELL); return i >= 0 && j >= 0 && i < NX && j < NY && grid[j * NX + i] === 1; };
const clear = (a, b) => { const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 3); for (let i = 1; i <= n; i++) if (!free(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n)) return false; return true; };
function route(from, to) {
  if (free(to.x, to.y) && clear(from, to)) return [to];
  const cl = (v, m) => clamp(Math.floor(v / CELL), 0, m - 1), s = cl(from.y, NY) * NX + cl(from.x, NX), prev = new Int32Array(NX * NY).fill(-1), q = [s]; prev[s] = s;
  const P = (k) => ({ x: (k % NX + 0.5) * CELL, y: (Math.floor(k / NX) + 0.5) * CELL }), D = (k) => { const p = P(k); return Math.hypot(p.x - to.x, (p.y - to.y) * 1.4); };
  let best = s, bd = D(s);
  for (let h = 0; h < q.length; h++) { const k = q[h], d = D(k); if (d < bd) { bd = d; best = k; if (d < CELL) break; } const i = k % NX, j = Math.floor(k / NX);
    for (const [a, b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]) { const x = i + a, y = j + b, m = y * NX + x; if (x < 0 || y < 0 || x >= NX || y >= NY || prev[m] >= 0 || !grid[m]) continue; if (a && b && !(grid[j * NX + x] && grid[y * NX + i])) continue; prev[m] = k; q.push(m); } }
  const raw = []; for (let k = best; k !== s; k = prev[k]) raw.unshift(P(k));
  const out = []; let cur = from, i = 0; while (i < raw.length) { let f = i; for (let k = raw.length - 1; k > i; k--) if (clear(cur, raw[k])) { f = k; break; } out.push(raw[f]); cur = raw[f]; i = f + 1; }
  return out;
}

const SPOTS = [
  { id: "mempelai", icon: "💑", name: "Mempelai", x: 700, y: 118, to: [700, 262] },
  { id: "jadwal", icon: "🗓️", name: "Jadwal", x: 530, y: 262, to: [560, 436] },
  { id: "lokasi", icon: "📍", name: "Lokasi", x: 973, y: 700, to: [900, 738] },
  { id: "galeri", icon: "🖼️", name: "Galeri", x: 238, y: 122, to: [270, 262] },
  { id: "photobooth", icon: "📸", name: "Photobooth", x: 1140, y: 142, to: [1172, 246] },
  { id: "hadiah", icon: "🎁", name: "Hadiah", x: 212, y: 318, to: [330, 530] },
  { id: "rsvp", icon: "💌", name: "RSVP", x: 700, y: 563, to: [700, 640] },
];

// ===================== DUNIA =====================
const cv = $("#game"), g = cv.getContext("2d");
let vw = 0, vh = 0, dpr = 1, lowQ = false;
function fit() { dpr = Math.min(devicePixelRatio || 1, lowQ ? 1.25 : 2); vw = innerWidth; vh = innerHeight; cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr); }
addEventListener("resize", fit); fit();
const cover = () => Math.max(vw / W, vh / H);
let zoom = innerWidth > innerHeight ? 1.05 : 1.02;
const cam = { x: 700, y: 400, s: cover() * zoom, free: 0 };

class Actor {
  constructor(id, x, y, o = {}) { Object.assign(this, { id, x, y, path: [], speed: 92, v: 0, dir: 1, back: false, ph: IDLE, bub: "", bubT: 0, turn: 0, name: "" }, o); }
  go(x, y) { if (V?.lalu) y = mesin.tepi(V, y); this.path = route(this, { x, y }); }
  say(t, s = 3) { this.bub = t; this.bubT = s; }
  step(dt) {
    let dx = this.kx || 0, dy = this.ky || 0, want = 0;
    if (dx || dy) { this.path = []; const l = Math.hypot(dx, dy); dx /= l; dy /= l; want = 1; }
    else if (this.path.length) {
      const t = this.path[0], l = Math.hypot(t.x - this.x, t.y - this.y), last = this.path.length === 1;
      if (l < (last ? 1.5 : 6)) { this.path.shift(); if (this.path.length) return this.step(dt); this.done?.(); }
      else { dx = (t.x - this.x) / l; dy = (t.y - this.y) / l; want = last ? clamp(l / 16, 0.35, 1) : 1; }
    }
    if (want && V?.lalu && mesin.tahan(V, this)) dx = dy = want = 0;      // tunggu kendaraan yang sedang melintas
    this.v += (want - this.v) * (1 - Math.exp(-dt * (want ? 9 : 14)));
    if (want) { this.dx = this.dx === undefined ? dx : this.dx + (dx - this.dx) * (1 - Math.exp(-dt * 14)); this.dy = this.dy === undefined ? dy : this.dy + (dy - this.dy) * (1 - Math.exp(-dt * 14)); }
    const sp = this.speed * this.v * (this.kx || this.ky ? 1 : 1);
    if (this.v > 0.03 && this.dx !== undefined) {
      const mx = dx * sp * dt, my = dy * sp * dt * 0.9; let moved = 0;
      if (this.path.length) { this.x += dx * sp * dt; this.y += dy * sp * dt; moved = sp * dt; }
      else if (want) { if (free(this.x + mx, this.y)) { this.x += mx; moved += Math.abs(mx); } if (free(this.x, this.y + my)) { this.y += my; moved += Math.abs(my); } }
      this.ph = (this.ph + moved / 5.6) % FR;
      const d = Math.abs(this.dx) > 0.16 ? Math.sign(this.dx) : this.dir; this.turn = d === this.dir ? 0 : this.turn + dt; if (this.turn > 0.06) { this.dir = d; this.turn = 0; }
      this.back = this.dy < -0.22;
    }
    if (!want && this.v < 0.25) {      // selesaikan langkah lalu berdiri
      const t = this.ph < IDLE + 0.01 ? IDLE : this.ph < 9 ? 9 : FR + IDLE, d = t - this.ph;
      this.ph = d < 0.3 ? t % FR : (this.ph + Math.min(d, dt * 12)) % FR;
      if (this.still > 0.5) this.back = false; this.still = (this.still || 0) + dt;
    } else this.still = 0;
    if (this.bubT > 0 && (this.bubT -= dt) <= 0) this.bub = "";
  }
  get k() { return (0.9 + 0.2 * clamp((this.y - 200) / 540, 0, 1)) * 80 / BODY * (V?.besar || 1); }
}
const me = new Actor("batik", 700, 770, { speed: 104, me: true });
const LINES = ["Selamat ya untuk mempelai! 🎉", "Dekorasinya cantik banget!", "Sudah foto di photobooth?", "Kue dan minumannya enak!", "Jangan lupa isi RSVP ya 💌"];
const NPCS = [["Budi", "batik", 470, 450], ["Sinta", "kebaya", 1000, 420], ["Dimas", "jas", 1120, 272], ["Rani", "hijab", 290, 262], ["Laras", "midi", 905, 640]].map(([name, id, x, y]) => new Actor(id, x, y, { name, speed: 44, wait: Math.random() * 4 }));
const ROAM = [[290, 262], [350, 330], [470, 450], [560, 450], [840, 500], [930, 445], [1040, 380], [1110, 285], [905, 640], [1190, 560], [560, 530], [360, 530], [240, 545], [700, 640], [640, 545], [760, 545]];
let others = new Map();

// Efek
const petals = Array.from({ length: 46 }, (_, i) => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 6, s: 9 + Math.random() * 13, c: ["#e23a4b", "#f7b6c2", "#fff1ec", "#f48aa0"][i % 4] })), burst = [];
const shower = (x, y, n = 60, w = 130) => { for (let i = 0; i < n && burst.length < 260; i++) burst.push({ x: x + (Math.random() - 0.5) * w, y: y - Math.random() * 70, vx: (Math.random() - 0.5) * 40, vy: -20 - Math.random() * 50, l: 2.6 + Math.random(), r: Math.random() * 6, c: ["#e23a4b", "#f7b6c2", "#ffd66b", "#8fd0e8", "#fff"][i % 5] }); };
const flies = Array.from({ length: 6 }, (_, i) => ({ x: [420, 980, 120, 1080, 560, 880][i], y: [230, 235, 300, 330, 610, 690][i], p: i * 2, c: ["#f7a83b", "#6fb7e8", "#f08ab0"][i % 3] }));

const cloud = document.createElement("canvas"); { cloud.width = 230; cloud.height = 95; const c = cloud.getContext("2d"); [[80, 45, 70], [140, 50, 80], [110, 40, 60]].forEach(([x, y, r]) => { c.save(); c.translate(x, y); c.scale(1, 0.5); const q = c.createRadialGradient(0, 0, 4, 0, 0, r); q.addColorStop(0, "rgba(30,50,60,.09)"); q.addColorStop(1, "rgba(30,50,60,0)"); c.fillStyle = q; c.fillRect(-r, -r, r * 2, r * 2); c.restore(); }); }
function pill(x, y, text, o = {}) {
  const u = (o.u || 1) / cam.s; g.font = `800 ${(o.size || 12) * u}px Nunito, sans-serif`; const w = g.measureText(text).width + 16 * u, h = (o.size || 12) * 1.75 * u;
  g.beginPath(); g.roundRect ? g.roundRect(x - w / 2, y - h / 2, w, h, h / 2) : g.rect(x - w / 2, y - h / 2, w, h); g.fillStyle = o.bg || "rgba(255,250,241,.94)"; g.fill();
  if (o.line) { g.lineWidth = 1.6 * u; g.strokeStyle = o.line; g.stroke(); }
  g.fillStyle = o.fg || "#2d1b16"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, x, y + 0.6 * u); return { w, h };
}
function drawActor(a) {
  const s = img(`tamu-${a.id}`); if (!ready(s)) return; const f = Math.floor(a.ph) % FR, r = a.back ? 1 : 0, k = a.k, br = a.v < 0.1 ? 1 + Math.sin(T * 2.2 + a.x) * 0.006 : 1;
  g.save(); g.translate(a.x, a.y); g.scale(a.dir * k, k * br); g.drawImage(s, f * CW + 1, r * CH, CW - 2, CH, -CW / 2, -FOOT, CW, CH); g.restore();
}
function drawShadow(a) {
  const s = shadowOf(a.id), k = a.k; if (!s) return; const f = Math.floor(a.ph) % FR;
  g.save(); g.globalAlpha = 0.27; g.translate(a.x, a.y - 1.5); g.transform(k * a.dir, 0, -0.6 * k, -0.34 * k, 0, 0);
  g.drawImage(s, f * CW / 2 + 1, 0, CW / 2 - 2, CH / 2, -CW / 2, -FOOT, CW, CH); g.restore();
  g.fillStyle = "rgba(32,40,20,.24)"; g.beginPath(); g.ellipse(a.x, a.y - 1.5, 11 * k / 0.27, 3.6 * k / 0.27, 0, 0, TAU); g.fill();
}
function bubble(a, h) {
  const u = 1 / cam.s, y = a.y - h - 20 * u; g.font = `700 ${13 * u}px Nunito, sans-serif`; const w = Math.min(g.measureText(a.bub).width, 240 * u) + 22 * u; g.beginPath(); g.roundRect ? g.roundRect(a.x - w / 2, y - 14 * u, w, 28 * u, 13 * u) : g.rect(a.x - w / 2, y - 14 * u, w, 28 * u);
  g.moveTo(a.x - 6 * u, y + 13 * u); g.lineTo(a.x, y + 22 * u); g.lineTo(a.x + 6 * u, y + 13 * u); g.fillStyle = "#fffaf1"; g.fill(); g.strokeStyle = "#b3172b"; g.lineWidth = 2 * u; g.stroke(); g.fillRect(a.x - 6 * u, y + 10 * u, 12 * u, 4 * u); g.fillStyle = "#2d1b16"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(a.bub, a.x, y, 240 * u);
}
// Pohon bergoyang, angsa berenang, air mengalir
const inView = (x, y, w, h) => { const a = vw / 2 / cam.s, b = vh / 2 / cam.s; return x < cam.x + a && x + w > cam.x - a && y < cam.y + b && y + h > cam.y - b; };
function nature() {
  if (V) return mesin.bawah(V, T, lowQ, calm);
  if (!calm) TREE.forEach((t) => {
    if (!t.i || !ready(t.i) || !inView(t.x - 6, t.y - 4, t.w + 12, t.h + 8)) return;
    const n = lowQ ? 8 : Math.max(8, Math.round(t.h / 7)), sh = t.i.naturalHeight / n, dh = t.h / n, gust = 0.65 + 0.35 * Math.sin(T * 0.31 + t.p * 0.3);
    for (let i = 0; i < n; i++) { const up = 1 - i / n, d = t.a * gust * (up * 0.75 + 0.25) * (Math.sin(T * 1.25 + t.p + i * 0.16) + 0.35 * Math.sin(T * 2.9 + t.p * 2 + i * 0.5)); g.drawImage(t.i, 0, i * sh, t.i.naturalWidth, sh, t.x + d, t.y + i * dh, t.w, dh + 0.35); }
  });
  if (!inView(330, 640, 130, 90)) return;
  // kilau air kolam
  g.lineCap = "round"; for (let i = 0; i < 9; i++) { const p = (T * 0.16 + i * 0.37) % 1, x = 345 + ((i * 47) % 78), y = 674 + ((i * 29) % 40); g.strokeStyle = `rgba(235,250,255,${0.5 * Math.sin(p * Math.PI)})`; g.lineWidth = 0.9; g.beginPath(); g.moveTo(x - 6 + p * 5, y); g.quadraticCurveTo(x + p * 5, y - 1.5, x + 6 + p * 5, y); g.stroke(); }
  swans.map((w, i) => { const a = T * 0.2 + w.p; return { w, i, x: 391 + Math.cos(a) * 25 + Math.sin(T * 0.13 + w.p) * 3, y: 697 + Math.sin(a) * 9, vx: -Math.sin(a) }; }).sort((a, b) => a.y - b.y).forEach(({ w, i, x, y, vx }) => {
    const turn = clamp(vx * 3.2, -1, 1), sx = Math.abs(turn) < 0.3 ? 0.3 * (turn < 0 ? -1 : 1) : turn, k = 0.92, bob = Math.sin(T * 1.8 + w.p) * 0.6, m = swanImg[i]; if (!m || !ready(m)) return;
    for (let r = 0; r < 3; r++) { const p = (T * 0.45 + r / 3) % 1; g.strokeStyle = `rgba(255,255,255,${0.55 * (1 - p)})`; g.lineWidth = 0.9; g.beginPath(); g.ellipse(x - vx * 5 * p, y - 1, 13 + p * 13, 3.4 + p * 4.4, 0, 0, TAU); g.stroke(); }
    g.save(); g.translate(x, y); g.scale(sx * k, k); g.globalAlpha = 0.2; g.save(); g.scale(1, -0.55); g.drawImage(m, -w.w / 2, -w.h + 3, w.w, w.h); g.restore(); g.globalAlpha = 1; g.translate(0, bob); g.rotate(Math.sin(T * 1.8 + w.p + 1) * 0.018); g.drawImage(m, -w.w / 2, -w.h + 4, w.w, w.h); g.restore();
  });
}
// Foto mempelai di papan lukis galeri
const EASEL = [[287.9, 134.4, 317.3, 138.8, 282.6, 176.4, 312.7, 181.7], [140.1, 162, 167.1, 152.9, 149.1, 204.6, 175.7, 195], [206.5, 149.9, 240.1, 143, 209.4, 176, 244.4, 169.3], [339.7, 158.4, 357.1, 163.6, 334, 189, 351.5, 194.6], [106.6, 194.6, 129.4, 183.8, 116.9, 237.6, 139.1, 225.1]];
const pics = new Map(), pic = (s) => { if (!pics.has(s)) { const i = new Image(); i.src = s; pics.set(s, i); } return pics.get(s); };
// Posisi tiap foto di kanvas: [geser mendatar 0-1, geser tegak 0-1, zoom], dikenali dari sidik pendek isi fotonya
const sidik = (s) => { let h = 7; for (let i = 0; i < s.length; i += 1 + (s.length >> 9)) h = (h * 31 + s.charCodeAt(i)) >>> 0; return "f" + h.toString(36) + s.length.toString(36); };
const POS = [0.5, 0.1, 1], dipajang = (o) => [o.bridePhoto, o.groomPhoto, ...o.prewedPhotos].filter(Boolean).slice(0, 5), posisi = (o, s) => o.fotoPos[sidik(s)] || POS;
// bagian foto yang tampil di kanvas berbanding sisi r. Zoom di bawah 1 menyisakan tepi kanvas kosong
const potongan = (m, r, [px, py, z]) => { let w = m.naturalWidth, h = m.naturalHeight; if (w / h > r) w = h * r; else h = w / r; w /= z; h /= z; return [(m.naturalWidth - w) * px, (m.naturalHeight - h) * py, w, h]; };
function easels() {
  const ps = dipajang(cfg); if (easels.d !== cfg.fotoPos || easels.n !== ps.length || ps.some((s, i) => s !== easels.s[i])) { easels.d = cfg.fotoPos; easels.n = ps.length; easels.s = ps; easels.p = ps.map((s) => posisi(cfg, s)); }
  ps.forEach((_, i) => pasangFoto(i));
}
const pasangFoto = (i) => easels.s?.[i] && tempelFoto(g, pic(easels.s[i]), EASEL[i], easels.p[i], !V && (i === 1 || i === 4) ? "rgba(60,45,70,.2)" : "rgba(255,240,205,.08)");
const sisi = ([x, y, x1, y1, x2, y2, x3, y3]) => (x3 ? [(x1 - x + x3 - x2) / 2, (y1 - y + y3 - y2) / 2, (x2 - x + x3 - x1) / 2, (y2 - y + y3 - y1) / 2] : [x1 - x, y1 - y, x2 - x, y2 - y]), banding = (q) => { const [a, b, c, d] = sisi(q); return Math.hypot(a, b) / Math.hypot(c, d); };
// q = sudut kiri atas, kanan atas, kiri bawah, kanan bawah. Titik sesudahnya (kalau ada) = lekuk penjepit kayu di tepi atas
function tempelFoto(g, m, q, pos, warna) {
    if (!ready(m)) return; let [x, y, x1, y1, x2, y2, x3, y3] = q; g.save();
    // empat sudut: foto dipotong tepat di kanvas, lalu ditempel dengan kemiringan rata-rata sisinya, sedikit dilebihkan
    if (x3) { g.beginPath(); g.moveTo(x, y); for (let i = 8; i < q.length; i += 2) g.lineTo(q[i], q[i + 1]); g.lineTo(x1, y1); g.lineTo(x3, y3); g.lineTo(x2, y2); g.closePath(); g.clip(); const cx = (x + x1 + x2 + x3) / 4, cy = (y + y1 + y2 + y3) / 4, a = (x1 - x + x3 - x2) * 0.265, b = (y1 - y + y3 - y2) * 0.265, c = (x2 - x + x3 - x1) * 0.265, d = (y2 - y + y3 - y1) * 0.265; x = cx - a - c; y = cy - b - d; x1 = cx + a - c; y1 = cy + b - d; x2 = cx - a + c; y2 = cy - b + d; }
    const [sx, sy, w, h] = potongan(m, Math.hypot(x1 - x, y1 - y) / Math.hypot(x2 - x, y2 - y), pos);
    g.transform(x1 - x, y1 - y, x2 - x, y2 - y, x, y); g.drawImage(m, sx, sy, w, h, 0, 0, 1, 1); g.fillStyle = warna; g.fillRect(0, 0, 1, 1); g.restore();
}
function fountain() {
  if (V) return;
  if (!inView(610, 345, 180, 160)) return; g.lineCap = "round";
  const fall = (x, y0, y1, out, n) => { for (let i = 0; i < n; i++) { const z = Math.sin(i * 12.9 + x) * 0.5 + 0.5, p = (T * (0.95 + z * 0.35) + i / n + z) % 1, j = Math.sin(i * 7.7 + x) * 1.3, X = x + j + out * Math.sqrt(p), Y = y0 + (y1 - y0) * p * p, l = 1.2 + p * 3.4; g.fillStyle = `rgba(248,254,255,${(0.35 + z * 0.4) * Math.min(1, p * 6) * (1 - p * 0.35)})`; g.beginPath(); g.ellipse(X, Y, 0.55 + z * 0.4, l, 0, 0, TAU); g.fill(); } };
  [[683, -4], [692, -2], [708, 2], [717, 4]].forEach(([x, o]) => fall(x, 391, 411, o, 7)); [[668, -9], [678, -6], [690, -2], [710, 2], [722, 6], [732, 9]].forEach(([x, o]) => fall(x, 419, 470, o, 15));
  for (let i = 0; i < 16; i++) { const t = (T * 1.05 + i / 16) % 1, a = i * 2.4; g.fillStyle = `rgba(250,254,255,${0.95 * (1 - t * 0.6)})`; g.beginPath(); g.arc(700 + Math.cos(a) * 17 * t, 364 - Math.sin(t * Math.PI) * 17 + t * 24, 1.35, 0, TAU); g.fill(); }
  [[659, 471], [672, 476], [688, 479], [712, 479], [728, 476], [741, 471]].forEach(([x, y], i) => { for (let r = 0; r < 2; r++) { const p = (T * 0.95 + r / 2 + i * 0.21) % 1; g.strokeStyle = `rgba(255,255,255,${0.7 * (1 - p)})`; g.lineWidth = 0.9; g.beginPath(); g.ellipse(x, y, 1.5 + p * 10, 0.7 + p * 3.8, 0, 0, TAU); g.stroke(); } });
}
const COUPLE = [[678, 226, gSrc], [720, 228, bSrc]], CPH = 88;
const PAPAN = [700, 238]; let MASUK = [642, 527];
const visited = new Set(store.get(CKEY + "_lihat", []));

let skip = 0, T = 0, last = performance.now(), playing = false, busy = true, intro = null, slow = 0;
const keys = {};
function frame(now) {
  const raw = now - last, dt = clamp(raw / 1000, 0, 0.05); last = now; T += dt;
  if (playing && raw < 400 && !lowQ) { slow = slow * 0.97 + (raw > 36 ? 0.03 : 0); if (slow > 0.8) { lowQ = true; fit(); } }
  const popup = !$("#modal").hidden; if ($("#cover").hidden && !vr && (!popup || ++skip % 6 === 0)) { update(popup ? clamp(dt * 6, 0, 0.05) : dt); paint(); }
  requestAnimationFrame(frame);
}
function update(dt) {
  me.kx = me.ky = 0;
  if (playing && !busy) { me.kx = (keys.arrowright || keys.d ? 1 : 0) - (keys.arrowleft || keys.a ? 1 : 0); me.ky = (keys.arrowdown || keys.s ? 1 : 0) - (keys.arrowup || keys.w ? 1 : 0); if (me.kx || me.ky) cam.free = 0; }
  if (V?.lalu && !calm) {
    const org = [...NPCS, ...others.values(), ...(playing ? [me] : [])]; mesin.lalin(V, dt, org);
    org.forEach((a) => { a.bengong = mesin.diJalan(V, a.y) && !a.path.length && !a.kx && !a.ky ? (a.bengong || 0) + dt : 0; if (a.bengong > 2.5) { a.bengong = 0; a.go(a.x, a.y); } });      // jangan berdiri di tengah jalan
  }
  if (playing) me.step(dt);
  NPCS.forEach((n) => { if (!n.path.length && n.v < 0.1 && (n.wait -= dt) < 0) { const near = ROAM.filter(([x, y]) => Math.hypot(x - n.x, y - n.y) < 420), [x, y] = near[Math.floor(Math.random() * near.length)]; n.go(x + (Math.random() - 0.5) * 20, y + (Math.random() - 0.5) * 8); n.wait = 2 + Math.random() * 6; } n.step(dt); });
  others.forEach((o) => o.step(dt));
  petals.forEach((p) => { p.y += p.s * dt; p.x += Math.sin(T + p.r) * 7 * dt; if (p.y > H) { p.y = -5; p.x = Math.random() * W; } });
  for (let i = burst.length - 1; i >= 0; i--) { const b = burst[i]; b.vy += 46 * dt; b.vy = Math.min(b.vy, 34); b.x += (b.vx + Math.sin(T * 3 + b.r) * 14) * dt; b.y += b.vy * dt; b.l -= dt; if (b.l < 0) burst.splice(i, 1); }
  // kamera
  const base = cover(), norm = base * zoom; const wide = vw > vh ? 0.36 : 0.1; let s = norm, tx = me.x + (700 - me.x) * wide, ty = (me.y - 34) + (385 - me.y + 34) * wide;
  if (intro) {
    const t = T - intro.t; const close = Math.max(norm * 1.5, Math.min(vw / 150, vh / 205, base * 4.2));
    if (t > 2.9 && !intro.walk) { intro.walk = true; $("#intro").classList.add("out"); me.go(...MASUK); }
    const k = clamp((t - 2.9) / 3.2, 0, 1), e = k * k * (3 - 2 * k); s = Math.exp(Math.log(close * (1 + Math.min(t, 2.9) * 0.025)) * (1 - e) + Math.log(norm) * e); cam.x = me.x + (tx - me.x) * e; cam.y = me.y - 36 + (ty - me.y + 36) * e; cam.s = s;
    if (t > 6.1) endIntro();
  } else {
    if (cam.free > 0) cam.free -= dt; else { const f = 1 - Math.exp(-dt * 3.6); cam.x += (tx - cam.x) * f; cam.y += (ty - cam.y) * f; }
    cam.s += (s - cam.s) * (1 - Math.exp(-dt * 7));
  }
  cam.s = Math.max(cam.s, base); const hw = vw / 2 / cam.s, hh = vh / 2 / cam.s; cam.x = clamp(cam.x, hw, W - hw); cam.y = clamp(cam.y, hh, H - hh);
  // tombol dekat lokasi
  const near = playing && !busy && !me.path.length ? SPOTS.find((p) => Math.hypot(p.to[0] - me.x, (p.to[1] - me.y) * 1.3) < 30) : null, b = $("#prompt");
  if (near?.id !== b.dataset.id) { b.dataset.id = near?.id || ""; b.hidden = !near; if (near) b.textContent = `${near.icon} Buka ${near.name}`; }
  if (!$("#mini").hidden) { const d = $("#dot"); d.style.left = `${me.x / W * 100}%`; d.style.top = `${me.y / H * 100}%`; }
}
function paint() {
  const s = cam.s * dpr; g.setTransform(s, 0, 0, s, cv.width / 2 - cam.x * s, cv.height / 2 - cam.y * s); g.imageSmoothingQuality = "high";
  if (mapImg && ready(mapImg)) g.drawImage(mapImg, 0, 0, W, H); else { g.fillStyle = "#8fbf5a"; g.fillRect(0, 0, W, H); }
  if (V) { nature(); easels(); } else { easels(); nature(); } // di tempat lain goyangan daun menyalin peta, jadi foto digambar sesudahnya
  if (!V?.dalam) for (let i = 0; i < 3; i++) { const x = ((T * 9 + i * 620) % 2100) - 400; g.drawImage(cloud, x, 60 + i * 210, 460, 190); }
  const all = [...NPCS, ...others.values(), ...(playing ? [me] : [])];
  if (me.path.length && !intro) { const t = me.path[me.path.length - 1], p = (T * 1.6) % 1; g.strokeStyle = `rgba(255,255,255,${1 - p})`; g.lineWidth = 2.4; g.beginPath(); g.ellipse(t.x, t.y, 6 + p * 12, 3 + p * 6, 0, 0, TAU); g.stroke(); g.fillStyle = "#fff"; g.beginPath(); g.ellipse(t.x, t.y, 4, 2.2, 0, 0, TAU); g.fill(); }
  all.forEach(drawShadow);
  const L = all.map((a) => ({ a, b: a.y, f: () => drawActor(a) }));
  COUPLE.forEach(([x, y, src], i) => L.push({ b: y, f: () => { const m = img(src()); if (!ready(m)) return; const B = V?.besar || 1, h = CPH * B * (1 + Math.sin(T * 1.9 + i) * 0.006), w = CPH * B * m.naturalWidth / m.naturalHeight; g.fillStyle = "rgba(60,20,20,.22)"; g.beginPath(); g.ellipse(x + 3, y - 1, w * 0.46, 5, 0, 0, TAU); g.fill(); g.drawImage(m, x - w / 2, y - h, w, h); } }));
  const mobil = V?.lalu ? mesin.kendaraan(V) : []; mobil.forEach((k) => L.push({ b: k.y, f: k.f }));
  // Benda miring: siapa di depan atau di belakang ditentukan dari garis lantai tepat di tempat orang itu berdiri
  V?.occ.forEach((o) => {
    if (!o.kaki) return; const kena = L.filter(({ a }) => a && a.x > o.x - 14 && a.x < o.x + o.w + 14 && a.y > o.y && a.y - 92 * (V.besar || 1) < o.y + o.h), blk = kena.filter(({ a }) => a.y < mesin.lantai(o, a.x)); if (!blk.length) return;
    const b = Math.max(...blk.map((l) => l.a.y)) + 0.01; kena.forEach((l) => { if (!blk.includes(l) && l.b <= b) l.b = b + 0.01 + l.a.y * 1e-5; }); L.push({ b, f: () => o.c && g.drawImage(o.c, o.x, o.y, o.w, o.h) });
  });
  (V ? V.occ : OCC).forEach((o) => { if (o.kaki) return; if (mobil.some((k) => k.y < o.b && k.x + k.w / 2 > o.x && k.x - k.w / 2 < o.x + o.w && k.y > o.y && k.y - k.h < o.y + o.h) || all.some((a) => a.y < o.b && a.x > o.x - 14 && a.x < o.x + o.w + 14 && a.y > o.y && a.y - 92 * (V?.besar || 1) < o.y + o.h)) L.push({ b: o.b, f: () => { if (!o.c && !(o.i && ready(o.i))) return; g.drawImage(o.c || o.i, o.x, o.y, o.w, o.h); if (o.kanvas >= 0) pasangFoto(o.kanvas); } }); });      // potongan papan lukis berasal dari peta yang kosong, jadi fotonya dipasang lagi
  if (V) for (const [k, n] of [["pelaminan", dekorId], ["gapura", dekorId + "-gapura"]]) L.push({ b: V[k].y, f: () => mesin.dekor(n, V[k]) });
  V?.tegak?.forEach((o) => L.push({ b: o.y, f: () => mesin.tegak(o, calm ? 0 : T) }));
  L.sort((a, b) => a.b - b.b).forEach((l) => l.f());
  fountain(); if (V) mesin.atas(V, T, lowQ, calm);
  // kupu-kupu & kelopak
  if (!V?.dalam) flies.forEach((f) => { const x = f.x + Math.sin(T * 0.6 + f.p) * 46 + Math.sin(T * 1.7 + f.p) * 9, y = f.y + Math.cos(T * 0.8 + f.p) * 18, w = 0.3 + 0.7 * Math.abs(Math.sin(T * 9 + f.p));
    g.save(); g.translate(x, y); g.rotate(0.35 * Math.sin(T * 0.9 + f.p)); g.lineWidth = 0.7; g.strokeStyle = "#4a2c22";
    for (const s of [-1, 1]) { g.save(); g.scale(s * w, 1); g.fillStyle = f.c; g.beginPath(); g.moveTo(0, -0.5); g.bezierCurveTo(1.5, -7.5, 8.5, -8.5, 8, -4); g.bezierCurveTo(7.7, -1.2, 4, 0.4, 0, 0.6); g.bezierCurveTo(4.5, 0.4, 6.8, 2.4, 5.4, 5); g.bezierCurveTo(4, 7, 1, 4.6, 0, 1.6); g.fill(); g.stroke(); g.fillStyle = "rgba(255,255,255,.75)"; g.beginPath(); g.arc(6, -4.6, 0.9, 0, TAU); g.arc(3.9, 3.6, 0.7, 0, TAU); g.fill(); g.restore(); }
    g.fillStyle = "#4a2c22"; g.beginPath(); g.ellipse(0, 0, 0.8, 3.4, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(0, -3); g.quadraticCurveTo(-0.6, -5.4, -2.2, -6.2); g.moveTo(0, -3); g.quadraticCurveTo(0.6, -5.4, 2.2, -6.2); g.stroke(); g.restore(); });
  petals.concat(burst).forEach((p) => { g.fillStyle = p.c; g.globalAlpha = p.l === undefined ? 0.9 : Math.min(1, p.l); g.beginPath(); g.ellipse(p.x, p.y, 3, 1.7, p.r + T * 1.4, 0, TAU); g.fill(); }); g.globalAlpha = 1;
  if (intro && !intro.walk) return;
  // nama & papan
  pill(...PAPAN, `${nama()}`, { bg: "#b3172b", fg: "#fff6e4", line: "#e0b455", size: small ? 11 : 13 });
  all.forEach((a) => a.name && pill(a.x, a.y + 9 / cam.s + 3, a.name, { bg: a.me ? "rgba(179,23,43,.95)" : a.real ? "rgba(20,110,100,.94)" : undefined, fg: a.me || a.real ? "#fff" : undefined, size: 11 }));
  SPOTS.forEach((p, i) => { const y = p.y + Math.sin(T * 2 + i) * 2.4, done = visited.has(p.id); p.hit = pill(p.x, y, `${p.icon} ${p.name}${done ? " ✓" : ""}`, { bg: done ? "#eef7df" : "#fffaf1", line: done ? "#7aa850" : "#b3172b", size: small ? 12.5 : 14.5 }); p.hy = y; });
  all.forEach((a) => a.bub && bubble(a, 86 * a.k / 0.267));
}

// ===================== INPUT =====================
const toMap = (e) => ({ x: (e.clientX - vw / 2) / cam.s + cam.x, y: (e.clientY - vh / 2) / cam.s + cam.y });
const ptr = new Map(); let drag = null, pinch = 0;
cv.addEventListener("pointerdown", (e) => { cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId, e); drag = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y, moved: false }; pinch = 0; });
cv.addEventListener("pointermove", (e) => {
  if (!ptr.has(e.pointerId)) return; ptr.set(e.pointerId, e);
  if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); if (pinch) zoom = clamp(zoom * d / pinch, 1, 3.4); pinch = d; if (drag) drag.moved = true; return; }
  if (drag && (drag.moved || Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 9)) { drag.moved = true; cam.x = drag.cx - (e.clientX - drag.x) / cam.s; cam.y = drag.cy - (e.clientY - drag.y) / cam.s; cam.free = 4; }
});
const up = (e) => { const d = drag; ptr.delete(e.pointerId); if (!ptr.size) drag = null; if (e.type === "pointerup" && d && !d.moved && playing && !busy) tap(toMap(e)); };
cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
cv.addEventListener("wheel", (e) => { e.preventDefault(); zoom = clamp(zoom * (e.deltaY < 0 ? 1.12 : 0.89), 1, 3.4); }, { passive: false });
function tap(p) {
  const s = SPOTS.find((q) => q.hit && Math.abs(p.x - q.x) < q.hit.w / 2 + 6 && Math.abs(p.y - q.hy) < q.hit.h / 2 + 8);
  if (s) { me.go(...s.to); return open(s.id); }
  if (p.x > 645 && p.x < 760 && p.y > 135 && p.y < 246) { shower(700, 150); return open("mempelai"); }
  const a = [...NPCS, ...others.values()].find((n) => Math.abs(p.x - n.x) < 20 && p.y < n.y + 6 && p.y > n.y - 84 * (V?.besar || 1));
  if (a) { a.path = []; a.wait = 4; a.dir = me.x > a.x ? 1 : -1; a.back = false; a.say(a.real ? a.greet || "Selamat berbahagia! ❤️" : LINES[Math.floor(Math.random() * LINES.length)]); blip(700); return; }
  if (V) { const t = V.sentuh.find(([x, y, a, b]) => p.x > x && p.x < a && p.y > y && p.y < b); if (t && !free(p.x, p.y)) { blip(520); if (t[5]) me.go(...t[5]); return toast(t[4]); } cam.free = 0; return me.go(p.x, p.y); }
  if (Math.hypot(p.x - 700, (p.y - 450) * 1.2) < 70) { shower(700, 380, 40, 60); chime(); return toast("⛲ Semoga harapan baikmu terkabul!"); }
  if (p.x > 345 && p.x < 435 && p.y > 660 && p.y < 715) { blip(420); return toast("🦢 Sepasang angsa, seperti kedua mempelai"); }
  if (p.x > 1040 && p.x < 1270 && p.y > 395 && p.y < 555) { me.go(1130, 536); chime(); return toast("🍰 Hidangan siap dinikmati!"); }
  cam.free = 0; me.go(p.x, p.y);
}
addEventListener("keydown", (e) => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; keys[e.key.toLowerCase()] = true; if (e.key === "Escape") { if (!$("#zoomimg").hidden) $("#zoomimg").hidden = true; else close(); } if (e.key.startsWith("Arrow") && playing && !busy) e.preventDefault(); });
addEventListener("keyup", (e) => { keys[e.key.toLowerCase()] = false; }); addEventListener("blur", () => { for (const k in keys) keys[k] = false; });
$("#prompt").onclick = (e) => open(e.currentTarget.dataset.id);
$("#zIn").onclick = () => { zoom = clamp(zoom * 1.25, 1, 3.4); }; $("#zOut").onclick = () => { zoom = clamp(zoom / 1.25, 1, 3.4); };
$$(".emo button").forEach((b) => (b.onclick = () => { me.say(b.dataset.e, 2.4); blip(780); if (b.dataset.e.startsWith("🎉")) shower(me.x, me.y - 70, 40, 60); NPCS.forEach((n) => { if (Math.hypot(n.x - me.x, n.y - me.y) < 150) n.say("Halo! 😊", 2.4); }); }));

// ===================== TEMPAT & DEKOR =====================
const LT = window.LATAR || { LOKASI: { taman: { nama: "Taman Bunga" } }, DEKOR: {}, mesin: () => ({}) }, mesin = LT.mesin({ g, img, ready, inView, map: () => mapImg, tutup: () => tutupImg && ready(tutupImg) && tutupImg, hilang: () => { clearTimeout(pulihT); pulihT = setTimeout(pulih, 400); } });
let pulihT = 0;
function pulih() { for (const k in shade) delete shade[k]; if (V && ready(mapImg)) { mesin.lupa(V); V.occ.forEach(mesin.potong); } sampul(); }
cv.addEventListener("contextrestored", pulih);
const TAMAN = { spots: SPOTS.map((p) => [p.x, p.y, ...p.to]), easel: EASEL.map((e) => [...e]), couple: COUPLE.map((c) => c.slice(0, 2)), npc: NPCS.map((n) => [n.x, n.y]), roam: [...ROAM], flies: flies.map((f) => [f.x, f.y]) };
// Undangan contoh bisa dilihat dengan tempat lain tanpa mengubah isinya: ?latar=desa&dekor=jawa
const COBA = INV ? {} : { latar: query.get("latar"), dekor: query.get("dekor") };
let latarId = "", dekorId = "";
function setLatar() {
  if (INV && online && !admin && !version && !saved) return;      // tunggu isi undangan supaya tidak mengunduh gambar yang salah
  const ada = (o, ...a) => a.find((k) => k && Object.hasOwn(o, k)), id = ada(LT.LOKASI, COBA.latar, cfg.latar) || "taman", dk = ada(LT.DEKOR, COBA.dekor, cfg.dekor) || "jawa";
  if (id === latarId && (id === "taman" || dk === dekorId)) return;
  const pindah = id !== latarId, dulu = Boolean(latarId); latarId = id; dekorId = dk;
  if (pindah) {
    if (V) mesin.lupa(V); V = id === "taman" ? null : LT.ambil(id); const A = V || TAMAN;
    if (V) { const v = V, m = (mapImg = img(`latar/${id}${small ? "-hp" : ""}`)), siap = () => { if (V === v) { v.occ.forEach(mesin.potong); sampul(); } }; tutupImg = img(`latar/${id}-tutup`); [m, tutupImg].forEach((i) => ready(i) ? ready(m) && siap() : i.addEventListener("load", () => ready(m) && siap(), { once: true })); }
    else { mapImg = img(small ? "peta-hp" : "peta"); OCC.forEach((o) => { o.i = img(`d-${o.n}`); }); TREE.forEach((t) => { t.i = img(`t-${t.n}`); }); swanImg.splice(0, 2, img("angsa1"), img("angsa2")); }
    SPOTS.forEach((p, i) => { const [x, y, a, b] = V ? V.spots[p.id] : A.spots[i]; Object.assign(p, { x, y, to: [a, b] }); });
    A.easel.forEach((e, i) => { EASEL[i] = e; }); (V ? V.mempelai : A.couple).forEach(([x, y], i) => { COUPLE[i][0] = x; COUPLE[i][1] = y; }); (A.flies || []).forEach(([x, y], i) => Object.assign(flies[i], { x, y }));
    ROAM.splice(0, ROAM.length, ...A.roam); PAPAN.splice(0, 2, ...(V ? V.papan : [700, 238])); MASUK = V ? V.masuk : [642, 527];
    RUANG = V ? { walk: V.walk, ring: [], block: V.block, blockP: V.blockP } : { walk: WALK, ring: RING, block: BLOCK, blockP: [] }; grid = mkGrid();
    NPCS.forEach((n, i) => Object.assign(n, { x: A.npc[i][0], y: A.npc[i][1], path: [] })); others.forEach((o) => { o.path = []; if (!free(o.x, o.y)) [o.x, o.y] = ROAM[Math.floor(Math.random() * ROAM.length)]; });
    if (dulu && playing) Object.assign(me, { x: MASUK[0], y: MASUK[1], path: [] });
    $(".mapwrap img").src = V ? `aset/latar/${id}-kecil.webp` : "aset/peta-kecil.webp"; denah();
  }
  if (V) [dk, dk + "-gapura"].forEach((n) => { const m = img("dekor/" + n); if (!ready(m)) m.addEventListener("load", sampul, { once: true }); });
  sampul();
}
// Gambar sampul: taman memakai gambar jadi, tempat lain disusun dari peta dan dekornya
function sampul() {
  const b = $(".scene .bg:not(canvas)"); let c = $(".scene canvas.bg"); b.hidden = Boolean(V); if (c) c.hidden = !V; if (!V) return;
  if (!c) { c = document.createElement("canvas"); c.className = "bg"; b.after(c); } c.width = 1380; c.height = 766;
  const x = c.getContext("2d"), [X, Y, w, h] = V.sampul, m = mapImg, d = img("dekor/" + dekorId), s = c.width / w; if (!ready(m)) return; const q = m.naturalWidth / W; x.drawImage(m, X * q, Y * q, w * q, h * q, 0, 0, c.width, c.height);
  if (ready(d)) { const o = V.pelaminan, t = o.w * d.naturalHeight / d.naturalWidth; x.setTransform(1, o.miring || 0, 0, 1, (o.x - X) * s, (o.y - Y) * s); x.drawImage(d, -o.w / 2 * s, -t * s, o.w * s, t * s); }
}

// ===================== SAMPUL =====================
const ses = store.get(CKEY + "_tamu", null), fresh = ses && Date.now() - ses.t < 864e5 ? ses : null;
let char = GUESTS.find((c) => c.id === fresh?.c) || GUESTS[0], gender = char.g;
$("#inName").value = query.get("to") || fresh?.n || ""; $("#inGreet").value = fresh?.s || "";
function face(cvs, id, mode) { const s = img(`tamu-${id}`), d = () => { const c = cvs.getContext("2d"), w = cvs.width, h = cvs.height; c.clearRect(0, 0, w, h); if (mode === "face") c.drawImage(s, IDLE * CW + 74, 18, 100, 100, 0, 0, w, h); else c.drawImage(s, IDLE * CW, 14, CW, CH - 16, (w - h * CW / (CH - 16)) / 2, 0, h * CW / (CH - 16), h); }; ready(s) ? d() : s.addEventListener("load", d, { once: true }); }
function chars() {
  $$(".seg button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.g === gender));
  $("#chars").innerHTML = GUESTS.filter((c) => c.g === gender).map((c) => `<button type="button" data-c="${c.id}" aria-pressed="${c === char}"><canvas width="180" height="240"></canvas>${esc(c.name)}</button>`).join("");
  $$("#chars button").forEach((b) => { face($("canvas", b), b.dataset.c); b.onclick = () => { char = GUESTS.find((c) => c.id === b.dataset.c); $$("#chars button").forEach((x) => x.setAttribute("aria-pressed", x === b)); }; });
}
$$(".seg button").forEach((b) => (b.onclick = () => { gender = b.dataset.g; char = GUESTS.find((c) => c.g === gender); chars(); }));
chars();
function sync() {
  setLatar(); const n = `${nama()}`; document.title = `Undangan Pernikahan ${n}`; $("#cvName").textContent = n; $("#cvDate").textContent = fmtDate(cfg.eventDate);
  $("#cvG").src = `aset/${gSrc()}.webp`; $("#cvB").src = `aset/${bSrc()}.webp`; $("#cvB").style.height = cfg.brideStyle === "minang" ? "104%" : ""; img(gSrc()); img(bSrc()); readyVoice().catch(() => {}); if (cfg.musicMode === "file") song.load().catch(() => {});
}
$("#join").onsubmit = (e) => {
  e.preventDefault();
  const n = $("#inName").value.trim() || "Tamu Spesial", s = $("#inGreet").value.trim();
  const [mx, my] = V?.datang || [700, 742]; Object.assign(me, { id: char.id, name: n, greet: s, x: mx, y: my, path: [], back: false, dir: 1, ph: IDLE });
  const now = store.get(CKEY + "_tamu", null), id = now?.i && Date.now() - now.t < 864e5 ? now.i : `t_${crypto.randomUUID ? crypto.randomUUID() : Date.now() + "_" + Math.random().toString(36).slice(2, 10)}`;
  store.set(CKEY + "_tamu", { i: id, n, s, c: char.id, t: Date.now() }); me.uid = id; presence();
  $("#meName").textContent = n; face($("#ava"), char.id, "face"); dock();
  $("#cover").hidden = true; $("#hud").hidden = false; playing = true; busy = true; document.body.classList.add("busy"); cam.x = mx; cam.y = my - 42;
  if (cfg.musicMode !== "none") setMusic(true, true);
  greeting(startIntro);
};
$("#btnMe").onclick = () => { playing = false; $("#hud").hidden = true; $("#cover").hidden = false; };
function startIntro() {
  if (calm) { busy = false; document.body.classList.remove("busy"); return me.go(...MASUK); }
  $("#intro strong").textContent = me.name; $("#intro .s").textContent = `di pernikahan ${nama()}`; $("#intro").classList.remove("out"); $("#intro").hidden = false; intro = { t: T, walk: false }; me.say("", 0);
}
function endIntro() { if (!intro) return; if (!intro.walk) me.go(...MASUK); intro = null; $("#intro").hidden = true; busy = false; document.body.classList.remove("busy"); if (me.greet) me.say(me.greet, 4); }
$("#intro").onclick = endIntro;

// ===================== SAMBUTAN SUARA =====================
let vr = null, vWait = null;
const SENYAP = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";
voiceEl.preload = "auto";
async function readyVoice() {          // unduh dan pasang rekaman dari awal, bukan saat diputar
  const u = await voice.load(); if (!u || vr) return u;
  if (voiceEl.dataset.u !== u) { voiceEl.dataset.u = u; voiceEl.src = u; voiceEl.load(); } return u;
}
const canPlay = () => new Promise((ok) => { if (voiceEl.readyState >= 4) return ok(); const f = () => { clearTimeout(t); voiceEl.removeEventListener("canplaythrough", f); ok(); }, t = setTimeout(f, 4000); voiceEl.addEventListener("canplaythrough", f); });
function greeting(done) {
  const text0 = cfg.voiceText.trim(); if (!cfg.voiceVer && !text0) return done();
  duck = true; songEl.pause(); const mine = (vWait = {});
  if (!cfg.voiceVer) return play("", text0, done);
  if (voiceEl.dataset.u !== voice.url || voice.ver !== cfg.voiceVer) { voiceEl.dataset.u = ""; voiceEl.src = SENYAP; voiceEl.play().catch(() => {}); }   // izin putar untuk iPhone
  $("#voice h2").textContent = "Menyiapkan sambutan…"; $("#voice blockquote").textContent = ""; $(".vface").hidden = $(".ctl").hidden = true; $("#voice").hidden = false; $("#vSkip").onclick = () => { if (vWait === mine) { vWait = null; $("#voice").hidden = true; duck = false; if (musicOn) songEl.play().catch(() => {}); done(); } };
  Promise.race([readyVoice().then(async (u) => { if (u) await canPlay(); return u; }).catch(() => ""), new Promise((ok) => setTimeout(() => ok(null), 12000))]).then((u) => { if (vWait !== mine) return; vWait = null; $("#vSkip").onclick = endVoice; if (u || text0) play(u || "", text0, done); else { $("#voice").hidden = true; duck = false; if (musicOn) songEl.play().catch(() => {}); done(); } });
}
function play(src, text, done) {
  $(".vface").hidden = $(".ctl").hidden = false; $("#vSkip").onclick = endVoice;
  const w = cfg.voiceFrom, words = (text || "Terima kasih sudah membuka undangan kami.").split(/\s+/), q = $("#voice blockquote");
  $("#voice h2").textContent = `Pesan dari ${w === "both" ? `${nama()}` : w === "groom" ? cfg.groomNick : cfg.brideNick}`;
  $("#vG").src = `aset/${gSrc()}.webp`; $("#vB").src = `aset/${bSrc()}.webp`; $("#vG").hidden = w === "bride"; $("#vB").hidden = w === "groom"; $(".vface").classList.toggle("both", w === "both"); $("#vB").style.top = cfg.brideStyle === "minang" ? "-20px" : "";
  q.textContent = ""; words.forEach((x) => { const s = document.createElement("span"); s.textContent = x + " "; q.append(s); });
  const sp = [...q.children], len = Math.max(4, words.length * 0.42), run = (vr = { done, src, t: 0, l: performance.now(), on: !src });
  $("#voice").hidden = false; if (src) { if (voiceEl.currentTime > 0.05) voiceEl.currentTime = 0; voiceEl.play().catch(() => {}); }
  const tick = (n) => {
    if (vr !== run) return; const dt = clamp((n - run.l) / 1000, 0, 0.1); run.l = n; const total = src ? (isFinite(voiceEl.duration) && voiceEl.duration > 0 ? voiceEl.duration : cfg.voiceDur || len) : len;
    if (src) { run.t = voiceEl.currentTime; run.on = !voiceEl.paused; } else if (run.on) run.t += dt;
    const p = clamp(run.t / total, 0, 1), left = Math.max(0, Math.ceil(total - run.t)); sp.forEach((s, i) => s.classList.toggle("on", p > 0 && i / sp.length <= p * 1.06));
    $("#vLine").setAttribute("stroke-dasharray", `${p * 100} 100`); $("#vPlay").textContent = run.on ? "❚❚" : "▶"; $("#vTime").textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
    if (src ? voiceEl.ended : p >= 1) { run.end = run.end || n; if (n - run.end > 900) return endVoice(); } else run.end = 0; requestAnimationFrame(tick);
  }; requestAnimationFrame(tick);
}
function endVoice() { if (!vr) return; const d = vr.done; vr = null; voiceEl.pause(); $("#voice").hidden = true; duck = false; if (musicOn) songEl.play().catch(() => {}); d(); }
$("#vSkip").onclick = endVoice;
$("#vPlay").onclick = () => { if (!vr) return; if (!vr.src) { if (vr.end) vr.t = 0; vr.on = !vr.on || Boolean(vr.end); } else voiceEl.paused ? voiceEl.play().catch(() => toast("Rekaman tidak bisa diputar di perangkat ini.")) : voiceEl.pause(); };

// ===================== DENAH & MENU =====================
const denah = () => { $$(".mapwrap button").forEach((b) => b.remove()); SPOTS.forEach((p) => { const b = document.createElement("button"); b.textContent = p.icon; b.title = p.name; b.setAttribute("aria-label", `Ke ${p.name}`); b.style.left = `${clamp(p.to[0], 60, 1340) / W * 100}%`; b.style.top = `${p.id === "mempelai" ? 22 : p.to[1] / H * 100}%`; b.onclick = () => { cam.free = 0; me.go(...p.to); toast(`${p.icon} Menuju ${p.name}…`); }; $(".mapwrap").append(b); }); };
denah();
$("#btnMap").onclick = () => { $("#mini").hidden = !$("#mini").hidden; };
$("#btnMusic").onclick = () => setMusic(!musicOn);
$("#btnSetup").onclick = $("#cvSetup").onclick = () => open("atur");
function dock() {
  $("#dock").innerHTML = SPOTS.map((p) => `<button data-o="${p.id}" class="${visited.has(p.id) ? "done" : ""}"><b>${p.icon}</b>${p.name}</button>`).join(""); $("#meProg").textContent = `${visited.size}/${SPOTS.length} tempat`;
  $$("#dock button").forEach((b) => (b.onclick = () => { const p = SPOTS.find((s) => s.id === b.dataset.o); me.go(...p.to); open(p.id); }));
}

// ===================== POP UP =====================
const body = $("#body"); let timer, cleanup, busyBefore = false;
function open(id) {
  const f = VIEW[id]; if (!f) return; cleanup?.(); cleanup = null; clearInterval(timer);
  if ($("#modal").hidden) busyBefore = busy; busy = true; for (const k in keys) keys[k] = false;
  $("#modal").hidden = false; document.body.classList.add("popup"); $(".card").scrollTop = 0; f(); blip(620);
  if (SPOTS.some((s) => s.id === id) && !visited.has(id)) { visited.add(id); store.set(CKEY + "_lihat", [...visited]); dock(); if (visited.size === SPOTS.length) { shower(me.x, me.y - 60, 120, 260); chime(); toast("🎉 Semua tempat sudah kamu kunjungi!"); } }
}
function close() { if ($("#modal").hidden) return; cleanup?.(); cleanup = null; clearInterval(timer); $("#modal").hidden = true; document.body.classList.remove("popup"); busy = playing ? busyBefore : busy; if (playing && !intro && !vr) busy = false; }
$(".x").onclick = close; $("#modal").onclick = (e) => { if (e.target.id === "modal") close(); };
const big = (src) => { const z = $("#zoomimg"); z.textContent = ""; const i = new Image(); i.src = src; i.alt = "Foto diperbesar"; z.append(i); z.hidden = false; }; $("#zoomimg").onclick = () => { $("#zoomimg").hidden = true; };
const copy = async (t, m) => { try { await navigator.clipboard.writeText(t); toast(m); } catch { toast(`Salin manual: ${t}`); } };
const ig = (s) => /([A-Za-z0-9._]{1,30})\/?$/.exec(String(s || "").trim().split("?")[0])?.[1] || "";
const maps = () => { const q = encodeURIComponent(`${cfg.venueName}, ${cfg.address}`); return { open: /^https:\/\//i.test(cfg.mapsUrl) ? cfg.mapsUrl : `https://www.google.com/maps/search/?api=1&query=${q}`, embed: `https://maps.google.com/maps?q=${q}&z=15&output=embed` }; };
const wishes = () => store.get(CKEY + "_ucapan", []), photos = () => store.get(CKEY + "_booth", []);
let netWish = [], netPhoto = [];
const VIEW = {
  mempelai() {
    const card = (r, tag, n, p, ph, i, ill) => `<div class="pf"><button class="pt" data-z="${ph ? 1 : ""}" aria-label="Perbesar foto ${esc(n)}">${ph ? `<img src="${ph}" alt="${esc(n)}">` : `<img class="ill" src="aset/${ill}.webp" alt="Ilustrasi ${esc(n)}">`}</button><b>${tag}</b><h3>${esc(n)}</h3><p>${esc(p)}</p>${ig(i) ? `<a href="https://www.instagram.com/${ig(i)}/" target="_blank" rel="noopener">@${ig(i)}</a>` : ""}</div>`;
    body.innerHTML = `<h2>${esc(nama())}</h2><p class="sub">Dengan memohon rahmat dan rida Tuhan, kami mengundang Bapak/Ibu/Saudara/i ke hari bahagia kami.</p><div class="two">${card("b", "Mempelai Wanita", cfg.brideFull, cfg.brideParents, cfg.bridePhoto, cfg.brideIg, bSrc())}${card("g", "Mempelai Pria", cfg.groomFull, cfg.groomParents, cfg.groomPhoto, cfg.groomIg, gSrc())}</div>${cfg.quote ? `<div class="box qt">${esc(cfg.quote)}</div>` : ""}${cfg.story ? `<div class="box"><h3>Cerita kami</h3><p>${esc(cfg.story)}</p></div>` : ""}<div class="row">${cfg.voiceVer || cfg.voiceText.trim() ? '<button class="b" id="hear">🎙️ Dengar sambutan</button>' : ""}<button class="b own" id="ed">⚙️ Ubah</button></div>`;
    $$(".pt", body).forEach((b) => (b.onclick = () => big($("img", b).src))); $("#ed").onclick = () => open("atur"); if ($("#hear")) $("#hear").onclick = () => greeting(() => {});
  },
  jadwal() {
    const t0 = new Date(`${cfg.eventDate}T${cfg.akadTime}:00`), z = (d) => d.toISOString().replace(/[-:]|\.\d+/g, ""), cal = isNaN(t0) ? "" : `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`Pernikahan ${nama()}`)}&dates=${z(t0)}/${z(new Date(+t0 + 6 * 36e5))}&location=${encodeURIComponent(`${cfg.venueName}, ${cfg.address}`)}`;
    body.innerHTML = `<h2>Rangkaian Acara</h2><p class="sub">${esc(fmtDate(cfg.eventDate))}</p><div class="cd">${["Hari", "Jam", "Menit", "Detik"].map((l) => `<div><strong>0</strong><span>${l}</span></div>`).join("")}</div><div class="two" style="margin-top:12px"><div class="box" style="margin:0"><h3>💍 Akad Nikah</h3><p>${esc(cfg.akadTime.replace(":", "."))}${cfg.akadEnd ? ` – ${esc(cfg.akadEnd)}` : ""}</p></div>${cfg.resepsiTime ? `<div class="box" style="margin:0"><h3>🥂 Resepsi</h3><p>${esc(cfg.resepsiTime)}</p></div>` : ""}</div><div class="box"><h3>${esc(cfg.venueName)}</h3><p>${esc(cfg.address)}</p></div><div class="row">${cal ? `<a class="b p" target="_blank" rel="noopener" href="${esc(cal)}">Simpan ke kalender</a>` : ""}<button class="b" id="toLoc">Lihat lokasi</button></div>`;
    const s = $$(".cd strong", body), tick = () => { const d = Math.max(0, t0 - Date.now()); [d / 864e5, d % 864e5 / 36e5, d % 36e5 / 6e4, d % 6e4 / 1e3].forEach((v, i) => (s[i].textContent = Math.floor(v) || 0)); }; tick(); timer = setInterval(tick, 1000); $("#toLoc").onclick = () => open("lokasi");
  },
  lokasi() { const m = maps(); body.innerHTML = `<h2>${esc(cfg.venueName)}</h2><p class="sub">${esc(cfg.address)}</p><iframe title="Peta lokasi" loading="lazy" src="${esc(m.embed)}"></iframe><div class="row"><a class="b p" target="_blank" rel="noopener" href="${esc(m.open)}">Buka Google Maps</a><button class="b" id="cp">Salin alamat</button></div>`; $("#cp").onclick = () => copy(`${cfg.venueName}, ${cfg.address}`, "Alamat disalin"); },
  galeri(again) {
    if (online && again !== true) loadPhoto().then(() => $("#gb") && VIEW.galeri(true)).catch(() => {});
    const a = [...[cfg.bridePhoto, cfg.groomPhoto].filter(Boolean).map((s, i) => [s, i || !cfg.bridePhoto ? cfg.groomNick : cfg.brideNick]), ...cfg.prewedPhotos.map((s) => [s, "Momen kami"])], b = (online ? netPhoto : photos()).map((p) => [p.img, `${p.name}${p.caption ? `: ${p.caption}` : ""}`]);
    const G = (l) => `<div class="gal">${l.map(([s, t]) => `<button><img src="${s}" alt="${esc(t)}">${esc(t)}</button>`).join("")}</div>`;
    body.innerHTML = `<h2>Galeri Foto</h2><p class="sub">Ketuk foto untuk memperbesar.</p>${a.length ? G(a) : `<div class="box">${owner ? "Belum ada foto. Tambahkan lewat menu Atur." : "Foto mempelai segera hadir."}</div>`}<h3 style="margin-top:18px">Dari photobooth tamu</h3>${b.length ? G(b) : '<p class="note">Belum ada. Jadilah yang pertama!</p>'}<div class="row"><button class="b p" id="gb">📸 Foto di photobooth</button></div>`;
    $$(".gal button", body).forEach((x) => (x.onclick = () => big($("img", x).src))); $("#gb").onclick = () => open("photobooth");
  },
  hadiah() {
    const l = cfg.giftAccounts; body.innerHTML = `<h2>Tanda Kasih</h2><p class="sub">${l.length ? "Doa restu Anda adalah hadiah terindah. Bila ingin memberi tanda kasih, dapat melalui:" : "Doa restu dan kehadiran Anda adalah hadiah terindah bagi kami."}</p>${l.map((a, i) => `<div class="box gift"><div><strong>${esc(a.bank)}: ${esc(a.no)}</strong>a.n. ${esc(a.name)}</div><button class="b" data-i="${i}">Salin</button></div>`).join("")}`;
    $$("[data-i]", body).forEach((b) => (b.onclick = () => { const a = l[b.dataset.i], n = a.no.replace(/[^\d+]/g, ""); copy(n, `Nomor ${a.bank} disalin: ${n}`); }));
  },
  rsvp() {
    body.innerHTML = `<h2>RSVP & Ucapan</h2><p class="sub">Kabari kami apakah kamu bisa hadir.</p><form id="rf"><label for="rn">Nama</label><input id="rn" maxlength="40" required value="${esc(me.name)}"><div class="two"><div><label for="rs">Kehadiran</label><select id="rs"><option>Hadir</option><option value="Ragu">Masih ragu</option><option>Tidak Hadir</option></select></div><div><label for="rc">Jumlah orang</label><input id="rc" type="number" min="1" max="10" value="1"></div></div><label for="rm">Ucapan dan doa</label><textarea id="rm" maxlength="300" required></textarea><div class="row"><button class="b p w">Kirim</button></div></form><div id="wl" style="margin-top:14px"></div>`;
    const list = () => { const l = online ? netWish : wishes(); $("#wl").innerHTML = l.map((w) => `<div class="wish"><strong>${esc(w.name)}</strong><i>${esc(w.status)}</i><p>${esc(w.message)}</p></div>`).join("") || '<p class="note">Belum ada ucapan.</p>'; }; list(); if (online) loadWish().then(() => $("#wl") && list()).catch(() => {});
    $("#rf").onsubmit = async (e) => {
      e.preventDefault(); const w = { name: $("#rn").value.trim(), status: $("#rs").value, guest_count: clamp(+$("#rc").value || 1, 1, 10), message: $("#rm").value.trim() }; if (!w.name || !w.message) return toast("Nama dan ucapan perlu diisi.");
      const b = $("button", e.target); b.disabled = true;
      try { if (online) { await net.wish(w); netWish.unshift(w); } else store.set(CKEY + "_ucapan", [w, ...wishes()].slice(0, 100)); $("#rm").value = ""; list(); chime(); shower(me.x, me.y - 60, 60); me.greet = w.message.slice(0, 42); presence(); toast("Terima kasih, ucapanmu terkirim 💌"); } catch { toast("Gagal terkirim. Cek internet lalu coba lagi."); } b.disabled = false;
    };
  },
  photobooth: boothView, atur: setupView,
};

// ===================== PHOTOBOOTH =====================
const B = { id: "mawar", filter: "Normal", stickers: ["💍", "❤️"], cap: "" };
function boothView() {
  let stream = null, src = null, mir = false, dead = false; const data = () => ({ names: `${nama()}`, date: fmtDate(cfg.eventDate), sub: B.cap.trim() ? `"${B.cap.trim()}"` : `${fmtDate(cfg.eventDate, { day: "numeric", month: "short", year: "numeric" })} • ${me.name || "Tamu"}`, filter: B.filter, stickers: B.stickers, mirror: mir });
  body.innerHTML = `<h2>Photobooth</h2><p class="sub">Ambil selfie atau unggah foto, lalu pilih template.</p><div class="stage"><canvas id="bc" width="720" height="900"></canvas><video id="bv" autoplay playsinline muted hidden></video><b id="bn" hidden></b></div><div class="row" style="justify-content:center"><button class="b" id="bk">📹 Kamera</button><label class="b file" style="margin:0">🖼️ Unggah foto<input type="file" id="bu" accept="image/*"></label><button class="b p" id="bs" hidden>📸 Jepret</button></div><label>Template (${Booth.list.length} pilihan)</label><div class="frames">${Booth.list.map((f) => `<button data-f="${f.id}" aria-pressed="${f.id === B.id}"><canvas width="144" height="180"></canvas>${f.name}</button>`).join("")}</div><label>Filter</label><div class="chips" id="fl">${Booth.filters.map((f) => `<button aria-pressed="${f === B.filter}">${f}</button>`).join("")}</div><label>Stiker (maksimal 4)</label><div class="chips" id="st">${["💍", "❤️", "🎉", "✨", "🌸", "🥂"].map((s) => `<button aria-pressed="${B.stickers.includes(s)}">${s}</button>`).join("")}</div><label for="bt">Tulisan</label><input id="bt" maxlength="46" placeholder="Happy wedding!" value="${esc(B.cap)}"><div class="row"><button class="b p" id="bd" disabled>Unduh foto</button><button class="b" id="bg" disabled>Pajang di galeri</button></div>`;
  const cvs = $("#bc"), vid = $("#bv"), draw = () => Booth.draw(cvs, B.id, src, data()), thumbs = () => $$(".frames button", body).forEach((b) => Booth.draw($("canvas", b), b.dataset.f, src, { ...data(), stickers: null }));
  const stop = () => { stream?.getTracks().forEach((t) => t.stop()); stream = null; vid.hidden = true; $("#bs") && ($("#bs").hidden = true); }; cleanup = () => { dead = true; stop(); };
  const set = (s, m) => { src = s; mir = m; stop(); $("#bd").disabled = $("#bg").disabled = false; draw(); thumbs(); }; (document.fonts?.ready || Promise.resolve()).then(() => { if (!dead) { draw(); thumbs(); } });
  $("#bk").onclick = async () => { try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } }); if (dead) return stop(); vid.srcObject = stream; vid.hidden = false; $("#bs").hidden = false; $(".stage", body).scrollIntoView({ block: "center" }); vid.play().catch(() => {}); } catch (e) { toast(e?.name === "NotAllowedError" ? "Izin kamera ditolak. Ketuk ikon gembok di samping alamat, izinkan Kamera, lalu coba lagi." : e?.name === "NotReadableError" ? "Kamera sedang dipakai aplikasi lain. Tutup dulu aplikasinya." : "Kamera tidak ditemukan. Pakai Unggah foto ya."); } };
  $("#bs").onclick = () => { let n = 3; const b = $("#bn"); b.hidden = false; $("#bs").disabled = true; const t = () => { if (dead || !stream) return; if (n) { b.textContent = n--; blip(880); return setTimeout(t, 800); } b.hidden = true; $("#bs").disabled = false; const c = document.createElement("canvas"); c.width = vid.videoWidth; c.height = vid.videoHeight; c.getContext("2d").drawImage(vid, 0, 0); blip(1200, 0.08, 0.1); set(c, true); }; t(); };
  $("#bu").onchange = (e) => { const f = e.target.files[0]; if (!f) return; const i = new Image(); i.onload = () => set(i, false); i.onerror = () => toast("Foto tidak bisa dibaca."); i.src = URL.createObjectURL(f); };
  const press = (sel, fn) => $$(sel, body).forEach((b) => (b.onclick = () => { fn(b); draw(); })); press(".frames button", (b) => { B.id = b.dataset.f; $$(".frames button", body).forEach((x) => x.setAttribute("aria-pressed", x === b)); });
  press("#fl button", (b) => { B.filter = b.textContent; $$("#fl button").forEach((x) => x.setAttribute("aria-pressed", x === b)); thumbs(); }); press("#st button", (b) => { const s = b.textContent; if (B.stickers.includes(s)) B.stickers = B.stickers.filter((x) => x !== s); else B.stickers = [...B.stickers, s].slice(-4); $$("#st button").forEach((x) => x.setAttribute("aria-pressed", B.stickers.includes(x.textContent))); });
  $("#bt").oninput = (e) => { B.cap = e.target.value; draw(); };
  $("#bd").onclick = () => cvs.toBlob((b) => { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = `photobooth-${cfg.groomNick}-${cfg.brideNick}.jpg`.toLowerCase().replace(/[^a-z0-9.-]+/g, "-"); a.click(); toast("Foto diunduh"); }, "image/jpeg", 0.92);
  $("#bg").onclick = async (e) => { const c = document.createElement("canvas"); c.width = 480; c.height = 600; c.getContext("2d").drawImage(cvs, 0, 0, 480, 600); const p = { name: (me.name || "Tamu").slice(0, 40), caption: B.cap.trim().slice(0, 80), img: c.toDataURL("image/jpeg", 0.78) }; e.target.disabled = true; try { if (online) { await net.photo(p); netPhoto.unshift(p); } else if (!store.set(CKEY + "_booth", [p, ...photos()].slice(0, 8))) throw 0; chime(); toast("Fotomu dipajang di galeri!"); } catch { toast("Foto gagal disimpan."); e.target.disabled = false; } };
}

// ===================== ATUR UNDANGAN =====================
const shrink = (f, m = 760) => new Promise((ok, no) => { const i = new Image(); i.onload = () => { const k = Math.min(1, m / Math.max(i.width, i.height)), c = document.createElement("canvas"); c.width = i.width * k; c.height = i.height * k; c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); ok(c.toDataURL("image/jpeg", 0.8)); }; i.onerror = no; i.src = URL.createObjectURL(f); });
// Pratinjau galeri di tempat yang dipilih: geser dan perbesar foto di tiap kanvas. d = isian yang belum disimpan
function aturKanvas(d) {
  const A = $("#kvA"), B = $("#kvB"), Z = $("#kvZ"), a = A.getContext("2d"), b = B.getContext("2d"), jari = new Map(); let pilih = 0, antre = 0, lihat = null;
  const quads = () => (d.latar !== "taman" && LT.LOKASI[d.latar] ? LT.ambil(d.latar).easel : TAMAN.easel), foto = () => dipajang(d);
  const kotak = (q, tepi, rasio) => { const [a1, b1, c1, d1] = sisi(q), X = [q[0], q[2], q[4], q[6] ?? q[2] + c1], Y = [q[1], q[3], q[5], q[7] ?? q[3] + d1]; return muatkan([Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)], tepi, rasio); };
  const muatkan = ([x, y, X, Y], tepi, rasio) => { let w = (X - x) * tepi, h = (Y - y) * tepi; if (w / h > rasio) h = w / rasio; else w = h * rasio; return [Math.max(0, Math.min(W - w, (x + X - w) / 2)), Math.max(0, Math.min(H - h, (y + Y - h) / 2)), w, h]; };
  const lukis = (c, el, [x, y, w], tanda) => {
    const peta = img(d.latar !== "taman" && LT.LOKASI[d.latar] ? `latar/${d.latar}-hp` : "peta-hp"), s = el.width / w; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = "#e9dcc3"; c.fillRect(0, 0, el.width, el.height); c.setTransform(s, 0, 0, s, -x * s, -y * s); c.imageSmoothingQuality = "high";
    if (ready(peta)) c.drawImage(peta, 0, 0, W, H); else peta.addEventListener("load", segar, { once: true });
    foto().forEach((f, i) => { const m = pic(f), q = quads()[i]; if (!ready(m)) return m.addEventListener("load", segar, { once: true }); tempelFoto(c, m, q, posisi(d, f), "rgba(255,240,205,.08)");
      if (tanda && i === pilih) { const [p, r, u, v] = sisi(q); c.strokeStyle = "#b5162b"; c.lineWidth = 3.4; c.lineJoin = "round"; c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); c.lineTo(q[6] ?? q[2] + u, q[7] ?? q[3] + v); c.lineTo(q[4], q[5]); c.closePath(); c.stroke(); } });
  };
  const kini = () => { const f = foto()[pilih], m = pic(f), q = quads()[pilih], r = banding(q), k = ready(m) ? m.naturalWidth / m.naturalHeight / r : 1; return { f, m, q, r, min: Math.min(k, 1 / k), p: posisi(d, f) }; };
  const MAKS = 4, keZ = (v, min) => min * (MAKS / min) ** (v / 100), dariZ = (z, min) => 100 * Math.log(z / min) / Math.log(MAKS / min);
  const gambar = () => { antre = 0; if (!A.isConnected) return; const n = foto().length; $("#kv").hidden = !n; if (!n) return; pilih = Math.min(pilih, n - 1);
    const Q = quads(), S = Q.map((q) => { const [, , u, v] = sisi(q); return [q[0], q[2], q[4], q[2] + u, q[1], q[3], q[5], q[3] + v]; }), X = S.flatMap((s) => s.slice(0, 4)), Y = S.flatMap((s) => s.slice(4));
    lihat = muatkan([Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)], 1.12, A.width / A.height); lukis(a, A, lihat, true); const k = kini(); B._k = kotak(k.q, 1.3, 1); lukis(b, B, B._k, false);
    $("#kvN").textContent = `Kanvas ${pilih + 1} dari ${n}${k.f === d.bridePhoto ? " · foto mempelai wanita" : k.f === d.groomPhoto ? " · foto mempelai pria" : ""}`; Z.value = dariZ(k.p[2], k.min); };
  const segar = () => { antre ||= requestAnimationFrame(gambar); }, batas = (v, l, h) => Math.max(l, Math.min(h, v));
  const ubah = (x, y, z) => { const k = kini(); if (!ready(k.m)) return; d.fotoPos[sidik(k.f)] = [batas(x, 0, 1), batas(y, 0, 1), batas(z, k.min, MAKS)].map((v) => +v.toFixed(4)); segar(); };
  // geser sejauh dx,dy piksel layar: diterjemahkan ke arah kemiringan kanvasnya
  const geser = (dx, dy) => { const k = kini(); if (!ready(k.m)) return; const s = B._k[2] / B.clientWidth, [p, q, u, v] = sisi(k.q), D = p * v - q * u, X = dx * s, Y = dy * s, [, , w, h] = potongan(k.m, k.r, k.p), rx = k.m.naturalWidth - w, ry = k.m.naturalHeight - h; ubah(k.p[0] - (Math.abs(rx) < 1 ? 0 : (X * v - Y * u) / D * w / rx), k.p[1] - (Math.abs(ry) < 1 ? 0 : (p * Y - q * X) / D * h / ry), k.p[2]); };
  // memperbesar tanpa menggeser titik tengah yang sedang terlihat
  const zoom = (z) => { const k = kini(); if (!ready(k.m)) return; z = batas(z, k.min, MAKS); const [x, y, w, h] = potongan(k.m, k.r, k.p), w2 = w * k.p[2] / z, h2 = h * k.p[2] / z, rx = k.m.naturalWidth - w2, ry = k.m.naturalHeight - h2; ubah(Math.abs(rx) < 1 ? 0.5 : (x + (w - w2) / 2) / rx, Math.abs(ry) < 1 ? 0.5 : (y + (h - h2) / 2) / ry, z); };
  A.onclick = (e) => { const r = A.getBoundingClientRect(), x = lihat[0] + (e.clientX - r.left) / r.width * lihat[2], y = lihat[1] + (e.clientY - r.top) / r.height * lihat[3], n = foto().length; let j = 1e9; quads().slice(0, n).forEach((q, i) => { const [, , u, v] = sisi(q), t = Math.hypot((q[0] + q[2] + u) / 2 - x, (q[1] + q[3] + v) / 2 - y); if (t < j) { j = t; pilih = i; } }); segar(); };
  B.onpointerdown = (e) => { B.setPointerCapture(e.pointerId); jari.set(e.pointerId, [e.clientX, e.clientY]); };
  B.onpointermove = (e) => { const l = jari.get(e.pointerId); if (!l) return; const jarak = () => { const [p, q] = [...jari.values()]; return Math.hypot(p[0] - q[0], p[1] - q[1]); }, dulu = jari.size === 2 ? jarak() : 0; jari.set(e.pointerId, [e.clientX, e.clientY]); if (dulu) zoom(kini().p[2] * jarak() / dulu); geser((e.clientX - l[0]) / jari.size, (e.clientY - l[1]) / jari.size); };
  B.onpointerup = B.onpointercancel = (e) => jari.delete(e.pointerId);
  B.onkeydown = (e) => { const v = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key]; if (v) { e.preventDefault(); geser(...v); } };
  Z.oninput = () => zoom(keZ(+Z.value, kini().min)); $("#kvK").onclick = () => zoom(kini().p[2] / 1.12); $("#kvP").onclick = () => zoom(kini().p[2] * 1.12); $("#kvR").onclick = () => { delete d.fotoPos[sidik(kini().f)]; segar(); };
  segar(); return segar;
}
function setupView() {
  const d = { ...cfg, prewedPhotos: [...cfg.prewedPhotos], fotoPos: { ...cfg.fotoPos } }, F = (k, l, m = 60, x = "") => `<label for="f_${k}">${l}</label><input id="f_${k}" data-k="${k}" maxlength="${m}" value="${esc(d[k])}" ${x}>`, A = (k, l, m) => `<label for="f_${k}">${l}</label><textarea id="f_${k}" data-k="${k}" maxlength="${m}">${esc(d[k])}</textarea>`;
  const pick = (k, l, p) => `<div class="pick" data-p="${k}">${l.map(([i, n]) => `<button type="button" data-v="${i}" aria-pressed="${d[k] === i}"><img src="aset/${p}-${i}.webp" alt="" loading="lazy">${n}</button>`).join("")}</div>`;
  const pickL = (k, o, f) => `<div class="pick lebar" data-p="${k}">${Object.entries(o).map(([i, n]) => `<button type="button" data-v="${i}" aria-pressed="${d[k] === i}"><img src="aset/${f(i)}.webp" alt="" loading="lazy">${n.nama}</button>`).join("")}</div>`;
  body.innerHTML = `<h2>Atur Undangan</h2><p class="sub">${online ? "Setelah disimpan, tekan Publikasikan supaya semua tamu melihatnya." : "Mode lokal: perubahan hanya terlihat di perangkat ini sampai Supabase diisi."}</p><form id="sf">
  <div class="box"><h3>👰 Mempelai wanita</h3><div class="two st"><div>${F("brideNick", "Nama panggilan", 16, "required")}</div><div>${F("brideFull", "Nama lengkap", 48, "required")}</div></div>${F("brideParents", "Putri dari", 120)}${F("brideIg", "Instagram")}<label>Baju</label>${pick("brideStyle", BRIDE, "wanita")}<label>Foto</label><div class="ph" data-ph="bridePhoto"></div></div>
  <div class="box"><h3>🤵 Mempelai pria</h3><div class="two st"><div>${F("groomNick", "Nama panggilan", 16, "required")}</div><div>${F("groomFull", "Nama lengkap", 48, "required")}</div></div>${F("groomParents", "Putra dari", 120)}${F("groomIg", "Instagram")}<label>Baju</label>${pick("groomStyle", GROOM, "pria")}<label>Foto</label><div class="ph" data-ph="groomPhoto"></div></div>
  <div class="box"><h3>🗓️ Acara</h3><div class="two st"><div>${F("eventDate", "Tanggal", 10, 'type="date" required')}</div><div>${F("akadTime", "Jam akad", 5, 'type="time" required')}</div><div>${F("akadEnd", "Akad selesai", 24)}</div><div>${F("resepsiTime", "Jam resepsi", 32)}</div></div>${F("venueName", "Nama tempat", 70, "required")}${A("address", "Alamat", 180)}${F("mapsUrl", "Link Google Maps (boleh kosong)", 400)}</div>
  <div class="box"><h3>🏞️ Tempat dan dekor</h3><label>Tempat</label>${pickL("latar", LT.LOKASI, (i) => i === "taman" ? "peta-kecil" : `latar/${i}-kecil`)}<div data-dk><label>Dekor pelaminan dan gapura</label>${pickL("dekor", LT.DEKOR, (i) => `dekor/${i}`)}</div><p class="note" data-dt>Taman Bunga memakai dekor bawaannya.</p></div>
  <div class="box"><h3>🖼️ Galeri dan cerita</h3><div class="ph" data-ph="prewedPhotos"></div><div id="kv" hidden><label>Posisi foto di kanvas</label><p class="note">Begini fotonya terlihat di tempat yang kamu pilih. Ketuk satu kanvas, lalu geser fotonya dan atur besarnya.</p><canvas id="kvA" width="960" height="400" aria-label="Semua kanvas di galeri"></canvas><div class="kvE"><canvas id="kvB" width="720" height="720" tabindex="0" aria-label="Geser foto. Bisa juga dengan tombol panah"></canvas><div><b id="kvN"></b><label for="kvZ">Besar foto</label><div class="kvZ"><button type="button" class="b" id="kvK" aria-label="Perkecil">−</button><input type="range" id="kvZ" min="0" max="100" step="1"><button type="button" class="b" id="kvP" aria-label="Perbesar">+</button></div><button type="button" class="lnk" id="kvR">Kembalikan posisi awal</button></div></div></div>${A("story", "Cerita singkat", 400)}${A("quote", "Kutipan atau doa", 320)}</div>
  <div class="box"><h3>🎙️ Sambutan suara</h3><label for="f_voiceFrom">Suara dari</label><select id="f_voiceFrom" data-k="voiceFrom">${[["bride", "Mempelai wanita"], ["groom", "Mempelai pria"], ["both", "Berdua"]].map(([v, l]) => `<option value="${v}" ${d.voiceFrom === v ? "selected" : ""}>${l}</option>`).join("")}</select><div class="row"><button type="button" class="b" id="rec">⏺️ Rekam</button><label class="b file" style="margin:0">Pilih file<input type="file" id="vf" accept="audio/*"></label><button type="button" class="b" id="vd">Hapus suara</button></div><audio id="va" controls preload="auto" style="width:100%;margin-top:10px" hidden></audio><p class="note" id="vs">${d.voiceVer ? "Rekaman sudah ada." : "Belum ada rekaman. Maksimal 60 detik."}</p>${A("voiceText", "Teks yang muncul (samakan dengan ucapanmu)", 420)}</div>
  <div class="box"><h3>🎵 Lagu latar</h3><label for="f_musicMode">Sumber lagu</label><select id="f_musicMode" data-k="musicMode">${[["none", "Tanpa lagu"], ["link", "Nama file atau link MP3"], ["file", "Unggah lagu"]].map(([v, l]) => `<option value="${v}" ${d.musicMode === v ? "selected" : ""}>${l}</option>`).join("")}</select><div data-m="link">${F("musicUrl", "Nama file atau link", 400, 'placeholder="lagu.mp3"')}<p class="note">Taruh lagu.mp3 di folder yang sama dengan index.html, lalu tulis lagu.mp3.</p></div><div data-m="file"><div class="row"><label class="b file" style="margin:0">Pilih lagu<input type="file" id="mf" accept="audio/*"></label></div><p class="note" id="ms">${d.musicVer ? "Lagu sudah ada." : "Maksimal 2,6 MB."}</p></div></div>
  <div class="box"><h3>🎁 Rekening atau e-wallet</h3>${[0, 1, 2].map((i) => { const a = d.giftAccounts[i] || {}; return `<div class="two st" data-gift><div><label for="gb${i}">Bank ${i + 1}</label><input id="gb${i}" maxlength="30" placeholder="BCA, GoPay" value="${esc(a.bank)}"></div><div><label for="gn${i}">Nomor</label><input id="gn${i}" maxlength="34" inputmode="numeric" value="${esc(a.no)}"></div></div><label for="ga${i}">Atas nama</label><input id="ga${i}" maxlength="48" value="${esc(a.name)}">`; }).join("")}</div>
  <div class="row"><button class="b p w">Simpan</button></div></form>`;
  const ph = () => $$("[data-ph]", body).forEach((b) => { const k = b.dataset.ph, many = k === "prewedPhotos", l = many ? d[k] : d[k] ? [d[k]] : []; b.innerHTML = l.map((s, i) => `<span><img src="${s}" alt="Foto ${i + 1}"><button type="button" class="lnk" style="padding:4px;margin:0;display:block" data-x="${i}">Hapus</button></span>`).join("") + (many && l.length >= 6 ? "" : `<label class="b file" style="margin:0">${l.length && !many ? "Ganti foto" : "Tambah foto"}<input type="file" accept="image/*" ${many ? "multiple" : ""}></label>`); $$("[data-x]", b).forEach((x) => (x.onclick = () => { many ? d[k].splice(x.dataset.x, 1) : (d[k] = ""); ph(); })); const f = $("input", b); if (f) f.onchange = async () => { for (const file of f.files) { try { const s = await shrink(file); if (many) { if (d[k].length < 6) d[k].push(s); } else d[k] = s; } catch { toast("Satu foto tidak bisa dibaca."); } } ph(); }; kv?.(); }); let kv = null; ph(); kv = aturKanvas(d);
  const dkr = () => { $("[data-dk]", body).hidden = d.latar === "taman"; $("[data-dt]", body).hidden = d.latar !== "taman"; }; dkr();
  $$("[data-p]", body).forEach((g) => $$("button", g).forEach((b) => (b.onclick = () => { d[g.dataset.p] = b.dataset.v; $$("button", g).forEach((x) => x.setAttribute("aria-pressed", x === b)); dkr(); kv(); })));
  const mm = $("#f_musicMode"), mode = () => $$("[data-m]", body).forEach((e) => (e.hidden = e.dataset.m !== mm.value)); mm.onchange = mode; mode();
  const audio = async (s, blob, out, ok) => { try { await s.put(blob); d.voiceVer = cfg.voiceVer; d.musicVer = cfg.musicVer; await s.load(); $(out).textContent = ok; } catch (e) { $(out).textContent = e.message; } };
  $("#mf").onchange = (e) => e.target.files[0] && audio(song, e.target.files[0], "#ms", "Lagu siap. Jangan lupa Simpan."); $("#vf").onchange = (e) => { const f = e.target.files[0]; e.target.value = ""; if (f) saveVoice(f, 0); }; $("#vd").onclick = () => { d.voiceVer = 0; $("#va").hidden = true; $("#va").pause(); $("#vs").textContent = "Suara akan dihapus setelah disimpan."; };
  // Suara dirapikan jadi MP3; kalau gagal, pakai berkas aslinya
  const saveVoice = async (raw, sec) => {
    const out = $("#vs"); let b = raw, dur = sec; busyVoice = true;
    try { out.textContent = "Merapikan suara…"; const s = await Suara.rapikan(raw, (p) => { out.textContent = `Merapikan suara… ${Math.round(p * 100)}%`; }); b = s.blob; dur = s.dur; }
    catch (e) { if (e.message === "hening") { busyVoice = false; out.textContent = "Suaranya tidak terdengar. Dekatkan mikrofon, lalu rekam lagi."; return; } }
    d.voiceDur = Math.round(dur); await audio(voice, b, "#vs", `Rekaman siap (${Math.round(dur) || "?"} detik). Dengarkan dulu, lalu Simpan.`); busyVoice = false; demo();
  };
  let busyVoice = false; const demo = async () => { const u = await voice.load().catch(() => ""), a = $("#va"); if (a) { a.hidden = !u || !d.voiceVer; if (u) a.src = u; } }; demo();
  let mr = null; const stopRec = () => mr?.state === "recording" && mr.stop(); cleanup = () => { stopRec(); $("#va")?.pause(); };
  $("#rec").onclick = async () => {
    if (mr) return stopRec(); const out = $("#vs"), btn = $("#rec"); if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return (out.textContent = "Browser ini tidak bisa merekam. Rekam di HP, lalu pakai Pilih file.");
    try { const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 } }), type = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((t) => MediaRecorder.isTypeSupported(t)), parts = [], t0 = Date.now(); mr = new MediaRecorder(st, type ? { mimeType: type, audioBitsPerSecond: 128000 } : {});
      const iv = setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000); out.textContent = `Merekam… ${s} detik`; if (s >= 60) stopRec(); }, 250); btn.textContent = "⏹️ Selesai"; mr.ondataavailable = (e) => e.data.size && parts.push(e.data); mr.onstop = () => { clearInterval(iv); st.getTracks().forEach((t) => t.stop()); const m = mr.mimeType || type || "audio/mp4"; mr = null; btn.textContent = "⏺️ Rekam ulang"; saveVoice(new Blob(parts, { type: m }), (Date.now() - t0) / 1000); }; songEl.pause(); mr.start(); } catch { mr = null; out.textContent = "Mikrofon tidak bisa dipakai. Izinkan mikrofon, atau pakai Pilih file."; }
  };
  $("#sf").onsubmit = (e) => { e.preventDefault(); if (mr) return toast("Selesaikan rekaman dulu."); if (busyVoice) return toast("Tunggu sebentar, suara sedang dirapikan."); $$("[data-k]", body).forEach((i) => (d[i.dataset.k] = i.value.trim())); d.giftAccounts = [0, 1, 2].map((i) => ({ bank: $(`#gb${i}`).value.trim(), no: $(`#gn${i}`).value.trim(), name: $(`#ga${i}`).value.trim() })); const half = d.giftAccounts.some((a) => (a.bank || a.no || a.name) && !(a.bank && a.no && a.name)); if (half) return toast("Lengkapi bank, nomor, dan nama pemilik rekening."); d.giftAccounts = d.giftAccounts.filter((a) => a.no); const pakai = new Set([d.bridePhoto, d.groomPhoto, ...d.prewedPhotos].filter(Boolean).map(sidik)); d.fotoPos = Object.fromEntries(Object.entries(d.fotoPos).filter(([n]) => pakai.has(n))); const was = musicOn; Object.assign(cfg, d); save(); if (was) setMusic(true, true); close(); toast(online ? "Tersimpan. Tekan Publikasikan supaya tamu melihatnya." : "Tersimpan di perangkat ini."); };
}
$("#pub").onsubmit = async (e) => {
  e.preventDefault(); const p = $("#pub input")?.value, b = $("#pub button"); b.disabled = true; b.textContent = "Mengirim…";
  try { const ok = (await song.push(p)) && (await voice.push(p)) && (await net.save("utama", p, Object.fromEntries(Object.keys(DEF).map((k) => [k, cfg[k]])))); if (ok) { setDirty(false); toast("Terkirim. Semua tamu melihat versi ini."); } else if (INV) toast("Kunci tidak berlaku. Buka lagi lewat tab Tamu di Melda Hub."); else { $("#pub input").value = ""; toast("Kata sandi salah."); } } catch (x) { toast(x?.message?.includes("Tanggal acara") ? "Tanggal acaranya sudah lewat lebih dari 30 hari. Periksa lagi tanggalnya." : "Gagal mengirim. Cek internet dan pengaturan Supabase."); } b.disabled = false; b.textContent = "Publikasikan";
};

// ===================== TAMU LAIN (24 jam) =====================
function presence() { if (!online || !me.uid) return; me.px = me.x; me.py = me.y; net.seat({ id: me.uid, name: me.name.slice(0, 40), char_id: me.id, greeting: (me.greet || "").slice(0, 60), x: Math.round(me.x), y: Math.round(me.y) }).catch(() => {}); }
// Ucapan dan foto hanya diunduh saat menunya dibuka, supaya hemat kuota
const loadWish = async () => { netWish = await net.wishes(); }, loadPhoto = async () => { netPhoto = await net.photos(); };
async function crowd() {
  const a = await net.guests(), seen = new Set();
  a.forEach((u) => { if (u.id === me.uid || !GUESTS.some((c) => c.id === u.char_id)) return; seen.add(u.id); let o = others.get(u.id); if (!free(u.x, u.y)) { const s = o || ROAM[seen.size % ROAM.length]; u.x = s.x ?? s[0]; u.y = s.y ?? s[1]; } if (!o) { o = new Actor(u.char_id, u.x, u.y, { real: true, speed: 80, dir: u.x > 700 ? -1 : 1 }); others.set(u.id, o); } Object.assign(o, { name: u.name, greet: u.greeting, id: u.char_id }); if (Math.hypot(o.x - u.x, o.y - u.y) > 12 && !o.path.length) o.go(u.x, u.y); }); [...others.keys()].forEach((k) => seen.has(k) || others.delete(k));
}
let beat = 0; if (online) { firstPull().then(() => { if (INV && admin && !version && !cfg.groomNick) open("atur"); }); crowd().catch(() => {}); setInterval(() => { if (document.hidden) return; crowd().catch(() => {}); if (++beat % 4 === 0) pull().catch(() => {}); if (playing && Math.hypot(me.x - me.px, me.y - me.py) > 8) presence(); }, 20000); if (dirty) setDirty(true); }

sync(); requestAnimationFrame(frame);
if (query.has("uji")) window.__uji = { me, cam, free, route, cfg, NPCS, SPOTS, ROAM, setLatar, get grid() { return grid; }, open, endIntro, set zoom(v) { zoom = v; } };
})();
