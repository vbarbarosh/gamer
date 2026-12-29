// Distances, widths and elevations in metres. A bend is [from, to, new bearing].
// The sun direction is expressed in the same frame as the course.
export const STAGES = [
    {
        name:'Pinewater', region:'The frozen shore', length:1850, id:0, seed:747,
        width:6.25, base:12, wind:.14, sun:[.26,.235,-1],
        forecast:'Morning sun', grade:'Gentle', challenge:'Fast straights and open bends',
        turns:[
            [105,240,34],[288,445,-19],[490,576,4],[620,717,-25],
            [832,980,42],[1000,1134,-8],[1170,1260,-39],
            [1330,1473,26],[1518,1603,4],[1628,1756,-13],
        ],
        splits:[470,810,1300], villages:[[299,417],[1070,1230],[1760,2000]],
        ice:[[672,766],[1120,1192]], lake:[523,847,1],
        bridges:[[738,799]], walls:[[909,974,-1],[1294,1404,-1]],
    },
    {
        name:'High Divide', region:'The western pass', length:2420, id:1, seed:11893,
        width:5.82, base:32, wind:.44, sun:[-.51,.33,-.80],
        forecast:'Snow flurries', grade:'Technical', challenge:'Tight hairpins and a high crossing',
        turns:[
            [91,215,-28],[220,298,8],[327,447,76],[462,564,-52],
            [636,760,2],[780,863,43],[893,1036,-26],[1085,1172,-68],
            [1196,1299,46],[1330,1408,71],[1426,1572,-30],
            [1630,1794,-3],[1820,1941,-53],[1965,2056,21],
            [2085,2162,45],[2167,2277,-17],[2291,2370,4],
        ],
        splits:[598,1172,1757], villages:[[72,169],[1110,1190],[2280,2560]],
        ice:[[524,641],[1542,1670],[2051,2137]], lake:[1537,1820,-1],
        bridges:[[596,638],[1670,1768]], walls:[[332,452,-1],[456,569,1],[1188,1303,-1],[1400,1520,1],[1881,1941,1]],
    },
    {
        name:'Raven Run', region:'The valley lights', length:3190, id:2, seed:96543,
        width:5.6, base:15, wind:.23, sun:[.51,.086,-1],
        forecast:'Blue hour', grade:'Expert', challenge:'Icy crests and a long final descent',
        turns:[
            [75,199,22],[238,358,-54],[367,445,-17],[512,685,65],
            [698,822,-39],[854,947,4],[1006,1165,-66],[1187,1300,22],
            [1345,1413,-10],[1433,1530,48],[1548,1645,8],[1690,1849,-66],
            [1876,1973,25],[1979,2113,-11],[2174,2268,57],[2280,2440,-42],
            [2460,2553,-5],[2611,2719,-70],[2742,2853,41],[2877,2970,11],[2990,3100,-9],
        ],
        splits:[833,1680,2450], villages:[[324,436],[886,1027],[1721,1827],[2398,2560],[2883,3300]],
        ice:[[224,327],[447,602],[1244,1363],[1640,1720],[2093,2192],[2462,2734],[2938,3040]], lake:[842,1120,1],
        bridges:[[897,975],[2110,2161]], walls:[[216,320,1],[703,818,1],[1144,1274,-1],[1890,1932,-1],[2243,2329,1],[2624,2748,1],[2746,2835,-1]],
    },
];

export const DIFFICULTY = ['Club','Sport','Pro'];
export const PAINTS = ['Vermilion','Polar blue','Marigold','Spruce','Ivory'];
export const RIVALS = ['A. Larsen','E. Sato','M. Costa','R. Berg','N. Laurent'];
export const GATES = ['Split 1','Split 2','Split 3','Finish'];
