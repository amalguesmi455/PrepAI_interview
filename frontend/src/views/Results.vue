<template>
  <div class="results">
    <div v-if="!store.evaluation" class="empty-state">
      <p>Aucun résultat à afficher.</p>
      <router-link to="/" class="btn-link">← Retour à l'accueil</router-link>
    </div>

    <template v-else>
      <!-- Hero score -->
      <div class="score-hero fade-up">
        <div class="score-ring" :class="scoreClass">
          <svg viewBox="0 0 120 120" class="ring-svg">
            <circle cx="60" cy="60" r="50" class="ring-bg" />
            <circle cx="60" cy="60" r="50" class="ring-fill"
              :stroke-dasharray="`${circumference}`"
              :stroke-dashoffset="dashOffset"
              :stroke="ringColor"
            />
          </svg>
          <div class="score-inner">
            <span class="score-num">{{ ev.score }}</span>
            <span class="score-denom">/10</span>
          </div>
        </div>

        <div class="score-info">
          <h1>Résultats de votre entretien</h1>
          <p class="score-just">{{ ev.scoreJustification }}</p>
          <p class="global-fb">{{ ev.globalFeedback }}</p>
        </div>
      </div>

      <!-- Strengths & improvements -->
      <div class="sw-row fade-up" style="animation-delay:.1s">
        <div class="sw-card green">
          <h3>✅ Points forts</h3>
          <ul>
            <li v-for="s in ev.strengths" :key="s">{{ s }}</li>
          </ul>
        </div>
        <div class="sw-card red">
          <h3>📈 Axes d'amélioration</h3>
          <ul>
            <li v-for="s in ev.improvements" :key="s">{{ s }}</li>
          </ul>
        </div>
      </div>

      <!-- Stats -->
      <div class="stats-row fade-up" style="animation-delay:.15s">
        <div class="stat">
          <span class="stat-val">{{ correctCount }}</span>
          <span class="stat-label">Correctes</span>
        </div>
        <div class="stat">
          <span class="stat-val">{{ store.totalQuestions - correctCount }}</span>
          <span class="stat-label">À revoir</span>
        </div>
        <div class="stat">
          <span class="stat-val">{{ categoryStats.classique }}</span>
          <span class="stat-label">Classiques ✓</span>
        </div>
        <div class="stat">
          <span class="stat-val">{{ categoryStats.comportementale }}</span>
          <span class="stat-label">Comportem. ✓</span>
        </div>
        <div class="stat">
          <span class="stat-val">{{ categoryStats.technique }}</span>
          <span class="stat-label">Techniques ✓</span>
        </div>
      </div>

      <!-- Detailed review -->
      <h2 class="section-title fade-up" style="animation-delay:.2s">Revue détaillée</h2>

      <!-- Filter tabs -->
      <div class="filter-tabs fade-up" style="animation-delay:.22s">
        <button
          v-for="f in filters"
          :key="f.val"
          class="filter-tab"
          :class="{ active: activeFilter === f.val }"
          @click="activeFilter = f.val"
        >
          {{ f.label }}
        </button>
      </div>

      <!-- Question cards -->
      <div class="review-list">
        <div
          v-for="(q, i) in filteredQuestions"
          :key="q.id"
          class="review-card fade-up"
          :style="`animation-delay: ${0.25 + i * 0.05}s`"
          :class="{ correct: evalMap[q.id]?.isCorrect, wrong: !evalMap[q.id]?.isCorrect }"
        >
          <div class="rc-header">
            <div class="rc-meta">
              <span class="tag" :class="`tag-${q.category}`">
                {{ categoryIcon(q.category) }} {{ q.category }}
              </span>
              <span class="tag" :class="`tag-${q.level}`">{{ q.level }}</span>
              <span class="tag" :class="`tag-${q.type}`">{{ q.type }}</span>
            </div>
            <div class="rc-badge" :class="evalMap[q.id]?.isCorrect ? 'badge-correct' : 'badge-wrong'">
              {{ evalMap[q.id]?.isCorrect ? '✓ Correct' : '✗ À revoir' }}
            </div>
          </div>

          <h3 class="rc-question">{{ q.question }}</h3>

          <!-- Grid: answer + expected + feedback -->
          <div class="rc-grid">
            <!-- Your answer -->
            <div class="rc-block">
              <span class="rc-block-label">Votre réponse</span>
              <!-- Quiz answer -->
              <template v-if="q.type === 'quiz'">
                <div class="quiz-answers">
                  <div
                    v-for="(opt, idx) in q.options"
                    :key="idx"
                    class="quiz-opt"
                    :class="{
                      'your-choice': store.answers[q.id] === idx,
                      'correct-opt': idx === q.correctOption,
                    }"
                  >
                    <span class="opt-letter-sm">{{ letters[idx] }}</span>
                    {{ opt }}
                    <span v-if="idx === q.correctOption" class="correct-marker">✓</span>
                    <span v-if="store.answers[q.id] === idx && idx !== q.correctOption" class="wrong-marker">✗</span>
                  </div>
                </div>
              </template>
              <!-- Open answer -->
              <p v-else class="rc-answer-text">
                {{ store.answers[q.id] || '(sans réponse)' }}
              </p>
            </div>

            <!-- Feedback + correction -->
            <div class="rc-block">
              <span class="rc-block-label">Correction & Feedback</span>
              <div class="feedback-box">{{ evalMap[q.id]?.feedback }}</div>
              <div class="correction-box">
                <span class="corr-label">✨ Réponse attendue</span>
                <p>{{ evalMap[q.id]?.correction || q.expectedAnswer }}</p>
              </div>
            </div>
          </div>

          <!-- Score bar -->
          <div class="q-score-row">
            <span class="q-score-label">Score</span>
            <div class="q-score-bar">
              <div class="q-score-fill"
                :style="{ width: `${(evalMap[q.id]?.score || 0) * 10}%` }"
                :class="scoreBarClass(evalMap[q.id]?.score)"
              ></div>
            </div>
            <span class="q-score-val">{{ evalMap[q.id]?.score }}/10</span>
          </div>
        </div>
      </div>

      <!-- Chat assistant -->
      <div class="chat-section fade-up">
        <h2>💬 Poser une question au coach</h2>
        <p class="chat-sub">Demandez des explications, des exemples, ou comment vous améliorer.</p>

        <div class="chat-messages" ref="chatEl">
          <div v-for="(msg, i) in chatMessages" :key="i"
            class="chat-msg"
            :class="msg.role"
          >
            <span class="msg-role">{{ msg.role === 'user' ? '🧑' : '🤖' }}</span>
            <div class="msg-text">{{ msg.content }}</div>
          </div>
          <div v-if="chatLoading" class="chat-msg assistant">
            <span class="msg-role">🤖</span>
            <div class="typing"><span></span><span></span><span></span></div>
          </div>
        </div>

        <div class="chat-input-row">
          <input
            v-model="chatInput"
            class="chat-input"
            placeholder="Ex: Comment mieux répondre à la question sur les design patterns ?"
            @keydown.enter="sendChat"
          />
          <button class="chat-send" :disabled="!chatInput.trim() || chatLoading" @click="sendChat">
            Envoyer
          </button>
        </div>
      </div>

      <!-- CTA -->
      <div class="cta-row fade-up">
        <router-link to="/" class="btn-new" @click="store.reset()">
          🔄 Nouvel entretien
        </router-link>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, nextTick } from 'vue'
