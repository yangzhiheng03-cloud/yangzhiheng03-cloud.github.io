import { DoubleSide, Group, MeshStandardMaterial, Vector3 } from './three-vendor.js';
import { ueToWorld as w } from './factory-route.js';
import { groundRing, makePort, pin, scaleFigure, vapourTexture } from './five-states.js';

const green = 0x126862, approach = 0x637c70, aim = 0x2b91a0, rust = 0xab6339;
const V = a => new Vector3(...a);
const clip = t => Math.min(1, Math.max(0,t));
const smooth = t => {t=clip(t); return t*t*(3-2*t);};
const camera = (target, offset, width, height) => ({
  target:w(...target),
  position:w(...target.map((v,i)=>v+offset[i])),
  width,height
});

export const upper810Cameras = {
  8:camera([-4850,-3520,-430], [620,1440,1770],24,13.5),
  9:camera([-5180,-4420,-805], [1050,500,2350],22,18.5),
  10:camera([-7620,-5040,-760], [-1200,-520,2660],33,28)
};

// Store actor translations relative to the imported origin: the mesh carries its own GLB decoding transform.
function fighter(model,name) {
  const actor=model.getObjectByName(name);
  if(!actor)throw new Error('厂房模型缺少 '+name);
  const origin=actor.position.clone();
  const ice=new MeshStandardMaterial({side:DoubleSide,color:0x71cbd4,emissive:0x163841,roughness:.31});
  const surfaces=[];
  actor.traverse(o=>{if(o.isMesh)surfaces.push([o,o.material]);});
  const faded=new MeshStandardMaterial({side:DoubleSide,color:0xbfc5ba,transparent:true,opacity:.22,depthWrite:false,roughness:1});
  let previous=false, muted=false;
  const recolour=()=>{for(const [mesh,original] of surfaces)mesh.material=muted?faded:previous?ice:original;};
  return {
    apply(start,at,frozen,visible) {
      actor.position.copy(origin).add(at).sub(start);
      actor.visible=visible;
      if(previous!==frozen){
        previous=frozen;recolour();
      }
    },
    mute(value) {if(value!==muted){muted=value;recolour();}},
    dispose() {
      for(const [mesh,original] of surfaces)mesh.material=original;
      ice.dispose();faded.dispose();
    }
  };
}

// Actor starts and chest are the upper-storey UE placements. Subsequent points illustrate the designed alignment.
const encounters = {
  8:{
    z:-500, first:[-4280,-3420], other:[-5800,-3420], near:[-4850,-3420],
    player:[[-4310,-3870],[-4200,-3650],[-4110,-3420]],
    through:[[-4110,-3420],[-4620,-3420],[-4980,-3420],[-5470,-3420]],
    cameraPin:[1,-1]
  },
  9:{
    z:-900, first:[-5000,-4520], other:[-4950,-3800], near:[-4968,-4060],
    player:[[-5680,-4420],[-5530,-4695],[-5250,-4770],[-5017,-4765]],
    through:[[-5017,-4765],[-4890,-4765],[-4840,-4870],[-4840,-4960]],
    chest:[-4840,-5030], cameraPin:[1,1]
  }
};

function along(points,t,result) {
  const lengths=points.slice(1).map((v,i)=>v.distanceTo(points[i]));
  let left=clip(t)*lengths.reduce((a,b)=>a+b,0);
  for(let i=0;i<lengths.length;i++){
    if(left<=lengths[i] || i===lengths.length-1)
      return result.lerpVectors(points[i],points[i+1],clip(left/(lengths[i] || 1)));
    left-=lengths[i];
  }
  return result.copy(points[0]);
}

