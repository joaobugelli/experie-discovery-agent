/**
 * Recupera e sanitiza a chave de API do Gemini a partir das variáveis de ambiente.
 */
export function getGeminiApiKey(): string | undefined {
  const rawKey =
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_GENAI_API_KEY ||
    process.env.GOOGLE_API_KEY;

  if (!rawKey) return undefined;

  // Limpa eventuais aspas ou espaços ao redor da chave
  return rawKey.replace(/^['"]|['"]$/g, '').trim();
}
