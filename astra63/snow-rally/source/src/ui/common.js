import {themeButton} from './theme.js';

export const $=s=>document.querySelector(s);
export const escapeText=t=>String(t??'').replace(/[<>"'&]/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[k]);
export const two=n=>String(n).padStart(2,'0');
export function clock(t,precise=true) {
    const ms=Math.round(Math.abs(t || 0)*1000);
    return two(Math.floor(ms/60000))+':'+two(Math.floor(ms/1000)%60)+(precise?'.'+String(ms%1000).padStart(3,'0'):'');
}
export const km=d=>(d/1000).toFixed(2)+' km';
export const ordinal=n=>n+(['','st','nd','rd'][n]||'th');
const glyphs={
    back:'<path d="m13 5-7 7 7 7M7 12h14"/>',
    prev:'<path d="m15 6-6 6 6 6"/>',
    next:'<path d="m9 6 6 6-6 6"/>',
    play:'<path d="M7 4v16l13-8z" fill="currentColor"/>',
    pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
    sound:'<path d="M4 9h3l5-4v14l-5-4H4zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
    mute:'<path d="M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5"/>',
    full:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
    shrink:'<path d="M9 4v5H4m16 0h-5V4m0 16v-5h5M4 15h5v5"/>',
    settings:'<circle cx="12" cy="12" r="3.1"/><path d="m10 3 .6-1h2.8l.6 2 2 .8 2-.8 2 2-.8 2 1 2 2 .6v2.8l-2 .6-1 2 .8 2-2 2-2-.8-2 1-.6 2h-2.8l-.6-2-2-1-2 .8-2-2 .8-2-1-2-2-.6v-2.8l2-.6 1-2L4 6l2-2 2 .8 2-.8z"/>',
    help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2c-1 1-2 1-2 3m0 3h.02"/>',
    slots:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
    folder:'<path d="M3 19V5h7l2 3h9v3M3 19l3-7h16l-3 7z"/>',
    stats:'<path d="M4 20h17M6 16v-5m6 5V4m6 12V8" stroke-width="2.4"/>',
    reset:'<path d="M4 5v6h6M5 10a8 8 0 1 1 0 6"/>',
    time:'<circle cx="12" cy="13" r="8"/><path d="M10 2h4m-2 3v-3m6 5 2-2m-8 8 3-4"/>',
    flag:'<path d="M5 21V4c6-4 9 4 15 0v10c-6 4-9-4-15 0"/>',
    camera:'<path d="M3 7h5l2-3h4l2 3h5v13H3z"/><circle cx="12" cy="13" r="4"/>',
    trash:'<path d="M3 6h18m-12 0V3h6v3m-9 0 1 15h10l1-15m-8 4v7m4-7v7"/>',
    close:'<path d="M6 6l12 12M6 18 18 6"/>',
    home:'<path d="M2 12 12 3l10 9M5 10v11h5v-6h4v6h5V10"/>',
    mouse:'<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 2v9m-7 0h14"/><path d="M7 9a5 5 0 0 1 3-5v5z" fill="currentColor"/>',
    tick:'<path d="m4 12 5 5L20 6"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 1v3m8 0-2 2m5 6h-3m0 8-2-2m-6 5v-3m-8 0 2-2m-5-6h3m0-8 2 2"/>',
    snow:'<path d="M3 7l18 10M12 2v20M3 17 21 7M9 4l3 3 3-3m-6 16 3-3 3 3M6 5l1 4-4 1m18 4-4 1 1 4M3 14l4 1-1 4m15-9-4-1 1-4"/>',
    moon:'<path d="M20 15a9 9 0 0 1-11-11 9 9 0 1 0 11 11z"/>',
    trophy:'<path d="M7 4h10v6a5 5 0 0 1-10 0zM7 6H3v2a5 5 0 0 0 5 5m9-7h4v2a5 5 0 0 1-5 5m-4 2v5m-4 1h8"/>',
    gas:'<path d="m5 16 7-7 7 7M5 10l7-7 7 7"/>',
    brake:'<path d="m5 8 7 7 7-7M5 14l7 7 7-7"/>',
};
export function icon(name) {
    return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(glyphs[name]||'')+'</svg>';
}
export function button(action,label,glyph='',style='small',attrs='') {
    return '<button type="button" class="'+style+'" data-act="'+action+'" '+attrs+'>'+(glyph?icon(glyph):'')+label+'</button>';
}
export function round(action,title,glyph) {
    return button(action,'',glyph,'round','title="'+title+'" aria-label="'+title+'"');
}
export function brand() {
    return '<svg class="ridge" viewBox="0 0 74 52" fill="none" aria-hidden="true"><path fill="currentColor" d="M0 49 29 3l12 20L51 9l23 40H57L29 21 15 49z"/><path fill="#ffc149" d="M23 49l10-17 16 17z"/></svg>';
}
export function topActions(prefs) {
    return round('sound',prefs.sound?'Mute sound (M)':'Turn on sound (M)',prefs.sound?'sound':'mute')+
        round('fullscreen','Fullscreen (F)',document.fullscreenElement?'shrink':'full')+
        round('settings','Settings','settings')+themeButton();
}
export function bars() {
    return '<span class="stripes" aria-hidden="true"><i></i><i></i><i></i></span>';
}
export const dataKey='snow-rally';
