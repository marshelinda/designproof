/**
 * Engine AI Brief Dinamis:
 * 1. Jika Gemini API Key diisi di Profil -> memanggil Gemini 2.5 Flash langsung (100% bebas & kreatif).
 * 2. Jika tanpa API Key -> menggunakan Smart Contextual Engine dengan banyak kategori topik
 *    + variasi kalimat agar setiap judul menghasilkan brief yang berbeda dan relevan.
 */
function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export async function generateDynamicBrief(title, apiKey = '') {
  const cleanTitle = title.trim();
  if (!cleanTitle) return null;

  // 1. Live Gemini API (Paling Dinamis)
  if (apiKey) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
      const prompt = `Buat brief desain profesional dalam Bahasa Indonesia untuk proyek berjudul: "${cleanTitle}".
Balas HANYA dalam JSON valid dengan keys:
- designType (pilih satu: "Social Media Campaign", "Poster & Print Flyer", "Web & Digital Banner", "Presentation & Pitch Deck", "Brand Identity & Logo")
- dimensions (contoh: "1080 x 1350 px (IG Portrait / Feed)")
- objectiveAndAudience (spesifik sesuai konteks topik "${cleanTitle}", sertakan target angka & audiens)
- descriptionAndContent (arahan gaya visual, palet warna spesifik, headline kreatif, subjudul, dan tombol CTA yang sesuai topik)`;

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json' }
        })
      });

      if (res.ok) {
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) return { ...JSON.parse(text), source: 'Gemini Live AI' };
      }
    } catch (err) {
      console.warn('Gemini API fallback ke engine lokal:', err.message);
    }
  }

  // 2. Smart Contextual Local Engine (Banyak Topik & Bervariasi)
  const lower = cleanTitle.toLowerCase();
  const titleUpper = cleanTitle.toUpperCase();

  const CATEGORIES = [
    {
      match: /(tahun baru|new year|ramadan|lebaran|idul fitri|natal|christmas|imlek|kemerdekaan|17 agustus|hari raya|valentine)/i,
      designType: 'Social Media Campaign',
      dimensions: '1080 x 1350 px (IG Feed Portrait / Story Ready)',
      audiences: ['pelanggan setia, pengikut media sosial, dan komunitas merek di seluruh Indonesia', 'generasi muda dan keluarga yang aktif di Instagram & TikTok'],
      goals: ['menyampaikan ucapan perayaan yang hangat sekaligus menjaga top-of-mind awareness', 'meningkatkan shares & saves konten perayaan hingga 35%'],
      styles: [
        'elegan meriah dengan palet biru midnight, emas champagne, dan sentuhan efek cahaya bokeh/kembang api halus',
        'minimalis hangat dengan ornamen perayaan modern, tipografi serif mewah, dan ruang kosong yang lega'
      ],
      subtitles: ['Menyambut Awal & Harapan Baru Bersama Kami', 'Terima Kasih Atas Perjalanan Luar Biasa Tahun Ini'],
      ctas: ['Bagikan Ucapan', 'Lihat Momen Spesial']
    },
    {
      match: /(diskon|promo|sale|flash|cashback|voucher|harbolnas|gajian|payday|clearance|gratis ongkir)/i,
      designType: 'Web & Digital Banner',
      dimensions: '1080 x 1080 px (Feed) & 1200 x 628 px (Ads)',
      audiences: ['pemburu promo online dan pelanggan aktif e-commerce usia 20–38 tahun', 'calon pembeli yang sudah pernah mengunjungi katalog produk'],
      goals: ['mendorong konversi pembelian langsung dan meningkatkan klik (CTR) sebesar 28%', 'menghabiskan stok campaign dalam periode promo terbatas'],
      styles: [
        'berenergi tinggi dengan kontras tegas merah-oranye-kuning, badge angka diskon besar, dan tata letak urgensi waktu',
        'modern bold dengan tipografi tebal, latar bersih agar harga coret & produk utama langsung mencolok'
      ],
      subtitles: ['Penawaran Terbatas — Jangan Sampai Kehabisan!', 'Berlaku Selama Persediaan Masih Ada'],
      ctas: ['Belanja Sekarang', 'Klaim Promo']
    },
    {
      match: /(kopi|coffee|cafe|makan|kuliner|minum|resto|food|menu|boba|teh|bakery|kue|roti|catering)/i,
      designType: 'Poster & Print Flyer',
      dimensions: '1080 x 1350 px (IG Portrait / Cetak A4)',
      audiences: ['pecinta kuliner, pelanggan kafe, dan mahasiswa usia 18–35 tahun', 'pekerja kantoran yang mencari rekomendasi makan siang/minuman sore'],
      goals: ['meningkatkan kunjungan outlet dan pesanan delivery sebesar 30%', 'memperkenalkan menu unggulan agar cepat viral di media sosial'],
      styles: [
        'hangat menggugah selera bernuansa cokelat espresso, krem latte, dan sorotan foto close-up produk',
        'fresh artisanal dengan tekstur kertas lembut, warna terakota, dan komposisi flat-lay produk'
      ],
      subtitles: ['Racikan Spesial untuk Temani Harimu', 'Segar, Nikmat, & Siap Dipesan Sekarang'],
      ctas: ['Pesan Sekarang', 'Lihat Menu']
    },
    {
      match: /(fashion|baju|hijab|sepatu|skincare|beauty|kosmetik|makeup|parfum|aksesoris|koleksi)/i,
      designType: 'Social Media Campaign',
      dimensions: '1080 x 1350 px (IG Carousel / Lookbook)',
      audiences: ['audiens lifestyle & fashion enthusiast usia 18–32 tahun', 'konsumen peduli penampilan yang aktif mencari referensi di Instagram'],
      goals: ['meningkatkan ketertarikan terhadap koleksi terbaru dan kunjungan ke toko online', 'membangun citra merek yang stylish, modern, dan aspirasional'],
      styles: [
        'editorial majalah dengan palet earth-tone lembut, tipografi clean sans-serif, dan ruang foto model dominan',
        'chic minimalis berlatar studio netral dengan aksen pastel yang menonjolkan detail tekstur produk'
      ],
      subtitles: ['Tampil Percaya Diri di Setiap Kesempatan', 'Edisi Terbaru dengan Desain Timeless'],
      ctas: ['Lihat Koleksi', 'Beli Sekarang']
    },
    {
      match: /(webinar|seminar|workshop|event|festival|konser|tiket|meetup|lomba|kompetisi|kelas)/i,
      designType: 'Poster & Print Flyer',
      dimensions: 'A3 297 x 420 mm (CMYK Print PDF) & 1080 x 1350 px',
      audiences: ['mahasiswa, praktisi industri, dan komunitas kreatif usia 19–32 tahun', 'peserta umum yang ingin meningkatkan skill dan jaringan'],
      goals: ['memenuhi kuota pendaftaran peserta early-bird hingga 100%', 'menyampaikan info tanggal, lokasi, dan pembicara secara cepat terbaca'],
      styles: [
        'dinamis kontras tinggi dengan blok informasi jelas untuk tanggal, jam, lokasi, dan kode QR registrasi',
        'modern futuristik beraksen gradasi cerah dengan foto narasumber terpotong rapi di area fokus utama'
      ],
      subtitles: ['Catat Tanggalnya & Amankan Kursimu Sekarang', 'Daftar Early-Bird Sebelum Kuota Penuh'],
      ctas: ['Daftar Sekarang', 'Ambil Tiket']
    },
    {
      match: /(pitch|deck|presentasi|investor|proposal|laporan|report|q[1-4]|meeting|company profile)/i,
      designType: 'Presentation & Pitch Deck',
      dimensions: '1920 x 1080 px (PDF & Figma / 16:9 Deck)',
      audiences: ['manajemen eksekutif, klien korporasi B2B, dan calon investor', 'pemangku kepentingan internal yang membutuhkan ringkasan data cepat'],
      goals: ['menyampaikan performa, insight, dan proposisi nilai secara tajam dan meyakinkan', 'mempermudah pengambilan keputusan strategis dalam rapat'],
      styles: [
        'korporat minimalis berlatar putih bersih, grafik data tajam, dan aksen warna terakota/navy yang elegan',
        'terstruktur berbasis grid rapi dengan hierarki angka besar untuk KPI utama di setiap slide'
      ],
      subtitles: ['Ringkasan Strategis, Data Performa & Rencana Aksi', 'Tinjauan Komprehensif untuk Pertumbuhan Bisnis'],
      ctas: ['Jadwalkan Diskusi', 'Lihat Laporan']
    },
    {
      match: /(logo|brand|rebrand|identitas|packaging|kemasan|stiker|label)/i,
      designType: 'Brand Identity & Logo',
      dimensions: '1080 x 1080 px (PNG Transparan / SVG Vector)',
      audiences: ['calon pelanggan merek di kanal digital, media sosial, maupun kemasan fisik'],
      goals: ['membangun identitas visual yang autentik, mudah diingat, dan konsisten di semua media'],
      styles: [
        'geometris bersih dan skalabel agar tetap tajam dari ukuran favicon hingga baliho besar',
        'timeless modern dilengkapi pilihan palet warna primer, sekunder, serta contoh aplikasi mockup'
      ],
      subtitles: ['Panduan Visual & Karakter Utama Merek', 'Identitas Baru yang Lebih Segar & Profesional'],
      ctas: ['Lihat Guideline', 'Tinjau Konsep']
    }
  ];

  const matched = CATEGORIES.find(c => c.match.test(lower));

  if (matched) {
    return {
      designType: matched.designType,
      dimensions: matched.dimensions,
      objectiveAndAudience: `Proyek "${cleanTitle}" bertujuan ${pick(matched.goals)}, dengan target audiens ${pick(matched.audiences)}.`,
      descriptionAndContent: `Gaya visual: ${pick(matched.styles)}. Headline: "${titleUpper}", Subjudul: "${pick(matched.subtitles)}", Tombol CTA: "${pick(matched.ctas)}".`,
      source: 'Smart Local AI'
    };
  }

  // Fallback umum jika belum ada kata kunci yang cocok (tetap bervariasi)
  const genericStyles = [
    'editorial modern dengan fokus pada tipografi tegas dan komposisi asimetris yang bersih',
    'minimalis hangat dengan aksen warna kontras tinggi pada pesan utama dan tombol CTA',
    'clean visual berlatar netral dengan elemen grafis geometris ringan sebagai pemanis'
  ];
  return {
    designType: pick(['Social Media Campaign', 'Web & Digital Banner', 'Poster & Print Flyer']),
    dimensions: '1080 x 1080 px (PNG / Digital Ready)',
    objectiveAndAudience: `Meningkatkan kesadaran dan keterlibatan audiens terhadap topik "${cleanTitle}" melalui visual yang mudah dipahami dan menarik perhatian sejak 3 detik pertama.`,
    descriptionAndContent: `Gaya visual: ${pick(genericStyles)}. Headline utama: "${titleUpper}", Subjudul: "Informasi Utama Seputar ${cleanTitle}", Tombol CTA: "Selengkapnya".`,
    source: 'Smart Local AI'
  };
}

export function auditBriefScore(brief) {
  let score = 0;
  if (brief.projectName?.length >= 4) score += 20;
  if (brief.designType && brief.dimensions) score += 20;
  if (brief.objectiveAndAudience?.length >= 25) score += 30;
  if (brief.descriptionAndContent?.length >= 30) score += 30;
  return {
    score,
    label: score >= 85 ? 'Sangat Baik' : score >= 65 ? 'Baik' : 'Perlu Dilengkapi',
    color: score >= 85 ? '#299D70' : score >= 65 ? '#F26A38' : '#C83E36'
  };
}