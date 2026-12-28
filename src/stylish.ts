import { stringify, hyphenateStyleName, isKeyframes, isAtRule, splitSelector } from './utils';
import { settings, config, resetConfig } from './config';
const keys = Object.keys;

type StyleValue = string | number | boolean | null | undefined | StyleObject;
interface StyleObject {
  [key: string]: StyleValue
}

type Theme = Record<string, any>;
type ThemeFunction = (theme: Theme) => StyleObject | StyleObject[];
type StylishArg = StyleObject | ThemeFunction;

let cache: Record<string, string> = {};
let theme: Theme = {};

function createOrUpdateStyledNode(content: string) {
  const { styleSheetId } = settings();
  const existing = document.getElementById(styleSheetId);
  if (existing) {
    existing.appendChild(document.createTextNode(`\n${content}`));
    return;
  }
  const el = document.createElement("style");
  el.setAttribute("id", styleSheetId);
  el.textContent = content;
  document.head.appendChild(el);
}

interface GeneratedRules {
  className: string
  cssRules?: string[]
  cacheKey?: string
}

const isSkipped = (value: unknown) : value is null | undefined | boolean => value == null || typeof value === 'boolean';
const isDeclaration = (value: unknown) : value is string | number => typeof value === 'string' || typeof value === 'number';

// after a comma, whitespace is just formatting. a type selector or
// combinator can't be compounded onto the class, so it gets a space back
const LIST_DESCENDANT_REGEX = /^[a-zA-Z*>+~]/;

function nestSelectors(parents: string[], key: string) : string[] {
  const parts = splitSelector(key).map((part, i) => {
    if (i === 0) return part;
    part = part.trim();
    return LIST_DESCENDANT_REGEX.test(part) ? ` ${part}` : part;
  });
  return parents.reduce((acc, parent) => {
    acc.push(...parts.map(part => `${parent}${part}`));
    return acc;
  }, [] as string[]);
}

function keyframes(className: string, styles: StyleObject) : string {
  const base = `@keyframes ${className} {`;
  const timings = keys(styles).map(timing => {
    const timingValues = styles[timing] as StyleObject;
    const timingStyles = keys(timingValues)
      .filter(timingStyle => !isSkipped(timingValues[timingStyle]))
      .map(timingStyle => {
        return `${hyphenateStyleName(timingStyle)}: ${timingValues[timingStyle]};`;
      });
      return `${timing} { ${timingStyles.join(' ')} }`;
  });

  return `${base} ${timings.join(' ')} }`;
}

function generateClass(styles: StyleObject, pending: Record<string, string>) : GeneratedRules {
  const { id, classPrefix } = settings();
  const cacheKey = JSON.stringify(styles);

  if(cache[cacheKey] || pending[cacheKey]) {
    return { className: cache[cacheKey] || pending[cacheKey] };
  }

  const className = `${classPrefix}-${id()}`;
  const selector = `.${className}`;

  const rootKeys = keys(styles);
  if(rootKeys.length == 1 && isKeyframes(rootKeys[0])) {
    const cssRules = [ keyframes(className, styles[rootKeys[0]] as StyleObject) ];
    return { className, cssRules, cacheKey };
  }

  const toSelector = (suffixes: string[]) => suffixes.map(s => `${selector}${s}`).join(', ');

  // returns the rule for obj's own declarations, followed by its nested
  // rules in the order they were written
  function parse(obj: StyleObject, parents: string[]) : string[] {
    const declarations: string[] = [];
    const nestedRules: string[] = [];

    keys(obj).forEach(k => {
      const value = obj[k];
      if (isSkipped(value)) {
        return;
      }

      if (isDeclaration(value)) {
        declarations.push(`${hyphenateStyleName(k)}:`, `${value};`);
      } else if (isAtRule(k)) {
        const innerRules = parse(value, parents);
        if (innerRules.length) {
          nestedRules.push(`${k} { ${innerRules.join(' ')} }`);
        }
      } else {
        nestedRules.push(...parse(value, nestSelectors(parents, k)));
      }
    });

    if (!declarations.length) {
      return nestedRules;
    }

    return [ stringify(toSelector(parents), declarations), ...nestedRules ];
  }

  return {
    className,
    cssRules: parse(styles, ['']),
    cacheKey
  };
}

// generates every class before touching the stylesheet or cache, so a
// throw part way through doesn't leave cached classes with no css
function insertClasses(stylesList: StyleObject[]) : string[] {
  const pending: Record<string, string> = {};
  const generated = stylesList.map(styles => {
    const rules = generateClass(styles, pending);
    if(rules.cacheKey) {
      pending[rules.cacheKey] = rules.className;
    }
    return rules;
  });

  const cssRules = generated.reduce((acc, { cssRules }) => {
    if(cssRules) {
      acc.push(...cssRules);
    }
    return acc;
  }, [] as string[]);

  if(cssRules.length) {
    createOrUpdateStyledNode(cssRules.join('\n'));
  }

  Object.assign(cache, pending);
  return generated.map(({ className }) => className);
}

/**
* Adds raw css to the stylesheet
* @tutorial raw
* @param {string} str
* @memberof stylish
*/
function raw(str: string) {
  str = str.replace(/\s+/g, " ");
  createOrUpdateStyledNode(str);
}

const resolveTheme = (arg: StylishArg) => typeof arg === 'function' ? arg(theme) : arg;

function stylish(styles: StyleObject) : string;
function stylish(fn: (theme: Theme) => StyleObject[]) : string[];
function stylish(fn: (theme: Theme) => StyleObject) : string;
function stylish(...styles: StylishArg[]) : string[];
function stylish(...args: StylishArg[]) : string | string[] {
  // theme functions can return an array of style objects, which are
  // flattened in to the list of classes being created
  const resolved = args.map(resolveTheme);
  const classNames = insertClasses(([] as StyleObject[]).concat(...resolved));

  if(resolved.length === 1 && !Array.isArray(resolved[0])) {
    return classNames[0];
  }

  return classNames;
}

/**
* Gets the current cache object
* @tutorial cache
* @returns {Object} cache
* @memberof stylish
*/
const getCache = () => cache;

/**
* Gets the current theme object
* @tutorial theme
* @returns {Object} theme
* @memberof stylish
*/
const getTheme = () => theme;

/**
* Clears the style object cache
* @tutorial cache
* @memberof stylish
*/
const clearCache = () => { cache = {}; };

/**
* Clears current theme object
* @tutorial theme
* @memberof stylish
*/
const clearTheme = () => { theme = {}; };

/**
 * Creates or overwrites the current theme
 * @param {Object} newTheme
 * @tutorial theme
 * @memberof stylish
 */
const createTheme = (newTheme: Theme) => { theme = newTheme; };


stylish.raw = raw;
stylish.setConfig = config;
stylish.resetConfig = resetConfig;
stylish.cache = getCache;
stylish.theme = getTheme;
stylish.createTheme = createTheme;
stylish.clearCache = clearCache;
stylish.clearTheme = clearTheme;

export type {
  StyleObject,
  Theme,
  ThemeFunction
};

export default stylish;
