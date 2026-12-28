require('should');
import browser from 'browser-env';
import stylish from '../index';
import { id } from '../utils';

beforeEach(() => {
  browser();
});

afterEach(() => {
  stylish.clearCache();
});

const simpleStyles = {
  color: 'red'
}

describe('stylish', () => {
    it('should should have expected functions', () => {
        stylish.should.be.Function();
        stylish.cache.should.be.Function();
        stylish.clearCache.should.be.Function();
        stylish.setConfig.should.be.Function();
        stylish.raw.should.be.Function();
    });

    it('should return a class name', () => {
      const className = stylish(simpleStyles);
      className.should.be.String();
      className.should.startWith('stylish-');
    });

    it('should create a style tag', () => {
      const className = stylish(simpleStyles);
      const styleEl = document.head.querySelector('style')!;
      styleEl.id.should.equal('stylish-sheet');
    });

    it('should reuse the same stylesheet', () => {
      const c1 = stylish(simpleStyles);
      const c2 = stylish({ color: 'blue' });
      const styleEls = document.head.querySelectorAll('style');
      styleEls.length.should.equal(1);

      const styleLines = styleEls[0].innerHTML.split('\n');
      styleLines.length.should.equal(2);
      styleLines[0].should.equal(`.${c1} { color: red; }`);
      styleLines[1].should.equal(`.${c2} { color: blue; }`);
    });

    it('should add the expected styles to the stylesheet', () => {
      const className = stylish(simpleStyles);
      const styleEl = document.head.querySelector('style')!;
      styleEl.innerHTML.should.equal(`.${className} { color: red; }`);
    });

    it('should handle multiple rules', () => {
      const className = stylish({ color: 'red', 'background-color': 'green'});
      const styleEl = document.head.querySelector('style')!;
      styleEl.innerHTML.should.equal(`.${className} { color: red; background-color: green; }`);
    });

    it('should not generate identical styles multiple times.', () => {
      const c1 = stylish(simpleStyles);
      const c2 = stylish(simpleStyles);

      const styleEls = document.head.querySelectorAll('style');
      const styleLines = styleEls[0].innerHTML.split('\n');
      styleLines.length.should.equal(1);
      styleLines[0].should.equal(`.${c1} { color: red; }`);
      c1.should.equal(c2);
    });

    it('should accept multiple objects to batch generate styles', () => {
      const classNames = stylish({
        color: 'red'
      }, {
        color: 'blue'
      });

      classNames.should.be.Array();
      classNames.length.should.equal(2);
      const styleEl = document.head.querySelector('style')!;

      const styleLines = styleEl.innerHTML.split('\n');
      styleLines.length.should.equal(2);
      styleLines[0].should.equal(`.${classNames[0]} { color: red; }`);
      styleLines[1].should.equal(`.${classNames[1]} { color: blue; }`);
    });

    it('should support camelCase style properties', () => {
      const className = stylish({
        backgroundColor: 'tomato',
        border: '1px solid black',
        borderLeftColor: 'green'
      });
      const styleEl = document.head.querySelector('style')!;
      const styleLines = styleEl.innerHTML.split('\n');
      styleLines.length.should.equal(1);
      styleLines[0].should.equal(`.${className} { background-color: tomato; border: 1px solid black; border-left-color: green; }`);
    });

    it('should support numeric values', () => {
      const className = stylish({ color: 'red', opacity: 0, zIndex: 10 });
      const styleEl = document.head.querySelector('style')!;
      styleEl.innerHTML.should.equal(`.${className} { color: red; opacity: 0; z-index: 10; }`);
    });

    it('should skip null, undefined and boolean values', () => {
      const className = stylish({
        color: 'red',
        background: undefined,
        border: null,
        margin: false,
        ':hover': { color: undefined, padding: '1px' }
      });
      const styleEl = document.head.querySelector('style')!;
      const styleLines = styleEl.innerHTML.split('\n');
      styleLines.length.should.equal(2);
      styleLines[0].should.equal(`.${className} { color: red; }`);
      styleLines[1].should.equal(`.${className}:hover { padding: 1px; }`);
    });

    it('should not return the same class for different styles with colliding hashes', () => {
      // these two strings collided under the old 32 bit hash cache key
      const c1 = stylish({ color: '#1a0000' });
      const c2 = stylish({ color: '#2B0000' });
      c1.should.not.equal(c2);

      const styleLines = document.head.querySelector('style')!.innerHTML.split('\n');
      styleLines.length.should.equal(2);
      styleLines[0].should.equal(`.${c1} { color: #1a0000; }`);
      styleLines[1].should.equal(`.${c2} { color: #2B0000; }`);
    });

    it('should reuse the class for styles that only differ by undefined values', () => {
      const c1 = stylish({ color: 'red', background: undefined });
      const c2 = stylish({ color: 'red' });
      c1.should.equal(c2);
      document.head.querySelector('style')!.innerHTML.should.equal(`.${c1} { color: red; }`);
    });

    it('should not cache classes from a call that throws', () => {
      const circular: any = { color: 'blue' };
      circular.self = circular;
      (() => stylish({ color: 'red' }, circular)).should.throw();
      Object.keys(stylish.cache()).length.should.equal(0);

      const className = stylish({ color: 'red' });
      document.head.querySelector('style')!.innerHTML.should.equal(`.${className} { color: red; }`);
    });

    it('should not duplicate identical styles within one call', () => {
      const [c1, c2] = stylish({ color: 'red' }, { color: 'red' });
      c1.should.equal(c2);
      document.head.querySelector('style')!.innerHTML.should.equal(`.${c1} { color: red; }`);
    });

    it('should not hyphenate css custom properties', () => {
      const className = stylish({ '--brandColor': 'red', color: 'var(--brandColor)' });
      document.head.querySelector('style')!.innerHTML.should.equal(`.${className} { --brandColor: red; color: var(--brandColor); }`);
    });

    it('should generate unique ids', () => {
      const ids = new Set<string>();
      for (let i = 0; i < 100000; i++) {
        ids.add(id());
      }
      ids.size.should.equal(100000);
    });

    it('should append to the stylesheet without rewriting existing rules', () => {
      stylish({ color: 'red' });
      const styleEl = document.head.querySelector('style')!;
      const firstNode = styleEl.firstChild;
      stylish({ color: 'blue' });
      styleEl.firstChild!.should.equal(firstNode);
      styleEl.childNodes.length.should.equal(2);
    });
});
