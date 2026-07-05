import { Router } from "express";
import { getProducts, getStores } from "../db.js";
import { getSpeechLangCode, parseVoiceQuery } from "../services/voiceParser.js";
import type { VoiceLanguage } from "../types.js";

export const voiceRouter = Router();

const LANGUAGES: VoiceLanguage[] = [
  "mandarin",
  "cantonese",
  "korean",
  "japanese",
  "tagalog",
  "hindi",
];

voiceRouter.get("/languages", (_req, res) => {
  res.json(
    LANGUAGES.map((lang) => ({
      id: lang,
      speechCode: getSpeechLangCode(lang),
      label: {
        mandarin: "普通话 Mandarin",
        cantonese: "廣東話 Cantonese",
        korean: "한국어 Korean",
        japanese: "日本語 Japanese",
        tagalog: "Tagalog / Filipino",
        hindi: "हिन्दी Hindi",
      }[lang],
    })),
  );
});

voiceRouter.post("/parse", (req, res) => {
  const { transcript, language } = req.body as {
    transcript?: string;
    language?: VoiceLanguage;
  };

  if (!transcript?.trim()) {
    res.status(400).json({ error: "transcript is required" });
    return;
  }

  const lang = language && LANGUAGES.includes(language) ? language : "mandarin";
  const parsed = parseVoiceQuery(transcript.trim(), lang);

  let stores = getStores({
    cuisine: parsed.cuisine ?? undefined,
    city: parsed.location && parsed.location !== "__CURRENT_LOCATION__" ? parsed.location : undefined,
    query: parsed.product ?? undefined,
  });

  let products = parsed.product
    ? getProducts({ query: parsed.product, cuisine: parsed.cuisine ?? undefined })
    : [];

  res.json({ ...parsed, stores, products });
});