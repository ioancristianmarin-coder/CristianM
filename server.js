const express = require("express");
const path = require("path");
const dotenv = require("dotenv");

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;
const modelName = process.env.GEMINI_MODEL || "gemini-2.0-flash";

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

function normalize(value, fallback = "Nespecificat") {
  if (value === undefined || value === null) {
    return fallback;
  }

  const text = String(value).trim();
  return text.length > 0 ? text : fallback;
}

function buildPrompt(payload) {
  const details = {
    coupleNames: normalize(payload.coupleNames),
    weddingDate: normalize(payload.weddingDate),
    location: normalize(payload.location),
    budget: normalize(payload.budget),
    guestCount: normalize(payload.guestCount),
    style: normalize(payload.style),
    priorities: normalize(payload.priorities),
    mustHave: normalize(payload.mustHave),
    constraints: normalize(payload.constraints),
    language: normalize(payload.language, "romana"),
  };

  return `
Esti un wedding planner senior si trebuie sa creezi un plan complet, practic si realist.
Raspunde in limba: ${details.language}.
Eveniment:
- Cuplu: ${details.coupleNames}
- Data nuntii: ${details.weddingDate}
- Locatie: ${details.location}
- Buget total: ${details.budget}
- Numar estimat invitati: ${details.guestCount}
- Stil preferat: ${details.style}
- Prioritati: ${details.priorities}
- Elemente obligatorii: ${details.mustHave}
- Constrangeri: ${details.constraints}

Genereaza raspunsul in format Markdown, cu sectiuni clare:
1) Rezumat strategic (maxim 8 bullet points)
2) Timeline lunar pana la nunta (de la 12 luni la ziua nuntii)
3) Buget recomandat pe categorii (cu procente)
4) Checklist pe faze (urgente, mediu, final)
5) Program orientativ pentru ziua nuntii
6) 10 idei creative personalizate pentru acest cuplu
7) Riscuri + plan de backup
8) Urmatorii 5 pasi concreti de inceput

Fii specific, actionabil si evita generalitatile.
`.trim();
}

app.post("/api/wedding-plan", async (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error:
        "Lipseste GEMINI_API_KEY. Configureaza cheia in fisierul .env inainte sa folosesti planner-ul AI.",
    });
  }

  try {
    const prompt = buildPrompt(req.body || {});
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      modelName
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.7,
          topP: 0.95,
          maxOutputTokens: 2048,
        },
      }),
    });

    const rawResponse = await response.text();
    let data = {};

    if (rawResponse) {
      try {
        data = JSON.parse(rawResponse);
      } catch (_parseError) {
        data = {};
      }
    }

    if (!response.ok) {
      const remoteMessage =
        data?.error?.message || "A aparut o eroare la apelul Gemini API.";
      return res.status(response.status).json({ error: remoteMessage });
    }

    const plan = (data?.candidates || [])
      .flatMap((candidate) => candidate?.content?.parts || [])
      .map((part) => part?.text || "")
      .join("\n")
      .trim();

    if (!plan) {
      return res.status(502).json({
        error:
          "Gemini API nu a returnat continut util. Incearca din nou cu mai multe detalii.",
      });
    }

    return res.json({
      plan,
      model: modelName,
    });
  } catch (error) {
    return res.status(500).json({
      error:
        "Nu am putut genera planul in acest moment. Verifica reteaua si incearca din nou.",
      details: error.message,
    });
  }
});

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    model: modelName,
  });
});

app.use((req, res) => {
  if (req.path.startsWith("/api/")) {
    return res.status(404).json({ error: "Ruta API inexistenta." });
  }

  return res.sendFile(path.join(__dirname, "public", "index.html"));
});

if (require.main === module) {
  app.listen(port, () => {
    console.log(`Wedding Planner AI ruleaza la http://localhost:${port}`);
  });
}

module.exports = app;
