module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "POST gerekli" });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).json({ error: "Vercel'de GEMINI_API_KEY ayarlı değil!" });

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    const m = String(body.img || "").match(/^data:(image\/\w+);base64,(.+)$/);
    if (!m) return res.status(400).json({ error: "Geçersiz görsel" });

    const prompt = `Bu görüntüyü bir PUBG Mobile maç sonu ekran görüntüsü (SS) olarak incele:
1) Sıralamayı (#1/25 -> 1) ve takımın TOPLAM kill sayısını bul.
2) Emülatör belirtisi (WASD tuşları, Gameloop/BlueStacks barı, PC simgesi) var mı?
3) Sahte/Montaj kontrolü: Gerçek bir PUBG Mobile maç sonu skoru mu, yoksa yazılar/rakamlar üstüne sonradan yazılmış montaj veya alakasız bir fotoğraf mı?
4) Ekranda görünen oyuncu nicklerini ve varsa harita/saat/tarih bilgisini yaz.
Sadece JSON döndür: {"rank":sayi,"kills":sayi,"emu":true/false,"emuNote":"kisa","fake":true/false,"fakeNote":"kisa","players":"isimler","mapInfo":"harita/tarih"}`;

    for (const mdl of ["gemini-2.5-flash", "gemini-3.5-flash-lite", "gemini-2.5-flash-lite"]) {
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
        const p = JSON.parse(jm[0]);
        return res.status(200).json({
          ok: true, rank: Number(p.rank) || 1, kills: Number(p.kills) || 0,
          emu: !!p.emu, emuNote: String(p.emuNote || "Mobil"),
          fake: !!p.fake, fakeNote: String(p.fakeNote || "Doğal SS"),
          players: String(p.players || "-"), mapInfo: String(p.mapInfo || "-")
        });
      }
    }
    return res.status(500).json({ error: "Gemini yanıt vermedi" });
  } catch {
    return res.status(500).json({ error: "Okuma hatası" });
  }
};
