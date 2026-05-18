<template>
  <div class="home">
    <!-- Hero -->
    <section class="hero fade-up">
      <div class="hero-badge">🎯 IA × Entretien × Groq LLM</div>
      <h1>Préparez votre entretien<br /><span class="accent">comme un pro</span></h1>
      <p class="hero-sub">
        Collez une description de poste, et PrepAI génère un vrai entretien RH —
        questions classiques, comportementales et techniques — puis vous note et vous corrige.
      </p>
    </section>

    <!-- Features row -->
    <div class="features fade-up" style="animation-delay:.1s">
      <div class="feat">
        <span class="feat-icon">🧠</span>
        <div>
          <strong>15 questions IA</strong>
          <p>Classiques · Comportementales · Techniques</p>
        </div>
      </div>
      <div class="feat">
        <span class="feat-icon">📊</span>
        <div>
          <strong>Note sur 10</strong>
          <p>Évaluation détaillée après la session</p>
        </div>
      </div>
      <div class="feat">
        <span class="feat-icon">✏️</span>
        <div>
          <strong>Corrections</strong>
          <p>Réponses attendues concises et actionnables</p>
        </div>
      </div>
    </div>

    <!-- Form -->
    <div class="card form-card fade-up" style="animation-delay:.2s">
      <div class="card-header">
        <h2>Description du poste</h2>
        <span class="req-tag">Obligatoire</span>
      </div>

      <div class="example-bar">
        <span class="ex-label">Exemples rapides :</span>
        <button v-for="ex in examples" :key="ex.label"
          class="ex-btn" @click="jobDesc = ex.text">{{ ex.label }}</button>
      </div>

      <textarea
        v-model="jobDesc"
        class="jd-input"
        placeholder="Collez ici la description du poste (rôle, missions, compétences requises, stack technique, niveau d'expérience attendu...)

Exemple : Nous recherchons un développeur Full Stack Node.js / Vue.js avec 3 ans d'expérience. Missions : développement d'APIs REST, architecture microservices, code review..."
        rows="10"
      />

      <div class="form-footer">
        <span class="char-count" :class="{ warn: jobDesc.length < 100 }">
          {{ jobDesc.length }} caractères
          <span v-if="jobDesc.length < 100"> · minimum 100 recommandés</span>
        </span>
        <button
          class="btn-primary"
          :disabled="jobDesc.trim().length < 50 || store.loading"
          @click="start"
        >
          <span v-if="!store.loading">Lancer l'entretien →</span>
          <span v-else class="loading-row"><span class="spinner"></span> Génération en cours…</span>
        </button>
      </div>

      <div v-if="store.error" class="error-box">⚠️ {{ store.error }}</div>
    </div>

    <!-- How it works -->
    <div class="steps fade-up" style="animation-delay:.3s">
      <h3>Comment ça marche</h3>
      <div class="steps-row">
        <div class="step" v-for="s in steps" :key="s.n">
          <div class="step-num">{{ s.n }}</div>
          <strong>{{ s.title }}</strong>
          <p>{{ s.desc }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useInterviewStore } from '../stores/interview.js'

const store = useInterviewStore()
const router = useRouter()
const jobDesc = ref(store.jobDescription || '')

const examples = [
  {
    label: 'Dev Full Stack',
    text: `Nous recherchons un Développeur Full Stack (Node.js / Vue.js) avec 3 ans d'expérience minimum.
Missions : développement d'APIs REST et GraphQL, architecture microservices, mise en place de CI/CD, code review, rédaction de specs techniques.
Stack : Node.js, Vue.js 3, PostgreSQL, Docker, AWS.
Profil : autonome, rigoureux, bon communicant, expérience en équipe Agile/Scrum.`
  },
  {
    label: 'Dev React Senior',
    text: `Poste de Senior React Developer (5+ ans). Vous rejoignez une équipe produit de 8 personnes.
Missions : architecture frontend, design system, optimisation performance, mentoring junior, participation aux choix techniques.
Stack : React 18, TypeScript, Next.js, Redux Toolkit, Jest, Storybook.
Qualités recherchées : leadership technique, sens du produit, bonnes pratiques TDD/Clean Code.`
  },
  {
    label: 'Data Engineer',
    text: `Data Engineer confirmé (4 ans) pour rejoindre notre data platform.
Missions : conception et maintenance de pipelines de données (ETL/ELT), orchestration avec Airflow, modélisation dbt, garantir la qualité et la gouvernance des données.
Stack : Python, PySpark, Airflow, dbt, Snowflake, GCP.`
  }
]

const steps = [
  { n: '01', title: 'Décrivez le poste', desc: 'Collez une fiche de poste ou décrivez le rôle ciblé.' },
  { n: '02', title: 'Passez l\'entretien', desc: 'Répondez aux 15 questions générées par l\'IA à votre rythme.' },
  { n: '03', title: 'Consultez votre bilan', desc: 'Note, corrections, feedback détaillé pour progresser.' },
]

