import { createRoot } from 'react-dom/client';
import { App } from './ui/App.tsx';
import { UI } from './ui/ui.ts';
import classic from './ui/styles.css?inline';
import modern from './ui/linear.css?inline';
// One stylesheet at a time: the new design, or the classic one if the visitor switched back.
const style = document.createElement('style');
style.textContent = UI === 'classic' ? classic : modern;
document.head.append(style);
document.documentElement.dataset.ui = UI;
createRoot(document.getElementById('root')!).render(<App />);
