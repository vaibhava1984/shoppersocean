export const SUPPORTED_BOOK_LANGUAGES = [
  "Bengali",
  "English",
  "French",
  "German",
  "Hindi",
  "Portuguese",
  "Russian",
  "Spanish",
] as const;

export const EXCLUDED_BOOK_LANGUAGES = new Set(["kannada", "malayalam", "tamil", "telugu"]);
export const isBookLanguageAvailable = (language: string) => !EXCLUDED_BOOK_LANGUAGES.has(language.trim().toLocaleLowerCase());
