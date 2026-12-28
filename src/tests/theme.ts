import browser from 'browser-env';
import stylish from '../index';

beforeEach(() => {
  browser();
});

afterEach(() => {
  stylish.clearCache();
  stylish.clearTheme();
});

const basicTheme = {
  brandColor: '#eee',
  brandFont: 'Helvetica'
};

describe('stylish themes', () => {
    it('should accept a function for creating classes', () => {
      stylish.createTheme(basicTheme);
      const brandHeader = stylish((theme) => ({
        color: theme.brandColor,
        fontFamily: theme.brandFont,
        fontSize: '2rem',
      }));

      const styleEl = document.head.querySelector('style')!;
      const styleLines = styleEl.innerHTML.split('\n');
      styleLines.length.should.equal(1);
      styleLines[0].should.equal(`.${brandHeader} { color: #eee; font-family: Helvetica; font-size: 2rem; }`);
    });

    it('should accept a function for creating multiple classes', () => {
      stylish.createTheme(basicTheme);
      const [ regular, light, bold ] = stylish(({ brandFont }) => [
        { fontFamily: brandFont },
        { fontFamily: brandFont, fontWeight: '200' },
        { fontFamily: brandFont, fontWeight: '800' },
      ]);

      const styleEl = document.head.querySelector('style')!;
      const styleLines = styleEl.innerHTML.split('\n');
      styleLines.length.should.equal(3);
      styleLines[0].should.equal(`.${regular} { font-family: Helvetica; }`);
      styleLines[1].should.equal(`.${light} { font-family: Helvetica; font-weight: 200; }`);
      styleLines[2].should.equal(`.${bold} { font-family: Helvetica; font-weight: 800; }`);
    });

    it('should return an array when a theme function returns a single item array', () => {
      stylish.createTheme(basicTheme);
      const classNames = stylish(({ brandColor }) => [ { color: brandColor } ]);
      classNames.should.be.Array();
      classNames.length.should.equal(1);
      document.head.querySelector('style')!.innerHTML.should.equal(`.${classNames[0]} { color: #eee; }`);
    });

    it('should accept multiple theme functions', () => {
      stylish.createTheme(basicTheme);
      const [ c1, c2 ] = stylish(
        ({ brandColor }) => ({ color: brandColor }),
        ({ brandFont }) => ({ fontFamily: brandFont })
      );

      const styleLines = document.head.querySelector('style')!.innerHTML.split('\n');
      styleLines.length.should.equal(2);
      styleLines[0].should.equal(`.${c1} { color: #eee; }`);
      styleLines[1].should.equal(`.${c2} { font-family: Helvetica; }`);
    });

    it('should flatten arrays from theme functions mixed with style objects', () => {
      stylish.createTheme(basicTheme);
      const classNames = stylish(
        { color: 'red' },
        ({ brandColor, brandFont }) => [ { color: brandColor }, { fontFamily: brandFont } ]
      );
      classNames.length.should.equal(3);
      const styleLines = document.head.querySelector('style')!.innerHTML.split('\n');
      styleLines[2].should.equal(`.${classNames[2]} { font-family: Helvetica; }`);
    });

    it('should accept nested theme values', () => {
      stylish.createTheme({ font: { large: '2rem' } });
      const className = stylish(({ font }) => ({ fontSize: font.large }));
      document.head.querySelector('style')!.innerHTML.should.equal(`.${className} { font-size: 2rem; }`);
    });
});
