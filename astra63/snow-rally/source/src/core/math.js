export const TAU = Math.PI * 2;
export const RAD = Math.PI / 180;
export const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
export const mix = (a,b,t) => a+(b-a)*t;
export const sign = x => x<0 ? -1 : 1;
export const saturate = x => clamp(x,0,1);
export const decay = (rate,h) => 1-Math.exp(-rate*h);
export const approach = (a,b,step) => a+clamp(b-a,-step,step);
export const curve = t => t*t*(3-2*t);
export const smooth = (a,b,x) => curve(saturate((x-a)/(b-a)));
export const windowAt = (x,a,b,d) => smooth(a-d,a,x)*smooth(b+d,b,x);
export const sq = x => x*x;
export const gaussian = x => Math.exp(-x*x);
export const wrap = a => a < -Math.PI ? a+TAU : a > Math.PI ? a-TAU : a;

export function random(seed) {
    let n=seed|0;
    return function value() {
        n=(Math.imul(n,1664525)+1013904223)|0;
        return (n>>>0)/4294967296;
    };
}

export function hash(x,y=0) {
    let n=Math.imul(x,1597334677)^Math.imul(y,3812015801);
    n=Math.imul(n^n>>>16,0x7feb352d);
    n=Math.imul(n^n>>>15,0x846ca68b);
    return ((n^n>>>16)>>>0)/4294967296;
}

export function noise(x,y) {
    const i=Math.floor(x),j=Math.floor(y),a=curve(x-i),b=curve(y-j);
    return mix(mix(hash(i,j),hash(i+1,j),a),mix(hash(i,j+1),hash(i+1,j+1),a),b);
}

export function fbm(x,y,octaves=4) {
    let f=0, amplitude=.57;
    for (let i=0;i<octaves;i++) {
        f+=amplitude*(noise(x,y)*2-1);
        [x,y]=[x*1.72-y*1.09+13,y*1.72+x*1.09+71];
        amplitude*=.5;
    }
    return f;
}

export function timeText(t,precision=2) {
    const unit=10**precision, n=Math.max(0,Math.floor(t*unit+1e-6));
    return Math.floor(n/(unit*60))+':'+String(Math.floor(n/unit)%60).padStart(2,'0')+
        (precision?'.'+String(n%unit).padStart(precision,'0'):'');
}