import { useInterviewStore } from '../stores/interview.js'

const store = useInterviewStore()
const ev = computed(() => store.evaluation)
const letters = ['A', 'B', 'C', 'D']

// Ring SVG
const radius = 50
const circumference = 2 * Math.PI * radius
const dashOffset = computed(() => {
  const pct = (ev.value?.score || 0) / 10
  return circumference * (1 - pct)
})
const ringColor = computed(() => {
  const s = ev.value?.score || 0
  if (s >= 8) return '#06d6a0'
  if (s >= 6) return '#00e5ff'
  if (s >= 4) return '#ff9f1c'
  return '#ef476f'
})
const scoreClass = computed(() => {
  const s = ev.value?.score || 0
  if (s >= 8) return 'great'
  if (s >= 6) return 'good'
  if (s >= 4) return 'mid'
  return 'low'
})

// Eval map by question id
const evalMap = computed(() => {
  const map = {}
  ev.value?.evaluations?.forEach(e => { map[e.questionId] = e })
  return map
})

const correctCount = computed(() => ev.value?.evaluations?.filter(e => e.isCorrect).length || 0)

const categoryStats = computed(() => {
  const stats = { classique: 0, comportementale: 0, technique: 0 }
  store.questions.forEach(q => {
    if (evalMap.value[q.id]?.isCorrect) stats[q.category]++
  })
  return stats
})

