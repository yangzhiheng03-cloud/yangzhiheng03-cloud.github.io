import { upperPuzzles } from './upper-puzzles.js?v=dc5850af9319';
import { poolPuzzles } from './pool-puzzles.js?v=dc5850af9319';

import { englishPuzzles } from './locale-en.js?v=dc5850af9319';

export const en = document.documentElement.lang === 'en';
export const language = en ? 'en' : 'zh';
const chinesePuzzles = {
  ...upperPuzzles,
  ...poolPuzzles,
  '1': {
    place: '第 1 题　/　门洞与内侧通道', title: '连续冻结两处喷口',
    explanation: '我把冻结射线放在门边。第一道蒸汽从门楣往下喷，第二道从门后管束横着喷过通道。玩家在门口学会冻结，再走几步就要换个方向找出第二处泄漏口。',
    middle: ['first-sealed','封住第一处'], solvedLabel: '封住第二处',
    observation: {
      initial: '门楣的蒸汽向下封住门洞。沿着通道往里看，成排的竖管还在向侧面喷出第二道蒸汽。',
      'first-sealed': '玩家取得射线，先冻住门楣喷口，穿过第一道门。门内竖管的横向蒸汽仍挡住前路。',
      solved: '玩家转向竖管束，再次用射线封住侧面的喷口，从第二处刚让开的通道继续前进。'
    },
    legend: {initial: '走到第一道蒸汽前','first-sealed':'穿过门洞，走到竖管前',solved:'通过两道障碍'}, poster: '入口门楣的下喷口和门后竖管的横喷口',
    states: [['初始','门前和门后各有一道蒸汽'],['封住第一处','穿过门洞，门后竖管仍在横向喷气'],['封住第二处','封住竖管喷口，穿过内侧通道']]
  },
  '2': {
    place: '第 2 题　/　栈道转角', title: '蒸汽推动冰块',
    explanation: '我把挡路物放在已冻结的喷口前，让玩家判断这次该冻住什么，又该解冻什么。',
    observation: {
      initial: '转角的物体挡在喷口前。从栈道边往下看，宝箱 B 就在下一层的回廊里。',
      solved: '玩家先冻住挡路物，再解冻喷口。蒸汽把冰块推入两道矮墙之间。玩家重新封住喷口，从让出的转角继续前进。'
    },
    legend: {initial: '走到栈道转角', solved: '沿高栈道前进'}, poster: '高栈道转角与下方的宝箱 B',
    states: [['初始','物体挡路，喷口已冻结'], ['通关','冻住挡路物，再解冻喷口，蒸汽推开冰块']]
  },
  '3': {
    place: '第 3 题　/　高栈道', title: '双喷口联动',
    explanation: '我把同一根管道的两个喷口放在不同高度，让玩家在封住低口时，看见高口的蒸汽伸到自己接下来要走的栈道上。',
    middle: ['low-sealed','只封低口'], solvedLabel: '再封高口',
    observation: {
      initial: '低处的喷口先挡住去路。抬头能看见同一根管道上的高口，它向下喷，但蒸汽末端离栈道面还有约 2 米。',
      'low-sealed': '低口冻结，近处的路打开了。高口的蒸汽向下伸长，挡在前方的栈道上。',
      solved: '玩家沿管道找到高口，再把它冻住。刚才被高处蒸汽截断的那段栈道可以通过了。'
    },
    legend: {initial: '走到低口前', 'low-sealed': '走到高口下方的蒸汽前', solved: '沿栈道通过两个喷口'},
    poster: '同一根管道在高栈道旁的低口与高口',
    states: [['初始','低处蒸汽挡路'], ['只封低口','低口停喷，高口向下伸长，截断前方栈道'], ['通关','再封高口，沿栈道通过']]
  },
  '4': {
    place: '第 4 题　/　栈道下方回廊', title: '隔栏调压推物',
    explanation: '我用横栏挡住玩家瞄准第二处喷口的角度，让玩家从栏外调压，用蒸汽推开挡在宝箱前的物体。',
    observation: {
      initial: '从升降台下口来到栏外，挡路物堵住通向宝箱的入口。隔着横栏，玩家瞄不到另一端的喷口。',
      pushing: '冻住货箱，再封住栏外喷口。栏内的蒸汽伸长，把冰块推向两面墙之间的凹槽。',
      solved: '货箱让出了入口。穿过这里，沿回廊就能走到宝箱 B。'
    },
    legend: {initial: '从升降台到挡路物', pushing: '货箱移动中', solved: '通往宝箱 B 的路线'}, poster: '栈道下方的回廊、横栏与宝箱 B',
    states: [['初始','横栏挡住射线，物体堵住入口'], ['调压推箱','冻住挡路物，从栏外调压，蒸汽推开冰块'], ['进栏取宝','进栏取宝，再封住栏内喷口']]
  },
  '5': {
    place: '第 5 题　/　落物平台', title: '落物击敌登高',
    explanation: '我把高温机器人放在高处物体的落点下方，又让落点挨着侧边的高台。同一块物体砸中敌人后，正好留给玩家垫脚。',
    middle: ['impact','落物砸敌'], solvedLabel: '踩物登台',
    observation: {
      initial: '玩家还没有降温冰球，射线冻不住高温机器人。抬头能看见高处的物体和能把它推出去的蒸汽喷口。',
      impact: '玩家冻住高处物体，让蒸汽把它水平推出架边。冰块失去支撑后下落，砸中下方的机器人，停在高台旁。',
      solved: '玩家回到落点，先踩上约 1.25 米高的冰块，沿长边走到另一端，再跳上高出约 0.75 米的侧台。'
    },
    legend: {initial: '玩家起点', impact: '落物命中处', solved: '地面 → 冰块顶面 → 侧边高台'},
    poster: '落物架、下方的高温机器人和侧边高台',
    states: [['初始','高温机器人在下，可推物在上'], ['落物砸敌','先水平推出架边，再向下砸中敌人'], ['踩物登台','踩上冰块，沿长边登上侧面的高台']]
  }
};
// The two narrations use the same footage. The power station separates puzzles 10 and 11.
export const clips = [
  [74,97.6], [97.6,121.6], [121.6,138.6], [138.6,165.2], [165.2,201.1],
  [201.1,229.8], [229.8,252.4], [252.4,266.5], [266.5,275.9], [275.9,315],
  [371,395.9], [395.9,426.3], [426.3,454.8], [454.8,469], [469,490.4],
  [490.4,497.8], [497.8,514.7]
];

