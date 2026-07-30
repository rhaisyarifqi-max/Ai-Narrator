import express from "express";
import path from "path";
import multer from "multer";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Modality, Type } from "@google/genai";

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "100mb" }));
app.use(express.urlencoded({ extended: true, limit: "100mb" }));

const upload = multer({ limits: { fileSize: 100 * 1024 * 1024 } });

// Helper to convert PCM base64 from Gemini TTS to valid WAV file with header
function pcmToWav(base64Pcm: string, sampleRate = 24000, numChannels = 1, bitDepth = 16): string {
  try {
    const pcmBuffer = Buffer.from(base64Pcm, "base64");
    if (pcmBuffer.length === 0) return base64Pcm;
    
    // If it already has a RIFF header, return as is
    if (pcmBuffer.toString("utf8", 0, 4) === "RIFF") {
      return base64Pcm;
    }

    const wavHeader = Buffer.alloc(44);
    const dataSize = pcmBuffer.length;
    const fileSize = 36 + dataSize;
    const byteRate = (sampleRate * numChannels * bitDepth) / 8;
    const blockAlign = (numChannels * bitDepth) / 8;

    wavHeader.write("RIFF", 0);
    wavHeader.writeUInt32LE(fileSize, 4);
    wavHeader.write("WAVE", 8);
    wavHeader.write("fmt ", 12);
    wavHeader.writeUInt32LE(16, 16); // Subchunk1Size
    wavHeader.writeUInt16LE(1, 20);  // AudioFormat (1 = PCM)
    wavHeader.writeUInt16LE(numChannels, 22);
    wavHeader.writeUInt32LE(sampleRate, 24);
    wavHeader.writeUInt32LE(byteRate, 28);
    wavHeader.writeUInt16LE(blockAlign, 32);
    wavHeader.writeUInt16LE(bitDepth, 34);
    wavHeader.write("data", 36);
    wavHeader.writeUInt32LE(dataSize, 40);

    return Buffer.concat([wavHeader, pcmBuffer]).toString("base64");
  } catch (err) {
    console.error("Error wrapping PCM to WAV:", err);
    return base64Pcm;
  }
}

