stylish maintains an internal cache to prevent duplication of classes.

When stylish is invoked, the style object is serialized and stored with the generated class name. This prevents unnecessary classes from being created, as well as giving an easy look up for existing classes.

There are two helper functions exposed that deal with this cache. They are mostly used internally for testing.

```javascript
stylish.cache() // => { } returns cache object
stylish.clearCache() // => will reset the internal cache
```