export const puzzles = en ? englishPuzzles : chinesePuzzles;
const media = '/assets/review/factory-demo-' + language;

export function playClip(recording, n) {
  const [start,end] = clips[n-1];
  if (!recording.src) {
    const captions = document.createElement('track');
    captions.kind = 'captions';
    captions.srclang = language;
    captions.label = en ? 'English' : '中文';
    captions.default = true;
    captions.src = media + '.vtt';
    recording.append(captions);
    recording.src = media + '.mp4';
  }
  recording.onplay = () => {
    if (recording.currentTime < start || recording.currentTime >= end) recording.currentTime = start;
  };
  recording.ontimeupdate = () => {
    if (!recording.paused && recording.currentTime >= end) recording.pause();
  };
  recording.onseeking = () => {
    if (recording.currentTime < start || recording.currentTime > end + .3) recording.currentTime = start;
  };
  recording.currentTime = start;
  recording.play().catch(() => {}); // Native controls remain available if autoplay is blocked.
}

export function stepKey(event) {
  const buttons = event.currentTarget.children;
  const i = [...buttons].indexOf(event.target);
  const n = buttons.length;
  const to = {ArrowRight:i+1,ArrowDown:i+1,ArrowLeft:i-1,ArrowUp:i-1,Home:0,End:n-1}[event.key];
  if (to === undefined || event.ctrlKey || event.metaKey || event.altKey) return;
  event.preventDefault();
  const next = buttons[(to+n)%n];
  next.focus({preventScroll:true});
  next.click();
}