// Filters
const activeFilter = ref('all')
const filters = [
  { val: 'all', label: 'Toutes' },
  { val: 'wrong', label: 'À revoir' },
  { val: 'correct', label: 'Correctes' },
  { val: 'classique', label: 'Classiques' },
  { val: 'comportementale', label: 'Comportementales' },
  { val: 'technique', label: 'Techniques' },
]

const filteredQuestions = computed(() => {
  return store.questions.filter(q => {
    if (activeFilter.value === 'all') return true
    if (activeFilter.value === 'wrong') return !evalMap.value[q.id]?.isCorrect
    if (activeFilter.value === 'correct') return evalMap.value[q.id]?.isCorrect
    return q.category === activeFilter.value
  })
})

function categoryIcon(cat) {
  if (cat === 'classique') return '👤'
  if (cat === 'comportementale') return '🤝'
  if (cat === 'technique') return '⚙️'
  return ''
}

function scoreBarClass(s) {
  if (!s) return 'bar-low'
  if (s >= 8) return 'bar-great'
  if (s >= 6) return 'bar-good'
  if (s >= 4) return 'bar-mid'
  return 'bar-low'
}

// Chat
const chatMessages = ref([
  { role: 'assistant', content: `Bonjour ! Je suis votre coach PrepAI. Votre entretien est terminé. Posez-moi vos questions sur les réponses, les techniques STAR, ou comment progresser.` }
])
const chatInput = ref('')
const chatLoading = ref(false)
const chatEl = ref(null)

async function sendChat() {
  const msg = chatInput.value.trim()
  if (!msg || chatLoading.value) return
  chatMessages.value.push({ role: 'user', content: msg })
  chatInput.value = ''
  chatLoading.value = true
  await nextTick()
  chatEl.value?.scrollTo({ top: chatEl.value.scrollHeight, behavior: 'smooth' })

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: chatMessages.value.map(m => ({ role: m.role, content: m.content })),
        context: store.jobDescription.substring(0, 300)
      })
    })
    const data = await res.json()
    chatMessages.value.push({ role: 'assistant', content: data.reply })
  } catch {
    chatMessages.value.push({ role: 'assistant', content: 'Désolé, une erreur s\'est produite. Réessayez.' })
  } finally {
    chatLoading.value = false
    await nextTick()
    chatEl.value?.scrollTo({ top: chatEl.value.scrollHeight, behavior: 'smooth' })
  }
}
</script>

<style scoped>
.results {
  max-width: 900px;
  margin: 0 auto;
  padding: 40px 24px 80px;
}

.empty-state { text-align: center; padding: 80px 24px; }

.btn-link { color: var(--accent); font-size: 14px; }

/* Score Hero */
.score-hero {
  display: flex;
  align-items: center;
  gap: 36px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--r2);
  padding: 36px;
  margin-bottom: 24px;
}

.score-ring {
  position: relative;
  width: 140px;
  height: 140px;
  flex-shrink: 0;
}

.ring-svg {
  width: 140px;
  height: 140px;
  transform: rotate(-90deg);
}

.ring-bg {
  fill: none;
  stroke: var(--surface2);
  stroke-width: 8;
}

.ring-fill {
  fill: none;
  stroke-width: 8;
  stroke-linecap: round;
  transition: stroke-dashoffset 1s ease;
}

.score-inner {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
}

.score-num {
  font-family: var(--font-head);
  font-size: 40px;
  font-weight: 800;
  line-height: 1;
}

.score-denom { font-size: 14px; color: var(--text2); }

.score-ring.great .score-num { color: var(--green); }
.score-ring.good .score-num { color: var(--accent); }
.score-ring.mid .score-num { color: var(--orange); }
.score-ring.low .score-num { color: var(--red); }

.score-info h1 {
  font-size: 26px;
  font-weight: 800;
  letter-spacing: -0.03em;
  margin-bottom: 8px;
}

.score-just {
  color: var(--text2);
  font-size: 14px;
  margin-bottom: 10px;
  font-style: italic;
}

.global-fb {
  font-size: 15px;
  line-height: 1.6;
}

/* SW row */
.sw-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 20px;
}

