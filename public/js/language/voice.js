"use strict";

// ==========================================
// BAMBI IN THAILAND
// THAI & ENGLISH VOICE ENGINE
// ==========================================

const synth = window.speechSynthesis;

const SpeechRecognition =
  window.SpeechRecognition ||
  window.webkitSpeechRecognition;

let voices = [];
let recognition = null;
let listening = false;

// ==========================================
// INITIALIZE VOICES
// ==========================================

export function initializeVoice() {
  if (!synth) return false;

  voices = synth.getVoices();

  if ("onvoiceschanged" in synth) {
    synth.onvoiceschanged = () => {
      voices = synth.getVoices();
    };
  }

  return true;
}

// ==========================================
// GET AVAILABLE VOICES
// ==========================================

export function getThaiVoices() {
  if (!synth) return [];

  voices = synth.getVoices();

  return voices.filter(voice =>
    voice.lang.toLowerCase().startsWith("th")
  );
}

export function getEnglishVoices() {
  if (!synth) return [];

  voices = synth.getVoices();

  return voices.filter(voice =>
    voice.lang.toLowerCase().startsWith("en")
  );
}

// ==========================================
// CHECK THAI VOICE
// ==========================================

export function hasThaiVoice() {
  return getThaiVoices().length > 0;
}

// ==========================================
// SELECT THAI VOICE
// ==========================================

export function selectThaiVoice() {
  const available = getThaiVoices();

  return (
    available.find(voice =>
      voice.lang.toLowerCase() === "th-th"
    ) ||
    available[0] ||
    null
  );
}

// ==========================================
// SELECT ENGLISH VOICE
// ==========================================

export function selectEnglishVoice() {
  const available = getEnglishVoices();

  return (
    available.find(voice =>
      voice.lang.toLowerCase() === "en-us"
    ) ||
    available[0] ||
    null
  );
}

// ==========================================
// GENERAL SPEECH FUNCTION
// ==========================================

function speak(text, language, options = {}) {
  if (!synth || !text) return false;

  const content = String(text).trim();

  if (!content) return false;

  const utterance = new SpeechSynthesisUtterance(content);

  utterance.lang = language;

  utterance.rate = options.slow
    ? 0.65
    : options.rate || 0.9;

  utterance.pitch = options.pitch || 1;
  utterance.volume = options.volume ?? 1;

  const voice =
    language === "th-TH"
      ? selectThaiVoice()
      : selectEnglishVoice();

  if (language === "th-TH" && !voice) {
    console.warn(
      "No Thai voice available on this device."
    );

    return false;
  }

  if (voice) {
    utterance.voice = voice;
  }

  synth.cancel();
  synth.speak(utterance);

  return true;
}

// ==========================================
// SPEAK THAI
// ==========================================

export function speakThai(text, options = {}) {
  return speak(text, "th-TH", options);
}

// ==========================================
// SPEAK ENGLISH
// ==========================================

export function speakEnglish(text, options = {}) {
  return speak(text, "en-US", options);
}

// ==========================================
// STOP SPEAKING
// ==========================================

export function stopSpeaking() {
  if (!synth) return;

  synth.cancel();
}

// ==========================================
// VOICE STATUS
// ==========================================

export function getVoiceStatus() {
  return {
    supported: Boolean(synth),
    thaiAvailable: hasThaiVoice(),
    englishAvailable: getEnglishVoices().length > 0,
    thaiVoices: getThaiVoices().length,
    englishVoices: getEnglishVoices().length,
    listening
  };
}

// ==========================================
// SPEECH RECOGNITION SUPPORT
// ==========================================

export function hasSpeechRecognition() {
  return Boolean(SpeechRecognition);
}

// ==========================================
// START LISTENING
// ==========================================

export function startListening(
  language = "en-US",
  callbacks = {}
) {
  if (!SpeechRecognition) {
    callbacks.onError?.(
      new Error("Speech recognition unavailable.")
    );

    return false;
  }

  stopListening();

  recognition = new SpeechRecognition();

  recognition.lang = language;
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;

  recognition.onstart = () => {
    listening = true;
    callbacks.onStart?.();
  };

  recognition.onresult = event => {
    let transcript = "";
    let final = false;

    for (let i = 0; i < event.results.length; i++) {
      transcript += event.results[i][0].transcript;

      if (event.results[i].isFinal) {
        final = true;
      }
    }

    callbacks.onResult?.(
      transcript.trim(),
      final
    );
  };

  recognition.onerror = event => {
    callbacks.onError?.(
      new Error(event.error)
    );
  };

  recognition.onend = () => {
    listening = false;
    recognition = null;
    callbacks.onEnd?.();
  };

  try {
    recognition.start();
    return true;
  } catch (error) {
    listening = false;
    recognition = null;

    callbacks.onError?.(error);
    return false;
  }
}

// ==========================================
// STOP LISTENING
// ==========================================

export function stopListening() {
  if (!recognition) return;

  try {
    recognition.stop();
  } catch (error) {
    console.warn("Unable to stop recognition:", error);
  }

  listening = false;
}

// ==========================================
// IS LISTENING
// ==========================================

export function isListening() {
  return listening;
}

// ==========================================
// INITIALIZE
// ==========================================

initializeVoice();
