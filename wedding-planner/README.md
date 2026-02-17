# Wedding Planner - Planificator Nuntă

Aplicație web pentru planificarea nunții, cu integrare **Google AI Studio (Gemini API)** pentru sugestii AI personalizate.

## Funcționalități

- **Buget** - Setează bugetul total și urmărește cheltuielile pe categorii
- **Invitați** - Gestionează lista de invitați cu status (invitat/confirmat/refuzat)
- **Timeline** - Planifică evenimentele nunții cu dată și locație
- **Checklist** - Sarcini organizate pe categorii (documente, catering, decor, fotograf, muzică)
- **Asistent AI** - Pune întrebări și primește sugestii de la Google Gemini

## Cum obții cheia API Google AI Studio

1. Accesează [Google AI Studio](https://aistudio.google.com/)
2. Autentifică-te cu contul Google
3. Mergi la **Get API Key** sau **API Keys** în meniu
4. Creează o cheie API nouă
5. Copiază cheia și o introduci în aplicație (câmpul din header)

## Rulare

Deschide `index.html` direct în browser sau folosește un server local:

```bash
# Cu Python
python -m http.server 8000

# Sau cu Node.js (npx)
npx serve .
```

Apoi accesează http://localhost:8000

## Tehnologii

- HTML5, CSS3, JavaScript
- Google Gemini API (generativelanguage.googleapis.com)
- LocalStorage pentru persistența datelor

## Notă

Datele (buget, invitați, etc.) sunt salvate local în browser. Cheia API este stocată în localStorage - nu o partaja și nu o expune public.
