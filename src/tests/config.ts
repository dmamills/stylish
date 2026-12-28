import browser from 'browser-env';
import stylish from '../index';

beforeEach(() => {
  browser();
});

afterEach(() => {
  stylish.clearCache();
  stylish.resetConfig();
});

const simpleStyles = {
  color: 'red'
};

describe('stylish config', () => {

  it('should allow stylesheet id to be customized', () => {
    stylish.setConfig({
      styleSheetId: 'custom-id'
    });

    const className = stylish(simpleStyles);
    const styleEl = document.head.querySelector('style')!;
    styleEl.id.should.equal('custom-id');
  });

  it('should allow class name prefix to be customized', () => {
    stylish.setConfig({
      classPrefix: 'custom'
    });

    const className = stylish(simpleStyles);
    className.should.startWith('custom-');
  });

  it('should allow for id generation to be customize', () => {
    stylish.setConfig({
      id: (() => {
        let i = 1;
        return () => i++;
      })()
    });

      const c1 = stylish(simpleStyles);
      const c2 = stylish({ color: 'blue' });
      c1.should.equal('stylish-1');
      c2.should.equal('stylish-2');
  });

  it('should keep earlier settings when setting new ones', () => {
    stylish.setConfig({ classPrefix: 'custom' });
    stylish.setConfig({ styleSheetId: 'custom-id' });

    const className = stylish(simpleStyles);
    className.should.startWith('custom-');
    document.head.querySelector('style')!.id.should.equal('custom-id');
  });

  it('should restore the defaults when resetConfig is called', () => {
    stylish.setConfig({ classPrefix: 'custom', styleSheetId: 'custom-id' });
    stylish.resetConfig();

    const className = stylish(simpleStyles);
    className.should.startWith('stylish-');
    document.head.querySelector('style')!.id.should.equal('stylish-sheet');
  });
});
