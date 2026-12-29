import logo from '../../img/icon.svg';

// The icons of the page, all 24 by 24 and in the colour of their text. The
// two of the theme are shared by every project of the same author.
const icons = {
    logo,
    sun: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M12,9c1.65,0,3,1.35,3,3s-1.35,3-3,3s-3-1.35-3-3S10.35,9,12,9 M12,7c-2.76,0-5,2.24-5,5s2.24,5,5,5s5-2.24,5-5 S14.76,7,12,7L12,7z M2,13l2,0c0.55,0,1-0.45,1-1s-0.45-1-1-1l-2,0c-0.55,0-1,0.45-1,1S1.45,13,2,13z M20,13l2,0c0.55,0,1-0.45,1-1 s-0.45-1-1-1l-2,0c-0.55,0-1,0.45-1,1S19.45,13,20,13z M11,2v2c0,0.55,0.45,1,1,1s1-0.45,1-1V2c0-0.55-0.45-1-1-1S11,1.45,11,2z M11,20v2c0,0.55,0.45,1,1,1s1-0.45,1-1v-2c0-0.55-0.45-1-1-1C11.45,19,11,19.45,11,20z M5.99,4.58c-0.39-0.39-1.03-0.39-1.41,0 c-0.39,0.39-0.39,1.03,0,1.41l1.06,1.06c0.39,0.39,1.03,0.39,1.41,0s0.39-1.03,0-1.41L5.99,4.58z M18.36,16.95 c-0.39-0.39-1.03-0.39-1.41,0c-0.39,0.39-0.39,1.03,0,1.41l1.06,1.06c0.39,0.39,1.03,0.39,1.41,0c0.39-0.39,0.39-1.03,0-1.41 L18.36,16.95z M19.42,5.99c0.39-0.39,0.39-1.03,0-1.41c-0.39-0.39-1.03-0.39-1.41,0l-1.06,1.06c-0.39,0.39-0.39,1.03,0,1.41 s1.03,0.39,1.41,0L19.42,5.99z M7.05,18.36c0.39-0.39,0.39-1.03,0-1.41c-0.39-0.39-1.03-0.39-1.41,0l-1.06,1.06 c-0.39,0.39-0.39,1.03,0,1.41s1.03,0.39,1.41,0L7.05,18.36z"/></svg>',
    moon: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M9.37,5.51C9.19,6.15,9.1,6.82,9.1,7.5c0,4.08,3.32,7.4,7.4,7.4c0.68,0,1.35-0.09,1.99-0.27C17.45,17.19,14.93,19,12,19 c-3.86,0-7-3.14-7-7C5,9.07,6.81,6.55,9.37,5.51z M12,3c-4.97,0-9,4.03-9,9s4.03,9,9,9s9-4.03,9-9c0-0.46-0.04-0.92-0.1-1.36 c-0.98,1.37-2.58,2.26-4.4,2.26c-2.98,0-5.4-2.42-5.4-5.4c0-1.81,0.89-3.42,2.26-4.4C12.92,3.04,12.46,3,12,3L12,3z"/></svg>',
    github: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.1.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.69 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85V21c0 .27.18.58.69.48A10 10 0 0 0 12 2z"/></svg>',
    undo: stroked('<path d="M8 5 4 9l4 4"/><path d="M4 9h10a6 6 0 0 1 0 12h-4"/>'),
    redo: stroked('<path d="m16 5 4 4-4 4"/><path d="M20 9H10a6 6 0 0 0 0 12h4"/>'),
    sound: stroked('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6"/><path d="M18 6.5a8 8 0 0 1 0 11"/>'),
    mute: stroked('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="m16 9.5 5 5"/><path d="m21 9.5-5 5"/>'),
    music: stroked('<path d="M9.5 17.5V6l9.5-2v11.5"/><circle cx="7" cy="17.5" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/>'),
    no_music: stroked('<path d="M10 17.5V4.5l4 2.5"/><circle cx="7.5" cy="17.5" r="2.5"/><path d="m16 9.5 5 5"/><path d="m21 9.5-5 5"/>'),
    power: stroked('<path d="M12 3v8"/><path d="M6.6 6.8a8 8 0 1 0 10.8 0"/>'),
    jobs: stroked('<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>'),
    remove: stroked('<path d="M5 7h14"/><path d="M9.5 7V4.5h5V7"/><path d="m7 7 .8 12.5h8.4L17 7"/><path d="M10.5 11v5"/><path d="M13.5 11v5"/>'),
    flip: stroked('<path d="M4 12a8 8 0 0 1 13.7-5.7L20 8.5"/><path d="M20 4v4.5h-4.5"/><path d="M20 12a8 8 0 0 1-13.7 5.7L4 15.5"/><path d="M4 20v-4.5h4.5"/>'),
    restart: stroked('<path d="M4.5 12a7.5 7.5 0 1 0 2.6-5.7L4.5 8.5"/><path d="M4.5 4v4.5H9"/>'),
    example: stroked('<path d="M9.5 18.5h5"/><path d="M10.5 21h3"/><path d="M12 3a6.3 6.3 0 0 0-3.8 11.3c.8.6 1.3 1.3 1.3 2.2h5c0-.9.5-1.6 1.3-2.2A6.3 6.3 0 0 0 12 3z"/>'),
    water: stroked('<path d="M12 3.5s6 6.4 6 10.6a6 6 0 0 1-12 0C6 9.9 12 3.5 12 3.5z"/>'),
    pressure: stroked('<path d="M4.5 17a8.5 8.5 0 1 1 15 0"/><path d="m12 13.5 3.5-4"/><path d="M12 14.2v.01"/>'),
    flow: stroked('<path d="M3 8.5c3-3 5-3 8 0s5 3 9 0"/><path d="M3 15.5c3-3 5-3 8 0s5 3 9 0"/>'),
    heat: stroked('<path d="M10 14.2V5.5a2 2 0 0 1 4 0v8.7a4 4 0 1 1-4 0z"/><path d="M12 9v7"/>'),
    flame: stroked('<path d="M12 3c.6 3.5 5.5 5.6 5.5 11a5.5 5.5 0 0 1-11 0c0-2.2 1-3.6 2.2-4.8.3 1.6 1 2.4 1.8 2.8C10.3 8.5 10.5 5.5 12 3z"/>'),
    tick: stroked('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
    close: stroked('<path d="m6 6 12 12"/><path d="M18 6 6 18"/>'),
    minus: stroked('<path d="M6 12h12"/>'),
    plus: stroked('<path d="M12 6v12"/><path d="M6 12h12"/>'),
    next: stroked('<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>'),
    unfold: stroked('<path d="m6 9.5 6 6 6-6"/>'),
    warning: stroked('<path d="M12 4 3 19.5h18z"/><path d="M12 10v4.5"/><path d="M12 17v.01"/>'),
    fit: stroked('<path d="M4 9V4h5"/><path d="M20 9V4h-5"/><path d="M4 15v5h5"/><path d="M20 15v5h-5"/>'),
    star: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="m12 2.8 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5L2.6 9.6l6.5-.9z"/></svg>',
};

function stroked(paths)
{
    return `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
}

export default icons;
