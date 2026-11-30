import { ueToWorld as w } from './factory-route.js';

// Centre lines sit just above the authored floors. Each 'opened' segment crosses
// the original footprint. Its endpoints join the approach and onward route exactly.
const approach2 = [w(712,-5130,-280), w(712,-5380,-280), w(712,-5525,-280)];
const opened2 = [approach2.at(-1), w(712,-5650,-280), w(712,-5800,-280)];
const approach4 = [w(-2650,-6350,-850), w(-2445,-6350,-875),
  w(-1990,-6260,-875), w(-1580,-6170,-875), w(-1250,-6110,-875)];
const opened4 = [approach4.at(-1), w(-920,-6110,-875), w(-695,-6110,-875)];

export const puzzleGeometry = {
  '2': {
    nodeName: 'PuzzleBlock2',
    start: w(600,-5650,-200), end: w(400,-5650,-200), size: [4,2,0.75],
    // End pose fits the existing 4 m side slot and exposes the walkway at X=712.
    port: {start: w(800,-5620,-80), direction: [-1,0,0]},
    approach: approach2, opened: opened2,
    route: [...approach2, ...opened2.slice(1), w(712,-6015,-280),
      w(640,-6260,-280), w(430,-6270,-280), w(180,-6220,-280)]
  },
  '4': {
    nodeName: 'PuzzleBlock4',
    start: w(-920,-5980,-770), end: w(-920,-5387.5,-770), size: [1,2.25,4.25],
    // The recorded solution stores the block in the wall recess. Position its
    // trailing edge at the end of the 9 m level-three jet, 0.75 m off the back wall.
    port: {start: w(-910,-6500,-760), direction: [0,0,-1]},
    inlet: w(-2680,-6490,-220),
    approach: approach4, opened: opened4,
    route: [...approach4, ...opened4.slice(1), w(-350,-6110,-875),
      w(240,-6110,-875), w(548,-6105,-875)]
  }
};
