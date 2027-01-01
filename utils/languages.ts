export const SUPPORTED_BOOK_LANGUAGES = [
  "Bengali",
  "English",
  "French",
  "German",
  "Hindi",
  "Indonesian",
  "Italian",
  "Japanese",
  "Portuguese",
  "Spanish",
] as const;

export const EXCLUDED_BOOK_LANGUAGES = [
  "Russian",
  "Kannada",
  "Malayalam",
  "Tamil",
  "Telugu",
] as const;

export function isExcludedBookLanguage(language: string | null | undefined): boolean {
  const normalized = String(language ?? "").trim().toLocaleLowerCase();
  return EXCLUDED_BOOK_LANGUAGES.some((excluded) => excluded.toLocaleLowerCase() === normalized);
}
