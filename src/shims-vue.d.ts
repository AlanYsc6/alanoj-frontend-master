/* eslint-disable */
declare module "*.vue" {
  import type { DefineComponent } from "vue";
  const component: DefineComponent<{}, {}, any>;
  export default component;
}

declare module "highlight.js/lib/core" {
  interface HighlightCore {
    registerLanguage: (name: string, language: unknown) => void;
    highlightElement: (element: HTMLElement) => void;
  }
  const hljs: HighlightCore;
  export default hljs;
}

declare module "highlight.js/lib/languages/*" {
  const lang: unknown;
  export default lang;
}