// Helper to get GoogleGenAI instance safely
function getGenAIClient(apiKeyOverride?: string) {
  const key = apiKeyOverride || process.env.GEMINI_API_KEY;
  if (!key) return null;
  return new GoogleGenAI({
    apiKey: key,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// --- API ROUTES ---

app.get("/api/health", (req, res) => {
  const hasApiKey = Boolean(process.env.GEMINI_API_KEY);
  res.json({
    status: "ok",
    hasApiKey,
    appUrl: process.env.APP_URL || "http://localhost:3000",
    serverTime: new Date().toISOString(),
  });
});

// Endpoint: Analyze video frames / content using Gemini Vision
app.post("/api/analyze-video", async (req, res) => {
  try {
    const { videoName, frames, language, style, duration, videoDurationSec, customPrompt, apiKey } = req.body;
    const ai = getGenAIClient(apiKey);
    const durSec = typeof videoDurationSec === 'number' && videoDurationSec > 0 ? videoDurationSec : null;

    if (!ai) {
      // Fallback mock result if API key is not yet set or in demo mode
      console.log("Gemini API key not found, returning simulated high-quality analysis result");
      return res.json({
        success: true,
        isSimulated: true,
        analysis: generateFallbackAnalysis(videoName, language, style, durSec)
      });
    }

    const langName = language || "Indonesia";
    const styleName = style || "Storytelling";
    const targetDur = durSec 
      ? `${Math.round(durSec)} detik (SANGAT KRUSIAL: Durasi voice over HARUS presisi sama dengan durasi asli video)`
      : (duration || "30-60 detik");
    const targetWords = durSec ? Math.round(durSec * 2.5) : 75;

    const promptText = `
${customPrompt || 'Analisis seluruh isi video secara menyeluruh menggunakan Gemini Vision.'}

Nama File Video: ${videoName || 'Video_Content.mp4'}
Bahasa Target Narasi: ${langName}
Gaya Narasi: ${styleName}
Target Durasi Video: ${targetDur}
${durSec ? `JUMLAH KATA REKOMENDASI VOICE OVER: Sekitar ${targetWords} kata (kecepatan pembacaan natural ~2.5 kata/detik).` : ''}

PENTING UNTUK ATURAN DURASI & SYNC VOICE OVER:
1. Skrip narasi voice over (fullScript) HARUS dirancang agar bila dibaca dengan kecepatan natural, durasi suaranya SANGAT PERSIS SAMA dengan durasi video (${targetDur}).
2. Jangan terlalu pendek (sehingga video hening di akhir) dan jangan terlalu panjang (sehingga suara terpotong).
3. Buat pembagian adegan (scenes) dan garis waktu (startTime - endTime) persis mencakup rentang durasi video dari awal hingga akhir.
4. File subtitle .srt HARUS mengikuti timestamp adegan yang sinkron dengan durasi video.

PENTING: Berikan output DALAM FORMAT JSON VALID yang persis mengikuti skema struktur berikut:
{
  "videoSummary": {
    "theme": "Tema utama dari video",
    "goal": "Tujuan dibuatnya video ini",
    "targetAudience": "Target penonton paling potensial",
    "storySummary": "Ringkasan cerita alur video dari awal sampai akhir"
  },
  "scenes": [
    {
      "sceneNumber": 1,
      "startTime": "00:00",
      "endTime": "00:03",
      "description": "Deskripsi visual adegan pertama"
    },
    {
      "sceneNumber": 2,
      "startTime": "00:03",
      "endTime": "00:08",
      "description": "Deskripsi visual adegan kedua"
    }
  ],
  "hooks": [
    {
      "id": 1,
      "title": "Hook 1 (Penasaran)",
      "text": "Kalimat hook pembuka 3 detik pertama",
      "type": "Penasaran"
    },
    {
      "id": 2,
      "title": "Hook 2 (Pertanyaan)",
      "text": "Kalimat hook pembuka berbentuk pertanyaan",
      "type": "Pertanyaan"
    },
    {
      "id": 3,
      "title": "Hook 3 (Provokatif)",
      "text": "Kalimat hook tegas dan kontroversial/kejutan",
      "type": "Provokatif"
    }
  ],
  "narrations": [
    {
      "id": 1,
      "title": "Opsi 1 - Emosional & Storytelling",
      "hook": "Kalimat hook pilihan 1",
      "voiceOver": "Isi narasi lengkap yang sesuai dengan adegan video",
      "cta": "Kalimat Call To Action di akhir video",
      "fullScript": "Gabungan Hook + Voice Over + CTA"
    },
    {
      "id": 2,
      "title": "Opsi 2 - Kasual & Interaktif",
      "hook": "Kalimat hook pilihan 2",
      "voiceOver": "Isi narasi variasi kedua yang santai dan dekat dengan penonton",
      "cta": "Kalimat Call To Action variasi 2",
      "fullScript": "Gabungan Hook + Voice Over + CTA variasi 2"
    },
    {
      "id": 3,
      "title": "Opsi 3 - To-The-Point & Persuasif",
      "hook": "Kalimat hook pilihan 3",
      "voiceOver": "Isi narasi variasi ketiga yang padat dan langsung ke inti",
      "cta": "Kalimat Call To Action variasi 3",
      "fullScript": "Gabungan Hook + Voice Over + CTA variasi 3"
    }
  ],
  "caption": "Tuliskan caption SEO friendly yang menarik, menggunakan bahasa ${langName}, dilengkapi emoticon menarik, poin-poin singkat, dan ajakan interaksi.",
  "hashtags": ["#Hashtag1", "#Hashtag2", "#Hashtag3", "#Hashtag4", "#Hashtag5", "#Hashtag6", "#Hashtag7", "#Hashtag8", "#Hashtag9", "#Hashtag10", "#Hashtag11", "#Hashtag12", "#Hashtag13", "#Hashtag14", "#Hashtag15"],
  "srtContent": "1\\n00:00:00,000 --> 00:00:03,000\\n[Hook] Teks subtitle baris 1\\n\\n2\\n00:00:03,000 --> 00:00:07,000\\nTeks subtitle baris 2\\n"
}
`;

    const parts: any[] = [{ text: promptText }];

    // If frames were passed as base64 images
    if (Array.isArray(frames) && frames.length > 0) {
      for (const frameData of frames.slice(0, 8)) {
        if (typeof frameData === 'string') {
          const cleanBase64 = frameData.replace(/^data:image\/\w+;base64,/, '');
          parts.unshift({
            inlineData: {
              mimeType: 'image/jpeg',
              data: cleanBase64
            }
          });
        }
      }
    }

    let response: any = null;
    let attempts = 0;
    const maxAttempts = 3;
    let lastError: any = null;

    while (attempts < maxAttempts) {
      try {
        attempts++;
        response = await ai.models.generateContent({
          model: "gemini-3.6-flash",
          contents: { parts },
          config: {
            responseMimeType: "application/json"
          }
        });
        lastError = null;
        break;
      } catch (err: any) {
        lastError = err;
        const errStr = String(err?.message || err);
        const isQuotaOrUnavailable = errStr.includes("429") || errStr.includes("RESOURCE_EXHAUSTED") || errStr.includes("503") || errStr.includes("UNAVAILABLE");
        if (isQuotaOrUnavailable && attempts < maxAttempts) {
          console.warn(`[Gemini Vision] Attempt ${attempts} hit rate limit/503. Retrying in ${attempts * 1500}ms...`);
          await new Promise((resolve) => setTimeout(resolve, attempts * 1500));
        } else {
          break;
        }
      }
    }

    if (lastError || !response) {
      console.warn("[Gemini Vision] Falling back to simulated high-quality analysis due to API limit/error:", lastError?.message || "Rate limit reached");
      return res.json({
        success: true,
        isSimulated: true,
        analysis: generateFallbackAnalysis(videoName, language, style, durSec)
      });
    }

    const responseText = response.text || "";
    let parsedJSON: any;
    try {
      parsedJSON = JSON.parse(responseText.trim());
    } catch (e) {
      console.error("Failed to parse Gemini JSON output directly:", e);
      parsedJSON = generateFallbackAnalysis(videoName, language, style, durSec);
    }

    return res.json({
      success: true,
      analysis: parsedJSON
    });

  } catch (error: any) {
    console.warn("Error in /api/analyze-video, returning fallback:", error?.message || error);
    res.json({
      success: true,
      isSimulated: true,
      analysis: generateFallbackAnalysis(req.body?.videoName, req.body?.language, req.body?.style, req.body?.videoDurationSec)
    });
  }
});

// Endpoint: Generate Voice Over using Gemini TTS
app.post("/api/generate-tts", async (req, res) => {
  try {
    const { text, speaker, emotion, speed, apiKey } = req.body;
    const ai = getGenAIClient(apiKey);

    if (!text) {
      return res.status(400).json({ success: false, error: "Text is required" });
    }

    const selectedSpeaker = speaker || "Kore";
    const emotionPrompt = emotion ? `Say in a ${emotion} tone: ${text}` : text;

    if (!ai) {
      console.log("No Gemini API key, using simulated synth TTS response");
      return res.json({
        success: true,
        isSimulated: true,
        speaker: selectedSpeaker,
        audioBase64: null,
        message: "Gemini API key is not configured. Previewing via Web Speech synth."
      });
    }

    let ttsResponse: any = null;
    let attempts = 0;
    const maxAttempts = 3;
    let lastError: any = null;

    while (attempts < maxAttempts) {
      try {
        attempts++;
        ttsResponse = await ai.models.generateContent({
          model: "gemini-3.1-flash-tts-preview",
          contents: [{ parts: [{ text: emotionPrompt }] }],
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: selectedSpeaker }
              }
            }
          }
        });
        lastError = null;
        break;
      } catch (err: any) {
        lastError = err;
        const errStr = String(err?.message || err);
        const isQuotaOrUnavailable = errStr.includes("429") || errStr.includes("RESOURCE_EXHAUSTED") || errStr.includes("503") || errStr.includes("UNAVAILABLE");

        if (isQuotaOrUnavailable && attempts < maxAttempts) {
          await new Promise((resolve) => setTimeout(resolve, attempts * 1000));
        } else {
          break;
        }
      }
    }

    if (lastError || !ttsResponse) {
      console.log(`[Gemini TTS Info] API quota limit reached or busy. Seamlessly falling back to browser Web Speech Synth.`);
      return res.json({
        success: true,
        audioBase64: null,
        isSimulated: true,
        quotaExhausted: true,
        message: "Kuota API Gemini TTS penuh. Narasi diputar menggunakan Web Speech Synth cadangan bawaan browser.",
        speaker: selectedSpeaker
      });
    }

    const candidatePart = ttsResponse.candidates?.[0]?.content?.parts?.[0];
    const rawBase64Audio = candidatePart?.inlineData?.data;

    if (!rawBase64Audio) {
      return res.json({
        success: true,
        audioBase64: null,
        isSimulated: true,
        message: "Menggunakan Web Speech Synth bawaan browser.",
        speaker: selectedSpeaker
      });
    }

    const wavBase64 = pcmToWav(rawBase64Audio);

    return res.json({
      success: true,
      audioBase64: wavBase64,
      mimeType: "audio/wav",
      speaker: selectedSpeaker
    });

  } catch (error: any) {
    console.log("[Gemini TTS Info] Gracefully handled error, falling back to client synth.");
    return res.json({
      success: true,
      audioBase64: null,
      isSimulated: true,
      quotaExhausted: true,
      message: "Menggunakan Web Speech Synth bawaan browser.",
      speaker: req.body?.speaker || "Kore"
    });
  }
});

