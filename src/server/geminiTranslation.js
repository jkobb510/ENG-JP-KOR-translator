const japaneseKanaPattern = /[\p{Script=Hiragana}\p{Script=Katakana}]/u;
const kanaOnlyJapanesePattern = /^[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Common}\s]+$/u;
const nonJapaneseWordPattern = /[\p{Script=Latin}\p{Script=Han}]/u;

function isKanaOnlyJapanese(text) {
  return japaneseKanaPattern.test(text)
    && kanaOnlyJapanesePattern.test(text)
    && !nonJapaneseWordPattern.test(text);
}

async function translateJapaneseToKorean(text, detectedLanguage, {
  geminiClient,
  geminiModel,
  fallbackTranslate,
}) {
  if (detectedLanguage !== 'ja' || !isKanaOnlyJapanese(text) || !geminiClient) {
    return fallbackTranslate();
  }

  const response = await geminiClient.models.generateContent({
    model: geminiModel,
    contents: text,
    config: {
      systemInstruction: [
        'Translate the provided Japanese text into natural Korean.',
        'Interpret Japanese kana by meaning; do not transliterate its pronunciation into Hangul.',
        'Return only the Korean translation.',
      ].join(' '),
    },
  });

  if (!response || typeof response.text !== 'string' || !response.text.trim()) {
    throw new Error('Gemini returned an empty Korean translation.');
  }

  return response.text.trim();
}

module.exports = {
  isKanaOnlyJapanese,
  translateJapaneseToKorean,
};
