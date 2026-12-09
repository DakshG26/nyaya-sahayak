import { useState, useCallback } from "react";
import useAccessibilityStore from "../store/accessibilityStore";

const DEVANAGARI_RE = /[\u0900-\u097F]/;

function pickVoice(voices, targetLang, isHindiScript) {
  if (!voices || voices.length === 0) return null;
  const preferredLangs = isHindiScript
    ? [targetLang, "hi-IN", "hi"]
    : ["en-IN", "en-US", "en-GB", "en"];

  for (const lang of preferredLangs) {
    const exact = voices.find(
      (v) => v.lang.toLowerCase() === lang.toLowerCase()
    );
    if (exact) return exact;
  }

  const prefix = isHindiScript ? "hi" : "en";
  return (
    voices.find((v) => v.lang.toLowerCase().startsWith(prefix)) ||
    voices.find((v) => v.default) ||
    voices[0]
  );
}

export function useTTS() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const { ttsEnabled, ttsSpeed, ttsVoiceLang } = useAccessibilityStore();

  const speak = useCallback(
    (text) => {
      if (!ttsEnabled || !text) return;
      if (!window.speechSynthesis) return;

      window.speechSynthesis.cancel();

      const isHindiScript = DEVANAGARI_RE.test(text);
      const targetLang = isHindiScript ? "hi-IN" : "en-IN";
      const voices = window.speechSynthesis.getVoices();
      const selectedVoice = pickVoice(voices, ttsVoiceLang || targetLang, isHindiScript);

      const utterance = new SpeechSynthesisUtterance(text);
      if (selectedVoice) {
        utterance.voice = selectedVoice;
        utterance.lang = selectedVoice.lang;
      } else {
        utterance.lang = targetLang;
      }
      utterance.rate = ttsSpeed;

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      window.speechSynthesis.speak(utterance);
    },
    [ttsEnabled, ttsSpeed, ttsVoiceLang]
  );

  const stop = useCallback(() => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, []);

  return { speak, stop, isSpeaking };
}