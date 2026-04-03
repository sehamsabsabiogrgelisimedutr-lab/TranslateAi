/**
 * Text-to-Speech utilities using Web Speech Synthesis API
 */

/** Speak text using Web Speech Synthesis */
export function speakText(text: string, lang: string): void {
  if (!text.trim() || !window.speechSynthesis) return;

  // Stop any ongoing speech before starting new one
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);

  // Normalize lang to BCP-47 format
  utterance.lang = lang.includes("-") ? lang : `${lang}-${lang.toUpperCase()}`;
  utterance.rate = 0.95;
  utterance.pitch = 1.0;
  utterance.volume = 1.0;

  // Try to pick the best matching voice
  const voices = window.speechSynthesis.getVoices();
  const langPrefix = lang.split("-")[0].toLowerCase();
  const match = voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
  if (match) utterance.voice = match;

  window.speechSynthesis.speak(utterance);
}

/** Stop any ongoing speech */
export function stopSpeaking(): void {
  window.speechSynthesis?.cancel();
}

/** Check if speech is currently playing */
export function isSpeaking(): boolean {
  return window.speechSynthesis?.speaking ?? false;
}