.sw-card {
  border-radius: var(--r2);
  padding: 22px 24px;
  border: 1px solid;
}

.sw-card.green {
  background: rgba(6,214,160,0.06);
  border-color: rgba(6,214,160,0.2);
}

.sw-card.red {
  background: rgba(239,71,111,0.06);
  border-color: rgba(239,71,111,0.2);
}

.sw-card h3 {
  font-size: 14px;
  font-weight: 700;
  margin-bottom: 12px;
}

.sw-card ul {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.sw-card li {
  font-size: 13px;
  color: var(--text2);
  padding-left: 16px;
  position: relative;
  line-height: 1.5;
}

.sw-card li::before {
  content: '›';
  position: absolute;
  left: 0;
  color: var(--text3);
}

/* Stats */
.stats-row {
  display: flex;
  gap: 1px;
  background: var(--border);
  border: 1px solid var(--border);
  border-radius: var(--r2);
  overflow: hidden;
  margin-bottom: 36px;
}

.stat {
  flex: 1;
  background: var(--surface);
  padding: 18px;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-val {
  font-family: var(--font-head);
  font-size: 28px;
  font-weight: 800;
  color: var(--accent);
}

.stat-label { font-size: 11px; color: var(--text2); text-transform: uppercase; letter-spacing: 0.05em; }

/* Section title */
.section-title {
  font-size: 22px;
  font-weight: 800;
  margin-bottom: 16px;
  letter-spacing: -0.02em;
}

/* Filter tabs */
.filter-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 24px;
}

.filter-tab {
  background: var(--surface);
  border: 1px solid var(--border);
  color: var(--text2);
  font-size: 12px;
  font-weight: 600;
  padding: 6px 14px;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.2s;
}

.filter-tab.active, .filter-tab:hover {
  border-color: var(--accent);
  color: var(--accent);
  background: var(--accent-glow);
}

/* Review cards */
.review-list { display: flex; flex-direction: column; gap: 16px; margin-bottom: 40px; }

.review-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--r2);
  padding: 24px;
  border-left: 3px solid var(--border);
  transition: border-color 0.2s;
}

.review-card.correct { border-left-color: var(--green); }
.review-card.wrong { border-left-color: var(--red); }

.rc-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 14px;
}

.rc-meta { display: flex; flex-wrap: wrap; gap: 6px; }

.rc-badge {
  font-size: 12px;
  font-weight: 700;
  padding: 4px 12px;
  border-radius: 20px;
}

.badge-correct {
  background: rgba(6,214,160,0.15);
  color: var(--green);
  border: 1px solid rgba(6,214,160,0.3);
}

.badge-wrong {
  background: rgba(239,71,111,0.15);
  color: var(--red);
  border: 1px solid rgba(239,71,111,0.3);
}

.rc-question {
  font-size: 16px;
  font-weight: 700;
  line-height: 1.4;
  margin-bottom: 20px;
}

.rc-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 16px;
}

.rc-block { display: flex; flex-direction: column; gap: 8px; }

.rc-block-label {
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  font-weight: 700;
  color: var(--text3);
}

.rc-answer-text {
  background: var(--bg2);
  border: 1px solid var(--border);
  border-radius: var(--r);
  padding: 12px 14px;
  font-size: 13px;
  line-height: 1.6;
  color: var(--text2);
  min-height: 60px;
}

/* Quiz options review */
.quiz-answers { display: flex; flex-direction: column; gap: 6px; }

.quiz-opt {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 6px;
  font-size: 13px;
  border: 1px solid var(--border);
  background: var(--bg2);
  color: var(--text2);
}

.quiz-opt.correct-opt {
  border-color: rgba(6,214,160,0.4);
  background: rgba(6,214,160,0.08);
  color: var(--text);
}

.quiz-opt.your-choice:not(.correct-opt) {
  border-color: rgba(239,71,111,0.4);
  background: rgba(239,71,111,0.08);
  color: var(--text);
}

.opt-letter-sm {
  width: 22px; height: 22px;
  background: var(--surface2);
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 11px;
  flex-shrink: 0;
  font-family: var(--font-head);
}

.correct-marker { margin-left: auto; color: var(--green); font-weight: 700; }
.wrong-marker { margin-left: auto; color: var(--red); font-weight: 700; }

