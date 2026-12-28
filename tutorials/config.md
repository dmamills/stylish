stylish's settings can be customized with `stylish.setConfig`. Each call only changes the settings you pass, and keeps the rest. *Settings should be set before any calls to `stylish` are made.*

```javascript
stylish.setConfig({
  styleSheetId: 'custom-id',
  classPrefix: 'custom-prefix',
  id: () => Math.floor(Math.random() * 1000)
});
```

| Property | Description |
|----------------|---------------------------------------------------------|
| `styleSheetId` | The id assigned to the stylesheet. |
| `classPrefix` | The prefix that will be used for generated class names. |
| `id` | A function that will be called to generate a new id. Ids must be unique, or different styles will share a class name. |


An example of an incrementing custom id function:

```javascript
const id = (() => {
  let i = 1;
  return () => i++;
})();

stylish.setConfig({
  id: id
});

const c1 = stylish({ color: 'red' }); // => "stylish-1"
const c2 = stylish({ color: 'blue' }); // => "stylish-2"
```

To restore the default settings, use `stylish.resetConfig()`.
