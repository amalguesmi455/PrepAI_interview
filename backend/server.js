import express from 'express';
import cors from 'cors';
import Groq from 'groq-sdk';
import process from 'node:process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envPath = path.join(__dirname, '.env');

if (existsSync(envPath)) {
  process.loadEnvFile(envPath);
}

const app = express();
app.use(cors());
app.use(express.json());

if (!process.env.GROQ_API_KEY?.trim()) {
  throw new Error(`Missing GROQ_API_KEY. Add it to ${envPath} or your shell environment.`);
}

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const MODEL = 'llama-3.3-70b-versatile';
const PORT = Number(process.env.PORT) || 3001;

// Generate questions from job description
app.post('/api/generate-questions', async (req, res) => {
  const { jobDescription } = req.body;
  if (!jobDescription) return res.status(400).json({ error: 'jobDescription requis' });

  const prompt = `Tu es un recruteur RH expert. A partir de cette description de poste, genere exactement 15 questions d'entretien structurees.

DESCRIPTION DU POSTE:
${jobDescription}

INSTRUCTIONS STRICTES:
- Reponds UNIQUEMENT avec du JSON valide, sans markdown ni backticks
- Structure exacte requise: un tableau JSON de 15 objets question
- Chaque objet doit avoir exactement ces champs:
  {
    "id": number,
    "category": "classique" | "comportementale" | "technique",
    "level": "facile" | "moyen" | "difficile",
    "type": "ouverte" | "quiz",
    "question": string,
    "options": array (4 strings si quiz, [] si ouverte),
    "correctOption": number | null (index 0-3 si quiz, null si ouverte),
    "expectedAnswer": string (reponse concise en 2-3 phrases max),
    "tips": string (conseil en 1 phrase)
  }

REPARTITION REQUISE (15 questions):
- 5 questions classiques (presentation, motivations, parcours, forces/faiblesses, projet futur)
- 5 questions comportementales/situationnelles (STAR method, soft skills)
- 5 questions techniques (adaptees au poste: concepts, design patterns, problem solving)

NIVEAUX: 5 faciles (id 1-5), 5 moyens (id 6-10), 5 difficiles (id 11-15)
TYPES: au moins 4 quiz parmi les 15

Commence directement par [ et termine par ]`;

  try {
    const completion = await groq.chat.completions.create({
      model: MODEL,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 4000,
    });

    const raw = completion.choices[0].message.content.trim();
    const clean = raw.replace(/^```json\n?/i, '').replace(/^```\n?/i, '').replace(/\n?```$/i, '').trim();
    const questions = JSON.parse(clean);
    res.json({ questions });
  } catch (err) {
    console.error('generate-questions error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Evaluate a completed session
app.post('/api/evaluate-session', async (req, res) => {
  const { questions, answers } = req.body;
  if (!questions || !answers) return res.status(400).json({ error: 'questions et answers requis' });

  const sessionData = questions.map((q) => ({
    question: q.question,
    category: q.category,
    level: q.level,
    type: q.type,
    userAnswer: answers[q.id] ?? '(sans reponse)',
    expectedAnswer: q.expectedAnswer,
    correctOption: q.correctOption,
    options: q.options,
  }));

  const prompt = `Tu es un jury d'entretien expert. Evalue cette session d'entretien et reponds UNIQUEMENT en JSON valide.

SESSION:
${JSON.stringify(sessionData, null, 2)}

INSTRUCTIONS:
- Reponds UNIQUEMENT avec du JSON valide, sans markdown ni backticks
- Structure exacte:
{
  "score": number (note sur 10, avec decimales possibles ex: 7.5),
  "scoreJustification": string (explication courte de la note),
  "globalFeedback": string (bilan general en 2-3 phrases),
  "strengths": [string] (2-3 points forts identifies),
  "improvements": [string] (2-3 axes d'amelioration),
  "evaluations": [
    {
      "questionId": number,
      "isCorrect": boolean,
      "score": number (0-10 pour cette question),
      "feedback": string (feedback specifique, 1-2 phrases),
      "correction": string (reponse ideale concise)
    }
  ]
}

Pour les quiz: isCorrect = true uniquement si la bonne option a ete choisie.
Pour les ouvertes: evalue la pertinence, completude et clarte.
Commence directement par {`;

  try {
    const completion = await groq.chat.completions.create({
      model: MODEL,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
      max_tokens: 3000,
    });

    const raw = completion.choices[0].message.content.trim();
    const clean = raw.replace(/^```json\n?/i, '').replace(/^```\n?/i, '').replace(/\n?```$/i, '').trim();
    const evaluation = JSON.parse(clean);
    res.json({ evaluation });
  } catch (err) {
    console.error('evaluate-session error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Follow-up chat
app.post('/api/chat', async (req, res) => {
  const { messages, context } = req.body;

  const systemPrompt = `Tu es PrepAI, un coach expert en preparation aux entretiens d'embauche.
Tu aides les candidats a s'ameliorer en leur donnant des conseils precis, des exemples concrets et des corrections bienveillantes.
Contexte du poste: ${context || 'non precise'}
Reponds en francais, de maniere concise et actionnable.`;

  try {
    const completion = await groq.chat.completions.create({
      model: MODEL,
      messages: [{ role: 'system', content: systemPrompt }, ...messages],
      temperature: 0.7,
      max_tokens: 800,
    });

    res.json({ reply: completion.choices[0].message.content });
  } catch (err) {
    console.error('chat error:', err);
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => console.log(`PrepAI Backend running on http://localhost:${PORT}`));
