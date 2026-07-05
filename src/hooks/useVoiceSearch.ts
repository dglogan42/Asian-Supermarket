import { useCallback, useEffect, useRef, useState } from "react";
import { parseVoiceQuery, type VoiceLanguageOption } from "@/api/voice";
import type { VoiceLanguage, VoiceParseResult } from "@/types";

interface SpeechRecognitionEvent {
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionErrorEvent {
  error: string;
}

interface SpeechRecognitionInstance extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

export function useVoiceSearch(language: VoiceLanguage, speechCode: string) {
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSupported, setIsSupported] = useState(false);
  const [result, setResult] = useState<VoiceParseResult | null>(null);
  const [parsing, setParsing] = useState(false);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    setIsSupported(Boolean(SpeechRecognition));
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = speechCode;

    recognition.onresult = (event) => {
      let interim = "";
      let final = "";
      for (let i = event.results.length - 1; i >= 0; i--) {
        const r = event.results[i];
        if (r.isFinal) {
          final = r[0].transcript;
          break;
        }
        interim = r[0].transcript;
      }
      setInterimTranscript(final || interim);
      if (final) {
        setParsing(true);
        parseVoiceQuery(final, language)
          .then(setResult)
          .catch((e) => setError(e.message))
          .finally(() => setParsing(false));
      }
    };

    recognition.onerror = (event) => {
      if (event.error === "aborted") return;
      setError(
        event.error === "not-allowed"
          ? "Microphone permission denied."
          : `Voice error: ${event.error}`,
      );
      setIsListening(false);
    };

    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;

    return () => recognition.abort();
  }, [language, speechCode]);

  const startListening = useCallback(() => {
    const recognition = recognitionRef.current;
    if (!recognition) {
      setError("Voice search requires Chrome or Edge.");
      return;
    }
    setError(null);
    setResult(null);
    setInterimTranscript("");
    setIsListening(true);
    try {
      recognition.lang = speechCode;
      recognition.start();
    } catch {
      setIsListening(false);
      setError("Could not start voice recognition.");
    }
  }, [speechCode]);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setIsListening(false);
  }, []);

  return {
    isListening,
    interimTranscript,
    error,
    isSupported,
    result,
    parsing,
    startListening,
    stopListening,
    clearResult: () => setResult(null),
  };
}

export const VOICE_LANGUAGES: VoiceLanguageOption[] = [
  { id: "mandarin", speechCode: "zh-CN", label: "普通话 Mandarin" },
  { id: "cantonese", speechCode: "zh-HK", label: "廣東話 Cantonese" },
  { id: "korean", speechCode: "ko-KR", label: "한국어 Korean" },
  { id: "japanese", speechCode: "ja-JP", label: "日本語 Japanese" },
  { id: "tagalog", speechCode: "fil-PH", label: "Tagalog / Filipino" },
  { id: "hindi", speechCode: "hi-IN", label: "हिन्दी Hindi" },
];