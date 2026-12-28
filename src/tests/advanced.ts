import browser from 'browser-env';
import stylish from '../index';

beforeEach(() => {
  browser();
});

afterEach(() => {
  stylish.clearCache();
});

describe('stylish advanced selectors', () => {
    it('should create rules for pseudo selectors', () => {
      const className = stylish({
        color: 'red',
        ':hover': {
          color: 'green'
        },
        ':first-child': {
          color: 'blue'
        }
      });

      const styleEl = document.head.querySelector('style')!;
      const styleLines = styleEl.innerHTML.split('\n');
      styleLines.length.should.equal(3);
      styleLines[1].should.equal(`.${className}:hover { color: green; }`);
      styleLines[2].should.equal(`.${className}:first-child { color: blue; }`);
    });

    it('should create rules for attribute selectors', () => {
      const className = stylish({
        color: 'red',
        '[role="foo"]': {
          color: 'green'
        }
      });

      const styleEl = document.head.querySelector('style')!;
      const styleLines = styleEl.innerHTML.split('\n');
      styleLines.length.should.equal(2);
      styleLines[1].should.equal(`.${className}[role="foo"] { color: green; }`);
    });

    it('should create rules for sibling selectors', () => {
      const className = stylish({
        color: 'tomato',
        ' + p': {
          color: 'dodgerblue'
        },
        ' ~ p': {
          'border-color': 'crimson'
        }
      });
      const styleEl = document.head.querySelector('style')!;
      const styleLines = styleEl.innerHTML.split('\n');
      styleLines.length.should.equal(3);
      styleLines[1].should.equal(`.${className} + p { color: dodgerblue; }`);
      styleLines[2].should.equal(`.${className} ~ p { border-color: crimson; }`);
    });

    it('should create rules for child selectors', () => {
      const className = stylish({
        color: 'tomato',
        ' p': {
          color: 'dodgerblue'
        },
        ' > p': {
          color: 'crimson'
        }
      });
      const styleEl = document.head.querySelector('style')!;
      const styleLines = styleEl.innerHTML.split('\n');
      styleLines.length.should.equal(3);
      styleLines[1].should.equal(`.${className} p { color: dodgerblue; }`);
      styleLines[2].should.equal(`.${className} > p { color: crimson; }`);
    });

    it('should create psuedo selectors for varadic calls', () => {
      const [c1, c2, c3] = stylish({ color: 'red' }, {
        color: 'blue',
        ':hover': {
          color: 'yellow'
        }
      }, {
        color: 'green',
        ':hover': {
          color: 'yellow'
        }
      });
      const styleEl = document.head.querySelector('style')!;
      const styleLines = styleEl.innerHTML.split('\n');
      styleLines.length.should.equal(5);
      styleLines[1].should.equal(`.${c2} { color: blue; }`);
      styleLines[2].should.equal(`.${c2}:hover { color: yellow; }`);
      styleLines[3].should.equal(`.${c3} { color: green; }`);
      styleLines[4].should.equal(`.${c3}:hover { color: yellow; }`);
    });


    it('should nest multiple', () => {
        const c1 = stylish({
            color: 'red',
            ' > p': {
                color: 'blue',
                ' > strong': {
                    color: 'yellow'
                }
            }
        });
        const styleEl = document.head.querySelector('style')!;
        const styleLines = styleEl.innerHTML.split('\n');
        styleLines.length.should.equal(3);
        styleLines[0].should.equal(`.${c1} { color: red; }`);
        styleLines[1].should.equal(`.${c1} > p { color: blue; }`);
        styleLines[2].should.equal(`.${c1} > p > strong { color: yellow; }`);

    });
    it('should nest infinite', () => {
        const c1 = stylish({
            color: 'red',
            ' > p': {
                color: 'blue',
                ' > strong': {
                    color: 'yellow',
                    ' + span': {
                        fontSize: '1.5rem'
                    }
                }
            }
        });

        const styleEl = document.head.querySelector('style')!;
        const styleLines = styleEl.innerHTML.split('\n');
        styleLines.length.should.equal(4);
        styleLines[0].should.equal(`.${c1} { color: red; }`);
        styleLines[1].should.equal(`.${c1} > p { color: blue; }`);
        styleLines[2].should.equal(`.${c1} > p > strong { color: yellow; }`);
        styleLines[3].should.equal(`.${c1} > p > strong + span { font-size: 1.5rem; }`);

    });

    it('should prefix every selector in a comma separated list', () => {
      const className = stylish({
        color: 'red',
        ':hover, :focus': {
          color: 'green'
        },
        ' > p, span, + a': {
          color: 'blue'
        }
      });
      const styleLines = document.head.querySelector('style')!.innerHTML.split('\n');
      styleLines.length.should.equal(3);
      styleLines[1].should.equal(`.${className}:hover, .${className}:focus { color: green; }`);
      styleLines[2].should.equal(`.${className} > p, .${className} span, .${className} + a { color: blue; }`);
    });

    it('should not split commas inside parens, brackets or quotes', () => {
      const className = stylish({
        ':is(:hover, :focus)': { color: 'green' },
        '[data-x="a,b"], [title=\'c,d\']': { color: 'blue' }
      });
      const styleLines = document.head.querySelector('style')!.innerHTML.split('\n');
      styleLines.length.should.equal(2);
      styleLines[0].should.equal(`.${className}:is(:hover, :focus) { color: green; }`);
      styleLines[1].should.equal(`.${className}[data-x="a,b"], .${className}[title='c,d'] { color: blue; }`);
    });

    it('should combine comma separated lists when nesting', () => {
      const className = stylish({
        ' > p, > li': {
          ':hover, :focus': { color: 'green' }
        }
      });
      const styleLines = document.head.querySelector('style')!.innerHTML.split('\n');
      styleLines.length.should.equal(1);
      styleLines[0].should.equal([
        `.${className} > p:hover`,
        `.${className} > p:focus`,
        `.${className} > li:hover`,
        `.${className} > li:focus`
      ].join(', ') + ' { color: green; }');
    });

    it('should not emit rules without declarations', () => {
      const className = stylish({
        ' > p': {
          ' > strong': { color: 'red' }
        }
      });
      const styleLines = document.head.querySelector('style')!.innerHTML.split('\n');
      styleLines.length.should.equal(1);
      styleLines[0].should.equal(`.${className} > p > strong { color: red; }`);
    });

    it('should wrap @media rules around the class', () => {
      const className = stylish({
        color: 'red',
        '@media (max-width: 600px)': {
          color: 'blue',
          ':hover': { color: 'green' }
        }
      });
      const styleLines = document.head.querySelector('style')!.innerHTML.split('\n');
      styleLines.length.should.equal(2);
      styleLines[0].should.equal(`.${className} { color: red; }`);
      styleLines[1].should.equal(`@media (max-width: 600px) { .${className} { color: blue; } .${className}:hover { color: green; } }`);
    });

    it('should support at rules inside nested selectors', () => {
      const className = stylish({
        ':hover, :focus': {
          color: 'red',
          '@media print': { color: 'black' }
        }
      });
      const styleLines = document.head.querySelector('style')!.innerHTML.split('\n');
      styleLines.length.should.equal(2);
      styleLines[0].should.equal(`.${className}:hover, .${className}:focus { color: red; }`);
      styleLines[1].should.equal(`@media print { .${className}:hover, .${className}:focus { color: black; } }`);
    });

    it('should support nested at rules', () => {
      const className = stylish({
        '@media screen': {
          '@supports (display: grid)': { display: 'grid' }
        }
      });
      const styleLines = document.head.querySelector('style')!.innerHTML.split('\n');
      styleLines.length.should.equal(1);
      styleLines[0].should.equal(`@media screen { @supports (display: grid) { .${className} { display: grid; } } }`);
    });

    it('should not emit empty at rules', () => {
      stylish({
        color: 'red',
        '@media print': { color: undefined }
      });
      const styleLines = document.head.querySelector('style')!.innerHTML.split('\n');
      styleLines.length.should.equal(1);
    });

});
