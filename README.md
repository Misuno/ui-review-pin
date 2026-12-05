# ui-review-pin

Zero-dependency DOM Pin Feedback & UI Review Mode tool for collecting AI-ready UI instructions directly from any web page.

## Installation

### Local path (from this workspace)
```bash
pnpm add -D /home/misuno/dev/front_elaiapi/packages/ui-review
```

### From GitHub (after pushing `packages/ui-review` to its own repo)
```bash
pnpm add -D github:<your-user>/ui-review-pin
```

## Usage

### 1. In Vite / React / Vue / TS (dev-only)
```ts
if (import.meta.env.DEV) {
  window.UI_REVIEW_CONFIG = {
    storageKey: "ui_review_my_app_v1",
  };
  import("ui-review-pin");
}
```

### 2. Plain `<script>` tag
```html
<script>
  window.UI_REVIEW_CONFIG = { storageKey: "ui_review_my_app_v1" };
</script>
<script src="./index.js"></script>
```

## Features
- **Toggle Review Mode**: Click `✎ Review` or press `Alt+R` (`Esc` to exit).
- **DOM Pinning**: Hover any element to inspect its tag/classes/text, click to attach a comment with resilient CSS selector (`getUniqueSelector`).
- **AI Export**: Click `Копировать для ИИ` in the comments list to copy only `open` pins in a compact JSON format for AI coding assistants.
- **SSR-Safe**: No-op when `window` or `document` is undefined.
