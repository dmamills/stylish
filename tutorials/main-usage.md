stylish's main function returns the generated class name(s).
It is a variadic function that can take any number of style objects and will batch create them.
It will also accept a function, which receives a theme object argument. For more information about themes see {@tutorial theme}

```javascript
const redText = stylish({ color: 'red' }); // -> "stylish-<id>"

const [ redText, blueText ] = stylish({
  color: 'red'
}, {
  color: 'blue'
}); // -> [ "stylish-<id>", "stylish-<id>" ]

const greenText = stylish((theme) => ({ color: theme.brandGreen })); // -> "stylish-<id>"
```

## values

Values can be strings or numbers. Numbers are written as is, so include units where CSS needs them.

`null`, `undefined` and booleans are skipped, which makes conditional styles easy:

```javascript
const button = stylish({
  opacity: disabled ? 0.5 : 1,
  zIndex: 10,
  border: hasBorder && '1px solid black'
});
```

## custom properties

camelCase property names are converted to kebab-case, except for CSS custom properties, which are case sensitive and kept as written.

```javascript
const themed = stylish({
  '--brandColor': 'tomato',
  backgroundColor: 'var(--brandColor)'
});
// .stylish-xxxx { --brandColor: tomato; background-color: var(--brandColor); }
```
