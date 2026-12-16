# Block Editor

[English demo](https://ldaniel2726.github.io/block-editor/?lang=en) · [Magyar demó](https://ldaniel2726.github.io/block-editor/)

Build a page from reusable blocks, rearrange them on the canvas and inspect the layout at phone, tablet and desktop widths. The editor runs in the browser and supports English and Hungarian. Switch languages with EN or HU after saving your work. The page reloads, clearing undo history while keeping the saved content.

![Editing the hero of a sample Budapest event page, with the block palette on the left and properties on the right](docs/editor.png)

## Run locally

Use Node.js 22 or later and npm.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Add a **Banner Szakasz** (hero) and a **Szöveges Tartalom** (text block). Select a block to change its properties, drag its handle to reorder it and choose **Előnézet** to preview the page.

## Saving a draft

- **Automatikus mentés** saves edits to local storage in this browser. Switching it back on also saves pending edits.
- With auto-save off, choose **Mentés** to keep the current draft. Reloading discards changes made since the last save.
- **Mentve** confirms a successful write. If a write fails, keep the tab open, free up browser storage and retry with **Mentés**.
- If the editor cannot read a draft, it pauses writes to protect the original data. Back up the `block-editor-storage` entry before repairing or resetting it.

Use **File → Save as** for named local copies. Restore one by clicking its name. **JSON** downloads an editable backup, even with auto-save off. Use **File → Import JSON** to reopen a trusted backup (up to 5 MB and 1,000 blocks).

Choose **Preview → HTML** to download a static page with embedded styles. Remote images still need a network connection. Keep a JSON backup for further editing.

There is one active draft per origin, plus any named copies. Browser profiles, devices and development ports have separate storage. Clearing site data removes all local copies. The editor has no publishing service or cloud sync.

## Development

[Block definitions](blockConfig.tsx) connect the palette, property controls and React components. The canvas uses dnd kit, rich text uses Tiptap and Zustand holds document and editor state. The [storage module](store/documentStorage.ts) retains the existing version-0 draft format.

```sh
npm run lint
npm run build
npx playwright install chromium
npm test
```

The Playwright tests start the production build on port 3127. They cover manual saves, reloads, auto-save, compatibility with existing drafts, failed writes and malformed data.

## GitHub Pages

CI lints the project, builds a static export with `GITHUB_PAGES=true` and runs the same Chromium tests at the published base path. Only a passing push to main can deploy. Local development and the normal production build still use the site root.

## Keyboard shortcuts

Use Ctrl (or Command on macOS) with S to save, Z to undo and Shift+Z to redo. Text fields keep their own undo history. Escape exits preview or clears the canvas selection.