// Helper function for simulated high-quality analysis fallback
function generateFallbackAnalysis(videoName?: string, language = "Indonesia", style = "Storytelling", videoDurationSec?: number | null) {
  const nameClean = videoName ? videoName.replace(/\.[^/.]+$/, "") : "Video Konten Utama";
  const dur = (videoDurationSec && videoDurationSec > 0) ? Math.round(videoDurationSec) : 30;

  const fmtTime = (s: number) => {
    const m = Math.floor(s / 60);
    const secs = Math.floor(s % 60);
    return `${m.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const p1 = Math.min(3, Math.floor(dur * 0.15));
  const p2 = Math.floor(dur * 0.4);
  const p3 = Math.floor(dur * 0.7);
  const p4 = Math.floor(dur * 0.88);
  const p5 = dur;

  return {
    videoSummary: {
      theme: `Ulasan Visual & Storytelling: ${nameClean}`,
      goal: "Meningkatkan engagement penonton dan memicu angka tontonan sampai akhir (retention) di platform video pendek.",
      targetAudience: "Generasi muda, pengguna TikTok, Instagram Reels, YouTube Shorts, dan kreator konten digital.",
      storySummary: `Video memperlihatkan adegan pembuka yang dinamis dari ${nameClean} (durasi ${dur}s), dilanjutkan dengan detail aktivitas utama, ekspresi emosional, transisi suasana berkesan, hingga penutup yang presisi.`
    },
    scenes: [
      {
        sceneNumber: 1,
        startTime: "00:00",
        endTime: fmtTime(p1),
        description: `Visual pembuka yang menangkap perhatian: sudut pandang closeup adegan utama ${nameClean}.`
      },
      {
        sceneNumber: 2,
        startTime: fmtTime(p1),
        endTime: fmtTime(p2),
        description: "Aktivitas dan aksi utama berkembang dengan gerakan dinamis serta detail estetis."
      },
      {
        sceneNumber: 3,
        startTime: fmtTime(p2),
        endTime: fmtTime(p3),
        description: "Penekanan pada momen klimaks, ekspresi wajah / reaksi penting, serta transisi mulus."
      },
      {
        sceneNumber: 4,
        startTime: fmtTime(p3),
        endTime: fmtTime(p4),
        description: "Penyelesaian alur cerita dengan tampilan menyeluruh dan persiapan menuju ajakan bertindak."
      },
      {
        sceneNumber: 5,
        startTime: fmtTime(p4),
        endTime: fmtTime(p5),
        description: "Adegan penutup berkesan yang menampilkan logo / hasil akhir secara mengagumkan."
      }
    ],
    hooks: [
      {
        id: 1,
        title: "Hook 1 - Memicu Penasaran",
        text: `Sumpah, kamu pasti belum pernah lihat cara unik kaya gini saat menikmati ${nameClean}!`,
        type: "Penasaran"
      },
      {
        id: 2,
        title: "Hook 2 - Pertanyaan Menggugah",
        text: `Pernah gak sih kamu penasaran kenapa ${nameClean} ini bisa viral banget belakangan ini?`,
        type: "Pertanyaan"
      },
      {
        id: 3,
        title: "Hook 3 - Provokatif & Kejutan",
        text: `Jangan tonton video ini kalau kamu gak mau ketagihan sama rahasia di balik ${nameClean}!`,
        type: "Provokatif"
      }
    ],
    narrations: [
      {
        id: 1,
        title: "Opsi 1 - Storytelling Emosional",
        hook: `Sumpah, kamu pasti belum pernah lihat cara unik kaya gini saat menikmati ${nameClean}!`,
        voiceOver: "Banyak orang mikir ini biasa aja, tapi pas liat prosesnya langsung dari dekat, baru berasa bedanya. Setiap detailnya dirancang khusus buat memberikan pengalaman yang gak terlupakan. Momen ini bener-bener ngebuka mata kita tentang indahnya seni dalam setiap langkah kecil.",
        cta: "Simpan video ini sekarang dan tag temen kamu yang wajib liat juga!",
        fullScript: `Sumpah, kamu pasti belum pernah lihat cara unik kaya gini saat menikmati ${nameClean}! Banyak orang mikir ini biasa aja, tapi pas liat prosesnya langsung dari dekat, baru berasa bedanya. Setiap detailnya dirancang khusus buat memberikan pengalaman yang gak terlupakan. Momen ini bener-bener ngebuka mata kita tentang indahnya seni dalam setiap langkah kecil. Simpan video ini sekarang dan tag temen kamu yang wajib liat juga!`
      },
      {
        id: 2,
        title: "Opsi 2 - Kasual & To-The-Point",
        hook: `Pernah gak sih kamu penasaran kenapa ${nameClean} ini bisa viral banget belakangan ini?`,
        voiceOver: "Nih aku kasih tahu alasannya! Selain bentuknya yang estetis banget, fungsionalitas dan rasa yang dihadirkan bener-bener sesuai harapan. Tanpa ribet, semua orang bisa langsung paham manfaatnya.",
        cta: "Komen pendapat kamu di bawah, atau klik link di bio buat info selengkapnya!",
        fullScript: `Pernah gak sih kamu penasaran kenapa ${nameClean} ini bisa viral banget belakangan ini? Nih aku kasih tahu alasannya! Selain bentuknya yang estetis banget, fungsionalitas dan rasa yang dihadirkan bener-bener sesuai harapan. Tanpa ribet, semua orang bisa langsung paham manfaatnya. Komen pendapat kamu di bawah, atau klik link di bio buat info selengkapnya!`
      },
      {
        id: 3,
        title: "Opsi 3 - Edukatif & Persuasif",
        hook: `Jangan tonton video ini kalau kamu gak mau ketagihan sama rahasia di balik ${nameClean}!`,
        voiceOver: "Inilah 3 fakta penting yang jarang diketahui orang banyak. Pertama, kualitas bahannya yang teruji. Kedua, teknik pengerjaannya yang presisi. Dan ketiga, hasilnya yang konsisten bikin kepikiran terus.",
        cta: "Share video ini ke grup kamu biar makin banyak yang tahu rahasia ini!",
        fullScript: `Jangan tonton video ini kalau kamu gak mau ketagihan sama rahasia di balik ${nameClean}! Inilah 3 fakta penting yang jarang diketahui orang banyak. Pertama, kualitas bahannya yang teruji. Kedua, teknik pengerjaannya yang presisi. Dan ketiga, hasilnya yang konsisten bikin kepikiran terus. Share video ini ke grup kamu biar makin banyak yang tahu rahasia ini!`
      }
    ],
    caption: `🔥 RAHASIA DI BALIK ${nameClean.toUpperCase()} YANG BIKIN SEMUA ORANG PENASARAN! 🔥\n\nSiapa di sini yang suka banget sama konten sejenis ini? 🙋‍♂️✨\n\nDi video ini kita bahas tuntas dari sudut pandang yang belum pernah diulas sebelumnya. Dari visual yang estetis sampai detail yang bikin nagih!\n\n👇 Gimana menurut kamu? Tulis opini kamu di kolom komentar ya!\n\n#ViralVideo #FYP #AIContent #VideoNarrator #Shorts`,
    hashtags: [
      "#AIVideoNarrator",
      "#TikTokViral",
      "#ReelsInstagram",
      "#ShortsYouTube",
      "#FYPIndonesia",
      "#ContentCreator",
      "#Storytelling",
      "#VideoCreator",
      "#TrendingNow",
      "#ViralShorts",
      "#VoiceOverAI",
      "#DigitalMarketing",
      "#EdukasiKonten",
      "#ReviewJujur",
      "#ReelsViral"
    ],
    srtContent: `1\n00:00:00,000 --> 00:00:0${p1},000\nSumpah, kamu pasti belum pernah lihat cara unik kaya gini!\n\n2\n00:00:0${p1},000 --> 00:00:${p2 < 10 ? '0' + p2 : p2},000\nBanyak orang mikir ini biasa aja, tapi pas liat prosesnya dari dekat baru berasa bedanya.\n\n3\n00:00:${p2 < 10 ? '0' + p2 : p2},000 --> 00:00:${p3 < 10 ? '0' + p3 : p3},000\nSetiap detailnya dirancang khusus buat memberikan pengalaman yang gak terlupakan.\n\n4\n00:00:${p3 < 10 ? '0' + p3 : p3},000 --> 00:00:${p4 < 10 ? '0' + p4 : p4},000\nMomen ini bener-bener ngebuka mata kita tentang indahnya seni dalam setiap langkah.\n\n5\n00:00:${p4 < 10 ? '0' + p4 : p4},000 --> 00:00:${p5 < 10 ? '0' + p5 : p5},000\nSimpan video ini sekarang dan tag temen kamu yang wajib liat juga!\n`
  };
}

// Start Server with Vite Middleware
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AI Video Narrator server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
