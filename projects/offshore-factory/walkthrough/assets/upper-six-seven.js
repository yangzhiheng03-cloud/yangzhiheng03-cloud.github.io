import { DoubleSide, BoxGeometry, Group, Mesh, MeshStandardMaterial, SphereGeometry, Vector3 } from './three-vendor.js';
import { ueToWorld as w } from './factory-route.js';
import { groundRing, makePort, pin, scaleFigure, vapourTexture } from './five-states.js';

const green=0x126862, amber=0xd68235, frost=0x3cafba;
const point = coordinates => new Vector3(...coordinates);
const clamp = t => Math.min(1,Math.max(0,t));
const ease = t => {t=clamp(t); return t*t*(3-2*t);};

export const upper67Cameras={
  6:{position:w(-3545,-3960,2020),target:w(-3545,-5820,-500),width:10.8},
  7:{position:w(-3990,-4735,2130),target:w(-4670,-5910,-575),width:31.8}
};

function basicFight(scene,model,guide) {
  const enemy=model.getObjectByName('PuzzleEnemy6');
  if (!enemy) throw new Error('第六题的教学机器人没有载入。');
  const ink=new Group();scene.add(ink);
  const hostile=point(w(-3550,-5900,-600));
  const shooter=point(w(-3400,-5620,-600));
  const hit=hostile.clone().add(new Vector3(0,1.03,0));
  const muzzle=shooter.clone().add(new Vector3(0,1.2,0));
  const touch=hostile.clone().lerp(shooter,.25);
  const player=scaleFigure(); ink.add(player);
  player.lookAt(hostile.clone().sub(shooter));
  const targeting=guide(ink,[muzzle.toArray(),hit.toArray()],frost,{dashed:true,width:2.4,dash:.18,gap:.13});
  const projectile=new Mesh(new SphereGeometry(.15,14,10),new MeshStandardMaterial({color:0xa2edfb,emissive:0x36898c,roughness:.24}));ink.add(projectile);
  const beam=guide(ink,[muzzle.toArray(),hit.toArray()],0x38b5bf,{width:5});
  const walk=guide(ink,[shooter.toArray(),touch.toArray()].map(([x,y,z])=>[x,y+.065,z]),green,{arrows:true,width:3.2});
  const ring=groundRing(ink,hostile.toArray(),.64,amber,guide);
  const coldRing=groundRing(ink,hostile.toArray(),.64,frost,guide);
  const ice=new Mesh(new BoxGeometry(.79,1.76,.66),new MeshStandardMaterial({
    color:0x7dd0db,opacity:.41,transparent:true,depthWrite:false,roughness:.22
  }));
  ice.position.copy(hostile);ice.position.y+=.85;ink.add(ice);
  const mark=groundRing(ink,hostile.toArray(),.47,green,guide);
  const mats=[];
  enemy.traverse(m=>{if(m.isMesh)mats.push([m,m.material]);});
  const cooled=new MeshStandardMaterial({side:DoubleSide,color:0x548586,roughness:.72});
  const frozen=new MeshStandardMaterial({side:DoubleSide,color:0x64c9d4,roughness:.29,emissive:0x10363c});
  const ePin=pin('heat-6','高温机器人',hit.toArray(),[-1,-1]);
  const pPin=pin('player-6','玩家 · 冰球',muzzle.toArray(),[1,1]);
  const p={state:'initial',progress:0,duration:920,stops:{initial:0,cooled:1,frozen:2,solved:3},pins:[ePin,pPin]};
  let appearance=-1;
  p.paint=(phase,active)=>{
    p.progress=phase;ink.visible=active;
    const chill=ease((phase-.14)/.52),lock=ease((phase-1.14)/.57),close=ease((phase-2)/.66);
    const done=phase>2.86;
    player.position.lerpVectors(shooter,touch,close);
    pPin.position.copy(player.position);pPin.position.y+=1.25;
    ePin.text=done?'处决位置':lock>.9?'机器人已冻结':chill>.97?'温度已降 · 可冻结':'高温机器人';
    pPin.text=done?'玩家靠近处决':phase>1.1?'玩家 · 冻结光线':'玩家 · 降温冰球';
    targeting.visible=phase>.12&&phase<=1.07;
    projectile.position.lerpVectors(muzzle,hit,chill);projectile.visible=phase>.08&&phase<.7;
    beam.visible=phase>1.09&&phase<=1.86;
    ring.visible=phase<.62;coldRing.visible=phase>=.62&&!done;mark.visible=done;
    ice.visible=lock>.03&&!done;ice.scale.setScalar(Math.max(.01,lock));
    walk.visible=phase>2.03;enemy.visible=!done;
    const tier=lock>.5?2:chill>.94?1:0;
    if(tier!==appearance){appearance=tier;for(const [mesh,normal] of mats)mesh.material=tier===2?frozen:tier===1?cooled:normal;}
  };
  p.dispose=()=>{for(const [m,original] of mats)m.material=original;enemy.visible=true;cooled.dispose();frozen.dispose();};
  return p;
}