async function start() {
  await store.generateQuestions(jobDesc.value)
  if (!store.error) router.push('/session')
}
</script>

<style scoped>
.home {
  max-width: 820px;
  margin: 0 auto;
  padding: 60px 24px 80px;
}

.hero {
  text-align: center;
  margin-bottom: 40px;
}

.hero-badge {
  display: inline-block;
  background: var(--accent-glow);
  border: 1px solid rgba(0,229,255,0.3);
  color: var(--accent);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.08em;
  padding: 5px 14px;
  border-radius: 20px;
  margin-bottom: 20px;
  text-transform: uppercase;
}

.hero h1 {
  font-size: clamp(32px, 5vw, 52px);
  font-weight: 800;
  line-height: 1.1;
  letter-spacing: -0.03em;
  margin-bottom: 16px;
}

.accent { color: var(--accent); }

.hero-sub {
  color: var(--text2);
  font-size: 16px;
  max-width: 580px;
  margin: 0 auto;
  line-height: 1.7;
}

.features {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 36px;
}

.feat {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--r2);
  padding: 18px;
  display: flex;
  gap: 14px;
  align-items: flex-start;
}

.feat-icon { font-size: 22px; flex-shrink: 0; margin-top: 2px; }

.feat strong {
  font-family: var(--font-head);
  font-size: 14px;
  display: block;
  margin-bottom: 2px;
}

.feat p { font-size: 12px; color: var(--text2); }

.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--r2);
  padding: 28px;
}

.form-card { margin-bottom: 40px; }

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.card-header h2 {
  font-size: 18px;
  font-weight: 700;
}

.req-tag {
  font-size: 11px;
  color: var(--accent);
  background: var(--accent-glow);
  border: 1px solid rgba(0,229,255,0.25);
  padding: 3px 10px;
  border-radius: 20px;
}

.example-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
}

.ex-label { font-size: 12px; color: var(--text3); }

.ex-btn {
  background: var(--surface2);
  border: 1px solid var(--border2);
  color: var(--text2);
  font-size: 12px;
  padding: 5px 12px;
  border-radius: 6px;
  transition: all 0.2s;
}

.ex-btn:hover {
  border-color: var(--accent);
  color: var(--accent);
  background: var(--accent-glow);
}

.jd-input {
  width: 100%;
  background: var(--bg2);
  border: 1px solid var(--border);
  border-radius: var(--r);
  color: var(--text);
  padding: 16px;
  font-size: 14px;
  line-height: 1.6;
  resize: vertical;
  transition: border-color 0.2s;
  outline: none;
}

.jd-input:focus { border-color: var(--accent); }

.jd-input::placeholder { color: var(--text3); }

.form-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 16px;
  flex-wrap: wrap;
  gap: 12px;
}

.char-count { font-size: 12px; color: var(--text3); }
.char-count.warn { color: var(--orange); }

.btn-primary {
  background: var(--accent);
  color: #000;
  font-weight: 700;
  font-size: 14px;
  padding: 12px 28px;
  border-radius: 8px;
  transition: all 0.2s;
  letter-spacing: -0.01em;
}

.btn-primary:hover:not(:disabled) {
  background: #33eaff;
  transform: translateY(-1px);
  box-shadow: 0 4px 20px rgba(0,229,255,0.3);
}

.btn-primary:disabled { opacity: 0.4; cursor: not-allowed; }

.loading-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.spinner {
  width: 14px; height: 14px;
  border: 2px solid rgba(0,0,0,0.3);
  border-top-color: #000;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.error-box {
  margin-top: 14px;
  background: rgba(239,71,111,0.1);
  border: 1px solid rgba(239,71,111,0.3);
  color: var(--red);
  padding: 12px 16px;
  border-radius: var(--r);
  font-size: 13px;
}

.steps { text-align: center; }
.steps h3 {
  font-size: 16px;
  color: var(--text2);
  margin-bottom: 20px;
  font-weight: 600;
  letter-spacing: 0.02em;
  text-transform: uppercase;
  font-size: 12px;
}

.steps-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.step {
  padding: 20px;
  border: 1px solid var(--border);
  border-radius: var(--r2);
  background: var(--bg2);
}

.step-num {
  font-family: var(--font-head);
  font-size: 28px;
  font-weight: 800;
  color: var(--border2);
  margin-bottom: 8px;
}

.step strong { display: block; margin-bottom: 6px; font-size: 14px; }
.step p { font-size: 13px; color: var(--text2); }

@media (max-width: 600px) {
  .features, .steps-row { grid-template-columns: 1fr; }
}
</style>
