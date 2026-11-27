import { convertLikelyJapaneseRomajiToHiragana } from '../../src/utils/japaneseRomaji.js';

describe('[Unit] Japanese romaji detection', () => {
  test('converts valid Japanese romaji, including sushi, to hiragana', () => {
    expect(convertLikelyJapaneseRomajiToHiragana('takeshi')).toBe('たけし');
    expect(convertLikelyJapaneseRomajiToHiragana('Takeshi')).toBe('たけし');
    expect(convertLikelyJapaneseRomajiToHiragana('sushi')).toBe('すし');
    expect(convertLikelyJapaneseRomajiToHiragana('deshita')).toBe('でした');
  });

  test('preserves punctuation and spaces when converting romaji phrases', () => {
    expect(convertLikelyJapaneseRomajiToHiragana('takeshi, sushi!')).toBe('たけし、 すし！');
  });

  test('preserves ordinary or ambiguous English words', () => {
    expect(convertLikelyJapaneseRomajiToHiragana('hello')).toBe('hello');
    expect(convertLikelyJapaneseRomajiToHiragana('future')).toBe('future');
    expect(convertLikelyJapaneseRomajiToHiragana('banana')).toBe('banana');
    expect(convertLikelyJapaneseRomajiToHiragana('chicken')).toBe('chicken');
    expect(convertLikelyJapaneseRomajiToHiragana('deshi')).toBe('deshi');
    expect(convertLikelyJapaneseRomajiToHiragana('tiramisu')).toBe('tiramisu');
  });

  test('leaves mixed-script, numeric, and empty input unchanged', () => {
    expect(convertLikelyJapaneseRomajiToHiragana('takeshi 日本語')).toBe('takeshi 日本語');
    expect(convertLikelyJapaneseRomajiToHiragana('takeshi 2')).toBe('takeshi 2');
    expect(convertLikelyJapaneseRomajiToHiragana('')).toBe('');
    expect(convertLikelyJapaneseRomajiToHiragana('たけし')).toBe('たけし');
  });
});
