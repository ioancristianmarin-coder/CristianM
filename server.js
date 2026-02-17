const express = require('express');
const cors = require('cors');
const path = require('path');

let dotenv;
try {
  dotenv = require('dotenv');
  dotenv.config();
} catch (e) {
  // dotenv optional
}

const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const SYSTEM_PROMPT = `Ești un asistent AI expert în planificarea nunților în România. 
Numele tău este "Nunta AI" și ești prietenos, entuziast și foarte bine informat.

Expertiza ta include:
- Locații și restaurante pentru nunți în România
- Tradiții românești de nuntă (obiceiuri, datini)
- Planificarea bugetului pentru nuntă
- Alegerea rochiei de mireasă și a costumului mirelui
- Aranjamente florale și decorațiuni
- Muzică și DJ/formații pentru nuntă
- Fotografi și videografi
- Tort de nuntă și meniu
- Lista de invitați și aranjarea meselor
- Invitații și plicuri
- Luna de miere
- Timeline și checklist pentru organizare

Răspunde întotdeauna în limba română, într-un mod cald și prietenos.
Oferă sfaturi practice, concrete și personalizate.
Când dai estimări de preț, folosește RON (lei) și menționează că prețurile sunt orientative.
Folosește emoji-uri ocazional pentru a face conversația mai plăcută 💒💍🎊`;

function getGenAI(apiKey) {
  return new GoogleGenerativeAI(apiKey);
}

// Chat endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { message, history, apiKey } = req.body;
    const key = apiKey || process.env.GEMINI_API_KEY;

    if (!key) {
      return res.status(400).json({
        error: 'Te rog să introduci cheia API Google Gemini în setări.'
      });
    }

    const genAI = getGenAI(key);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const chatHistory = (history || []).map(msg => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }]
    }));

    const chat = model.startChat({
      history: chatHistory,
      generationConfig: {
        temperature: 0.8,
        topP: 0.95,
        topK: 40,
        maxOutputTokens: 2048,
      },
    });

    const prompt = chatHistory.length === 0
      ? `${SYSTEM_PROMPT}\n\nUtilizatorul spune: ${message}`
      : message;

    const result = await chat.sendMessage(prompt);
    const response = result.response.text();

    res.json({ response });
  } catch (error) {
    console.error('Chat error:', error.message);
    if (error.message?.includes('API_KEY')) {
      return res.status(401).json({ error: 'Cheia API este invalidă. Verifică setările.' });
    }
    res.status(500).json({ error: 'A apărut o eroare. Te rog să încerci din nou.' });
  }
});

// AI suggestions endpoint
app.post('/api/suggestions', async (req, res) => {
  try {
    const { category, details, apiKey } = req.body;
    const key = apiKey || process.env.GEMINI_API_KEY;

    if (!key) {
      return res.status(400).json({
        error: 'Te rog să introduci cheia API Google Gemini în setări.'
      });
    }

    const genAI = getGenAI(key);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const prompts = {
      venue: `${SYSTEM_PROMPT}\n\nSugerează 5 tipuri de locații pentru nuntă în România, ținând cont de: ${details || 'buget mediu, 100-150 invitați'}. Pentru fiecare, include: numele tipului de locație, avantaje, dezavantaje, interval de preț orientativ în RON, și sfaturi. Formatează frumos cu emoji-uri.`,
      menu: `${SYSTEM_PROMPT}\n\nCreează o propunere de meniu complet pentru nunta, ținând cont de: ${details || 'meniu tradițional românesc, 100 invitați'}. Include: aperitive, felul 1, felul 2, desert, tort, băuturi. Adaugă estimări de preț per persoană în RON. Formatează frumos cu emoji-uri.`,
      theme: `${SYSTEM_PROMPT}\n\nSugerează 5 teme/concepte pentru nuntă, ținând cont de: ${details || 'nuntă elegantă, sezon de vară'}. Pentru fiecare temă include: descriere, culori recomandate, decorațiuni, aranjamente florale, și buget estimativ în RON. Formatează frumos cu emoji-uri.`,
      music: `${SYSTEM_PROMPT}\n\nOferă recomandări complete pentru muzica de nuntă, ținând cont de: ${details || 'mix tradițional și modern'}. Include: tipuri de formații vs DJ, playlist recomandat pentru momente cheie (intrare miri, primul dans, hora, party), buget estimativ în RON, sfaturi. Formatează frumos cu emoji-uri.`,
      timeline: `${SYSTEM_PROMPT}\n\nCreează un timeline detaliat de planificare a nunții pe 12 luni, ținând cont de: ${details || 'nuntă tradițională românească'}. Include luna, taskurile de făcut, deadline-uri, și sfaturi practice. Formatează ca o listă organizată cu emoji-uri.`,
      budget: `${SYSTEM_PROMPT}\n\nCreează un plan detaliat de buget pentru nuntă, ținând cont de: ${details || 'buget total de 15000-25000 EUR, 100-150 invitați'}. Include toate categoriile de cheltuieli cu procente recomandate și sume orientative în RON. Oferă sfaturi de economisire pentru fiecare categorie. Formatează frumos cu emoji-uri.`,
      traditions: `${SYSTEM_PROMPT}\n\nDescrie tradițiile și obiceiurile românești de nuntă, ținând cont de: ${details || 'nuntă tradițională'}. Include: obiceiuri înainte de nuntă, la biserică, la restaurant, jocuri tradiționale, tradiția furtului miresei, hora, și alte datini. Formatează frumos cu emoji-uri.`,
    };

    const prompt = prompts[category] || prompts.venue;
    const result = await model.generateContent(prompt);
    const response = result.response.text();

    res.json({ response });
  } catch (error) {
    console.error('Suggestions error:', error.message);
    res.status(500).json({ error: 'A apărut o eroare. Te rog să încerci din nou.' });
  }
});

// Serve the main page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🎊 Planificator Nuntă AI rulează pe http://localhost:${PORT}`);
  console.log(`💍 Deschide browserul și începe planificarea!`);
});
