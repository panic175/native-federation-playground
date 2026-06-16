# Bad Dot-Import Check: False Positives on Directory Dots

## Issue

`checkForInvalidImports()` in `@angular-architects/native-federation` throws `Invalid '<type>' config` when paths contain dots in directory names or when packages like `chart.js` are used as shared mappings — valid patterns that should pass.

## Root Cause

The original code calls `lastIndexOf('.')` on the **full import path**, then flags anything where the last dot is before the last `/`:

```js
const dotIndex = sanitizedImport.lastIndexOf('.');
if (dotIndex < segmentStart) {
    importsWithDot.push(mappingImport);
    continue;
}
```

This treats any dot found in a directory name (or before the last `/`) as a "bad dot" import — even when the path is perfectly valid.

## Reproduce

Add any of these to `sharedMappings` or `shared` in `federation.config.mjs` and run `ng build`:

| Import | Why valid | Buggy behavior |
|--------|-----------|----------------|
| `chart.js` | Package named `chart.js`, `.js` is allowed | ✗ Flagged — dot not in filename segment (no `/`) |
| `./projects/lib.v2/index` | Dot in version directory `lib.v2`, no extension | ✗ Flagged — dot is before last `/` |
| `./build/2.0/shared` | Dot in semver directory `2.0` | ✗ Flagged — dot is before last `/` |

```
WARN  Import 'chart.js' contains a bad dot (.) import.
WARN  Import './projects/lib.v2/index' contains a bad dot (.) import.
Error: Invalid 'shared mappings' config.
```

## Fix

Scope the dot check to the **last path segment** (the filename) only:

```js
const lastSegment = sanitizedImport.slice(segmentStart);
const dotIndex = lastSegment.lastIndexOf('.');
if (dotIndex < 0) continue;
const extension = lastSegment.slice(dotIndex + 1);
```

Now:
- `chart.js` → `lastSegment = 'chart.js'` → checks `.js` extension → allowed ✓
- `./projects/lib.v2/index` → `lastSegment = 'index'` → no dot → clean pass ✓
- `./foo.scss` → `lastSegment = 'foo.scss'` → `.scss` not allowed → still rejected ✓

## Test

```bash
node tests/bad-dot-import.mjs
```

Runs both buggy and fixed versions against 9 test cases, confirming the fix resolves false positives without regressing valid rejection.

## Patch

`patches/@angular-architects+native-federation+22.0.0.patch` — applied via `postinstall`.
