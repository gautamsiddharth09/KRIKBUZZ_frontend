/**
 * Voice input (SpeechRecognition) and optional spoken output (speechSynthesis).
 * Both are progressive enhancements: unsupported browsers still have the typed
 * Ask The Match box and clickable ball citations.
 */
function getRecognitionCtor() {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

export const speechService = {
  isVoiceSupported() {
    return Boolean(getRecognitionCtor());
  },

  isTtsSupported() {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  },

  /** Start listening; `onResult` receives the final transcript exactly once. */
  startListening({ onResult, onInterim, onError, onEnd }) {
    const Ctor = getRecognitionCtor();
    if (!Ctor) {
      onError?.('Voice input is not supported in this browser');
      return null;
    }
    const recognition = new Ctor();
    recognition.lang = 'en-IN';
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognition.continuous = false;

    recognition.onresult = (event) => {
      let transcript = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        if (result.isFinal) transcript += result[0].transcript;
        else onInterim?.(result[0].transcript);
      }
      if (transcript.trim()) onResult?.(transcript.trim());
    };
    recognition.onerror = (event) => onError?.(event.error || 'Voice recognition failed');
    recognition.onend = () => onEnd?.();
    try {
      recognition.start();
    } catch (error) {
      onError?.(error.message || 'Could not start microphone');
      return null;
    }
    return recognition;
  },

  /** Speak the answer aloud; cancels any previous utterance first. */
  speak(text) {
    if (!this.isTtsSupported() || !text) return false;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(String(text).replace(/\[Ball #\d+\]/g, ''));
    utterance.lang = 'en-IN';
    utterance.rate = 1.05;
    window.speechSynthesis.speak(utterance);
    return true;
  },

  stopSpeaking() {
    if (this.isTtsSupported()) window.speechSynthesis.cancel();
  },
};