function encounter(scene,model,guide,id) {
  const g=encounters[id], ink=new Group();
  scene.add(ink);
  const floor=xy=>V(w(...xy,g.z+8));
  const first=floor(g.first), other=floor(g.other), hit=floor(g.near);
  const steps=g.player.map(floor), through=g.through.map(floor);
  const attacker=fighter(model,'PuzzleEnemy'+id+'A'), target=fighter(model,'PuzzleEnemy'+id+'B');
  const player=scaleFigure();ink.add(player);
  const aimLine=guide(ink,[steps.at(-1),first,hit].map(v=>v.toArray()),aim,{width:3.1,dashed:true,dash:.30,gap:.22});
  const walk=guide(ink,steps.map(v=>v.toArray()),approach,{width:3,arrows:true});
  const hitPath=guide(ink,[first,hit].map(v=>v.toArray()),rust,{width:4,arrows:true});
  const exit=guide(ink,through.map(v=>v.toArray()),green,{width:4.1,arrows:true});
  const contact=groundRing(ink,hit.toArray(),.50,rust,guide);
  const ring=groundRing(ink,steps.at(-1).toArray(),.40,green,guide);
  const p1=pin('ice-target-'+id,'前方机器人',first.toArray(),[-1,-1]);
  const p2=pin('hit-target-'+id,'后方机器人',other.toArray(),[1,-1]);
  const pp=pin('kick-from-'+id,id===8?'玩家 · 廊道转角':'玩家 · 起始站位',steps[0].toArray(),[-1,1]);
  const reward=g.chest?pin('arena-chest','场地边的宝箱',w(...g.chest,g.z+76),[1,-1]):null;
  const p={state:'initial',progress:0,stops:{initial:0,aligned:1,solved:2},duration:1370,
    pins:[p1,p2,pp,...(reward?[reward]:[])]};
  const posA=new Vector3(),posB=new Vector3(),direction=new Vector3();
  p.paint=(phase,active)=>{
    p.progress=phase;ink.visible=active;
    const lineup=smooth(phase/.88), kick=clip((phase-1.15)/.44), out=clip((phase-1.60)/.14);
    along(steps,lineup,player.position);
    if(phase>1.72)along(through,smooth((phase-1.72)/.28),player.position);
    direction.copy(first).sub(player.position);
    player.rotation.y=Math.atan2(direction.x,direction.z);
    posA.lerpVectors(first,hit,kick);posA.y+=.68*Math.sin(kick*Math.PI);
    posB.lerpVectors(other,hit,lineup);
    attacker.apply(first,posA,phase>.23,out<.96);target.apply(other,posB,false,out<.96);
    p1.position.copy(posA);p1.position.y+=1.28;
    p1.text=kick>0?'被踢飞的冰冻敌人':phase>.23?'已冻结的前敌':'前方机器人';p1.show=out<.10;
    p2.position.copy(posB);p2.position.y+=out<.20?1.34:.12;
    p2.text=out>.1?'双敌相撞处':'后方机器人';
    pp.position.copy(player.position);pp.position.y+=1.30;
    pp.text=phase>1.72?(id===8?'继续沿廊道前进':'玩家 · 取宝'):lineup>.95?'玩家 · 踢出方向':id===8?'玩家 · 廊道转角':'玩家 · 起始站位';
    if(reward)reward.show=phase>1.60;
    aimLine.visible=phase>.38 && phase<1.45;ring.visible=phase>.30&&phase<1.48;
    walk.visible=phase<1.12;hitPath.visible=phase>1.18;
    contact.visible=phase>1.54;exit.visible=phase>=1.72;
  };
  p.contextMuted=value=>{attacker.mute(value);target.mute(value);};
  p.dispose=()=>{attacker.dispose();target.dispose();};
  return p;
}

const mazeFloor = (x,y) => w(x,y,-892);
const port = (x,y,z,dir,span,width) => ({
  start:w(x+dir[0]*50,y-dir[2]*50,z),direction:dir,span,width
});
// West circuit (UE network 9) is encountered when descending the west stair of the observation platform.
// Lengths of the three authored FX meshes are 3, 6 and 9 metres at increasing pressure.
const mouths = [
  port(-8060,-5400,-830,[-1,0,0],[0,0,1],1.5),
  port(-8060,-4450,-830,[0,0,1],[1,0,0],1.5),
  port(-7840,-4230,-830,[1,0,0],[0,0,1],3.25),
  port(-6590,-4860,-830,[-1,0,0],[0,0,1],3.75),
  port(-6650,-5610,-820,[-1,0,0],[0,0,1],1.5),
  port(-7880,-5560,-820,[1,0,0],[0,0,1],2.5)
];
const stageSeals = [
  [0,0,0,0,0,0],
  [1,1,0,0,0,0],
  [1,1,0,1,1,0],
  [1,1,0,0,0,0],
  [0,0,0,0,0,0],
  [1,1,1,1,1,1]
];

