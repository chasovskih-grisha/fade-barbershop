# JSON Schema for FADE design tokens (tokens.json)

This schema validates the canonical token source of truth. It is referenced by
`tokens.json` via `$schema` and enforced in CI via `pnpm --filter
@fade/design-tokens verify`.

## Token tree shape

```json
{
  "$schema": "./tokens.schema.md",
  "meta": { ... },
  "color": {
    "surface": { ... },
    "border": { ... },
    "text": { ... },
    "accent": { ... },
    "interactive": { ... },
    "semantic": { ... },
    "lightTheme": { ... }
  },
  "visitStatus": { ... },
  "typography": {
    "fontFamily": { ... },
    "fontSize": { ... },
    "lineHeight": { ... },
    "numeric": { ... }
  },
  "email": { ... },
  "radius": {
    "input": { ... },
    "card": { ... },
    "pill": { ... },
    "micro": { ... },
    "radiusMd": { ... },
    "radiusLg": { ... },
    "radiusFull": { ... },
    "radiusT": { ... }
  },
  "spacing": { ... },
  "grid": { ... },
  "motion": { ... },
  "icons": { ... }
}
```

## Leaf token contract

Every **leaf** token **must** have a `value` field. The `value` represents the
canonical output — a hex color (`#RRGGBB` / `#RRGGBBAA`), a CSS `color-mix()`
expression, or a numeric pixel value for properties like `radius`.

Leaf tokens **may** also have a `comment` field for human documentation, but
`value` is required.

**Invalid** (missing `value`):

```json
{
  "comment": "some comment without value"
}
```

**Valid** (has `value` + optional `comment`):

```json
{
  "value": "#63666C",
  "comment": "Поля вводу — border-default (3.35:1)"
}
```

**Invalid** (the `radius.value` anti-pattern from T-0513: `value` is a bare
number without units, generating `--radius-value: undefinedpx`):

```json
{
  "value": 8,
  "comment": "= radius.input; у листах лише прямий px"
}
```

> **Note:** The build generator (`build.mjs`) reads `value` as the canonical
> output. Any leaf without a proper `value` will produce `undefined` in the
> generated CSS. The `radius` section is special: numeric values must include
> `px` suffix or be expressed as `color-mix()` values.

## Object token contract

Object tokens group related leaves and **must not** have a `value` field at the
same level as other keys — `value` is reserved for leaves. If an object token
needs a description, use `comment` only.

**Valid** (object header, no `value`):

```json
{
  "radius": {
    "input": { "value": "...", "comment": "..." },
    "card": { "value": "...", "comment": "..." }
  }
}
```

**Invalid** (object with `value` alongside nested tokens):

```json
{
  "value": 8,
  "comment": "= radius.input; у листах лише прямий px",
  "input": { "value": "...", ... }
}
```

## `meta` field

- `name` — human-readable project name
- `sourceOfTruth` — path to the doc that defines the canonical token values
- All values are free-form strings; no schema enforcement beyond type string.

## `$schema` field

- Must be exactly `./tokens.schema.md` (relative path from `tokens.json`)
- This file is the source of truth for token shape validation.