<template>
  <div class="session">
    <!-- Redirect if no questions -->
    <div v-if="!store.totalQuestions" class="empty-state">
      <p>Aucune session en cours.</p>
      <router-link to="/" class="btn-primary">← Retour à l'accueil</router-link>
    </div>

    <template v-else>
      <!-- Top bar -->
      <div class="session-topbar">
        <router-link to="/" class="back-btn">← Quitter</router-link>
        <div class="progress-wrap">
          <div class="progress-bar">
            <div class="progress-fill" :style="{ width: store.progress + '%' }"></div>
          </div>
          <span class="progress-label">{{ store.currentIndex + 1 }} / {{ store.totalQuestions }}</span>
        </div>
        <span class="answered-badge">{{ store.answeredCount }} répondues</span>
      </div>

      <!-- Question nav dots -->
      <div class="dots-nav">
        <button
          v-for="(q, i) in store.questions"
          :key="q.id"
          class="dot"
          :class="{
            active: i === store.currentIndex,
            answered: store.answers[q.id] !== undefined,
          }"
          @click="store.goToQuestion(i)"
          :title="`Q${i+1}: ${q.question.substring(0,50)}…`"
        />
      </div>

      <!-- Main question card -->
      <transition name="slide" mode="out-in">
        <div class="q-card" :key="store.currentQuestion?.id">
          <!-- Meta tags -->
          <div class="q-meta">
            <span class="tag" :class="`tag-${store.currentQuestion?.category}`">
              {{ categoryIcon(store.currentQuestion?.category) }} {{ store.currentQuestion?.category }}
            </span>
            <span class="tag" :class="`tag-${store.currentQuestion?.level}`">
              {{ store.currentQuestion?.level }}
            </span>
            <span class="tag" :class="`tag-${store.currentQuestion?.type}`">
              {{ store.currentQuestion?.type === 'quiz' ? '⚡ Quiz' : '💬 Ouverte' }}
            </span>
            <span class="q-number">Q{{ store.currentIndex + 1 }}</span>
          </div>

          <!-- Question text -->
          <h2 class="q-text">{{ store.currentQuestion?.question }}</h2>

          <!-- QUIZ options -->
          <div v-if="store.currentQuestion?.type === 'quiz'" class="options-grid">
            <button
              v-for="(opt, idx) in store.currentQuestion?.options"
              :key="idx"
              class="option-btn"
              :class="{
                selected: currentAnswer === idx,
              }"
              @click="selectOption(idx)"
            >
              <span class="opt-letter">{{ letters[idx] }}</span>
              <span class="opt-text">{{ opt }}</span>
              <span v-if="currentAnswer === idx" class="opt-check">✓</span>
            </button>
          </div>

          <!-- Open answer textarea -->
          <div v-else class="open-wrap">
            <div class="tip-box" v-if="store.currentQuestion?.tips">
              💡 <em>{{ store.currentQuestion.tips }}</em>
            </div>
            <textarea
              class="answer-input"
              v-model="openAnswer"
              @input="saveOpenAnswer"
              placeholder="Rédigez votre réponse ici... (méthode STAR recommandée pour les questions comportementales)"
              rows="6"
            />
            <span class="word-count">{{ wordCount }} mots</span>
          </div>
        </div>
      </transition>

      <!-- Navigation -->
      <div class="nav-row">
        <button class="btn-ghost" :disabled="store.currentIndex === 0" @click="prev">
          ← Précédent
        </button>

        <button v-if="!store.isLastQuestion" class="btn-accent" @click="next">
          Suivant →
        </button>

        <button v-else class="btn-finish" :disabled="store.loading" @click="finish">
          <span v-if="!store.loading">🏁 Terminer & Évaluer</span>
          <span v-else class="loading-row"><span class="spinner"></span> Évaluation…</span>
        </button>
      </div>

      <!-- Mini tip for open questions -->
      <p class="session-hint">
        Vous pouvez naviguer librement entre les questions et revenir modifier vos réponses.
      </p>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useInterviewStore } from '../stores/interview.js'

const store = useInterviewStore()
const router = useRouter()
const letters = ['A', 'B', 'C', 'D']

// Current open answer (synced with store)
const openAnswer = ref(
  store.currentQuestion ? (store.answers[store.currentQuestion.id] || '') : ''
)

// Current quiz answer
const currentAnswer = computed(() => {
  if (!store.currentQuestion) return null
  const a = store.answers[store.currentQuestion.id]
  return a !== undefined ? a : null
})

watch(() => store.currentIndex, () => {
  if (!store.currentQuestion) return
  const saved = store.answers[store.currentQuestion.id]
  openAnswer.value = store.currentQuestion.type === 'ouverte' ? (saved || '') : ''
})

const wordCount = computed(() => {
  const text = openAnswer.value.trim()
  return text ? text.split(/\s+/).length : 0
})

function categoryIcon(cat) {
  if (cat === 'classique') return '👤'
  if (cat === 'comportementale') return '🤝'
  if (cat === 'technique') return '⚙️'
  return ''
}

function selectOption(idx) {
  store.setAnswer(store.currentQuestion.id, idx)
}

function saveOpenAnswer() {
  store.setAnswer(store.currentQuestion.id, openAnswer.value)
}

function prev() {
  if (store.currentQuestion?.type === 'ouverte') saveOpenAnswer()
  store.prevQuestion()
}

function next() {
  if (store.currentQuestion?.type === 'ouverte') saveOpenAnswer()
  store.nextQuestion()
}

async function finish() {
  if (store.currentQuestion?.type === 'ouverte') saveOpenAnswer()
  await store.evaluateSession()
  if (!store.error) router.push('/results')
}
</script>

