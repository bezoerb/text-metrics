/* eslint-env es6, browser, jest */
import {init, utils} from '..';

const {getContext2d} = utils;

describe('index', () => {
  beforeAll(async () => {});

  test('Compute with without element', () => {
    const expected = getContext2d('400 30px Helvetica, Arial, sans-serif').measureText('test');

    const value = init({
      'font-size': '30px',
      'font-weight': '400',
      'font-family': 'Helvetica, Arial, sans-serif',
    }).width('test');

    expect(value).toBe(expected.width);
  });

  test('Does not break without element', () => {
    const value = init();

    expect(value.lines()).toMatchObject([]);
    expect(value.maxFontSize()).toBe(undefined);
    expect(value.width()).toBe(0);
    expect(value.height()).toBe(0);
  });

  test('Compute width for h1', () => {
    const expected = getContext2d('500 36px Helvetica, Arial, sans-serif').measureText('TEST');

    const element = document.querySelector('h1');
    const value = init(element).width('TEST');
    expect(value).toBe(expected.width);
  });

  test('Compute width for h2', () => {
    // Lowercase as this get's applied via css
    const expected = getContext2d('500 30px Helvetica, Arial, sans-serif').measureText('test');

    const element = document.querySelector('h2');
    const value = init(element).width('TEST');
    expect(value).toBe(expected.width);
  });

  test('Computes width', () => {
    const element = document.querySelector('h1');
    const metrics = init(element);
    const v1 = metrics.width('-');
    const v2 = metrics.width('--');
    const v3 = metrics.width('---');

    expect(v1 < v2 < v3).toBeTruthy();
  });

  test('Computes maxFontSize', () => {
    const element = document.querySelector('#max-font-size');
    const value = init(element).maxFontSize('unicorn');
    expect(value).toBe('182px');
  });

  test('computes lines correctly', () => {
    const expected = [
      'Lorem ipsum dolor sit amet, con-',
      'sectur adipisicing elit. Aliquam',
      'atque cum dolor explicabo ★.',
    ];
    const element = document.querySelector('[data-test="1"]');
    const instance = init(element);

    const lines = instance.lines();
    expect(lines.length).toBe(expected.length);
    // eslint-disable-next-line unicorn/no-for-loop
    for (let i = 0; i < lines.length; i++) {
      expect(lines[i]).toBe(expected[i]);
    }
  });

  test('Computes lines', () => {
    const element = document.querySelector('#height');

    const text =
      'Lorem ipsum dolor sit amet, consectetur adipisicing elit. Aliquam atque cum dolor explicabo incidunt.';
    const expected = [
      'Lorem ipsum',
      'dolor sit amet,',
      'consectetur',
      'adipisicing elit.',
      'Aliquam atque',
      'cum dolor',
      'explicabo',
      'incidunt.',
    ];

    const value = init(element).lines(text);

    expect(value.length).toBe(expected.length);

    for (const [i, element] of value.entries()) {
      expect(element).toBe(expected[i]);
    }
  });

  test('Computes lines with breaks', () => {
    const element = document.querySelector('#lines');
    const text =
      'Lo&shy;rem ipsum d&shy;o&shy;lor sit amet, c&shy;onsectur a&shy;dipisicing elit. Aliquam atque cum dolor explicabo &bigstar;.';
    const expected = [
      'Lorem',
      'ipsum dolor',
      'sit amet, c-',
      'onsectur a-',
      'dipisicing',
      'elit. Aliquam',
      'atque cum',
      'dolor',
      'explicabo',
      '&bigstar;.',
    ];

    const value = init(element).lines(text);

    expect(value.length).toBe(expected.length);

    for (const [i, element] of value.entries()) {
      expect(element).toBe(expected[i]);
    }
  });

  test('Computes lines with break-all', () => {
    const element = document.querySelector('#lines-break');
    // Need to pass text as the jsdom implementation of innerText differs from browsers
    // https://github.com/tmpvar/jsdom/issues/1245
    const text =
      'Lorem ipsum d&shy;o&shy;lor sit amet, c&mdash;onsectur a&mdash;dipisicing elit. Ali<br/>quam atque cum dolor explicabo incidunt.';
    const expected = [
      'Lorem ipsum d-',
      'olor sit amet, c',
      '—onsectur a—',
      'dipisicing elit. Al',
      'i',
      'quam atque cu',
      'm dolor explica',
      'bo incidunt.',
    ];

    const value = init(element).lines(text);

    expect(value.length).toBe(expected.length);

    for (const [i, element] of value.entries()) {
      expect(element).toBe(expected[i]);
    }
  });

  test('Computes height', () => {
    const text =
      'Lorem ipsum dolor sit amet, consectetur adipisicing elit. Aliquam atque cum dolor explicabo incidunt.';

    const value = init({
      'font-size': '14px',
      'line-height': '20px',
      'font-family': 'Helvetica, Arial, sans-serif',
      'font-weight': '400',
      width: 100,
    }).height(text);

    expect(value).toBe(160);
  });

  test('Consider letter- and word-spacing', () => {
    const referenceline = 'sit amet, consectetur';
    const reference = getContext2d('500 24px Helvetica, Arial, sans-serif').measureText(referenceline);
    // Width + word-spacing (10px) + letter-spacing (2px)
    const referenceWidth = reference.width + 20 + referenceline.length * 2;
    const element = document.querySelector('h3');
    const metrics = init(element, {'line-height': '26px'});

    const lines = metrics.lines();
    const width = metrics.width(null, {multiline: true});
    const height = metrics.height();

    const expected = [
      'Lorem ipsum dolor',
      'sit amet, consectetur',
      'adipisicing elit.',
      'Aliquam atque cum',
      'dolor explicabo',
      'incidunt.',
    ];

    expect(lines.length).toBe(expected.length);

    for (const [i, element] of lines.entries()) {
      expect(element).toBe(expected[i]);
    }

    expect(width).toBe(referenceWidth);
    expect(height).toBe(26 * expected.length);
  });

  test('Consider multiple line breaking characters', () => {
    const text =
      'Von Kabeljau über Lachs und Thunfisch bis hin zu Zander – unsere Fisch-Vielfalt wird Sie begeistern. Bestimmt!';
    const lines = init({
      'font-size': '14px',
      'line-height': '20px',
      'font-family': 'Helvetica, Arial, sans-serif',
      'font-weight': '400',
      width: 400,
    }).lines(text);

    const expected = [
      'Von Kabeljau über Lachs und Thunfisch bis hin zu Zander –',
      'unsere Fisch-Vielfalt wird Sie begeistern. Bestimmt!',
    ];

    expect(lines.length).toBe(expected.length);
    for (const [i, element] of lines.entries()) {
      expect(element).toBe(expected[i]);
    }
  });

  test.skip('Computes lines with one very long word', () => {
    const element = document.querySelector('#height');
    const text =
      'Craspharetrapharetragravida.Vivamusconsequatlacusvelposuerecongue.Duisaloremvitaeexauctorscelerisquenoneuturpis.Utimperdietmagnasitametjustobibendumvehicula.';
    const expected = [
      'Craspharetraph',
      'aretragravida.Vi',
      'vamusconsequ',
      'atlacusvelposu',
      'erecongue.Duis',
      'aloremvitaeexa',
      'uctorscelerisqu',
      'enoneuturpis.Ut',
      'imperdietmagn',
      'asitametjustobi',
      'bendumvehicul',
      'a.',
    ];

    const value = init(element).lines(text, {}, {'word-break': 'break-all'});

    expect(value.length).toBe(expected.length);

    for (const [i, element] of value.entries()) {
      expect(element).toBe(expected[i]);
    }
  });

  test('correctly handles whitespace ', () => {
    const text = 'a   b';
    const expected1 = getContext2d('400 30px sans-serif').measureText(text.replace(/\s+/, ' '));
    const expected2 = getContext2d('400 30px sans-serif').measureText(text);

    const styles = {
      'font-size': '30px',
      'font-weight': '400',
      'font-family': 'sans-serif',
    };

    const valueDefault = init(styles).width(text);
    const valuePre = init({...styles, 'white-space': 'pre'}).width(text);
    const valuePreWrap = init({...styles, 'white-space': 'pre-wrap'}).width(text);
    const valuePreLine = init({...styles, 'white-space': 'pre-line'}).width(text);
    expect(valueDefault).toBe(expected1.width);
    expect(valuePreLine).toBe(expected1.width);
    expect(valuePre).toBe(expected2.width);
    expect(valuePreWrap).toBe(expected2.width);
  });

  test.each(['pre', 'pre-wrap', 'break-spaces'])('preserves spaces when measuring %s', (whiteSpace) => {
    const metrics = init({whiteSpace, fontFamily: 'sans-serif'});
    const ctx = getContext2d('400 16px sans-serif');

    for (const text of ['   ', ' a  b ']) {
      const expected = ctx.measureText(text).width;
      expect(metrics.width(text)).toBe(expected);
      expect(metrics.width(text, {multiline: true})).toBe(expected);
      expect(metrics.lines(text)).toEqual([text]);
      expect(metrics.lines(text, {width: 1000}, {wordBreak: 'break-all'})).toEqual([text]);
    }
  });

  test('preserves spaces around line breaks and respects white-space overrides', () => {
    const element = document.createElement('div');
    element.style.whiteSpace = 'pre-wrap';
    element.textContent = ' a  \n b ';
    const metrics = init(element, {width: 1000});

    expect(metrics.lines()).toEqual([' a  ', ' b ']);
    expect(metrics.lines(' a  b ', {}, {whiteSpace: 'normal'})).toEqual(['a b']);
  });

  test('wraps preserved spaces according to white-space', () => {
    const metrics = init({width: 1});
    expect(metrics.lines('a  b', {}, {whiteSpace: 'pre'})).toEqual(['a  b']);
    expect(metrics.lines('a  b', {}, {whiteSpace: 'pre-wrap'})).toEqual(['a  ', 'b']);
    expect(metrics.lines('a  b', {}, {whiteSpace: 'break-spaces'})).toEqual(['a ', ' ', 'b']);

    const width = Math.ceil(metrics.width('a b'));
    expect(metrics.lines('a b  ', {width}, {whiteSpace: 'pre-wrap'})).toEqual(['a b  ']);
  });
});
