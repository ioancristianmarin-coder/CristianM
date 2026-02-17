# Planificator Nuntă AI

Un wedding planner inteligent powered by **Google Gemini AI**, creat pentru a te ajuta să organizezi nunta perfectă.

## Funcționalități

### Asistent AI Chat
- Conversație în limba română cu un asistent AI specializat în planificarea nunților
- Sfaturi personalizate despre locații, meniu, decorațiuni, tradiții și multe altele
- Estimări de preț orientative în RON

### Sugestii AI
- **Locații** - Sugestii de locații pentru nuntă
- **Meniu** - Propuneri de meniu complet cu estimări de preț
- **Teme & Decorațiuni** - Concepte și teme creative
- **Muzică** - Recomandări muzicale (formații, DJ, playlist)
- **Timeline** - Plan de organizare pe 12 luni
- **Plan Buget** - Planificare detaliată a bugetului
- **Tradiții** - Obiceiuri românești de nuntă

### Checklist
- Lista completă de taskuri organizate pe timeline (12 luni - ziua nunții)
- Adaugă taskuri personalizate
- Urmărește progresul cu bara de progres
- Datele se salvează automat în browser

### Planificator Buget
- Setează bugetul total
- Adaugă cheltuieli pe categorii
- Vizualizare progres buget
- Categorii: Locație, Îmbrăcăminte, Decorațiuni, Foto/Video, Muzică, Tort, etc.

### Lista Invitaților
- Adaugă invitați cu număr de persoane
- Grupează pe partea mirelui / miresei
- Status: Confirmat / În așteptare / Nu vine
- Filtrare rapidă
- Statistici în timp real

## Instalare și Rulare

### Cerințe
- [Node.js](https://nodejs.org/) (versiunea 18 sau mai nouă)
- Cheie API Google Gemini (gratuită)

### Obține cheia API Gemini

1. Accesează [Google AI Studio](https://aistudio.google.com/apikey)
2. Conectează-te cu contul Google
3. Click pe **"Create API Key"**
4. Copiază cheia generată

### Instalare

```bash
# Clonează repository-ul
git clone <repo-url>
cd planificator-nunta-ai

# Instalează dependențele
npm install

# (Opțional) Creează fișierul .env cu cheia API
cp .env.example .env
# Editează .env și adaugă cheia ta API
```

### Rulare

```bash
npm start
```

Aplicația va fi disponibilă la: **http://localhost:3000**

### Configurare cheie API

Poți configura cheia API în două moduri:
1. **Din aplicație** - Click pe ⚙️ Setări și introdu cheia API
2. **Din fișierul .env** - Adaugă `GEMINI_API_KEY=cheia_ta` în fișierul `.env`

## Tehnologii

- **Backend**: Node.js + Express
- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **AI**: Google Gemini 2.0 Flash (via `@google/generative-ai`)
- **Design**: Responsive, modern, temă de nuntă cu accente aurii

## Autor

**CristianM**

## Licență

MIT
