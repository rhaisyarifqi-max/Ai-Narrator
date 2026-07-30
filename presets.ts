import { VoiceInfo, PromptTemplateItem } from '../types';

export const DEFAULT_SYSTEM_PROMPT = `Analisis seluruh isi video secara menyeluruh menggunakan Gemini Vision. Deteksi setiap perubahan adegan dan pahami konteks keseluruhan video. Identifikasi objek utama, aktivitas, ekspresi, suasana, dan alur cerita. Berdasarkan hasil analisis, buatkan tiga pilihan hook yang menarik untuk tiga detik pertama, tiga pilihan narasi voice over yang natural dan engaging sesuai durasi yang dipilih, CTA yang relevan, caption SEO friendly, lima belas hashtag yang relevan, serta subtitle yang sinkron dengan voice over.`;

export const VOICE_SPEAKERS: VoiceInfo[] = [
  {
    id: 'Kore',
    name: 'Kore',
    gender: 'Wanita',
    accent: 'Indonesia / English Natural',
    description: 'Suara hangat, ramah, dan artikulatif. Sangat cocok untuk narasi storytelling, tutorial, dan soft selling.',
    bestFor: 'Storytelling, Review Produk, Soft Selling',
    sampleText: 'Halo semuanya! Selamat datang kembali. Hari ini kita bakal bahas sesuatu yang super menarik!'
  },
  {
    id: 'Puck',
    name: 'Puck',
    gender: 'Pria',
    accent: 'Energetik & Kasual',
    description: 'Suara pria muda dengan semangat tinggi, cocok untuk konten TikTok, Shorts viral, dan promosi cepat.',
    bestFor: 'TikTok Viral, Motivasional, Hard Selling',
    sampleText: 'Sumpah ya, kalian wajib nonton ini sampai habis kalau enggak mau menyesal kemudian!'
  },
  {
    id: 'Charon',
    name: 'Charon',
    gender: 'Pria',
    accent: 'Mendalam & Wibawa',
    description: 'Tone bass mendalam, profesional dan dramatis. Ideal untuk video dokumenter, kisah misteri, dan opini berat.',
    bestFor: 'Dokumenter, Misteri, Edukasi Serius',
    sampleText: 'Di balik kemegahan kota ini, tersimpan sebuah rahasia yang belum pernah terungkap sebelumnya.'
  },
  {
    id: 'Fenrir',
    name: 'Fenrir',
    gender: 'Pria',
    accent: 'Tegas & Otoritatif',
    description: 'Suara pria tegas dengan kejelasan luar biasa, cocok untuk edukasi, pengumuman resmi, dan ulasan teknis.',
    bestFor: 'Edukasi, Affiliate Tech, Review Handphone',
    sampleText: 'Berikut adalah 3 alasan utama kenapa perangkat ini menjadi pilihan terbaik di tahun ini.'
  },
  {
    id: 'Zephyr',
    name: 'Zephyr',
    gender: 'Wanita',
    accent: 'Menenangkan & Soft',
    description: 'Suara wanita lembut, menenangkan, dan elegan. Cocok untuk produk kecantikan, lifestyle, dan motivasi santai.',
    bestFor: 'Kecantikan, Lifestyle, Santai, Self-Care',
    sampleText: 'Lepaskan rasa lelahmu, dan mulailah merawat dirimu sendiri hari ini.'
  },
  {
    id: 'Aoede',
    name: 'Aoede',
    gender: 'Wanita',
    accent: 'Ekspresif & Lucu',
    description: 'Vokal penuh warna dan humoris. Pilihan tepat untuk konten komedi, cerita ringan, dan reaksi kocak.',
    bestFor: 'Lucu, Reaksi, Parodi',
    sampleText: 'Awalnya sih mikir biasa aja, tapi pas liat hasilnya bikin bengek ketawa!'
  }
];

export const VOICE_LANGUAGES = [
  { code: 'id', name: 'Indonesia', flag: '🇮🇩' },
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'ms', name: 'Melayu', flag: '🇲🇾' },
  { code: 'ja', name: 'Jepang', flag: '🇯🇵' },
  { code: 'ko', name: 'Korea', flag: '🇰🇷' },
  { code: 'zh', name: 'Mandarin', flag: '🇨🇳' },
  { code: 'ar', name: 'Arab', flag: '🇸🇦' },
  { code: 'th', name: 'Thailand', flag: '🇹🇭' }
];

