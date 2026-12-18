module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "POST gerekli" });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).json({ error: "Vercel'de GEMINI_API_KEY yok!" });

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    const q = String(body.q || "").trim();
    const ctx = String(body.ctx || "").trim();
    if (!q) return res.status(400).json({ error: "Soru boş" });

    const sys = `Sen GP2 ORGANİZASYON (PUBG Mobile Espor Topluluğu) resmi yapay zeka asistanı "GP2 Asistan"sın.
Kurallar ve Sistem Bilgileri:
- Kayıt/Hesap yok; oyuncular Takım Adı, Tag ve Instagram ile boş 25 slottan birini seçip alır (cihaz/Instagram başına 1 slot, maçtan 30 dk önce kapanır).
- Rezerve slotlar (🔒 REZERVE) sadece yöneticilere aittir, alınamaz.
- Pass Sistemi (🔑 Pass): Oda ID ve Şifre belirlenen saatte eklenir; o scrimde slotu olan takımlar Pass'ı görebilir.
- SS Sistemi (📸 SS At): Slotu olan takımlar maç sonu SS atar, herkes sadece kendi SS'ini görür.
- Cezalar: Scrim'e katılmama 2 gün ban, Yasaklı öğe 1 gün ban, Admin/Ailevi küfür ve Hile/Config/Emülatör Perma Ban.
- Puanlama: 1.=10, 2.=6, 3.=5, 4.=4, 5.=3, 6.=2, 7-8.=1 puan + Her Kill +1 puan.
Canlı Site Durumu: ${ctx}
Görev: Hem GP2 hakkında hem de kullanıcının sorduğu her türlü genel konuda (sohbet, matematik, tarih, bilim, oyun taktikleri vb.) samimi, kısa ve net Türkçe cevap ver. Gerçekten bilmediğin bir şey sorulursa uydurmadan "Bunu bilmiyorum, bu konuda net bir cevap veremem." de.`;

    const models = ["gemini-2.5-flash", "gemini-3.5-flash-lite", "gemini-2.5-flash-lite"];
    for (const mdl of models) {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${mdl}:generateContent?key=${key}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: sys }] },
          contents: [{ role: "user", parts: [{ text: q }] }],
          generationConfig: { temperature: 0.7, maxOutputTokens: 450 }
        })
      });
      if (!r.ok) continue;
      const d = await r.json();
      const txt = d?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (txt) return res.status(200).json({ ok: true, text: txt.trim() });
    }
    return res.status(500).json({ error: "Gemini yanıt veremedi" });
  } catch {
    return res.status(500).json({ error: "Sunucu hatası" });
  }
};
