// Voice input seam. Uses the browser Web Speech API when available and falls
// back to a canned mock transcript otherwise (or when running on the server).
// To use a real STT service, replace the body of `start`/`stop` with calls to
// your provider while keeping this same return shape.

import { computed, onScopeDispose, ref } from 'vue'

// Minimal typing for the (non-standard) Web Speech API.
interface SpeechRecognitionLike {
  lang: string
  continuous: boolean
  interimResults: boolean
  start: () => void
  stop: () => void
  abort: () => void
  onresult: ((event: SpeechRecognitionEventLike) => void) | null
  onerror: ((event: unknown) => void) | null
  onend: (() => void) | null
}

interface SpeechRecognitionEventLike {
  resultIndex: number
  results: ArrayLike<{ 0: { transcript: string }, isFinal: boolean }>
}

const MOCK_TRANSCRIPTS = [
  'Ich habe heute Lena getroffen, wir waren Kaffee trinken. Sie hat erzählt, dass sie nächste Woche eine wichtige Präsentation hat. Ich sollte ihr unbedingt viel Erfolg wünschen.',
  'Treffe morgen einen neuen Kollegen, Jonas aus dem Designteam. Er hat nächsten Monat Geburtstag und mag anscheinend Vinyl-Schallplatten.',
  'Muss daran denken, Max das Geld zurückzugeben. Und Oma Erika hat bald Geburtstag, da sollte ich eine Karte schreiben.'
]

function getRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === 'undefined') return null
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike
    webkitSpeechRecognition?: new () => SpeechRecognitionLike
  }
  return w.SpeechRecognition || w.webkitSpeechRecognition || null
}

export function useVoiceInput() {
  const isRecording = ref(false)
  const transcript = ref('')
  const interim = ref('')
  const error = ref<string | null>(null)
  const seconds = ref(0)

  const isSupported = computed(() => getRecognitionCtor() !== null)

  let recognition: SpeechRecognitionLike | null = null
  let timer: ReturnType<typeof setInterval> | null = null
  let mockIndex = 0

  function startTimer() {
    seconds.value = 0
    timer = setInterval(() => {
      seconds.value += 1
    }, 1000)
  }

  function stopTimer() {
    if (timer) {
      clearInterval(timer)
      timer = null
    }
  }

  function startMock() {
    // Simulate a short recording that resolves to a canned transcript.
    const text = MOCK_TRANSCRIPTS[mockIndex % MOCK_TRANSCRIPTS.length]!
    mockIndex += 1
    let chars = 0
    const step = Math.max(2, Math.round(text.length / 30))
    const interval = setInterval(() => {
      if (!isRecording.value) {
        clearInterval(interval)
        return
      }
      chars = Math.min(text.length, chars + step)
      interim.value = text.slice(0, chars)
      if (chars >= text.length) {
        clearInterval(interval)
      }
    }, 120)
  }

  function start() {
    error.value = null
    transcript.value = ''
    interim.value = ''
    isRecording.value = true
    startTimer()

    const Ctor = getRecognitionCtor()
    if (!Ctor) {
      startMock()
      return
    }

    recognition = new Ctor()
    recognition.lang = 'de-DE'
    recognition.continuous = true
    recognition.interimResults = true

    recognition.onresult = (event) => {
      let finalText = ''
      let interimText = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]!
        if (result.isFinal) {
          finalText += result[0].transcript
        } else {
          interimText += result[0].transcript
        }
      }
      if (finalText) transcript.value += finalText
      interim.value = interimText
    }
    recognition.onerror = () => {
      // Fall back to mock so the demo flow always works.
      error.value = 'Spracherkennung nicht verfügbar – Demo-Transkript wird genutzt.'
      startMock()
    }
    recognition.onend = () => {
      if (isRecording.value) isRecording.value = false
    }

    try {
      recognition.start()
    } catch {
      startMock()
    }
  }

  /** Stops recording and returns the final transcript text. */
  function stop(): string {
    isRecording.value = false
    stopTimer()
    if (recognition) {
      try {
        recognition.stop()
      } catch {
        // ignore
      }
      recognition = null
    }
    const finalText = (transcript.value + ' ' + interim.value).trim()
    transcript.value = finalText
    interim.value = ''
    return finalText
  }

  function reset() {
    transcript.value = ''
    interim.value = ''
    seconds.value = 0
    error.value = null
  }

  onScopeDispose(() => {
    stopTimer()
    if (recognition) {
      try {
        recognition.abort()
      } catch {
        // ignore
      }
    }
  })

  return {
    isRecording,
    isSupported,
    transcript,
    interim,
    error,
    seconds,
    start,
    stop,
    reset
  }
}
