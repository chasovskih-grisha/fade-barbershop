// Інлайн-скрипт першого пейнту: повторює розв'язання useThemePreference
// (localStorage → system), але до гідратації. Ключ і правила живуть тут і в
// hooks/useThemePreference.ts — тримайте їх синхронними.
export const THEME_BOOT_SCRIPT = `(function(){try{var c=localStorage.getItem('fade-theme');var d=c==='light'?'light':c==='dark'?'dark':(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.dataset.theme=d;document.documentElement.style.colorScheme=d;}catch(e){}})()`;
