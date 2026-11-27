import * as wanakana from 'wanakana';

const romanizedTextPattern = /^[A-Za-z\s.,!?'"-]+$/;
const japaneseRomajiMarkerPattern = /(?:shi|chi|tsu|fu|ji|kya|kyu|kyo|sha|shu|sho|cha|chu|cho|rya|ryu|ryo)/i;
const latinLetterPattern = /[A-Za-z]/;
const removableRomajiPunctuationPattern = /[\s.,!?'"-]/g;
const ambiguousRomanizedWords = new Set(['deshi']);

export function convertLikelyJapaneseRomajiToHiragana(text) {
  const normalizedInput = text.replace(removableRomajiPunctuationPattern, '').toLowerCase();
  if (ambiguousRomanizedWords.has(normalizedInput)) {
    return text;
  }

  if (!romanizedTextPattern.test(text) || !japaneseRomajiMarkerPattern.test(text)) {
    return text;
  }

  const hiraganaText = wanakana.toHiragana(text);
  const normalizedRoundTrip = wanakana.toRomaji(hiraganaText)
    .replace(removableRomajiPunctuationPattern, '')
    .toLowerCase();

  if (latinLetterPattern.test(hiraganaText) || normalizedRoundTrip !== normalizedInput) {
    return text;
  }

  return hiraganaText;
}
