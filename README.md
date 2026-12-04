# Character Relationship Chart

[日本語](README-ja.md)

- Concept, Direction & Product Ownership: Satsuki Thyme
- AI-assisted Engineering: ChatGPT by OpenAI

Create and edit relationship charts for characters, groups, and ideas in desktop VS Code or a standalone browser. Both editions use the same JSONC format and chart editor.

## Display language

VS Code follows its current display language. The Web editor follows the browser’s primary language and opens in English when Japanese is not preferred. Use **English** or **日本語** in the Web header to open that language in a separate tab. The earlier tab keeps its current chart and edits. Both samples are included. [English sample](examples/characters.en.relations.jsonc) · [Japanese sample](examples/characters.relations.jsonc)

## Web editor

Download `character-relationship-chart-web-0.1.1.zip` and its SHA-256 list from GitHub Releases. Extract the entire ZIP and open `index.html` in a desktop browser. [GitHub Releases](https://github.com/satsuki-thyme/character-relationship-chart/releases) The sample opens at startup. Choose **Open Configuration** or drop a UTF-8 JSONC or JSON file, optionally with its matching `.view.json`. No server, VS Code, Node.js, or Internet connection is required to use the extracted files.

Use **Edit** to edit people, groups, relationships, and the chart title. **Apply** applies the form. Close the editor and choose **Download Configuration** to download the applied JSONC. Download display data separately as `<source filename>.view.json` to restore layout, zoom, camera, and display options. In browsers that provide file pickers and writable handles, you can explicitly open and save the original configuration and display files. Direct saves compare the original bytes and stop when they detect external changes or cannot verify the result. Downloads remain available when direct saving is unavailable or fails.

Use **Undo** and **Redo** for applied changes and display state, and **Download SVG** in the image section to export the entire chart. Web history stays in memory for the current page. Check that direct saves completed or downloads arrived before closing it. [Web editor guide](apps/web/README.md)

At Stage 10, the extracted ZIP was tested on Windows 11 in Chrome 158.0.8127.37, Edge 158.0.4370.45 and the Playwright Firefox 142.0.1 build. The Firefox test used local file input and downloads. macOS, Linux desktop, Safari and mobile browsers remain unverified. If the direct-save controls are absent or the browser refuses access, use **Download Configuration** and **Download Display Data**. Keep both files with their matching names and check that they arrived before closing the page. [Windows test results and browser limits](TESTING.md)

## VS Code extension

Install `dist/character-relationship-chart-localization-2026-12-04.vsix` via **Extensions → … → Install from VSIX** in desktop VS Code 1.85 or later, then run **Developer: Reload Window**. Run **Character Relationship Chart: Create Sample Configuration** from the Command Palette to create and open a sample. Open an existing `.jsonc` with **Show Relationship Chart** from its context menu. Existing `*.relations.json` files also have a context menu entry. Other JSON files can be selected from the command palette.

Use **Save and Apply** to apply and save GUI edits, and use Undo in the source text editor to undo them. The extension saves chart positions and display options alongside the source. Use the chart's **⋯** menu to save or reload display data, change or reset the layout, or save the entire chart as SVG. The extension checks for unsaved or externally changed content before overwriting it.

The locally distributed VSIX described above has extension ID `local.character-relationship-chart` and version `0.1.0`. The command IDs are `characterRelationshipChart.open`, `characterRelationshipChart.createSample` and `characterRelationshipChart.migrateLegacy`. Identify this VSIX by filename and checksum. [Installation and migration details in Japanese](README-ja.md#拡張機能の識別子と旧版からの切り替え)

## Shared data and features

Define reusable strings in the top-level `variables` object of a JSONC file, then use a whole-field reference such as `"color": "var(accent)"`. Variables work in titles, labels, descriptions and colors. Add or change definitions in a text editor. The chart and editor lists show resolved values, and the GUI fields and saved JSONC retain the reference expressions. Existing files without `variables` keep their original text. [Syntax and examples](docs/DATA_FORMAT-en.md#variables)

In **Edit → Relationships**, type in **Search by character name** to filter the list by either endpoint’s display name. It matches part of a name and ignores letter case. Japanese IME input updates the list when composition is committed. Clear the field to show every relationship. Filtering leaves the current form open, even when its relationship is hidden from the list. The query stays with the open configuration in memory and clears when a configuration is opened.

- People can belong to multiple groups. ID changes update references, and deleting a person removes connected relationships. Edits preserve comments and formatting in untouched JSONC where possible.
- The chart supports direct, curved and automatic routes, solid, dashed and dotted lines, one-way and two-way arrows, parallel relationships, and self-relationships. Use search, details, zoom, drag and chart-only view in either edition.
- Drag a visible automatic or curved line sideways to bend it. A parallel set bends together, and dragging a self-relationship vertically adjusts the loop. Release to apply, or press Esc during the drag to cancel. Select the line and use **Reset bend to automatic** in details to clear the adjustment. The Web editor includes both operations in Undo/Redo. VS Code saves the adjustment with the chart view and provides the reset action.
- Display files with manual bends use version 2. The current editions read existing version-1 files and write version 1 after all manual bends are cleared. An older build cannot read a version-2 view file. SVG exports include the applied curves, arrows and labels.
- Keep the configuration and its matching display file together when moving or renaming them. The apps process chart data locally. [Sample configuration](examples/characters.relations.jsonc) · [Data format](docs/DATA_FORMAT-en.md)

![Relationship chart in the English Web editor](docs/images/chart-en.png)

![Character editor in English](docs/images/editor-en.png)

## Build and validate

From the repository root, use Node.js 24 and npm. The `0.1.1` source also builds a local VSIX.

```sh
npm ci
npm run check
npm test
npm run build:web
npm run package
```

Open `dist/web/index.html` for the Web build. The extension package is `character-relationship-chart.vsix`. In VS Code, press F5 to run the extension in a development host. Application entry points live in `apps/web` and `apps/vscode-extension`, with shared code and environment adapters under `packages`. [Development](docs/DEVELOPMENT.md) · [Architecture](docs/architecture.md) · [Verification](TESTING.md) · [Distribution](docs/RELEASE.md)

The project and its runtime dependency `jsonc-parser` 3.3.1 are MIT-licensed. [License](LICENSE) · [Third-party notices](THIRD_PARTY_NOTICES.md)
