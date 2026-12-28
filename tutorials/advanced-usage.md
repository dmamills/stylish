The basic examples page showcases something you can accomplish with just inline styles. What makes stylish very handy is that you are able to use pseudo, sibling, and nested selectors, as well as media queries.

## pseudo

```javascript
const linkText = stylish({
  color: 'blue',
  ':hover': {
    color: 'darkblue'
  }
}); // => 'stylish-xxxx'

/*
* generates:
 .stylish-xxxx { color: blue; }
 .stylish-xxxx:hover { color: darkblue; }
*/
```

## sibling

```javascript
const blueParagraphs = stylish({
  color: 'blue',
  ' + p': {
    color: 'darkblue'
  }
}); // => 'stylish-xxxx'

/*
* generates:
 .stylish-xxxx { color: blue; }
 .stylish-xxxx + p { color: darkblue; }
*/
```

## nesting

```javascript
const blueParagraphs = stylish({
  color: 'blue',
  ':hover': {
    color: 'darkblue',
    ' > strong': {
      fontSize: '2rem'
    }
  }
}); // => 'stylish-xxxx'

/*
* generates:
 .stylish-xxxx { color: blue; }
 .stylish-xxxx:hover { color: darkblue; }
 .stylish-xxxx:hover > strong { font-size: 2rem; }
*/
```

## selector lists

Comma separated selectors are each scoped to the class. Commas inside `:is()`, `:not()`, attribute selectors and quotes are left alone.

```javascript
const input = stylish({
  ':hover, :focus': {
    borderColor: 'blue'
  },
  ' > label, span': {
    fontWeight: 'bold'
  }
}); // => 'stylish-xxxx'

/*
* generates:
 .stylish-xxxx:hover, .stylish-xxxx:focus { border-color: blue; }
 .stylish-xxxx > label, .stylish-xxxx span { font-weight: bold; }
*/
```

Whitespace after a comma is treated as formatting, so `':hover, :focus'` styles the element itself. A part that starts with an element name (`span`), `*` or a combinator (`>`, `+`, `~`) targets elements inside or next to the class.

## media queries

`@media`, `@supports` and other at rules can be used at any level, and wrap the rules for the selector they are nested in.

```javascript
const card = stylish({
  padding: '2rem',
  '@media (max-width: 600px)': {
    padding: '1rem',
    ':hover': {
      boxShadow: 'none'
    }
  }
}); // => 'stylish-xxxx'

/*
* generates:
 .stylish-xxxx { padding: 2rem; }
 @media (max-width: 600px) { .stylish-xxxx { padding: 1rem; } .stylish-xxxx:hover { box-shadow: none; } }
*/
```
