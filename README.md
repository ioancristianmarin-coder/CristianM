# Wedding Planner AI (Google AI Studio)

Aplicatie web simpla pentru planificarea nuntii, cu generare automata de plan folosind **Gemini API** din **Google AI Studio**.

## Ce face aplicatia

- Colecteaza detalii despre nunta (data, locatie, buget, stil, prioritati)
- Trimite datele catre Gemini API
- Genereaza automat:
  - timeline lunar pana la nunta
  - buget pe categorii
  - checklist pe etape
  - programul zilei
  - idei creative + plan de backup

## Cerinte

- Node.js 18+ (sau versiune mai noua)
- API key din Google AI Studio

## Setup rapid

1. Instaleaza dependentele:

```bash
npm install
```

2. Creeaza fisierul `.env` din `.env.example`:

```bash
cp .env.example .env
```

3. Pune cheia ta in `.env`:

```env
GEMINI_API_KEY=cheia_ta_google_ai_studio
```

4. Porneste aplicatia:

```bash
npm start
```

5. Deschide in browser:

```text
http://localhost:3000
```

## Scripturi disponibile

- `npm start` - porneste serverul Express
- `npm run dev` - porneste cu restart automat la modificari

## Structura proiect

```text
.
├── public/
│   ├── app.js
│   ├── index.html
│   └── styles.css
├── .env.example
├── server.js
└── package.json
```