.feedback-box {
  background: var(--bg2);
  border: 1px solid var(--border);
  border-radius: var(--r);
  padding: 12px 14px;
  font-size: 13px;
  line-height: 1.6;
  color: var(--text2);
}

.correction-box {
  background: rgba(0,229,255,0.05);
  border: 1px solid rgba(0,229,255,0.2);
  border-radius: var(--r);
  padding: 12px 14px;
}

.corr-label {
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  font-weight: 700;
  color: var(--accent);
  display: block;
  margin-bottom: 6px;
}

.correction-box p {
  font-size: 13px;
  line-height: 1.6;
  color: var(--text);
}

/* Q score bar */
.q-score-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding-top: 14px;
  border-top: 1px solid var(--border);
}

.q-score-label { font-size: 11px; color: var(--text3); text-transform: uppercase; letter-spacing: 0.05em; }

.q-score-bar {
  flex: 1;
  height: 4px;
  background: var(--surface2);
  border-radius: 2px;
  overflow: hidden;
}

.q-score-fill {
  height: 100%;
  border-radius: 2px;
  transition: width 0.6s ease;
}

.bar-great { background: var(--green); }
.bar-good { background: var(--accent); }
.bar-mid { background: var(--orange); }
.bar-low { background: var(--red); }

.q-score-val { font-size: 12px; font-weight: 700; color: var(--text2); white-space: nowrap; }

/* Chat */
.chat-section {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--r2);
  padding: 28px;
  margin-bottom: 32px;
}

.chat-section h2 {
  font-size: 18px;
  font-weight: 800;
  margin-bottom: 6px;
}

.chat-sub { font-size: 13px; color: var(--text2); margin-bottom: 20px; }

.chat-messages {
  max-height: 300px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 16px;
  padding-right: 4px;
}

.chat-msg {
  display: flex;
  gap: 10px;
  align-items: flex-start;
}

.msg-role { font-size: 18px; flex-shrink: 0; margin-top: 2px; }

.msg-text {
  background: var(--bg2);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 10px 14px;
  font-size: 13px;
  line-height: 1.6;
  max-width: 85%;
}

.chat-msg.user { flex-direction: row-reverse; }

.chat-msg.user .msg-text {
  background: var(--accent-glow);
  border-color: rgba(0,229,255,0.25);
  color: var(--text);
}

/* Typing indicator */
.typing {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 14px;
  background: var(--bg2);
  border: 1px solid var(--border);
  border-radius: 10px;
}

.typing span {
  width: 6px; height: 6px;
  background: var(--text3);
  border-radius: 50%;
  animation: typingBounce 1.2s infinite;
}

.typing span:nth-child(2) { animation-delay: 0.2s; }
.typing span:nth-child(3) { animation-delay: 0.4s; }

@keyframes typingBounce {
  0%, 100% { transform: translateY(0); opacity: 0.4; }
  50% { transform: translateY(-4px); opacity: 1; }
}

.chat-input-row { display: flex; gap: 10px; }

.chat-input {
  flex: 1;
  background: var(--bg2);
  border: 1px solid var(--border);
  border-radius: 8px;
  color: var(--text);
  padding: 11px 14px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
}

.chat-input:focus { border-color: var(--accent); }
.chat-input::placeholder { color: var(--text3); }

.chat-send {
  background: var(--accent);
  color: #000;
  font-weight: 700;
  padding: 11px 20px;
  border-radius: 8px;
  font-size: 13px;
  transition: all 0.2s;
}

.chat-send:hover:not(:disabled) {
  background: #33eaff;
}

.chat-send:disabled { opacity: 0.4; cursor: not-allowed; }

/* CTA */
.cta-row { text-align: center; }

.btn-new {
  display: inline-block;
  background: var(--surface);
  border: 1px solid var(--border);
  color: var(--text);
  font-weight: 700;
  padding: 14px 36px;
  border-radius: 10px;
  font-size: 15px;
  transition: all 0.2s;
}

.btn-new:hover {
  border-color: var(--accent);
  color: var(--accent);
  transform: translateY(-2px);
}

@media (max-width: 640px) {
  .score-hero { flex-direction: column; text-align: center; }
  .sw-row, .rc-grid { grid-template-columns: 1fr; }
  .stats-row { flex-wrap: wrap; }
  .stat { min-width: calc(50% - 0.5px); }
}
</style>
