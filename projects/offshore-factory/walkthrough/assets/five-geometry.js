import { ueToWorld as w } from './factory-route.js';

// The authored jet meshes give the direction, full mouth width, and pressure lengths.
const crossing1 = w(-340, -4090, -893);
const approach1 = [w(-60, -3890, -893), w(-145, -3900, -893), w(-180, -4090, -893)];
const hall1 = [...approach1, crossing1, w(-525,-4090,-893), w(-525,-4790,-893)];
const crossing3 = w(-1330, -6350, -296);
const approach3 = [w(-380, -6350, -296), w(-710, -6350, -296)];

export const fiveGeometry = {
  '1': {
    pickup: w(-130, -3810, -790),
    doorway: {start:w(-340,-4110,-600), direction:[0,-1,0], length:3, width:4, span:[0,0,1], plugRadius:.51},
    // BP_SteamPipePuzzle1_C sits in the upright pipe bank and blows horizontally into the hallway.
    sideJet: {start:w(-710,-4920,-720), direction:[1,0,0], length:3, width:1.75, span:[0,1,0], plugRadius:.51},
    approach:approach1, doorwayCrossing:crossing1, hallApproach:hall1, crossing:w(-525,-4920,-893),
    route:[...hall1,w(-525,-4920,-893),w(-525,-5320,-893),w(-275,-5320,-893)],
    camera: {position:w(65,-3484,948), target:w(-425,-4490,-710), width:20.5, height:16}
  },
  '3': {
    low: {start:w(-950,-6500,-230), direction:[0,0,-1], length:3, width:3, span:[1,0,0]},
    // At the second pressure level the authored 6 m jet reaches 1 m below the deck.
    high: {start:w(-1330,-6350,200), direction:[0,-1,0], length:3, extendedLength:5, width:4.25, span:[0,0,1]},
    crossing: crossing3, approach: approach3, lowCrossing: w(-950,-6350,-296),
    route: [...approach3, w(-950,-6350,-296), crossing3, w(-1580,-6350,-296), w(-1860,-6350,-296)],
    camera: {position:w(-366,-5062,1288), target:w(-1110,-6350,-50), width:19}
  },
  '5': {
    nodeName:'PuzzleBlock5', enemyName:'PuzzleEnemy5',
    size:[4.7775,1.25,1.25],
    blockStart:w(-2860,-3820,-330), edge:w(-2860,-3966,-330), end:w(-2860,-4100,-837.5),
    enemy:w(-2860,-4100,-817.5), enemyStart:w(-2860,-4100,-817.5), enemyImpact:w(-2860,-4100,-817.5),
    port:{start:w(-2830,-3310,-340),direction:[0,0,1],length:5.8,width:4.25,span:[1,0,0]},
    controlPort:{start:w(-2310,-3320,-650),direction:[0,0,1],length:3,width:2.75,span:[0,1,0]},
    groundFoot:w(-2815,-4390,-900), takeoff:w(-2815,-4270,-900), blockFoot:w(-2815,-4100,-775),
    blockExit:w(-3045,-4100,-775), ledgeFoot:w(-3275,-4100,-700),
    camera:{position:w(-3523,-5227,768),target:w(-2780,-3940,-570),width:18.5}
  }
};
