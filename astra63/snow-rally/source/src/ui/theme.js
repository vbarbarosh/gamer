import day from './img/theme-sun.svg';
import night from './img/theme-moon.svg';

const key='snow-rally.appearance';
const root=document.documentElement;
const colour=document.querySelector('meta[name=theme-color]');
let which=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
try {
    const saved=localStorage.getItem(key);
    if (['light','dark'].includes(saved)) which=saved;
} catch {}
function apply() {
    root.dataset.theme=which;
    colour.content=which==='dark'?'#0b1c2a':'#eaf1f8';
    for (const button of document.querySelectorAll('[data-act=theme]')) button.outerHTML=themeButton();
}
export function themeButton() {
    const light=which==='light';
    const label=light?'Light theme. Switch to dark':'Dark theme. Switch to light';
    return '<button type="button" class="round appearance" data-act="theme" title="'+label+
        '" aria-label="'+label+'"><img alt="" width="21" height="21" src="data:image/svg+xml;base64,'+(light?day:night)+'"></button>';
}
export function switchTheme() {
    which=which==='dark'?'light':'dark';
    try {localStorage.setItem(key,which);} catch {}
    apply();
    return which;
}
apply();
