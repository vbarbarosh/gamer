// A high dashboard, two bucket seats, a welded six-point roll cage and
// two occupants. The navigator has an open road book across the knees.
import {finish,add,TAU} from './panels.js';
import {BLACK,RUBBER,PLASTIC,UNDER,DULL,STEEL,HONEY,MAGNESIUM,enamel,edge} from './finish.js';

const SUIT=finish(0x26374d,.93), GLOVES=finish(0x222634,.827);
const HARNESS=finish(0xb13621,.779),VISOR=finish(0x122336,.18,.371,.782);
const CAGE=finish(0xb9c0c6,.35,.377,.421);
const PAPER=finish(0xd4cdaf,.839);
const SHELL=finish(0xe8e5d7,.313,.152,.496);

function driver(b,q,k) {
    const x=k*.356,c=[x,1.116,k<0?-.007:.036], near=q===2;
    b.box(BLACK,x,.761,.262,.438,.672,.121);
    b.box(RUBBER,x,1.088,.239,.272,.201,.107);
    b.tube(SUIT,[x-.181,.916,.065],[x+.181,.916,.065],.127,near?10:5);
    b.oval(k<0?SHELL:MAGNESIUM,c,[.139,.162,.169],near?16:8,near?9:4);
    b.oval(VISOR,add(c,[0,.017,-.069]),[.133,.075,.132],near?14:7,near?5:3);
    if(!near)return;
    b.oval(SUIT,[x,.724,.07],[.203,.258,.151],10,5);
    for(const s of [-1,1]){
        const a=x+s*.188;
        b.tube(BLACK,[x+s*.186,.696,.176],[x+s*.187,.98,.171],.041,7);
        b.pipe(HARNESS,[[x+s*.094,1.001,.188],[x+s*.094,1.018,-.003],
            [x+s*.067,.825,-.084],[x+s*.064,.594,-.147]],.025,7);
        b.tube(DULL,add(c,[s*.132,0,.002]),add(c,[s*.148,0,.002]),.047,9);
        b.tube(BLACK,add(c,[s*.144,0,.018]),add(c,[s*.152,0,.018]),.023,7);
        b.tube(enamel,add(c,[s*.135,-.034,-.025]),add(c,[s*.092,-.069,-.119]),.009,5);
        const glove=[x+s*.143,k<0?.85:.749,k<0?-.336:-.253];
        b.pipe(SUIT,[[a,.917,.051],[a+s*.021,.723,-.139],glove],.065,8);
        b.oval(GLOVES,glove,[.054,.058,.068],8,5);
        b.box(STEEL,x+s*.098,.938,-.072,.048,.042,.019);
    }
    b.oval(SHELL,add(c,[0,-.074,-.134]),[.09,.058,.065],11,5);
    b.pipe(BLACK,[add(c,[.137,-.01,-.008]),add(c,[.132,-.051,-.131]),add(c,[.078,-.059,-.203])],.004,5);
    for(const [z,y] of [[-.101,.118],[0,.161],[.079,.138]]){
        b.tube(edge,add(c,[-.043,y,z]),add(c,[.035,y,z]),.009,5);
    }
    if(k>0) {
        const note=[[x-.151,.703,-.139],[x+.151,.703,-.139],[x+.151,.825,-.416],[x-.151,.825,-.416]];
        b.press(PAPER,note,[0,.84,.416],.012,BLACK,true);
        for(let i=0;i<6;i++)b.tube(DULL,[x-.134,.724+i*.014,-.181-i*.032],[x+.074,.724+i*.014,-.181-i*.032],.002,4,false);
    } else {
        const ring=(i,r)=>[x+Math.cos(i*TAU/18)*r,.841+Math.sin(i*TAU/18)*r,-.351-.361*Math.sin(i*TAU/18)*r];
        b.pipe(BLACK,Array.from({length:19},(_,i)=>ring(i,.162)),.016,6,false);
        for(const i of [0,9,13])b.tube(DULL,ring(i,0),ring(i,.152),.011,6);
        b.tube(BLACK,[x,.841,-.336],[x,.721,-.613],.043,9);
    }
}

export function cabin(b,q) {
    if(!q)return;
    b.box(UNDER,0,.642,.395,1.514,.353,2.619);
    b.box(BLACK,0,.778,-.661,1.493,.158,.36);
    b.box(UNDER,0,1.343,.537,1.292,.038,1.441,'y');
    b.box(RUBBER,0,.827,1.405,1.499,.103,.771);
    for(const k of [-1,1]) {
        const count=q===2?9:5;
        driver(b,q,k);
        // B-pillar hoops and diagonal stays pass behind the seats.
        b.pipe(CAGE,[[k*.668,.587,.45],[k*.647,1.23,.431],[k*.563,1.29,.43],[0,1.295,.43]],.024,count);
        b.tube(CAGE,[k*.625,1.258,.43],[k*.554,.835,1.41],.022,count);
        b.tube(CAGE,[k*.557,1.252,.455],[-k*.506,.729,.492],.02,count);
        if(q===2){
            b.pipe(CAGE,[[k*.624,1.264,.43],[k*.612,1.248,-.208],[k*.686,.853,-.758],[k*.678,.441,-.786]],.022,8);
            b.tube(PLASTIC,[k*.576,.856,1.31],[k*.517,.935,1.21],.024,7);
            b.tube(STEEL,[k*.684,.589,.427],[k*.643,.675,-.616],.02,6);
        }
    }
    if(q===2){
        b.box(PLASTIC,-.357,.863,-.629,.447,.116,.209);
        for(let i=-1;i<=1;i++){
            const x=-.357+i*.125;
            b.tube(BLACK,[x,.86,-.532],[x,.86,-.509],.052,12);
            b.tube(HONEY,[x,.86,-.506],[x+.029,.871,-.506],.003,5);
        }
        b.box(BLACK,0,.826,-.553,.221,.102,.127);
        for(let i=0;i<5;i++)b.box(i%2?HONEY:MAGNESIUM,-.083+i*.039,.831,-.482,.015,.029,.018);
        b.tube(BLACK,[0,1.18,-.354],[0,1.296,-.312],.009,6);
        b.box(BLACK,0,1.188,-.341,.224,.066,.029);
        b.tube(STEEL,[0,.546,-.057],[0,.832,-.142],.009,6);
        b.oval(RUBBER,[0,.844,-.145],[.027,.041,.025],9,5);
    }
}
