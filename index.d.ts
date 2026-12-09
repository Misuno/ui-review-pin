export interface UiReviewConfig {
  storageKey?: string;
  apiEndpoint?: string;
  autoInit?: boolean;
}

export interface ReviewPinElementMeta {
  tag: string;
  textSnippet: string;
  attributes?: Record<string, string>;
}

export interface ReviewPin {
  id: number;
  screen: string;
  selector: string;
  elementMeta: ReviewPinElementMeta;
  offsetX: number;
  offsetY: number;
  fallbackRelX: number;
  fallbackRelY: number;
  comment: string;
  status: "open" | "done";
  createdAt: string;
}

export interface AiReviewPin {
  id: number;
  screen: string;
  element: string;
  selector: string;
  comment: string;
  attributes?: Record<string, string>;
}

export interface UiReviewApi {
  __initialized: boolean;
  init(userConfig?: UiReviewConfig): void;
  setReviewMode(enabled: boolean): void;
  setPinsVisible(visible: boolean): void;
  getUniqueSelector(element: Element): string;
  getPins(): ReviewPin[];
  getAiPayload(): AiReviewPin[];
  getExportPayload(): {
    version: number;
    nextId: number;
    updatedAt: string;
    pins: ReviewPin[];
  };
}

declare global {
  interface Window {
    UI_REVIEW_CONFIG?: UiReviewConfig;
    UI_REVIEW_API_URL?: string;
    UiReview?: UiReviewApi;
  }
}

declare const UiReview: UiReviewApi;
export default UiReview;
