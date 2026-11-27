import { jest, describe, test, expect, beforeEach, afterEach } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react';
import App from '../../src/App.jsx';
import StudyRow from '../../src/components/StudyRow.jsx';
import { createJsonResponse, getTranslateCalls, mockTranslateResponse } from '../test-utils.js';

const TRANSLATE_DEBOUNCE_MS = 1000;

async function typeAndWaitForDebounce(value) {
  fireEvent.change(screen.getByPlaceholderText('Enter text'), { target: { value } });
  await act(async () => {
    await jest.advanceTimersByTimeAsync(TRANSLATE_DEBOUNCE_MS);
  });
}

function renderStudyRow() {
  render(
    <table>
      <tbody>
        <StudyRow
          row={{
            id: 1,
            word: '猫',
            translation: '고양이',
            translation2: 'cat',
            translation3: 'gato',
          }}
          onUpdateCell={jest.fn()}
          onSaveRow={jest.fn()}
          onDelete={jest.fn()}
          onAddImage={jest.fn()}
          onCellKeyDown={jest.fn()}
        />
      </tbody>
    </table>
  );
}

describe('[Spanish] App translations', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    global.fetch = jest.fn();
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  test('shows Spanish below Hangul for English input', async () => {
    mockTranslateResponse(() =>
      createJsonResponse({
        detected: 'en',
        ja: { text: '夢', furigana: 'ゆめ', romanization: 'yume' },
        ko: { text: '꿈', romanization: 'kkum' },
        en: { text: 'dream' },
        es: { text: 'sueño' },
      })
    );

    render(<App />);
    await typeAndWaitForDebounce('dream');

    expect(await screen.findByText('꿈')).toBeInTheDocument();
    expect(screen.getByText('sueño')).toBeInTheDocument();
  });

  test('does not show English as a translation when English is the source', async () => {
    mockTranslateResponse(() =>
      createJsonResponse({
        detected: 'en',
        ja: { text: 'こんにちは', furigana: null, romanization: 'konnichiwa' },
        ko: { text: '안녕하세요', romanization: 'annyeonghaseyo' },
        en: { text: 'hello' },
        es: { text: 'Hola' },
      })
    );

    render(<App />);
    await typeAndWaitForDebounce('hello');

    expect(await screen.findByText('Hola')).toBeInTheDocument();
    expect(document.querySelector('.en-text')).not.toBeInTheDocument();
  });

  test('shows English but not Spanish again when Spanish is the source', async () => {
    mockTranslateResponse(() =>
      createJsonResponse({
        detected: 'es',
        ja: { text: 'こんにちは', furigana: null, romanization: 'konnichiwa' },
        ko: { text: '안녕하세요', romanization: 'annyeonghaseyo' },
        en: { text: 'hello' },
        es: { text: 'Hola' },
      })
    );

    render(<App />);
    await typeAndWaitForDebounce('Hola');

    expect(await screen.findByText('hello')).toBeInTheDocument();
    expect(document.querySelector('.es-text')).not.toBeInTheDocument();
  });

  test.each([
    ['¿Cómo estás?', 'How are you?', '¿Cómo estás?'],
    ['Buenos días', 'Good morning', 'Buenos días'],
    ['El niño tiene 2 libros.', 'The boy has 2 books.', 'El niño tiene 2 libros.'],
  ])('preserves Spanish edge-case input %s', async (spanishText, englishText, _expectedSource) => {
    mockTranslateResponse(() =>
      createJsonResponse({
        detected: 'es',
        ja: { text: '翻訳', furigana: null, romanization: 'hon-yaku' },
        ko: { text: '번역', romanization: 'beonyeok' },
        en: { text: englishText },
        es: { text: spanishText },
      })
    );

    render(<App />);
    await typeAndWaitForDebounce(spanishText);

    expect(await screen.findByText(englishText)).toBeInTheDocument();
  });

  test('does not request translation for whitespace-only input', async () => {
    mockTranslateResponse(() => createJsonResponse({}));

    render(<App />);
    await typeAndWaitForDebounce('   ');

    expect(getTranslateCalls()).toHaveLength(0);
  });

  test('shows a Spanish server error without stale results', async () => {
    mockTranslateResponse(() =>
      createJsonResponse({ error: 'Spanish translation failed' }, { ok: false, status: 500 })
    );

    render(<App />);
    await typeAndWaitForDebounce('hola');

    expect(await screen.findByText('Error: Spanish translation failed')).toBeInTheDocument();
    expect(document.querySelector('.es-text')).not.toBeInTheDocument();
  });
});

describe('[Spanish] Study table', () => {
  test('cycles to Spanish as the fourth language', () => {
    renderStudyRow();

    fireEvent.click(screen.getByRole('button', { name: 'Show Korean' }));
    fireEvent.transitionEnd(document.querySelector('.study-flip-front'), {
      propertyName: 'transform',
    });
    fireEvent.click(screen.getByRole('button', { name: 'Show English' }));
    fireEvent.transitionEnd(document.querySelector('.study-flip-front'), {
      propertyName: 'transform',
    });
    fireEvent.click(screen.getByRole('button', { name: 'Show Spanish' }));
    fireEvent.transitionEnd(document.querySelector('.study-flip-front'), {
      propertyName: 'transform',
    });

    expect(document.querySelector('.study-flip-front .editable-cell-content').textContent).toBe('gato');
  });

  test('cycles from Spanish back to Japanese', () => {
    renderStudyRow();

    for (let index = 0; index < 3; index += 1) {
      fireEvent.click(screen.getByRole('button', { name: /Show/ }));
      fireEvent.transitionEnd(document.querySelector('.study-flip-front'), {
        propertyName: 'transform',
      });
    }
    fireEvent.click(screen.getByRole('button', { name: 'Show Japanese' }));
    fireEvent.transitionEnd(document.querySelector('.study-flip-front'), {
      propertyName: 'transform',
    });

    expect(document.querySelector('.study-flip-front .editable-cell-content').textContent).toBe('猫');
  });
});