export const NARRATION_STYLES = [
  { id: 'Storytelling', name: 'Storytelling', desc: 'Gaya bercerita emosional yang mengikat audiens dari awal hingga akhir' },
  { id: 'Edukasi', name: 'Edukasi', desc: 'Informatif, jelas, dan mudah dipahami untuk membagikan wawasan baru' },
  { id: 'Dokumenter', name: 'Dokumenter', desc: 'Serius, mendalam, dan dramatis seperti liputan eksklusif' },
  { id: 'Affiliate', name: 'Affiliate', desc: 'Fokus pada rekomendasi produk, manfaat utama, dan ajakan klik keranjang' },
  { id: 'Soft Selling', name: 'Soft Selling', desc: 'Pemasaran persuasif tanpa terkesan memaksa atau mempromosikan secara agresif' },
  { id: 'Hard Selling', name: 'Hard Selling', desc: 'To-the-point, menekankan penawaran mendesak, diskon, dan CTA langsung' },
  { id: 'Review Produk', name: 'Review Produk', desc: 'Ulasan jujur fitur, kelebihan, dan kelemahan produk' },
  { id: 'Misteri', name: 'Misteri', desc: 'Tone penasaran, jeda dramatis, dan alur konspirasi/teka-teki' },
  { id: 'Motivasi', name: 'Motivasi', desc: 'Penuh energi, membakar semangat, dan menginspirasi tindak nyata' },
  { id: 'Lucu', name: 'Lucu', desc: 'Kasual, humoris, memicu tawa, dan relate dengan kehidupan sehari-hari' },
  { id: 'Santai', name: 'Santai', desc: 'Seperti mengobrol santai dengan kawan karib' },
  { id: 'Dramatis', name: 'Dramatis', desc: 'Penuh ketegangan, penekanan emosi tinggi, dan ketertarikan mendalam' }
];

export const PROMPT_TEMPLATES: PromptTemplateItem[] = [
  {
    id: 'tpl-1',
    name: 'TikTok / Reels Viral FYP',
    style: 'Storytelling',
    category: 'Viral Social Media',
    description: 'Format khusus untuk memicu angka retention tinggi dalam 3 detik pertama dan mendorong komentar.',
    prompt: `Analisis video ini untuk format TikTok / Shorts viral. Buatkan 3 pilihan Hook paling mengejutkan/penasaran dalam 3 detik pertama. Susun narasi storytelling yang dinamis tanpa jeda membosankan. Buatkan CTA yang memicu perdebatan ramah di kolom komentar, caption SEO viral, serta 15 hashtag berdaya jangkau tinggi.`
  },
  {
    id: 'tpl-2',
    name: 'Affiliate E-commerce Keranjang Kuning',
    style: 'Affiliate',
    category: 'E-commerce & Shopee/TikTok Shop',
    description: 'Dioptimalkan untuk mengonversi penonton menjadi pembeli produk melalui keranjang belanja.',
    prompt: `Fokuskan analisis pada fitur visual produk di dalam video. Buat 3 hook yang menyoroti masalah utama yang diselesaikan produk ini. Buat 3 narasi voiceover yang menonjolkan keuntungan utama dan rasionalisasi pembelian. Sertakan CTA tegas untuk mengeklik tombol keranjang/link di bio, caption SEO transaksi, dan 15 hashtag jualan.`
  },
  {
    id: 'tpl-3',
    name: 'Kisah Misteri & Konspirasi Unik',
    style: 'Misteri',
    category: 'Entertainment & Urban Legend',
    description: 'Gaya narasi mencekam untuk kanal fakta unik, misteri, dan teori konspirasi.',
    prompt: `Cermati setiap detail adegan berkesan misterius atau janggal dalam video. Buat 3 pilihan hook kontroversial atau pertanyaan retoris. Buat narasi beritme perlahan tapi memicu rasa ingin tahu tinggi. Buat subtitle yang selaras dan 15 hashtag niche misteri.`
  },
  {
    id: 'tpl-4',
    name: 'Edukasi Quick Tips & Hack',
    style: 'Edukasi',
    category: 'Tips & Tutorial',
    description: 'Narasi ringkas padat berisi 3 langkah praktis yang bisa langsung dipraktikkan.',
    prompt: `Ekstrak langkah-langkah aktivitas dalam video. Susun 3 hook tentang jalan pintas/solusi instan. Buat 3 narasi voiceover edukasi yang sistematis (Langkah 1, Langkah 2, Hasil). Buatkan caption lengkap dengan ringkasan poin dan 15 hashtag edukatif.`
  }
];
