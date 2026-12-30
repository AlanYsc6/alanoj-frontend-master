import gfm from "@bytemd/plugin-gfm";
import type { BytemdPlugin } from "bytemd";

type HljsCore = typeof import("highlight.js/lib/core")["default"];
let hljsPromise: Promise<HljsCore> | undefined;

const loadHljs = (): Promise<HljsCore> => {
  if (!hljsPromise) {
    hljsPromise = (async () => {
      const [
        { default: hljs },
        { default: java },
        { default: c },
        { default: cpp },
        { default: plaintext },
      ] = await Promise.all([
        import(/* webpackChunkName: "highlight" */ "highlight.js/lib/core"),
        import(
          /* webpackChunkName: "highlight" */ "highlight.js/lib/languages/java"
        ),
        import(
          /* webpackChunkName: "highlight" */ "highlight.js/lib/languages/c"
        ),
        import(
          /* webpackChunkName: "highlight" */ "highlight.js/lib/languages/cpp"
        ),
        import(
          /* webpackChunkName: "highlight" */ "highlight.js/lib/languages/plaintext"
        ),
      ]);
      hljs.registerLanguage("java", java);
      hljs.registerLanguage("c", c);
      hljs.registerLanguage("cpp", cpp);
      hljs.registerLanguage("plaintext", plaintext);
      return hljs;
    })();
  }
  return hljsPromise;
};

const highlightLite = (): BytemdPlugin => ({
  viewerEffect({ markdownBody }) {
    const els = markdownBody.querySelectorAll("pre>code");
    if (els.length === 0) return;
    loadHljs().then((hljs) => {
      els.forEach((el) => {
        hljs.highlightElement(el as HTMLElement);
      });
    });
  },
});

export const mdPlugins: BytemdPlugin[] = [gfm(), highlightLite()];
