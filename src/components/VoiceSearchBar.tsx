import { useEffect, useState } from "react";
import { VOICE_LANGUAGES, useVoiceSearch } from "@/hooks/useVoiceSearch";
import type { VoiceLanguage, VoiceParseResult } from "@/types";

interface Props {
  onResult: (result: VoiceParseResult) => void;
}

export function VoiceSearchBar({ onResult }: Props) {
  const [language, setLanguage] = useState<VoiceLanguage>("mandarin");
  const speechCode =
    VOICE_LANGUAGES.find((l) => l.id === language)?.speechCode ?? "zh-CN";

  const {
    isListening,
    interimTranscript,
    error,
    isSupported,
    result,
    parsing,
    startListening,
    stopListening,
  } = useVoiceSearch(language, speechCode);

  useEffect(() => {
    if (result) onResult(result);
  }, [result, onResult]);

  return (
    <div className="voice-search">
      <div className="voice-search-header">
        <h3>🎙️ Voice Search</h3>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value as VoiceLanguage)}
          aria-label="Voice search language"
        >
          {VOICE_LANGUAGES.map((l) => (
            <option key={l.id} value={l.id}>
              {l.label}
            </option>
          ))}
        </select>
      </div>

      <div className="voice-search-controls">
        <button
          className={`voice-btn ${isListening ? "listening" : ""}`}
          onClick={isListening ? stopListening : startListening}
          disabled={!isSupported || parsing}
          aria-pressed={isListening}
        >
          {isListening ? "⏹ Stop" : parsing ? "⏳ Processing…" : "🎤 Speak"}
        </button>
        {!isSupported && (
          <span className="voice-hint">Use Chrome or Edge for voice search</span>
        )}
      </div>

      {(interimTranscript || result?.transcript) && (
        <p className="voice-transcript">
          <strong>Heard:</strong> {result?.transcript || interimTranscript}
        </p>
      )}

      {result && (
        <div className="voice-result">
          <span className="intent-badge">{result.intent.replace(/_/g, " ")}</span>
          {result.cuisine && <span className="cuisine-badge">{result.cuisine}</span>}
          {result.location && <span>📍 {result.location}</span>}
          {result.product && <span>🛒 {result.product}</span>}
        </div>
      )}

      {error && <p className="voice-error">{error}</p>}
    </div>
  );
}