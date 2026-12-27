import type { AiTranslateLanguageCode } from "./types";

export const LANGUAGE_META: Record<AiTranslateLanguageCode, { native: string; english: string }> = {
  en: { native: "English", english: "English" },
  de: { native: "Deutsch", english: "German" },
  fr: { native: "Français", english: "French" },
  es: { native: "Español", english: "Spanish" },
  ja: { native: "日本語", english: "Japanese" },
  pt: { native: "Português", english: "Portuguese" },
};

export const ALL_LANGUAGES: AiTranslateLanguageCode[] = ["en", "de", "fr", "es", "ja", "pt"];

export const SAMPLE_TEXT =
  "Le mode hors ligne est prêt ! La synchronisation prend maintenant trois secondes. Peux-tu vérifier les traductions avant jeudi ?";

export const SAMPLE_TRANSLATIONS: Partial<Record<AiTranslateLanguageCode, string>> = {
  en: "Offline mode is ready! Sync now takes three seconds. Can you check the translations before Thursday?",
  de: "Der Offline-Modus ist fertig! Die Synchronisierung dauert jetzt drei Sekunden. Kannst du die Übersetzungen vor Donnerstag prüfen?",
  es: "¡El modo sin conexión está listo! La sincronización ahora tarda tres segundos. ¿Puedes revisar las traducciones antes del jueves?",
  ja: "オフラインモードが完成しました！同期にかかる時間は3秒になりました。木曜日までに翻訳を確認してもらえますか？",
  pt: "O modo offline está pronto! A sincronização agora leva três segundos. Podes verificar as traduções antes de quinta-feira?",
};

const STOPWORDS: Record<AiTranslateLanguageCode, string[]> = {
  en: ["the", "is", "and", "you", "before", "now", "takes"],
  de: ["der", "die", "das", "und", "jetzt", "kannst", "vor"],
  fr: ["le", "la", "est", "maintenant", "avant", "les", "des"],
  es: ["el", "la", "está", "ahora", "antes", "puedes", "las"],
  ja: [],
  pt: ["o", "a", "está", "agora", "antes", "podes", "as"],
};

export function detectLanguage(text: string): AiTranslateLanguageCode {
  if (/[\u3040-\u30ff\u4e00-\u9fff]/.test(text)) return "ja";
  const words = new Set(text.toLowerCase().replace(/[^\p{L}\s]/gu, " ").split(/\s+/));
  let best: AiTranslateLanguageCode = "en";
  let score = -1;
  for (const code of ALL_LANGUAGES) {
    const s = STOPWORDS[code].filter(w => words.has(w)).length;
    if (s > score) { score = s; best = code; }
  }
  return best;
}

/** Split into sentences, keeping decimals like 4.2 whole; handles 。！？ */
export function splitSentences(text: string): string[] {
  const parts = text.match(/[^.!?。！？]+(?:\.\d+[^.!?。！？]*)*[.!?。！？]+["'”)]*\s*|[^.!?。！？]+$/g);
  return (parts ?? [text]).map(s => s.trim()).filter(Boolean);
}

/** Streaming chunks of 3–6 words (~10 chars for Japanese). */
export function chunkText(text: string, lang: AiTranslateLanguageCode): string[] {
  if (lang === "ja") {
    const out: string[] = [];
    for (let i = 0; i < text.length; i += 10) out.push(text.slice(i, i + 10));
    return out;
  }
  const words = text.split(/(?<=\s)/);
  const out: string[] = [];
  let i = 0;
  let n = 3;
  while (i < words.length) {
    out.push(words.slice(i, i + n).join(""));
    i += n;
    n = n >= 6 ? 3 : n + 1;
  }
  return out;
}
