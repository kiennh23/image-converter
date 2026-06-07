/**
 * Inline script injected before paint to apply the persisted theme and avoid a
 * flash of the wrong color scheme. Runs synchronously in <head>.
 */
const script = `
(function () {
  try {
    var stored = localStorage.getItem('theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    var dark = stored ? stored === 'dark' : prefersDark;
    document.documentElement.classList.toggle('dark', dark);
  } catch (e) {}
})();
`;

export function ThemeScript() {
  // suppressHydrationWarning: browser extensions commonly rewrite inline <head>
  // scripts before React hydrates, which would otherwise log a benign mismatch.
  return (
    <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: script }} />
  );
}
