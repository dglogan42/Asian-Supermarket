import { apiFetch } from "./client";
import type { VoiceLanguage, VoiceParseResult } from "@/types";

export interface VoiceLanguageOption {
  id: VoiceLanguage;
  speechCode: string;
  label: string;
}

export function fetchVoiceLanguages(): Promise<VoiceLanguageOption[]> {
  return apiFetch<VoiceLanguageOption[]>("/voice/languages");
}

export function parseVoiceQuery(
  transcript: string,
  language: VoiceLanguage,
): Promise<VoiceParseResult> {
  return apiFetch<VoiceParseResult>("/voice/parse", {
    method: "POST",
    body: JSON.stringify({ transcript, language }),
  });
}