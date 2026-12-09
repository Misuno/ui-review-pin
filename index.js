/**
 * UiReview — self-contained, zero-dependency DOM Pin Feedback & UI Review library.
 * Drop onto any page with a single <script src="index.js"></script> or import("ui-review-pin").
 */
(function (global) {
  "use strict";

  if (typeof window === "undefined" || typeof document === "undefined") {
    const noop = {
      __initialized: false,
      init: function () {},
      setReviewMode: function () {},
      setPinsVisible: function () {},
      getUniqueSelector: function () { return ""; },
      getPins: function () { return []; },
      getAiPayload: function () { return []; },
      getExportPayload: function () { return { version: 1, nextId: 1, updatedAt: "", pins: [] }; },
    };
    if (typeof module !== "undefined" && module.exports) {
      module.exports = noop;
    }
    return;
  }

  if (global.UiReview && global.UiReview.__initialized) {
    if (typeof module !== "undefined" && module.exports) {
      module.exports = global.UiReview;
    }
    return;
  }

  const DEFAULT_CONFIG = {
    storageKey: "elaiapi_ui_review_pins_v1",
    apiEndpoint: global.UI_REVIEW_API_URL || "/__ui_feedback",
    autoInit: true,
  };

  const CSS_TEXT = `
/* UiReview — isolated shadow-free styles */
.ui-review-dock {
  position: fixed;
  right: 16px;
  bottom: 16px;
  z-index: 2147483600;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px;
  border-radius: 999px;
  background: rgba(20, 22, 28, 0.9);
  border: 1px solid rgba(255, 255, 255, 0.14);
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(8px);
  opacity: 0.9;
  transition: opacity 0.15s ease, transform 0.15s ease;
  font-family: Inter, "Segoe UI", system-ui, -apple-system, sans-serif;
}
.ui-review-dock:hover {
  opacity: 1;
}
@media (max-width: 559px) {
  .ui-review-dock {
    right: 12px;
    bottom: 72px;
  }
}

.ui-review-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  height: 28px;
  padding: 0 10px;
  border-radius: 999px;
  border: 1px solid #383d4a;
  background: #23262f;
  color: #d6dbe6;
  font-family: Inter, "Segoe UI", system-ui, -apple-system, sans-serif;
  font-size: 12px;
  font-weight: 600;
  line-height: 1;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.12s, border-color 0.12s, color 0.12s;
}
.ui-review-btn:hover {
  background: #2d323f;
  border-color: #52596b;
  color: #ffffff;
}
.ui-review-btn.is-active {
  background: linear-gradient(180deg, #e89226 0%, #c97312 100%);
  border-color: #f6ad55;
  color: #14161a;
}
.ui-review-btn.is-off {
  opacity: 0.55;
  color: #8c94a6;
  border-style: dashed;
}

.ui-review-count-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 999px;
  background: rgba(232, 146, 38, 0.22);
  border: 1px solid rgba(232, 146, 38, 0.5);
  color: #fbbf24;
  font-size: 10.5px;
  font-weight: 700;
}

.ui-review-banner {
  position: fixed;
  top: 8px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 2147483630;
  display: flex;
  align-items: center;
  gap: 10px;
  max-width: calc(100vw - 24px);
  padding: 7px 12px;
  border-radius: 999px;
  background: rgba(20, 23, 29, 0.95);
  border: 1px solid rgba(232, 146, 38, 0.7);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(0, 0, 0, 0.5);
  color: #eef0f5;
  font-family: Inter, "Segoe UI", system-ui, -apple-system, sans-serif;
  font-size: 12px;
  backdrop-filter: blur(8px);
}
.ui-review-banner-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #f59e0b;
  box-shadow: 0 0 8px #f59e0b;
  flex-shrink: 0;
}
.ui-review-banner-text {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: #d6dbe6;
}
.ui-review-banner-text strong {
  color: #fbbf24;
  font-weight: 700;
}
.ui-review-banner-exit {
  flex-shrink: 0;
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: #2b303c;
  color: #ffffff;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
}
.ui-review-banner-exit:hover {
  background: #3a4152;
}

.ui-review-hover-box {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 2147483615;
  pointer-events: none;
  border: 2px solid #f59e0b;
  background: rgba(245, 158, 11, 0.12);
  border-radius: 3px;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.55);
  transition: transform 0.04s linear, width 0.04s linear, height 0.04s linear;
  display: none;
}

.ui-review-hover-label {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 2147483616;
  pointer-events: none;
  max-width: min(360px, calc(100vw - 16px));
  padding: 3px 7px;
  border-radius: 4px;
  background: #14161b;
  border: 1px solid #f59e0b;
  color: #eef0f5;
  font-family: "JetBrains Mono", "Fira Code", ui-monospace, monospace;
  font-size: 11px;
  line-height: 1.3;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.55);
  display: none;
}
.ui-review-hover-label .tag { color: #fbbf24; font-weight: 700; }
.ui-review-hover-label .cls { color: #38bdf8; }
.ui-review-hover-label .txt { color: #9ca3b5; font-family: Inter, "Segoe UI", system-ui, sans-serif; }

.ui-review-pulse-box {
  position: fixed;
  z-index: 2147483618;
  pointer-events: none;
  border: 2px solid #38bdf8;
  border-radius: 6px;
  background: rgba(56, 189, 248, 0.14);
  box-shadow: 0 0 0 4px rgba(56, 189, 248, 0.28);
  animation: uiReviewPulse 0.9s ease-in-out infinite alternate;
  display: none;
}
@keyframes uiReviewPulse {
  from { box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.25); border-color: #38bdf8; }
  to { box-shadow: 0 0 0 8px rgba(56, 189, 248, 0.45); border-color: #7dd3fc; }
}

.ui-review-pins-layer {
  position: fixed;
  inset: 0;
  z-index: 2147483610;
  pointer-events: none;
  overflow: hidden;
}

.ui-review-pin {
  position: fixed;
  top: 0;
  left: 0;
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 24px;
  height: 24px;
  padding: 0 6px;
  border-radius: 999px;
  border: 2px solid #ffffff;
  background: #e89226;
  color: #111318;
  font-family: Inter, "Segoe UI", system-ui, sans-serif;
  font-size: 11px;
  font-weight: 800;
  line-height: 1;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(0, 0, 0, 0.45);
  transition: transform 0.12s ease, background 0.12s ease;
  user-select: none;
}
.ui-review-pin:hover { z-index: 2147483612; filter: brightness(1.1); }
.ui-review-pin.is-done { background: #22c55e; color: #07190e; opacity: 0.85; }

.ui-review-backdrop {
  position: fixed;
  inset: 0;
  z-index: 2147483640;
  background: rgba(8, 10, 14, 0.68);
  backdrop-filter: blur(3px);
  display: none;
  align-items: center;
  justify-content: center;
  padding: 16px;
}
.ui-review-backdrop.is-open { display: flex; }

.ui-review-modal {
  width: 100%;
  max-width: 440px;
  max-height: calc(100dvh - 32px);
  display: flex;
  flex-direction: column;
  border-radius: 12px;
  background: #1b1e26;
  border: 1px solid #353b4a;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.75);
  color: #eef0f5;
  font-family: Inter, "Segoe UI", system-ui, -apple-system, sans-serif;
  font-size: 13px;
  overflow: hidden;
}
.ui-review-modal.is-wide { max-width: 600px; }

.ui-review-modal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 14px;
  background: #232732;
  border-bottom: 1px solid #2e3442;
}
.ui-review-modal-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 700;
  color: #ffffff;
}
.ui-review-icon-close {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  border: 1px solid transparent;
  background: transparent;
  color: #9ca3b5;
  font-size: 15px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.ui-review-icon-close:hover { background: #2f3545; color: #ffffff; }

.ui-review-modal-body {
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  overflow-y: auto;
}

.ui-review-target-box {
  padding: 9px 10px;
  border-radius: 8px;
  background: #12141a;
  border: 1px solid #2c313f;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.ui-review-target-top {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.ui-review-tag-pill {
  padding: 1px 6px;
  border-radius: 4px;
  background: rgba(232, 146, 38, 0.16);
  border: 1px solid rgba(232, 146, 38, 0.4);
  color: #fbbf24;
  font-family: "JetBrains Mono", ui-monospace, monospace;
  font-size: 11px;
  font-weight: 700;
}
.ui-review-snippet {
  color: #cbd2e0;
  font-size: 12px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 100%;
}
.ui-review-selector-code {
  font-family: "JetBrains Mono", ui-monospace, monospace;
  font-size: 11px;
  color: #7dd3fc;
  word-break: break-all;
  line-height: 1.35;
}

.ui-review-textarea {
  width: 100%;
  min-height: 96px;
  padding: 10px;
  border-radius: 8px;
  border: 1px solid #353b4a;
  background: #111318;
  color: #eef0f5;
  font-family: inherit;
  font-size: 13px;
  line-height: 1.45;
  resize: vertical;
  outline: none;
  box-sizing: border-box;
}
.ui-review-textarea:focus {
  border-color: #e89226;
  box-shadow: 0 0 0 2px rgba(232, 146, 38, 0.22);
}

.ui-review-modal-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 14px;
  background: #171a21;
  border-top: 1px solid #2e3442;
}
.ui-review-foot-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}

.ui-review-action-btn {
  height: 30px;
  padding: 0 11px;
  border-radius: 6px;
  border: 1px solid #383e4e;
  background: #252a36;
  color: #e7e9ee;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
}
.ui-review-action-btn:hover { background: #2f3645; }
.ui-review-action-btn.primary {
  background: linear-gradient(180deg, #e89226 0%, #c97312 100%);
  border-color: #f6ad55;
  color: #14161a;
}
.ui-review-action-btn.primary:hover { filter: brightness(1.06); }
.ui-review-action-btn.ai {
  background: rgba(56, 189, 248, 0.16);
  border-color: rgba(56, 189, 248, 0.45);
  color: #7dd3fc;
}
.ui-review-action-btn.ai:hover {
  background: rgba(56, 189, 248, 0.26);
  color: #ffffff;
}
.ui-review-action-btn.danger {
  background: rgba(239, 68, 68, 0.14);
  border-color: rgba(239, 68, 68, 0.45);
  color: #fca5a5;
}
.ui-review-action-btn.danger:hover {
  background: rgba(239, 68, 68, 0.26);
  color: #ffffff;
}

.ui-review-list-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.ui-review-filter-group {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: #12141a;
  padding: 3px;
  border-radius: 7px;
  border: 1px solid #2c313f;
}
.ui-review-filter-btn {
  padding: 4px 8px;
  border-radius: 5px;
  border: none;
  background: transparent;
  color: #9ca3b5;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
}
.ui-review-filter-btn.active { background: #2b3140; color: #ffffff; }

.ui-review-export-group {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.ui-review-list-items {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ui-review-card {
  padding: 10px 12px;
  border-radius: 9px;
  background: #14171e;
  border: 1px solid #2c313f;
  display: flex;
  flex-direction: column;
  gap: 6px;
  cursor: pointer;
  transition: border-color 0.12s, background 0.12s;
}
.ui-review-card:hover { background: #191d26; border-color: #4a5268; }

.ui-review-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.ui-review-card-badges {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.ui-review-id-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 1px 6px;
  border-radius: 999px;
  background: #e89226;
  color: #111318;
  font-size: 11px;
  font-weight: 800;
}
.ui-review-id-badge.is-done { background: #22c55e; color: #07190e; }

.ui-review-status-btn {
  padding: 1px 7px;
  border-radius: 999px;
  border: 1px solid #383e4e;
  background: #232732;
  color: #cbd2e0;
  font-size: 10.5px;
  font-weight: 600;
  cursor: pointer;
}
.ui-review-status-btn.is-done {
  border-color: rgba(34, 197, 94, 0.45);
  background: rgba(34, 197, 94, 0.14);
  color: #86efac;
}

.ui-review-screen-pill {
  padding: 1px 6px;
  border-radius: 4px;
  background: #202531;
  color: #9ca3b5;
  font-family: "JetBrains Mono", ui-monospace, monospace;
  font-size: 10.5px;
}
.ui-review-vis-pill {
  padding: 1px 6px;
  border-radius: 4px;
  background: rgba(245, 158, 11, 0.14);
  border: 1px solid rgba(245, 158, 11, 0.4);
  color: #fcd34d;
  font-size: 10.5px;
  font-weight: 600;
}
.ui-review-card-comment {
  color: #eef0f5;
  font-size: 13px;
  line-height: 1.4;
  white-space: pre-wrap;
  word-break: break-word;
}
.ui-review-card-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #7d8699;
  font-size: 11px;
  font-family: "JetBrains Mono", ui-monospace, monospace;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ui-review-card-del {
  padding: 2px 7px;
  border-radius: 5px;
  border: 1px solid transparent;
  background: transparent;
  color: #9ca3b5;
  font-size: 12px;
  cursor: pointer;
  flex-shrink: 0;
}
.ui-review-card-del:hover {
  background: rgba(239, 68, 68, 0.2);
  border-color: rgba(239, 68, 68, 0.45);
  color: #fca5a5;
}
.ui-review-empty {
  padding: 28px 16px;
  text-align: center;
  color: #8c94a6;
  font-size: 13px;
  border: 1px dashed #2e3442;
  border-radius: 8px;
}
`;

  const TRANSIENT_CLASSES = new Set([
    "active",
    "is-active",
    "selected",
    "is-selected",
    "hover",
    "is-hover",
    "focus",
    "focused",
    "open",
    "is-open",
    "closed",
    "visible",
    "hidden",
    "has-error",
    "has-warning",
    "dragging",
    "is-dragging",
    "disabled",
    "loading",
    "is-visible",
    "is-hidden",
  ]);

  const GENERATED_ID_PATTERNS = [
    /^:r[0-9a-z]+:$/i,
    /^\d+$/,
    /^(ember|react|mui|radix|headlessui|chakra|__next|uid|uuid|el-|id-)[-_:]?[a-z0-9]{4,}$/i,
    /[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}/i,
    /[-_][a-f0-9]{6,}$/i,
    /[-_]\d{5,}$/,
  ];

  const config = Object.assign({}, DEFAULT_CONFIG, global.UI_REVIEW_CONFIG || {});

  const state = {
    uiReviewMode: false,
    pinsVisible: true,
    pins: [],
    nextId: 1,
    listFilter: "all",
    apiSyncAvailable: false,
    confirmClearAll: false,
    editingPinId: null,
    pendingDraft: null,
    hoveredEl: null,
    initialized: false,
  };

  let dom = {};
  let rafRenderScheduled = false;
  let rafHoverScheduled = false;
  let lastPointer = { x: 0, y: 0 };
  let pulseTimer = null;
  let pulseRaf = null;
  let clearConfirmTimer = null;
  let resizeObserver = null;
  let mutationObserver = null;

  function round3(n) {
    return Math.round(Number(n) * 1000) / 1000;
  }

  function clamp01(n) {
    if (!Number.isFinite(n)) return 0.5;
    return Math.max(0, Math.min(1, n));
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function escapeAttrValue(val) {
    return String(val).replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  }

  function escapeCssIdent(ident) {
    if (typeof CSS !== "undefined" && typeof CSS.escape === "function") {
      return CSS.escape(ident);
    }
    return String(ident).replace(/[^a-zA-Z0-9_-]/g, "\\$&");
  }

  function isLikelyGeneratedId(id) {
    if (!id || typeof id !== "string") return true;
    const trimmed = id.trim();
    if (!trimmed || /\s/.test(trimmed)) return true;
    return GENERATED_ID_PATTERNS.some((re) => re.test(trimmed));
  }

  function isStableClass(cls) {
    if (!cls || cls.length > 64) return false;
    if (cls.startsWith("ui-review-")) return false;
    if (TRANSIENT_CLASSES.has(cls)) return false;
    if (/^(css|sc|emotion|styled)-[a-z0-9]+$/i.test(cls)) return false;
    if (/_[a-z0-9]{5,}$/i.test(cls)) return false;
    return true;
  }

  function isUniqueSelector(selector) {
    if (!selector) return false;
    try {
      return document.querySelectorAll(selector).length === 1;
    } catch {
      return false;
    }
  }

  function safeQuerySelector(selector) {
    if (!selector) return null;
    try {
      return document.querySelector(selector);
    } catch {
      return null;
    }
  }

  function getUniqueSelector(element) {
    if (!(element instanceof Element)) return "";
    if (element === document.documentElement) return "html";
    if (element === document.body) return "body";

    const tag = element.tagName.toLowerCase();

    if (element.id && !isLikelyGeneratedId(element.id)) {
      const idSel = `#${escapeCssIdent(element.id)}`;
      if (isUniqueSelector(idSel)) return idSel;
    }

    const priorityAttrs = [
      "data-testid",
      "data-test",
      "aria-label",
      "data-node-id",
      "data-const-id",
      "data-process-id",
      "data-nav-process",
      "data-drawer-tab",
      "data-tab",
      "data-action",
      "name",
    ];
    for (const attr of priorityAttrs) {
      if (!element.hasAttribute(attr)) continue;
      const val = element.getAttribute(attr);
      if (!val || val.length > 120) continue;
      const attrSel =
        attr === "data-testid" || attr === "data-test"
          ? `[${attr}="${escapeAttrValue(val)}"]`
          : `${tag}[${attr}="${escapeAttrValue(val)}"]`;
      if (isUniqueSelector(attrSel)) return attrSel;
    }

    const segments = [];
    let cur = element;
    while (cur && cur.nodeType === Node.ELEMENT_NODE && cur !== document.documentElement) {
      const curTag = cur.tagName.toLowerCase();

      if (cur !== element) {
        if (cur.id && !isLikelyGeneratedId(cur.id)) {
          const anchor = `#${escapeCssIdent(cur.id)}`;
          if (isUniqueSelector(anchor)) {
            const candidate = `${anchor} > ${segments.join(" > ")}`;
            if (isUniqueSelector(candidate)) return candidate;
          }
        }
        for (const anchorAttr of ["data-testid", "data-test"]) {
          const aVal = cur.getAttribute(anchorAttr);
          if (aVal && aVal.length <= 120) {
            const anchor = `[${anchorAttr}="${escapeAttrValue(aVal)}"]`;
            if (isUniqueSelector(anchor)) {
              const candidate = `${anchor} > ${segments.join(" > ")}`;
              if (isUniqueSelector(candidate)) return candidate;
            }
          }
        }
      }

      let seg = curTag;
      const stableClasses = Array.from(cur.classList || [])
        .filter(isStableClass)
        .slice(0, 2)
        .map((c) => `.${escapeCssIdent(c)}`);
      if (stableClasses.length > 0) {
        seg += stableClasses.join("");
      }

      const parent = cur.parentElement;
      if (parent) {
        const sameTagSiblings = Array.from(parent.children).filter((ch) => ch.tagName === cur.tagName);
        if (sameTagSiblings.length > 1) {
          const idx = sameTagSiblings.indexOf(cur) + 1;
          seg += `:nth-of-type(${idx})`;
        }
      }

      segments.unshift(seg);

      const partial = segments.join(" > ");
      if (isUniqueSelector(partial)) {
        return partial;
      }

      if (cur === document.body) break;
      cur = cur.parentElement;
    }

    const strictSegs = [];
    let node = element;
    while (node && node.nodeType === Node.ELEMENT_NODE && node !== document.documentElement) {
      const nTag = node.tagName.toLowerCase();
      const parent = node.parentElement;
      if (parent && node !== document.body) {
        const sameTag = Array.from(parent.children).filter((ch) => ch.tagName === node.tagName);
        const idx = sameTag.indexOf(node) + 1;
        strictSegs.unshift(sameTag.length > 1 ? `${nTag}:nth-of-type(${idx})` : nTag);
      } else {
        strictSegs.unshift(nTag);
      }
      if (node === document.body) break;
      node = node.parentElement;
    }

    return strictSegs.join(" > ");
  }

  function getCurrentScreen() {
    const path = global.location.pathname || "/";
    const hash = global.location.hash || "";
    if (!hash) {
      const activeMobileTab = document.querySelector(".m-tabbar-btn.active")?.getAttribute("data-tab");
      if (activeMobileTab) {
        return `${path}#tab=${activeMobileTab}`;
      }
    }
    return `${path}${hash}`;
  }

  function extractElementMeta(el) {
    const tag = el.tagName.toLowerCase();
    const rawText = typeof el.innerText === "string" ? el.innerText : el.textContent || "";
    const compactText = rawText.replace(/\s+/g, " ").trim();
    const textSnippet = compactText.length > 50 ? `${compactText.slice(0, 50)}…` : compactText;

    const attrKeys = ["id", "data-testid", "data-test", "aria-label", "name", "data-action", "data-tab"];
    const attributes = {};
    for (const key of attrKeys) {
      if (el.hasAttribute(key)) {
        const val = el.getAttribute(key);
        if (val !== null && val !== "") {
          attributes[key] = val;
        }
      }
    }

    const meta = { tag, textSnippet };
    if (Object.keys(attributes).length > 0) {
      meta.attributes = attributes;
    }
    return meta;
  }

  function isElementVisible(el) {
    if (!el || !el.isConnected) return false;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;
    const style = global.getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden" || parseFloat(style.opacity) === 0) {
      return false;
    }
    return true;
  }

  function buildExportPayload() {
    return {
      version: 1,
      nextId: state.nextId,
      updatedAt: new Date().toISOString(),
      pins: state.pins,
    };
  }

  function buildAiPayload() {
    const openPins = state.pins.filter((p) => p.status !== "done");
    return openPins.map((p) => {
      const tag = p.elementMeta?.tag || "el";
      const snippet = p.elementMeta?.textSnippet ? ` "${p.elementMeta.textSnippet}"` : "";
      const item = {
        id: p.id,
        screen: p.screen,
        element: `<${tag}>${snippet}`,
        selector: p.selector,
        comment: p.comment,
      };
      if (p.elementMeta?.attributes) {
        item.attributes = p.elementMeta.attributes;
      }
      return item;
    });
  }

  function loadFromLocalStorage() {
    try {
      const raw = localStorage.getItem(config.storageKey);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.pins)) {
        state.pins = parsed.pins;
        const maxId = state.pins.reduce((max, p) => Math.max(max, Number(p.id) || 0), 0);
        state.nextId = Math.max(Number(parsed.nextId) || 1, maxId + 1);
      }
    } catch {
      // Ignore malformed localStorage
    }
  }

  async function probeAndSyncFromApi() {
    if (!config.apiEndpoint || global.location.protocol === "file:") {
      state.apiSyncAvailable = false;
      return;
    }
    try {
      const resp = await fetch(config.apiEndpoint, { method: "GET", headers: { Accept: "application/json" } });
      if (!resp.ok) {
        state.apiSyncAvailable = false;
        return;
      }
      const contentType = resp.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        state.apiSyncAvailable = false;
        return;
      }
      state.apiSyncAvailable = true;
      const data = await resp.json();
      if (data && Array.isArray(data.pins) && data.pins.length > 0 && state.pins.length === 0) {
        state.pins = data.pins;
        const maxId = state.pins.reduce((max, p) => Math.max(max, Number(p.id) || 0), 0);
        state.nextId = Math.max(Number(data.nextId) || 1, maxId + 1);
        persistToLocalStorage();
        updateCountBadges();
        scheduleRenderPins();
      }
    } catch {
      state.apiSyncAvailable = false;
    }
  }

  function persistToLocalStorage() {
    try {
      localStorage.setItem(config.storageKey, JSON.stringify(buildExportPayload(), null, 2));
    } catch {
      // Ignore storage quota errors
    }
  }

  function savePins() {
    const payload = buildExportPayload();
    try {
      localStorage.setItem(config.storageKey, JSON.stringify(payload, null, 2));
    } catch {
      // Ignore storage quota errors
    }

    if (state.apiSyncAvailable) {
      fetch(config.apiEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload, null, 2),
      }).catch(() => {});
    }

    updateCountBadges();
    scheduleRenderPins();
    if (dom.listBackdrop?.classList.contains("is-open")) {
      renderListModal();
    }
  }

  function injectStyles() {
    if (document.getElementById("ui-review-styles")) return;
    const style = document.createElement("style");
    style.id = "ui-review-styles";
    style.textContent = CSS_TEXT;
    (document.head || document.documentElement).appendChild(style);
  }

  function createUi() {
    const root = document.createElement("div");
    root.id = "ui-review-root";
    root.setAttribute("data-ui-review-ignore", "true");

    const dock = document.createElement("div");
    dock.className = "ui-review-dock";
    dock.setAttribute("data-ui-review-ignore", "true");
    dock.innerHTML = `
      <button type="button" class="ui-review-btn" data-review-toggle title="Режим визуального комментирования (Alt+R)">✎ Review</button>
      <button type="button" class="ui-review-btn" data-review-pins-toggle aria-pressed="true" title="Скрыть метки комментариев">👁 Метки</button>
      <button type="button" class="ui-review-btn" data-review-list title="Открыть список заметок">
        <span>💬</span>
        <span class="ui-review-count-badge" data-review-count>0</span>
      </button>
    `;

    const banner = document.createElement("div");
    banner.className = "ui-review-banner";
    banner.setAttribute("data-ui-review-ignore", "true");
    banner.style.display = "none";
    banner.innerHTML = `
      <span class="ui-review-banner-dot"></span>
      <span class="ui-review-banner-text"><strong>UI Review Mode:</strong> кликните по элементу для заметки · <kbd>Esc</kbd> выход</span>
      <button type="button" class="ui-review-banner-exit">Выйти</button>
    `;

    const hoverBox = document.createElement("div");
    hoverBox.className = "ui-review-hover-box";
    hoverBox.setAttribute("data-ui-review-ignore", "true");

    const hoverLabel = document.createElement("div");
    hoverLabel.className = "ui-review-hover-label";
    hoverLabel.setAttribute("data-ui-review-ignore", "true");

    const pulseBox = document.createElement("div");
    pulseBox.className = "ui-review-pulse-box";
    pulseBox.setAttribute("data-ui-review-ignore", "true");

    const pinsLayer = document.createElement("div");
    pinsLayer.className = "ui-review-pins-layer";
    pinsLayer.setAttribute("data-ui-review-ignore", "true");

    const commentBackdrop = document.createElement("div");
    commentBackdrop.className = "ui-review-backdrop";
    commentBackdrop.setAttribute("data-ui-review-ignore", "true");
    commentBackdrop.innerHTML = `
      <div class="ui-review-modal" role="dialog" aria-modal="true" aria-label="UI Review Comment">
        <div class="ui-review-modal-head">
          <div class="ui-review-modal-title" id="ui-review-comment-title">Новый пин</div>
          <button type="button" class="ui-review-icon-close" data-review-action="close-comment" aria-label="Закрыть">✕</button>
        </div>
        <div class="ui-review-modal-body">
          <div class="ui-review-target-box">
            <div class="ui-review-target-top">
              <span class="ui-review-tag-pill" id="ui-review-target-tag"></span>
              <span class="ui-review-snippet" id="ui-review-target-snippet"></span>
            </div>
            <div class="ui-review-selector-code" id="ui-review-target-selector"></div>
          </div>
          <textarea class="ui-review-textarea" id="ui-review-textarea" placeholder="Опишите замечание, баг или идею..."></textarea>
        </div>
        <div class="ui-review-modal-foot">
          <button type="button" class="ui-review-action-btn danger" id="ui-review-btn-delete" style="display:none;">Удалить</button>
          <button type="button" class="ui-review-action-btn" id="ui-review-btn-status" style="display:none;"></button>
          <div class="ui-review-foot-actions">
            <button type="button" class="ui-review-action-btn" data-review-action="close-comment">Отмена</button>
            <button type="button" class="ui-review-action-btn primary" id="ui-review-btn-save">Сохранить</button>
          </div>
        </div>
      </div>
    `;

    const listBackdrop = document.createElement("div");
    listBackdrop.className = "ui-review-backdrop";
    listBackdrop.setAttribute("data-ui-review-ignore", "true");
    listBackdrop.innerHTML = `
      <div class="ui-review-modal is-wide" role="dialog" aria-modal="true" aria-label="UI Review Comments">
        <div class="ui-review-modal-head">
          <div class="ui-review-modal-title" id="ui-review-list-title">Заметки UI Review</div>
          <button type="button" class="ui-review-icon-close" data-review-action="close-list" aria-label="Закрыть">✕</button>
        </div>
        <div class="ui-review-modal-body">
          <div class="ui-review-list-toolbar">
            <div class="ui-review-filter-group" id="ui-review-filters">
              <button type="button" class="ui-review-filter-btn active" data-filter="all">Все</button>
              <button type="button" class="ui-review-filter-btn" data-filter="screen">Этот экран</button>
              <button type="button" class="ui-review-filter-btn" data-filter="open">Open</button>
              <button type="button" class="ui-review-filter-btn" data-filter="done">Done</button>
            </div>
            <div class="ui-review-export-group">
              <button type="button" class="ui-review-action-btn ai" id="ui-review-btn-copy-ai" title="Скопировать только открытые заметки в компактном формате для ИИ">Копировать для ИИ</button>
              <button type="button" class="ui-review-action-btn" id="ui-review-btn-copy-json">Копировать JSON</button>
              <button type="button" class="ui-review-action-btn" id="ui-review-btn-download-json">Скачать JSON</button>
              <button type="button" class="ui-review-action-btn danger" id="ui-review-btn-clear-all">Очистить</button>
            </div>
          </div>
          <div class="ui-review-list-items" id="ui-review-list-items"></div>
        </div>
      </div>
    `;

    root.append(dock, banner, hoverBox, hoverLabel, pulseBox, pinsLayer, commentBackdrop, listBackdrop);
    document.body.appendChild(root);

    dom = {
      root,
      dock,
      banner,
      hoverBox,
      hoverLabel,
      pulseBox,
      pinsLayer,
      commentBackdrop,
      listBackdrop,
      commentTitle: commentBackdrop.querySelector("#ui-review-comment-title"),
      targetTag: commentBackdrop.querySelector("#ui-review-target-tag"),
      targetSnippet: commentBackdrop.querySelector("#ui-review-target-snippet"),
      targetSelector: commentBackdrop.querySelector("#ui-review-target-selector"),
      textarea: commentBackdrop.querySelector("#ui-review-textarea"),
      btnDelete: commentBackdrop.querySelector("#ui-review-btn-delete"),
      btnStatus: commentBackdrop.querySelector("#ui-review-btn-status"),
      btnSave: commentBackdrop.querySelector("#ui-review-btn-save"),
      listTitle: listBackdrop.querySelector("#ui-review-list-title"),
      listItems: listBackdrop.querySelector("#ui-review-list-items"),
      filters: listBackdrop.querySelector("#ui-review-filters"),
      btnCopyAi: listBackdrop.querySelector("#ui-review-btn-copy-ai"),
      btnCopyJson: listBackdrop.querySelector("#ui-review-btn-copy-json"),
      btnDownloadJson: listBackdrop.querySelector("#ui-review-btn-download-json"),
      btnClearAll: listBackdrop.querySelector("#ui-review-btn-clear-all"),
    };
  }

  function setReviewMode(enabled) {
    state.uiReviewMode = Boolean(enabled);
    if (dom.banner) dom.banner.style.display = state.uiReviewMode ? "flex" : "none";
    document.querySelectorAll("[data-review-toggle]").forEach((btn) => {
      btn.classList.toggle("is-active", state.uiReviewMode);
    });
    if (!state.uiReviewMode) {
      hideHoverInspector();
    }
  }

  function setPinsVisible(visible) {
    state.pinsVisible = Boolean(visible);
    if (dom.pinsLayer) {
      dom.pinsLayer.style.display = state.pinsVisible ? "" : "none";
    }
    document.querySelectorAll("[data-review-pins-toggle]").forEach((btn) => {
      btn.classList.toggle("is-off", !state.pinsVisible);
      btn.setAttribute("aria-pressed", state.pinsVisible ? "true" : "false");
      btn.title = state.pinsVisible ? "Скрыть метки комментариев" : "Показать метки комментариев";
    });
    if (state.pinsVisible) {
      scheduleRenderPins();
    }
  }

  function hideHoverInspector() {
    state.hoveredEl = null;
    if (dom.hoverBox) dom.hoverBox.style.display = "none";
    if (dom.hoverLabel) dom.hoverLabel.style.display = "none";
  }

  function findInspectableTarget(x, y) {
    const els = document.elementsFromPoint(x, y);
    for (const el of els) {
      if (!(el instanceof Element)) continue;
      if (el.closest("[data-ui-review-ignore]")) continue;
      if (el === document.documentElement) continue;
      return el;
    }
    return null;
  }

  function updateHoverInspector(x, y) {
    if (!state.uiReviewMode || isModalOpen()) {
      hideHoverInspector();
      return;
    }
    const target = findInspectableTarget(x, y);
    if (!target) {
      hideHoverInspector();
      return;
    }

    state.hoveredEl = target;
    const rect = target.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      hideHoverInspector();
      return;
    }

    dom.hoverBox.style.display = "block";
    dom.hoverBox.style.width = `${rect.width}px`;
    dom.hoverBox.style.height = `${rect.height}px`;
    dom.hoverBox.style.transform = `translate3d(${rect.left}px, ${rect.top}px, 0)`;

    const tag = target.tagName.toLowerCase();
    const idPart = target.id && !isLikelyGeneratedId(target.id) ? `#${target.id}` : "";
    const clsPart = Array.from(target.classList || [])
      .filter(isStableClass)
      .slice(0, 2)
      .map((c) => `.${c}`)
      .join("");
    const rawText = (typeof target.innerText === "string" ? target.innerText : target.textContent || "")
      .replace(/\s+/g, " ")
      .trim();
    const txtPart = rawText ? ` "${rawText.slice(0, 24)}${rawText.length > 24 ? "…" : ""}"` : "";

    dom.hoverLabel.innerHTML = `<span class="tag">${escapeHtml(tag)}</span><span class="cls">${escapeHtml(
      idPart + clsPart
    )}</span><span class="txt">${escapeHtml(txtPart)}</span>`;
    dom.hoverLabel.style.display = "block";

    const labelRect = dom.hoverLabel.getBoundingClientRect();
    const labelTop = rect.top >= labelRect.height + 6 ? rect.top - labelRect.height - 4 : rect.bottom + 4;
    const labelLeft = Math.max(8, Math.min(rect.left, global.innerWidth - labelRect.width - 8));
    dom.hoverLabel.style.transform = `translate3d(${labelLeft}px, ${Math.max(8, labelTop)}px, 0)`;
  }

  function isModalOpen() {
    return (
      dom.commentBackdrop?.classList.contains("is-open") ||
      dom.listBackdrop?.classList.contains("is-open")
    );
  }

  function openCreateDialog(targetEl, clientX, clientY) {
    const rect = targetEl.getBoundingClientRect();
    const offsetX = rect.width > 0 ? clamp01(round3((clientX - rect.left) / rect.width)) : 0.5;
    const offsetY = rect.height > 0 ? clamp01(round3((clientY - rect.top) / rect.height)) : 0.5;
    const fallbackRelX = global.innerWidth > 0 ? clamp01(round3(clientX / global.innerWidth)) : 0.5;
    const fallbackRelY = global.innerHeight > 0 ? clamp01(round3(clientY / global.innerHeight)) : 0.5;

    const selector = getUniqueSelector(targetEl);
    const elementMeta = extractElementMeta(targetEl);

    state.editingPinId = null;
    state.pendingDraft = {
      screen: getCurrentScreen(),
      selector,
      elementMeta,
      offsetX,
      offsetY,
      fallbackRelX,
      fallbackRelY,
    };

    dom.commentTitle.textContent = `Новый пин #${state.nextId}`;
    dom.targetTag.textContent = `<${elementMeta.tag}>`;
    dom.targetSnippet.textContent = elementMeta.textSnippet || "";
    dom.targetSelector.textContent = selector;
    dom.textarea.value = "";
    dom.btnDelete.style.display = "none";
    dom.btnStatus.style.display = "none";

    hideHoverInspector();
    dom.commentBackdrop.classList.add("is-open");
    requestAnimationFrame(() => dom.textarea.focus());
  }

  function openEditDialog(pinId) {
    const pin = state.pins.find((p) => p.id === pinId);
    if (!pin) return;

    state.editingPinId = pin.id;
    state.pendingDraft = null;

    dom.commentTitle.textContent = `Пин #${pin.id}`;
    dom.targetTag.textContent = `<${pin.elementMeta?.tag || "el"}>`;
    dom.targetSnippet.textContent = pin.elementMeta?.textSnippet || "";
    dom.targetSelector.textContent = pin.selector;
    dom.textarea.value = pin.comment || "";
    dom.btnDelete.style.display = "inline-flex";
    dom.btnStatus.style.display = "inline-flex";
    dom.btnStatus.textContent = pin.status === "done" ? "Статус: Done" : "Статус: Open";

    hideHoverInspector();
    dom.commentBackdrop.classList.add("is-open");
    requestAnimationFrame(() => dom.textarea.focus());
  }

  function closeCommentDialog() {
    state.editingPinId = null;
    state.pendingDraft = null;
    dom.commentBackdrop.classList.remove("is-open");
  }

  function saveCommentDialog() {
    const text = dom.textarea.value.trim();
    if (!text) {
      dom.textarea.focus();
      return;
    }

    if (state.editingPinId !== null) {
      const pin = state.pins.find((p) => p.id === state.editingPinId);
      if (pin) {
        pin.comment = text;
      }
    } else if (state.pendingDraft) {
      state.pins.push({
        id: state.nextId++,
        screen: state.pendingDraft.screen,
        selector: state.pendingDraft.selector,
        elementMeta: state.pendingDraft.elementMeta,
        offsetX: state.pendingDraft.offsetX,
        offsetY: state.pendingDraft.offsetY,
        fallbackRelX: state.pendingDraft.fallbackRelX,
        fallbackRelY: state.pendingDraft.fallbackRelY,
        comment: text,
        status: "open",
        createdAt: new Date().toISOString(),
      });
    }

    closeCommentDialog();
    savePins();
  }

  function deleteEditingPin() {
    if (state.editingPinId === null) return;
    state.pins = state.pins.filter((p) => p.id !== state.editingPinId);
    closeCommentDialog();
    savePins();
  }

  function toggleEditingPinStatus() {
    if (state.editingPinId === null) return;
    const pin = state.pins.find((p) => p.id === state.editingPinId);
    if (!pin) return;
    pin.status = pin.status === "done" ? "open" : "done";
    dom.btnStatus.textContent = pin.status === "done" ? "Статус: Done" : "Статус: Open";
    savePins();
  }

  function updateCountBadges() {
    const count = state.pins.length;
    document.querySelectorAll("[data-review-count]").forEach((el) => {
      el.textContent = String(count);
    });
  }

  function scheduleRenderPins() {
    if (rafRenderScheduled) return;
    rafRenderScheduled = true;
    requestAnimationFrame(() => {
      rafRenderScheduled = false;
      renderPins();
    });
  }

  function renderPins() {
    if (!dom.pinsLayer) return;
    if (!state.pinsVisible) {
      dom.pinsLayer.replaceChildren();
      return;
    }
    const currentScreen = getCurrentScreen();
    const fragment = document.createDocumentFragment();

    for (const pin of state.pins) {
      if (pin.screen !== currentScreen) continue;
      const el = safeQuerySelector(pin.selector);
      if (!isElementVisible(el)) continue;

      const rect = el.getBoundingClientRect();
      const x = rect.left + clamp01(pin.offsetX) * rect.width;
      const y = rect.top + clamp01(pin.offsetY) * rect.height;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `ui-review-pin${pin.status === "done" ? " is-done" : ""}`;
      btn.setAttribute("data-ui-review-ignore", "true");
      btn.setAttribute("data-pin-id", String(pin.id));
      btn.textContent = `#${pin.id}`;
      btn.title = `#${pin.id} (${pin.status}): ${pin.comment}`;
      btn.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      fragment.appendChild(btn);
    }

    dom.pinsLayer.replaceChildren(fragment);
  }

  function openListModal() {
    hideHoverInspector();
    renderListModal();
    dom.listBackdrop.classList.add("is-open");
  }

  function closeListModal() {
    state.confirmClearAll = false;
    dom.btnClearAll.textContent = "Очистить";
    clearTimeout(clearConfirmTimer);
    dom.listBackdrop.classList.remove("is-open");
  }

  function renderListModal() {
    const currentScreen = getCurrentScreen();
    dom.listTitle.textContent = `Заметки UI Review (${state.pins.length})`;

    dom.filters.querySelectorAll("[data-filter]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-filter") === state.listFilter);
    });

    const filtered = state.pins.filter((pin) => {
      if (state.listFilter === "screen") return pin.screen === currentScreen;
      if (state.listFilter === "open") return pin.status !== "done";
      if (state.listFilter === "done") return pin.status === "done";
      return true;
    });

    if (filtered.length === 0) {
      dom.listItems.innerHTML = `<div class="ui-review-empty">Нет заметок для выбранного фильтра.</div>`;
      return;
    }

    dom.listItems.innerHTML = filtered
      .map((pin) => {
        const sameScreen = pin.screen === currentScreen;
        const el = sameScreen ? safeQuerySelector(pin.selector) : null;
        const visible = sameScreen && isElementVisible(el);
        const visBadge = !sameScreen
          ? `<span class="ui-review-vis-pill">Другой экран</span>`
          : !visible
            ? `<span class="ui-review-vis-pill">Элемент вне видимости</span>`
            : "";
        const isDone = pin.status === "done";
        const tag = pin.elementMeta?.tag || "el";
        const snippet = pin.elementMeta?.textSnippet ? ` "${pin.elementMeta.textSnippet}"` : "";

        return `
          <div class="ui-review-card" data-card-pin-id="${pin.id}">
            <div class="ui-review-card-top">
              <div class="ui-review-card-badges">
                <span class="ui-review-id-badge${isDone ? " is-done" : ""}">#${pin.id}</span>
                <button type="button" class="ui-review-status-btn${isDone ? " is-done" : ""}" data-toggle-status-id="${pin.id}">${
          isDone ? "Done" : "Open"
        }</button>
                <span class="ui-review-screen-pill">${escapeHtml(pin.screen)}</span>
                ${visBadge}
              </div>
              <button type="button" class="ui-review-card-del" data-delete-pin-id="${pin.id}" title="Удалить заметку">✕</button>
            </div>
            <div class="ui-review-card-comment">${escapeHtml(pin.comment)}</div>
            <div class="ui-review-card-meta" title="${escapeHtml(pin.selector)}">&lt;${escapeHtml(tag)}&gt;${escapeHtml(
          snippet
        )} · ${escapeHtml(pin.selector)}</div>
          </div>
        `;
      })
      .join("");
  }

  function pulseElement(el) {
    clearTimeout(pulseTimer);
    cancelAnimationFrame(pulseRaf);

    const start = performance.now();
    const track = () => {
      if (!el || !el.isConnected) {
        dom.pulseBox.style.display = "none";
        return;
      }
      const rect = el.getBoundingClientRect();
      dom.pulseBox.style.display = "block";
      dom.pulseBox.style.width = `${rect.width + 8}px`;
      dom.pulseBox.style.height = `${rect.height + 8}px`;
      dom.pulseBox.style.left = `${rect.left - 4}px`;
      dom.pulseBox.style.top = `${rect.top - 4}px`;
      if (performance.now() - start < 900) {
        pulseRaf = requestAnimationFrame(track);
      }
    };
    track();

    pulseTimer = setTimeout(() => {
      cancelAnimationFrame(pulseRaf);
      dom.pulseBox.style.display = "none";
    }, 2200);
  }

  function jumpToPin(pinId) {
    const pin = state.pins.find((p) => p.id === pinId);
    if (!pin) return;

    const tabMatch = pin.screen.match(/^([^#]+)#tab=([a-z0-9_-]+)$/i);
    if (tabMatch && tabMatch[1] === global.location.pathname && pin.screen !== getCurrentScreen()) {
      const tabBtn = document.querySelector(`.m-tabbar-btn[data-tab="${escapeCssIdent(tabMatch[2])}"]`);
      if (tabBtn) tabBtn.click();
    }

    closeListModal();

    requestAnimationFrame(() => {
      const el = safeQuerySelector(pin.selector);
      if (el && el.isConnected) {
        el.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
        pulseElement(el);
        scheduleRenderPins();
      }
    });
  }

  async function copyTextWithFeedback(text, buttonEl, successLabel) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    const orig = buttonEl.textContent;
    buttonEl.textContent = successLabel;
    setTimeout(() => {
      buttonEl.textContent = orig;
    }, 1500);
  }

  function downloadJsonFile() {
    const json = JSON.stringify(buildExportPayload(), null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ui_feedback.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function bindEvents() {
    document.addEventListener("click", (e) => {
      const target = e.target instanceof Element ? e.target : null;
      if (!target) return;

      if (target.closest("[data-review-toggle]")) {
        setReviewMode(!state.uiReviewMode);
        return;
      }
      if (target.closest("[data-review-pins-toggle]")) {
        setPinsVisible(!state.pinsVisible);
        return;
      }
      if (target.closest("[data-review-list]")) {
        openListModal();
        return;
      }
      if (target.closest(".ui-review-banner-exit")) {
        setReviewMode(false);
        return;
      }
    });

    document.addEventListener(
      "pointermove",
      (e) => {
        if (!state.uiReviewMode) return;
        lastPointer.x = e.clientX;
        lastPointer.y = e.clientY;
        if (rafHoverScheduled) return;
        rafHoverScheduled = true;
        requestAnimationFrame(() => {
          rafHoverScheduled = false;
          updateHoverInspector(lastPointer.x, lastPointer.y);
        });
      },
      { passive: true }
    );

    const blockPageInteraction = (e) => {
      if (!state.uiReviewMode) return;
      if (e.target instanceof Element && e.target.closest("[data-ui-review-ignore]")) return;
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
    };

    document.addEventListener("pointerdown", blockPageInteraction, { capture: true });
    document.addEventListener("mousedown", blockPageInteraction, { capture: true });
    document.addEventListener("mouseup", blockPageInteraction, { capture: true });

    document.addEventListener(
      "click",
      (e) => {
        if (!state.uiReviewMode) return;
        if (e.target instanceof Element && e.target.closest("[data-ui-review-ignore]")) return;

        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();

        if (isModalOpen()) return;
        const target = findInspectableTarget(e.clientX, e.clientY);
        if (target) {
          openCreateDialog(target, e.clientX, e.clientY);
        }
      },
      { capture: true }
    );

    dom.pinsLayer.addEventListener("click", (e) => {
      const btn = e.target instanceof Element ? e.target.closest("[data-pin-id]") : null;
      if (!btn) return;
      const pinId = Number(btn.getAttribute("data-pin-id"));
      if (Number.isFinite(pinId)) {
        openEditDialog(pinId);
      }
    });

    dom.commentBackdrop.addEventListener("click", (e) => {
      if (e.target === dom.commentBackdrop) {
        closeCommentDialog();
        return;
      }
      const closeBtn = e.target instanceof Element ? e.target.closest('[data-review-action="close-comment"]') : null;
      if (closeBtn) closeCommentDialog();
    });
    dom.btnSave.addEventListener("click", saveCommentDialog);
    dom.btnDelete.addEventListener("click", deleteEditingPin);
    dom.btnStatus.addEventListener("click", toggleEditingPinStatus);
    dom.textarea.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        saveCommentDialog();
      }
    });

    dom.listBackdrop.addEventListener("click", (e) => {
      if (e.target === dom.listBackdrop) {
        closeListModal();
        return;
      }
      const closeBtn = e.target instanceof Element ? e.target.closest('[data-review-action="close-list"]') : null;
      if (closeBtn) {
        closeListModal();
        return;
      }
      const filterBtn = e.target instanceof Element ? e.target.closest("[data-filter]") : null;
      if (filterBtn) {
        state.listFilter = filterBtn.getAttribute("data-filter") || "all";
        renderListModal();
        return;
      }
      const statusBtn = e.target instanceof Element ? e.target.closest("[data-toggle-status-id]") : null;
      if (statusBtn) {
        e.stopPropagation();
        const id = Number(statusBtn.getAttribute("data-toggle-status-id"));
        const pin = state.pins.find((p) => p.id === id);
        if (pin) {
          pin.status = pin.status === "done" ? "open" : "done";
          savePins();
        }
        return;
      }
      const delBtn = e.target instanceof Element ? e.target.closest("[data-delete-pin-id]") : null;
      if (delBtn) {
        e.stopPropagation();
        const id = Number(delBtn.getAttribute("data-delete-pin-id"));
        state.pins = state.pins.filter((p) => p.id !== id);
        savePins();
        return;
      }
      const card = e.target instanceof Element ? e.target.closest("[data-card-pin-id]") : null;
      if (card) {
        const id = Number(card.getAttribute("data-card-pin-id"));
        jumpToPin(id);
      }
    });

    dom.btnCopyAi.addEventListener("click", () => {
      const items = buildAiPayload();
      if (items.length === 0) {
        const orig = dom.btnCopyAi.textContent;
        dom.btnCopyAi.textContent = "Нет открытых";
        setTimeout(() => {
          dom.btnCopyAi.textContent = orig;
        }, 1500);
        return;
      }
      copyTextWithFeedback(JSON.stringify(items, null, 2), dom.btnCopyAi, "Скопировано!");
    });

    dom.btnCopyJson.addEventListener("click", () => {
      copyTextWithFeedback(JSON.stringify(buildExportPayload(), null, 2), dom.btnCopyJson, "Скопировано!");
    });
    dom.btnDownloadJson.addEventListener("click", downloadJsonFile);
    dom.btnClearAll.addEventListener("click", () => {
      if (!state.confirmClearAll) {
        state.confirmClearAll = true;
        dom.btnClearAll.textContent = "Точно удалить?";
        clearTimeout(clearConfirmTimer);
        clearConfirmTimer = setTimeout(() => {
          state.confirmClearAll = false;
          dom.btnClearAll.textContent = "Очистить";
        }, 3000);
        return;
      }
      state.confirmClearAll = false;
      clearTimeout(clearConfirmTimer);
      dom.btnClearAll.textContent = "Очистить";
      state.pins = [];
      savePins();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (dom.commentBackdrop.classList.contains("is-open")) {
          e.preventDefault();
          closeCommentDialog();
          return;
        }
        if (dom.listBackdrop.classList.contains("is-open")) {
          e.preventDefault();
          closeListModal();
          return;
        }
        if (state.uiReviewMode) {
          e.preventDefault();
          setReviewMode(false);
          return;
        }
      }

      const active = document.activeElement;
      const isTyping =
        active &&
        (active.tagName === "INPUT" || active.tagName === "TEXTAREA" || active.isContentEditable);
      if (!isTyping && e.altKey && (e.key === "r" || e.key === "R" || e.code === "KeyR")) {
        e.preventDefault();
        setReviewMode(!state.uiReviewMode);
      }
    });

    global.addEventListener("scroll", scheduleRenderPins, { capture: true, passive: true });
    global.addEventListener("resize", scheduleRenderPins, { passive: true });
    global.addEventListener("hashchange", scheduleRenderPins);
    global.addEventListener("popstate", scheduleRenderPins);

    global.addEventListener("storage", (e) => {
      if (e.key !== config.storageKey) return;
      loadFromLocalStorage();
      updateCountBadges();
      scheduleRenderPins();
      if (dom.listBackdrop.classList.contains("is-open")) {
        renderListModal();
      }
    });

    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => scheduleRenderPins());
      resizeObserver.observe(document.body);
    }

    if (typeof MutationObserver !== "undefined") {
      mutationObserver = new MutationObserver((mutations) => {
        for (const m of mutations) {
          if (m.target instanceof Element && m.target.closest("[data-ui-review-ignore]")) {
            continue;
          }
          scheduleRenderPins();
          break;
        }
      });
      mutationObserver.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["style", "class", "hidden"],
      });
    }
  }

  function init(userConfig) {
    if (state.initialized) return;
    if (userConfig && typeof userConfig === "object") {
      Object.assign(config, userConfig);
    }
    state.initialized = true;
    injectStyles();
    loadFromLocalStorage();
    createUi();
    bindEvents();
    updateCountBadges();
    scheduleRenderPins();
    probeAndSyncFromApi();
  }

  const api = {
    __initialized: true,
    init,
    setReviewMode,
    setPinsVisible,
    getUniqueSelector,
    getPins: () => state.pins.slice(),
    getAiPayload: buildAiPayload,
    getExportPayload: buildExportPayload,
  };

  global.UiReview = api;
  global.ElaiapiUiReview = api;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }

  if (config.autoInit) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => init(), { once: true });
    } else {
      init();
    }
  }
})(typeof window !== "undefined" ? window : globalThis);