function maze(scene,model,guide) {
  const ink=new Group();scene.add(ink);
  const texture=vapourTexture();
  const jets=mouths.map(m=>makePort(ink,m,texture,guide));
  const door=model.getObjectByName('PuzzleDoor10');
  if(!door)throw new Error('厂房模型缺少单向门。');
  const roof=model.getObjectByName('PuzzleRoof10');
  const axis=new Vector3(0,1,0),origin=door.position.clone(),rest=door.quaternion.clone();
  const hinge=door.parent.worldToLocal(V(w(-8640,-5090,-900)));
  const swing=guide(ink,Array.from({length:23},(_,i)=>{
    const a=i/22*Math.PI*.45;return mazeFloor(-8640-197*Math.sin(a),-5090+197*Math.cos(a));
  }),rust,{width:2.4,dashed:true,dash:.19,gap:.10});
  const turn=angle=>{
    door.position.copy(origin).sub(hinge).applyAxisAngle(axis,angle).add(hinge);
    door.quaternion.copy(rest);door.rotateOnWorldAxis(axis,angle);
  };
  const groups=mouths.map((m,i)=>pin('maze-port-'+i,
    (i<3?'一':'二')+'组 '+('ABC'[i%3]),m.start,i%3===0?[1,-1]:i%3===1?[1,1]:[-1,1]));
  const observation=pin('maze-overlook','入口观察台',w(-6870,-5990,-696),[1,-1]);
  const doorPin=pin('maze-door','单向门',w(-8640,-4989,-719),[-1,-1]);
  const crossing1=mazeFloor(-7320,-4230),crossing2=mazeFloor(-7315,-5560);
  const stops=[groundRing(ink,crossing1,.40,rust,guide),groundRing(ink,crossing2,.40,rust,guide)];
  const paths=[
    [[-8050,-5950],[-8130,-5760],[-8170,-5540]],
    [[-8230,-5490],[-8230,-5075],[-8110,-4970],[-8100,-4640]],
    [[-6840,-4840],[-7140,-5080],[-7140,-5220],[-6850,-5630]],
    [[-7315,-5680],[-7315,-5560],[-7330,-5525]],
    [[-7360,-4400],[-7360,-4230],[-7360,-4110]],
    [[-7970,-5010],[-8360,-5010],[-8590,-5010],[-8860,-5010]]
  ].map((ls,k)=>guide(ink,ls.map(pt=>mazeFloor(...pt)),k?green:approach,{width:k===5?4.2:3.2,arrows:true}));
  const crossPins=[
    pin('maze-west-stop','一组 C 截断回廊',crossing1,[1,1]),
    pin('maze-east-stop','二组 C 挡住折返路',crossing2,[-1,-1])
  ];
  const pinsByStep=[[0,3],[0,1,2],[3,4],[3,4,5],[0,1,2],[2,5]];
  const stages={initial:0,'first-sealed':1,'second-sealed':2,'release-second':3,'restore-first':4,solved:5};
  const p={state:'initial',progress:0,stops:stages,duration:740,pins:[...groups,observation,doorPin,...crossPins]};
  p.paint=(phase,active)=>{
    p.progress=phase;ink.visible=active;
    if(roof)roof.visible=!active;
    let step=Math.floor(phase);const part=phase-step, next=Math.min(step+1,5);
    const from=stageSeals[step],to=stageSeals[next];
    const levels=from.map((v,i)=>{
      const delay=next===5?(i%3===2?0:.46):i%3===1?.22:0;
      return v+(to[i]-v)*smooth((part-delay)/(next===5?.48:.68));
    });
    for(let i=0;i<6;i++){
      const offset=i<3?0:3;
      const peers=levels.slice(offset,offset+3).reduce((a,b)=>a+b,0)-levels[i];
      jets[i]((1-levels[i])*(3+3*peers),levels[i]>.96);
      const label=(i<3?'一组 ':'二组 ')+'ABC'[i%3];
      groups[i].text=label+(levels[i]>.96?' · 已封':'');
    }
    step=Math.min(5,Math.floor(phase+.36));
    paths.forEach((line,i)=>line.visible=step===i);
    groups.forEach((m,i)=>m.show=pinsByStep[step].includes(i));
    observation.show=step===0;doorPin.show=step===1||step===5;
    stops[0].visible=crossPins[0].show=step===3;
    stops[1].visible=crossPins[1].show=step===2;
    const open=smooth((phase-4.40)/.35);
    turn(open*Math.PI*.45);swing.visible=open>.02;
    doorPin.text=open>.98?'单向门已从内侧打开':'单向门 · 此侧锁住';
  };
  p.dispose=()=>{texture.dispose();turn(0);if(roof)roof.visible=true;};
  return p;
}

export function makeUpper810(scene,model,guide){
  const stages={8:encounter(scene,model,guide,8),9:encounter(scene,model,guide,9),10:maze(scene,model,guide)};
  // The lower arena and raised L-shaped gallery appear together in either camera.
  for(const [id,adjacent] of [[8,9],[9,8]]){
    const paint=stages[id].paint;
    stages[id].paint=(phase,active)=>{paint(phase,active);stages[adjacent].contextMuted(active);};
  }
  return stages;
}
