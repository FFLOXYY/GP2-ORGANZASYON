module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "POST gerekli" });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).json({ error: "Vercel'de GEMINI_API_KEY ayarlı değil!" });

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    const m = String(body.img || "").match(/^data:(image\/\w+);base64,(.+)$/);
    if (!m) return res.status(400).json({ error: "Geçersiz görsel" });

    const prompt = `Bu bir PUBG Mobile maç sonu ekran görüntüsüdür (SS). Takımın sıralamasını (ör. #1/25 ise 1, #4/24 ise 4, Çorba Parası/Winner ise 1) ve takımdaki tüm oyuncuların TOPLAM kill (öldürme/eleme) sayısını bul. Sadece şu JSON formatında yanıt ver: {"rank": sayi, "kills": sayi}`;
    const models = ["gemini-2.5-flash", "gemini-3.5-flash-lite", "gemini-2.5-flash-lite"];

    for (const mdl of models) {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${mdl}:generateContent?key=${key}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }, { inlineData: { mimeType: m[1], data: m[2] } }] }],
          generationConfig: { temperature: 0.1 }
        })
      });
      if (!r.ok) continue;
      const d = await r.json();
      const raw = (d?.candidates?.[0]?.content?.parts?.[0]?.text || "").replace(/```json|```/g, "").trim();
      const jm = raw.match(/\{[\s\S]*\}/);
      if (jm) {
        const parsed = JSON.parse(jm[0]);
        return res.status(200).json({ ok: true, rank: Number(parsed.rank) || 1, kills: Number(parsed.kills) || 0 });
      }
    }
    return res.status(500).json({ error: "Gemini yanıt vermedi" });
  } catch (e) {
    return res.status(500).json({ error: "Okuma hatası" });
  }
};
