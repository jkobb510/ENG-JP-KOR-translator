const {
  isKanaOnlyJapanese,
  translateJapaneseToKorean,
} = require('../../src/server/geminiTranslation');

describe('[Unit] Gemini Japanese translation', () => {
  test('recognizes kana-only Japanese but excludes kanji and Latin text', () => {
    expect(isKanaOnlyJapanese('じゅういちがつ')).toBe(true);
    expect(isKanaOnlyJapanese('じゅういちがつ。')).toBe(true);
    expect(isKanaOnlyJapanese('十一月')).toBe(false);
    expect(isKanaOnlyJapanese('November がつ')).toBe(false);
  });

  test('asks Gemini for a semantic Korean translation of kana-only Japanese', async () => {
    const geminiClient = {
      models: {
        generateContent: jest.fn().mockResolvedValue({ text: ' 11월\n' }),
      },
    };
    const fallbackTranslate = jest.fn();

    await expect(
      translateJapaneseToKorean('じゅういちがつ', 'ja', {
        geminiClient,
        geminiModel: 'gemini-3.8-flash',
        fallbackTranslate,
      })
    ).resolves.toBe('11월');

    expect(geminiClient.models.generateContent).toHaveBeenCalledWith({
      model: 'gemini-3.8-flash',
      contents: 'じゅういちがつ',
      config: {
        systemInstruction: expect.stringContaining('do not transliterate its pronunciation'),
      },
    });
    expect(fallbackTranslate).not.toHaveBeenCalled();
  });

  test('uses the existing translator when input is not kana-only Japanese or Gemini is unset', async () => {
    const fallbackTranslate = jest.fn().mockResolvedValue('fallback');

    await expect(
      translateJapaneseToKorean('十一月', 'ja', {
        geminiClient: { models: { generateContent: jest.fn() } },
        geminiModel: 'gemini-3.8-flash',
        fallbackTranslate,
      })
    ).resolves.toBe('fallback');
    await expect(
      translateJapaneseToKorean('じゅういちがつ', 'ja', {
        geminiClient: null,
        geminiModel: 'gemini-3.8-flash',
        fallbackTranslate,
      })
    ).resolves.toBe('fallback');
    await expect(
      translateJapaneseToKorean('hello', 'en', {
        geminiClient: { models: { generateContent: jest.fn() } },
        geminiModel: 'gemini-3.8-flash',
        fallbackTranslate,
      })
    ).resolves.toBe('fallback');

    expect(fallbackTranslate).toHaveBeenCalledTimes(3);
  });

  test('fails explicitly when Gemini returns no translation', async () => {
    const geminiClient = {
      models: {
        generateContent: jest.fn().mockResolvedValue({ text: '' }),
      },
    };

    await expect(
      translateJapaneseToKorean('じゅういちがつ', 'ja', {
        geminiClient,
        geminiModel: 'gemini-3.8-flash',
        fallbackTranslate: jest.fn(),
      })
    ).rejects.toThrow('Gemini returned an empty Korean translation.');
  });
});