// A and B drop over the approach and stair. C blows across the turn at floor level.
const outlets=[
  {start:w(-3900,-6190,-310),direction:[0,-1,0],span:[0,0,1],width:7.75},
  {start:w(-4950,-6230,-310),direction:[0,-1,0],span:[0,0,1],width:7.25},
  {start:w(-5000,-5300,-650),direction:[-1,0,0],span:[0,1,0],width:4.5}
];
const high=(x,y)=>w(x,y,-592);
const low=(x,y)=>w(x,y,-892);
const stair=[high(-3830,-6190),high(-4010,-6190),w(-4100,-6190,-684),
  w(-4190,-6190,-784),low(-4318,-6190)];
const entry=[high(-3570,-6040),...stair,low(-4760,-6190),low(-5100,-6190)];
const corner=[entry.at(-1),low(-5740,-6190),low(-5740,-5440)];
const wrap=[corner.at(-1),low(-5740,-5160),low(-5350,-5160),low(-5350,-5510),low(-4920,-5510)];
function follow(points,t) {
  const a=points.map(point), lens=a.slice(1).map((v,i)=>v.distanceTo(a[i]));
  let length=clamp(t)*lens.reduce((sum,n)=>sum+n,0);
  for(let i=0;i<lens.length;i++){
    if(length<=lens[i])return a[i].lerp(a[i+1],length/lens[i]);
    length-=lens[i];
  }
  return a.at(-1);
}
function linkedPorts(scene,guide){
  const ink=new Group();scene.add(ink);
  const texture=vapourTexture(), jets=outlets.map(s=>makePort(ink,s,texture,guide));
  const through=guide(ink,entry,green,{arrows:true,width:3.6});
  const toTurn=guide(ink,corner,green,{arrows:true,width:3.6});
  const around=guide(ink,wrap,green,{arrows:true,width:3.6});
  const returnPath=[...wrap].reverse().concat([...corner].reverse().slice(1));
  const back=guide(ink,returnPath,green,{arrows:true,width:3.4});
  const hazard=new Group();ink.add(hazard);
  for (const dy of [-16,0,16])guide(hazard,[low(-5870,-5300+dy),low(-5630,-5300+dy)],amber,{width:dy?2:4.3});
  const figure=scaleFigure();ink.add(figure);
  const names=['①','②','③'];
  const pins=outlets.map((o,i)=>pin('port7-'+i,'',o.start,[i===0?1:-1,i===1?-1:1]));
  const playerPin=pin('position-7','玩家',entry[0],[1,1]);
  const p={state:'initial',progress:0,duration:1050,stops:{initial:0,'first-two':1,relieved:2,'third-sealed':3,solved:4},pins:[...pins,playerPin]};
  p.paint=(phase,active)=>{
    p.progress=phase;ink.visible=active;
    const first=ease((phase-.03)/.31)*(1-ease((phase-1.38)/.22))+ease((phase-3.76)/.21);
    const second=ease((phase-.41)/.37)*(1-ease((phase-1.50)/.25))+ease((phase-3.59)/.20);
    const third=ease((phase-2.68)/.29);
    const seal=[first,second,third];
    for(let i=0;i<jets.length;i++){
      // Unreal FX1 / FX2 / FX3 correspond to three, six and nine metres.
      const reach=3*(1+seal[(i+1)%3]+seal[(i+2)%3])*(1-seal[i]);
      const floorDistance=i===0?2.9:i===1?5.9:9;
      jets[i](Math.min(floorDistance,reach),seal[i]>.95);
      pins[i].text=names[i]+(seal[i]>.95?' 已封':i===2&&reach>7.1?' 蒸汽封住转角':i===2&&phase>=1.75?' 喷流缩短':' 喷口');
    }
    hazard.visible=third<.38&&first+second>1.55;
    const clear=phase>=3.96;
    through.visible=(phase>.04&&phase<=1.03)||clear;
    toTurn.visible=(phase>.50&&phase<1.30)||clear;
    around.visible=(phase>=1.85&&phase<3.20)||clear;
    back.visible=phase>=3.20&&!clear;
    let where;
    if(phase<.30)where=follow(entry.slice(0,2),ease(phase/.24));
    else if(phase<.70)where=follow(entry.slice(1,-1),ease((phase-.30)/.38));
    else if(phase<=1)where=follow([...entry.slice(-2),...corner.slice(1)],ease((phase-.70)/.30));
    else if(phase<1.40)where=follow([...corner].reverse(),ease((phase-1)/.4));
    else if(phase<2)where=follow(corner,ease((phase-1.61)/.39));
    else if(phase<=3)where=follow(wrap,ease((phase-2)/.70));
    else where=follow(returnPath,ease((phase-3)/.62));
    figure.position.copy(where);playerPin.position.copy(where);playerPin.position.y+=1.4;
    playerPin.show=phase<.04||phase>1.94;
    playerPin.text=phase>3.92?'前两口重新封住':phase>=2.86?'绕到第三口背面':phase>=1.91?'可绕过喷流':'玩家起点';
  };
  p.dispose=()=>texture.dispose();
  return p;
}

export function makeUpper67(scene,model,guide){
  return {6:basicFight(scene,model,guide),7:linkedPorts(scene,guide)};
}
