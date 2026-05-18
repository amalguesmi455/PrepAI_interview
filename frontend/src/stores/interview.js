import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useInterviewStore = defineStore('interview', () => {
  const jobDescription = ref('')
  const questions = ref([])
  const answers = ref({})
  const evaluation = ref(null)
  const loading = ref(false)
  const error = ref(null)
  const currentIndex = ref(0)
  const sessionStartTime = ref(null)

  const currentQuestion = computed(() => questions.value[currentIndex.value] || null)
  const totalQuestions = computed(() => questions.value.length)
  const progress = computed(() => totalQuestions.value ? (currentIndex.value / totalQuestions.value) * 100 : 0)
  const isLastQuestion = computed(() => currentIndex.value === totalQuestions.value - 1)
  const answeredCount = computed(() => Object.keys(answers.value).length)

  async function generateQuestions(jd) {
    loading.value = true
    error.value = null
    jobDescription.value = jd
    answers.value = {}
    evaluation.value = null
    currentIndex.value = 0

    try {
      const res = await fetch('/api/generate-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobDescription: jd })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      questions.value = data.questions
      sessionStartTime.value = Date.now()
    } catch (e) {
      error.value = e.message
    } finally {
      loading.value = false
    }
  }

  async function evaluateSession() {
    loading.value = true
    error.value = null
    try {
      const res = await fetch('/api/evaluate-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questions: questions.value, answers: answers.value })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      evaluation.value = data.evaluation
    } catch (e) {
      error.value = e.message
    } finally {
      loading.value = false
    }
  }

  function setAnswer(questionId, answer) {
    answers.value = { ...answers.value, [questionId]: answer }
  }

  function nextQuestion() {
    if (currentIndex.value < totalQuestions.value - 1) currentIndex.value++
  }

  function prevQuestion() {
    if (currentIndex.value > 0) currentIndex.value--
  }

  function goToQuestion(idx) {
    currentIndex.value = idx
  }

  function reset() {
    jobDescription.value = ''
    questions.value = []
    answers.value = {}
    evaluation.value = null
    currentIndex.value = 0
    sessionStartTime.value = null
    error.value = null
  }

  return {
    jobDescription, questions, answers, evaluation, loading, error,
    currentIndex, currentQuestion, totalQuestions, progress,
    isLastQuestion, answeredCount, sessionStartTime,
    generateQuestions, evaluateSession, setAnswer,
    nextQuestion, prevQuestion, goToQuestion, reset
  }
})