<style scoped>
.session {
  max-width: 760px;
  margin: 0 auto;
  padding: 32px 24px 80px;
}

.empty-state {
  text-align: center;
  padding: 80px 24px;
}

.session-topbar {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
}

.back-btn {
  font-size: 13px;
  color: var(--text2);
  white-space: nowrap;
  transition: color 0.2s;
}
.back-btn:hover { color: var(--text); }

.progress-wrap {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 12px;
}

.progress-bar {
  flex: 1;
  height: 4px;
  background: var(--surface);
  border-radius: 2px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: var(--accent);
  border-radius: 2px;
  transition: width 0.4s ease;
}

.progress-label { font-size: 12px; color: var(--text2); white-space: nowrap; }

.answered-badge {
  font-size: 11px;
  background: rgba(6,214,160,0.12);
  color: var(--green);
  border: 1px solid rgba(6,214,160,0.25);
  padding: 3px 10px;
  border-radius: 20px;
  white-space: nowrap;
}

.dots-nav {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 24px;
}

.dot {
  width: 28px; height: 28px;
  border-radius: 50%;
  border: 2px solid var(--border);
  background: transparent;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 10px;
  color: var(--text3);
}

.dot.answered {
  background: rgba(6,214,160,0.2);
  border-color: var(--green);
}

.dot.active {
  border-color: var(--accent);
  background: var(--accent-glow);
  animation: pulse 2s infinite;
}

.q-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--r2);
  padding: 32px;
  margin-bottom: 24px;
}

.q-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 20px;
}

.q-number {
  margin-left: auto;
  font-family: var(--font-head);
  font-size: 13px;
  color: var(--text3);
  font-weight: 700;
}

.q-text {
  font-size: 20px;
  font-weight: 700;
  line-height: 1.4;
  letter-spacing: -0.02em;
  margin-bottom: 24px;
}

.options-grid {
  display: grid;
  gap: 10px;
}

.option-btn {
  background: var(--bg2);
  border: 1px solid var(--border);
  border-radius: var(--r);
  padding: 14px 18px;
  text-align: left;
  color: var(--text);
  display: flex;
  align-items: center;
  gap: 14px;
  transition: all 0.2s;
  cursor: pointer;
}

.option-btn:hover {
  border-color: var(--accent);
  background: var(--accent-glow);
}

.option-btn.selected {
  border-color: var(--accent);
  background: rgba(0, 229, 255, 0.1);
  box-shadow: 0 0 0 1px var(--accent);
}

.opt-letter {
  width: 28px; height: 28px;
  background: var(--surface2);
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 13px;
  flex-shrink: 0;
  font-family: var(--font-head);
}

.option-btn.selected .opt-letter {
  background: var(--accent);
  color: #000;
}

.opt-text { flex: 1; font-size: 14px; line-height: 1.5; }

.opt-check {
  color: var(--accent);
  font-size: 16px;
  font-weight: 700;
}

.open-wrap { display: flex; flex-direction: column; gap: 10px; }

.tip-box {
  background: rgba(255,209,102,0.08);
  border: 1px solid rgba(255,209,102,0.2);
  border-radius: var(--r);
  padding: 10px 14px;
  font-size: 13px;
  color: #e0c070;
}

.answer-input {
  width: 100%;
  background: var(--bg2);
  border: 1px solid var(--border);
  border-radius: var(--r);
  color: var(--text);
  padding: 14px 16px;
  font-size: 14px;
  line-height: 1.6;
  resize: vertical;
  outline: none;
  transition: border-color 0.2s;
}

.answer-input:focus { border-color: var(--accent); }
.answer-input::placeholder { color: var(--text3); }

.word-count { font-size: 12px; color: var(--text3); align-self: flex-end; }

.nav-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.btn-ghost {
  background: transparent;
  border: 1px solid var(--border);
  color: var(--text2);
  padding: 11px 22px;
  border-radius: 8px;
  font-size: 14px;
  transition: all 0.2s;
}
.btn-ghost:hover:not(:disabled) { border-color: var(--border2); color: var(--text); }
.btn-ghost:disabled { opacity: 0.3; cursor: not-allowed; }

.btn-accent {
  background: var(--surface2);
  border: 1px solid var(--border2);
  color: var(--text);
  padding: 11px 24px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  transition: all 0.2s;
}
.btn-accent:hover { border-color: var(--accent); color: var(--accent); }

.btn-primary {
  background: var(--accent);
  color: #000;
  font-weight: 700;
  padding: 12px 28px;
  border-radius: 8px;
  font-size: 14px;
}

.btn-finish {
  background: linear-gradient(135deg, var(--accent), #0097a7);
  color: #000;
  font-weight: 800;
  padding: 13px 32px;
  border-radius: 8px;
  font-size: 15px;
  letter-spacing: -0.01em;
  transition: all 0.2s;
  box-shadow: 0 4px 20px rgba(0,229,255,0.25);
}
.btn-finish:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 6px 28px rgba(0,229,255,0.35);
}
.btn-finish:disabled { opacity: 0.5; cursor: not-allowed; }

.loading-row { display: flex; align-items: center; gap: 8px; }

.spinner {
  width: 14px; height: 14px;
  border: 2px solid rgba(0,0,0,0.25);
  border-top-color: #000;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.session-hint {
  text-align: center;
  font-size: 12px;
  color: var(--text3);
}

/* Slide transition */
.slide-enter-active, .slide-leave-active { transition: all 0.25s ease; }
.slide-enter-from { opacity: 0; transform: translateX(20px); }
.slide-leave-to { opacity: 0; transform: translateX(-20px); }
</style>
