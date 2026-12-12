// Which design a visitor sees: the new one by default, or the classic one, remembered in their browser.
let saved: string | null = null;
try { saved = localStorage.getItem('ui'); } catch { /* storage blocked: use the default */ }
export const UI: 'new' | 'classic' = saved === 'classic' ? 'classic' : 'new';
export const setUI = (v: 'new' | 'classic') => { try { localStorage.setItem('ui', v); } catch { /* ignore */ } location.reload(); };
