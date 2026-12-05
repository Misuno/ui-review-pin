# ui-review-pin

Zero-dependency DOM Pin Feedback & UI Review Mode tool for collecting AI-ready UI instructions directly from any web page.

## Installation

```bash
pnpm add -D github:Misuno/ui-review-pin
# or
npm install -D github:Misuno/ui-review-pin
```

## Usage

### 1. Vite / React / Vue / Svelte (dev-only)
```ts
if (import.meta.env.DEV) {
  window.UI_REVIEW_CONFIG = {
    storageKey: "ui_review_my_app_v1",
  };
  import("ui-review-pin");
}
```

### 2. Next.js / SSR frameworks (client-only)
```tsx
"use client";
import { useEffect } from "react";

export function DevUiReview() {
  useEffect(() => {
    if (process.env.NODE_ENV === "development") {
      window.UI_REVIEW_CONFIG = { storageKey: "ui_review_next_app_v1" };
      import("ui-review-pin");
    }
  }, []);
  return null;
}
```

### 3. Plain HTML / Phoenix / Static sites
Copy `index.js` into your static assets directory and include it in dev mode:
```html
<script>
  window.UI_REVIEW_CONFIG = { storageKey: "ui_review_my_app_v1" };
</script>
<script src="/ui_review.js"></script>
```

## Configuration (`window.UI_REVIEW_CONFIG`)

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `storageKey` | `string` | `"elaiapi_ui_review_pins_v1"` | Unique `localStorage` key per project |
| `apiEndpoint` | `string` | `"/__ui_feedback"` | Optional dev-server JSON sync endpoint |
| `autoInit` | `boolean` | `true` | Auto-mount UI on load (`false` for manual `UiReview.init()`) |

## Features & Shortcuts
- **Toggle Review Mode**: Click `✎ Review` or press `Alt+R` (`Esc` to exit).
- **DOM Pinning**: Hover any element to inspect its tag, classes, and text; click to attach a comment with a resilient CSS selector (`getUniqueSelector`).
- **Quick Save**: Press `Ctrl+Enter` / `Cmd+Enter` inside the comment dialog.
- **AI Export**: Click **Копировать для ИИ** in the comments list to copy only `open` pins in a compact JSON format for AI coding assistants.
- **Full JSON Export**: Copy or download `ui_feedback.json` at any time.
- **SSR-Safe**: Safely no-ops when `window` or `document` is undefined.
