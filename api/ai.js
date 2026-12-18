module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "POST" });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).json({ error: "API anahtarı yok" });

  try {
    const b = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    const mode = b.mode || "mod";
    let prompt = "";

    if (mode === "mod") {
      prompt = `Türkçe bir oyun sohbet mesajını denetle. Küfür, argo hakaret, ailevi küfür veya adminlere küfür/hakaret var mı? Sadece JSON döndür: {"bad": true/false, "reason": "kisa sebep"}\nMesaj: "${String(b.text || "").slice(0, 220)}"`;
    } else if (mode === "scrim") {
      const now = new Date(Date.now() + 3 * 3600000).toISOString().slice(0, 16);
      prompt = `Şu an Türkiye saati: ${now}. Yönetici talimatından PUBG Mobile scrim/turnuva bilgisi ve havalı Türkçe WhatsApp/Instagram duyuru metni çıkar. Sadece JSON döndür: {"title":"...","map":"...","prize":"...","type":"scrim veya tournament","dateISO":"YYYY-MM-DDTHH:mm:00+03:00","postText":"..."}\nTalimat: "${String(b.text || "")}"`;
    } else if (mode === "recap") {
      prompt = `Aşağıdaki PUBG Mobile turnuva sonuçlarına göre Instagram ve WhatsApp'ta paylaşılacak kısa, heyecanlı, emojili şampiyon tebrik ve MVP özet metni yaz.\nVeri: ${String(b.text || "")}`;
    }

    for (const mdl of ["gemini-2.5-flash", "gemini-3.5-flash-lite", "gemini-2.5-flash-lite"]) {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${mdl}:generateContent?key=${key}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0.3, maxOutputTokens: 450 } })
      });
      if (!r.ok) continue;
      const d = await r.json();
      const raw = (d?.candidates?.[0]?.content?.parts?.[0]?.text || "").trim();
      if (mode === "recap" && raw) return res.status(200).json({ ok: true, text: raw });
      const jm = raw.replace(/```json|```/g, "").match(/\{[\s\S]*\}/);
      if (jm) return res.status(200).json({ ok: true, data: JSON.parse(jm[0]) });
    }
    return res.status(429).json({ error: "Limit veya yanıt yok" });
  } catch {
    return res.status(500).json({ error: "Hata" });
  }
};
