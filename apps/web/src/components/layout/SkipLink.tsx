/** First focusable element on every page; visible when focused (WCAG 2.4.1). */
export function SkipLink() {
  return (
    <a
      href="#main"
      className="fixed top-3 left-3 z-50 -translate-y-24 rounded-md bg-neutral-900 px-4 py-3 font-semibold text-white no-underline focus:translate-y-0"
    >
      Skip to main content
    </a>
  );
}
