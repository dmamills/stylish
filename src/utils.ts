const UPPERCASE_REGEX = /([A-Z])/g;
const MS_REGEX = /^ms-/;
const KEYFRAMES_REGEX = /^@keyframes/;
const AT_RULE_REGEX = /^@/;
const CUSTOM_PROPERTY_REGEX = /^--/;

// a counter keeps ids unique within this copy of stylish. the random
// fixed length prefix keeps two copies on one page from colliding
const INSTANCE_ID = Math.random().toString(36).slice(2, 6).padEnd(4, '0');
let idCount = 0;

const id = () : string => {
  idCount++;
  return `${INSTANCE_ID}${idCount.toString(36)}`;
};

const stringify = (selector: string, arr: string[]) : string => {
  return `${selector} { ${arr.join(" ")} }`;
};

const hyphenateStyleName = (name: string) : string => {
  // custom properties are case sensitive, so leave them alone
  if (CUSTOM_PROPERTY_REGEX.test(name)) {
    return name;
  }

  return name
    .replace(UPPERCASE_REGEX, '-$1')
    .toLowerCase()
    .replace(MS_REGEX, '-ms-');
};

const isKeyframes = (str: string) : boolean => {
  return KEYFRAMES_REGEX.test(str);
};

const isAtRule = (str: string) : boolean => {
  return AT_RULE_REGEX.test(str);
};

// splits a selector list on top level commas, ignoring commas inside
// parens (e.g. :is(a, b)), attribute brackets and quoted strings
const splitSelector = (selector: string) : string[] => {
  const parts: string[] = [];
  let depth = 0, quote: string | null = null, start = 0;
  for (let i = 0; i < selector.length; i++) {
    const chr = selector[i];
    if (chr === '\\') {
      i++;
    } else if (quote) {
      if (chr === quote) quote = null;
    } else if (chr === '"' || chr === "'") {
      quote = chr;
    } else if (chr === '(' || chr === '[') {
      depth++;
    } else if (chr === ')' || chr === ']') {
      depth--;
    } else if (chr === ',' && depth === 0) {
      parts.push(selector.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(selector.slice(start));
  return parts;
};

export {
  id,
  stringify,
  hyphenateStyleName,
  isKeyframes,
  isAtRule,
  splitSelector
};
