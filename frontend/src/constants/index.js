export const LANGUAGES = [
  "English",
  "Spanish",
  "French",
  "German",
  "Mandarin",
  "Japanese",
  "Korean",
  "Hindi",
  "Portuguese",
  "Italian",
  "Russian",
  "Arabic",
  "Turkish",
  "Dutch",
  "Swedish",
  "Vietnamese",
];

export function capitalize(str) {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function getLanguageFlagCode(language) {
  const map = {
    english: "gb",
    spanish: "es",
    french: "fr",
    german: "de",
    mandarin: "cn",
    japanese: "jp",
    korean: "kr",
    hindi: "in",
    portuguese: "pt",
    italian: "it",
    russian: "ru",
    arabic: "sa",
    turkish: "tr",
    dutch: "nl",
    swedish: "se",
    vietnamese: "vn",
  };
  return map[language?.toLowerCase()] || null;
}
