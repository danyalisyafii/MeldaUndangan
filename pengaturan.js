/* =====================================================================
   PENGATURAN — hanya file ini yang perlu kamu ubah
   ===================================================================== */

// 1) Supabase (Settings > API Keys). Kosongkan untuk mode lokal.
//    anonKey diisi Publishable key (sb_publishable_...), JANGAN Secret key.
window.SUPABASE = {
  url: "https://ghezndgkbhddapkpnkak.supabase.co",
  anonKey: "sb_publishable_rhZYL1tWAWo7mq7wUQB0kw_H5IPR8hc",
};

// Undangan per acara (undangan.meldasolutions.com/nama-pasangan) disimpan di Supabase Melda Hub.
// Butuh schema_v15_undangan.sql dari repo hub-melda. Tetap Publishable key, JANGAN Secret key.
window.SUPABASE_HUB = {
  url: "https://hfdouilkoeyzomuzjwaa.supabase.co",
  anonKey: "sb_publishable_37uVSbnxfi077ChhjttbpA_z9RVXZeQ",
};

// 2) Data awal undangan. Lebih mudah diisi lewat menu "Atur undangan"
//    di dalam undangan, tapi boleh juga ditulis langsung di sini.
window.DATA_AWAL = {
  groomNick: "Raka",
  groomFull: "Raka Wijaya",
  groomParents: "Putra kedua Bpk. Hendra Wijaya & Ibu Ratna Sari",
  groomIg: "",
  brideNick: "Nisa",
  brideFull: "Nisa Azzahra",
  brideParents: "Putri pertama Bpk. Arif Budiman & Ibu Dewi Lestari",
  brideIg: "",
  eventDate: "2027-02-14",
  akadTime: "08:30",
  akadEnd: "10.00 WIB",
  resepsiTime: "11.00 – 14.00 WIB",
  venueName: "Taman Harmoni Pavilion",
  address: "Jl. Melati Raya No. 88, Kemang, Jakarta Selatan",
  mapsUrl: "",
  story: "Berawal dari proyek desain bareng, ngopi santai berujung rencana seumur hidup. Kini kami siap melangkah bersama di babak baru!",
  quote: "Dua hati, satu langkah, satu doa. Terima kasih sudah menjadi bagian dari cerita kami.",
  groomStyle: "tux",     // tux, beskap, peci, minang
  brideStyle: "gaun",    // gaun, kebaya, hijab, minang
  musicUrl: "",          // contoh: "lagu.mp3" (taruh filenya di folder yang sama)
  voiceText: "",
};
