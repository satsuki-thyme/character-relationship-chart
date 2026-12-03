# Chart data format

[日本語](DATA_FORMAT.md)

A chart consists of a configuration file and an optional display file. The application version, configuration version and display-file version are independent. Both editions use the same formats and process the files locally.

## Configuration

Use UTF-8 JSON or JSONC. JSONC supports comments, trailing commas and a UTF-8 BOM. The root must be an object. Duplicate or unknown keys are errors. The maximum file length is 2,097,152 UTF-16 code units. Character, group and set IDs are case-sensitive and limited to 100 units. Required IDs and names must contain a non-whitespace character. Use IDs to make references and labels for the names shown on the chart.

| Root field | Meaning |
| --- | --- |
| `$schema` | Optional schema path or URL of at most 2,000 units. Chart rendering never fetches it. |
| `version` | Optional. Set it to `1` when present. |
| `title`, `description` | Optional text, up to 200 and 4,000 units respectively. An empty title uses the localized chart title. |
| `layout` | Optional. `auto` is the default. `circle` arranges characters in a circle. |
| `groups` | Optional array of up to 50 groups. |
| `nodes`, `edges` | Required arrays of up to 200 characters or items and 1,000 relationships respectively. Empty arrays are allowed. |
| `variables` | Optional map of up to 256 named strings. |

- Groups require a unique `id` and a `label` of at most 200 units. Specify `color` or leave it blank for automatic palette assignment in group order.
- Characters also require a unique `id` and a `label` of at most 200 units. Optional fields are `description` (up to 4,000 units), `color`, `groups` and fixed coordinates `x`, `y`. Each coordinate must be between −20,000 and 20,000 and both must be specified together. Positive X points right and positive Y points down. The ordered `groups` array accepts defined group IDs without duplicates. The legacy `group` field represents one group and cannot be combined with `groups`. The GUI writes `groups`. The first group supplies the character’s border color when no character color is set.
- Relationships require `from` and `to` with defined character IDs. Optional fields are `label` (up to 200 units), `description` (up to 4,000 units), `color`, `arrow` (`forward`, `both`, `none`), `style` (`solid`, `dashed`, `dotted`), `shape` (`auto`, `straight`, `curved`) and `setId`. Defaults are `forward`, `solid` and `auto`. Set IDs group parallel lines between the same two characters in either direction. Explicit shapes in a set must match and are inherited by other members. A self-relationship allows `auto` or `curved`.
- Colors use three- or six-digit hexadecimal notation such as `#abc` or `#55b8ad`. A relationship with no color uses the theme’s line color. Relationship order follows the `edges` array.

## Variables

```jsonc
{
  "version": 1,
  "variables": {
    "title": "Journey by Starlight",
    "accent": "#55b8ad",
    "border": "var(accent)"
  },
  "title": "var(title)",
  "nodes": [{ "id": "alto", "label": "Alto", "color": "var(border)" }],
  "edges": []
}
```

With `variables` present, a value that consists entirely of `var(name)` resolves in titles, descriptions, labels and colors. Other fields, including IDs, keep their normal rules. Names contain 1 to 64 units, are case-sensitive and cannot contain whitespace, parentheses, backslashes, or U+0000–U+001F or U+007F. A definition is a string of up to 4,000 units. Definitions can refer to each other in any order. Duplicate names, missing references and cycles are errors, including in unused definitions. The resolved value must satisfy its field’s constraints.

Without `variables`, the same expression remains text. With variables enabled, use `"\\var(name)"` in JSONC or one backslash in the GUI field to display `var(name)` literally. Text surrounding the expression also prevents substitution. Edit definitions in a text editor. The GUI retains references in its fields and in the saved JSONC. Charts, lists and search use the resolved labels.

## Display file

Add `.view.json` to the complete configuration filename, for example `cast.jsonc.view.json`. The display file is UTF-8 JSON with a maximum of 200,000 units and an optional BOM. The simplest file is `{"version":1}`. Let the app create it when possible.

| Field | Meaning |
| --- | --- |
| `version` | `1` without manual bends or `2` with bends. |
| `edgeBends` | Required for version 2. Between 1 and 1,000 generated keys with finite bend values in −100,000 to 100,000. |
| `layout`, `configLayout` | Saved view layout and the layout set in the configuration. Each allows `auto` or `circle`. |
| `positions` | Up to 200 positions keyed by character ID. Each position contains `x`, `y` and `source`. |
| `camera` | Optional camera with `x`, `y`, `scale` and optional paired `width` and `height`. Pan values are within ±1,000,000 and scales range from 0.01 to 4. Dimensions are positive and at most 100,000. |
| `ui` | Optional booleans `details` and `focus`. |

Positions use the same range as fixed coordinates. The `source` string records fixed coordinates as `"x,y"` or `","` and is limited to 100 units. If the fixed coordinates change, the old saved position is ignored. Manual positions and bends live in the display file. The app matches individual bends using normalized relationship content and parallel-set bends using their set ID and endpoints. Ambiguous or changed relationships can fall back to automatic drawing. Resetting all manual bends and saving writes version 1 again. Keep the configuration and matching display file together.

File downloads preserve the original filename where possible. The browser’s download location determines where the files arrive. In browsers that support direct saving, the app compares the original file before writing and reads it back afterwards. An external change stops the save and the edits remain available to download.

## Schema and examples

VS Code associates the configuration schema with `*.relations.jsonc` and `*.relations.json`. A file with a different name may specify its own `$schema` location. The schema checks structure and field syntax. The shared core additionally checks references, duplicates, variable resolution and parallel set consistency. [English sample](../examples/characters.en.relations.jsonc) · [Japanese sample](../examples/characters.relations.jsonc)
