stylish has a function for setting theme variables, which are passed to any function given to stylish.

```javascript
stylish.createTheme({
  brandColor: '#1abc9c',
  font: { large: '2rem', small: '0.8rem' }
});

const header = stylish(({ brandColor, font }) => ({
  color: brandColor,
  fontSize: font.large
})); // => "stylish-<id>"
```

A theme function can also return an array of style objects, in which case stylish always returns an array of class names, even if the array only has one item.

```javascript
const [ headerFont, accentFont ] = stylish(({ brandColor, font }) => [
  { color: brandColor, fontSize: font.large },
  { color: brandColor, fontSize: font.small },
]);
```

Theme functions can be mixed with plain style objects when creating multiple classes. Any arrays returned are flattened in to the result.

```javascript
const [ base, header, accent ] = stylish(
  { margin: 0 },
  ({ brandColor }) => ({ color: brandColor }),
  ({ font }) => ({ fontSize: font.small })
);
```

The theme can be removed using `stylish.clearTheme()` or replaced by invoking `stylish.createTheme({})` again.
