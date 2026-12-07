const SYSTEM_COLOR_SCHEME_SCRIPT = `(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => document.documentElement.classList.toggle('dark', media.matches);
    apply();
    media.addEventListener('change', apply);
})();`;

/** Put into <head>: the .dark class follows the system color scheme, set before paint */
export function SystemColorSchemeScript() {
    return <script dangerouslySetInnerHTML={{ __html: SYSTEM_COLOR_SCHEME_SCRIPT }} />;
}
