# PrepAI - Assistant d'entretien

PrepAI est une application web pour preparer des entretiens d'embauche avec l'aide d'un coach IA. Elle genere des questions personnalisees depuis une fiche de poste, permet de repondre a une session complete, puis fournit une evaluation detaillee avec des conseils d'amelioration.

## Stack

- Frontend: Vue 3, Vite, Pinia, Vue Router
- Backend: Node.js, Express
- IA: Groq SDK avec le modele `llama-3.3-70b-versatile`

## Fonctionnalites

- Generation de 15 questions d'entretien depuis une description de poste
- Questions classiques, comportementales et techniques
- Questions ouvertes et quiz a choix multiples
- Session d'entretien avec navigation entre les questions
- Evaluation finale avec note sur 10, corrections et feedback
- Chat de coaching apres la session

## Prerequis

- Node.js 20 ou plus recent recommande
- Une cle API Groq depuis https://console.groq.com

## Installation

Clonez le projet, puis installez les dependances du backend et du frontend.

```bash
cd backend
npm install
cp .env.example .env
```

Ajoutez votre cle Groq dans `backend/.env`.

```env
GROQ_API_KEY=gsk_votre_cle_ici
PORT=3001
```

Installez ensuite le frontend.

```bash
cd ../frontend
npm install
```

## Lancement

Dans un premier terminal, lancez le backend.

```bash
cd backend
npm run dev
```

Dans un second terminal, lancez le frontend.

```bash
cd frontend
npm run dev
```

L'application est disponible sur http://localhost:5173.

## Scripts

Backend:

```bash
npm start
npm run dev
```

Frontend:

```bash
npm run dev
npm run build
npm run preview
```

## Structure

```text
prepai-interview/
|-- backend/
|   |-- server.js
|   |-- package.json
|   |-- package-lock.json
|   |-- .env.example
|-- frontend/
|   |-- src/
|   |   |-- views/
|   |   |-- stores/
|   |   |-- router/
|   |-- index.html
|   |-- vite.config.js
|   |-- package.json
|   |-- package-lock.json
|-- README.md
|-- .gitignore
```

## API

| Methode | Route | Description |
| --- | --- | --- |
| POST | `/api/generate-questions` | Genere les questions depuis une fiche de poste |
| POST | `/api/evaluate-session` | Evalue les reponses d'une session |
| POST | `/api/chat` | Envoie un message au coach IA |
