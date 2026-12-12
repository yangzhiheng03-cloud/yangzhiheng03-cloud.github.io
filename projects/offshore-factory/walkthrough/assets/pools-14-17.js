import { DoubleSide, Group, MeshStandardMaterial, Vector3 } from './three-vendor.js';
import { ueToWorld as w } from './factory-route.js';
import { groundRing, makePort, pin, vapourTexture } from './five-states.js';
import { frozenSwimmer } from './pool-player.js';

const green=0x126862, muted=0x637c70, copper=0xb36839, ice=0x39a5b7, drift=0x17476b;
const clip=t=>Math.min(1,Math.max(0,t));
const smooth=t=>{t=clip(t);return t*t*(3-2*t);};
const ramp=(t,a,b)=>smooth((t-a)/(b-a));
const mix=(a,b,t)=>a+(b-a)*t;
const vec=xyz=>new Vector3(...xyz);
function view(target,offset,width,height) {
  return {target:w(...target),position:w(...target.map((v,i)=>v+offset[i])),width,height};
}
export const pool1417Cameras = {
  14:view([-3340,-5665,-2280],[310,1600,3600],14,10.7),
  15:view([-3475,-5260,-1835],[-1414,1414,2450],36,29),
  16:view([-2425,-4600,-2260],[-390,1190,1930],22.6,17.8),
  17:view([-785,-4895,-2135],[1290,-1530,2740],21.1,15.7)
};

function line(parent,guide,coords,color,style={}) {
  return guide(parent,coords.map(c=>w(...c)),color,{arrows:true,width:3.6,...style});
}
function moveOn(figure,coords,t) {
  const length=coords.map((p,i)=>i?Math.hypot(...p.map((n,j)=>n-coords[i-1][j])):0);
  let distance=clip(t)*length.reduce((a,b)=>a+b,0);
  for(let j=1;j<coords.length;j++){
    const a=coords[j-1], b=coords[j];
    if(distance>length[j] && j<coords.length-1){distance-=length[j];continue;}
    const f=clip(distance/Math.max(.001,length[j]));
    figure.position.set(...w(...a.map((v,k)=>mix(v,b[k],f))));
    if(a[0]!==b[0]||a[1]!==b[1])figure.rotation.y=Math.atan2(b[0]-a[0],a[1]-b[1]);
    break;
  }
}
function label(id,text,ue,side) {return pin(id,text,w(...ue),side);}
function locate(hint,figure,up=1.25) {hint.position.copy(figure.position);hint.position.y+=up;}
function absoluteActor(model,name) {
  const node=model.getObjectByName(name);
  if(!node)throw new Error('缺少下层白盒节点 '+name);
  return {node,home:node.position.clone()};
}

// FX1's authored start and cross-section, in UE centimetres. The emitted sheets use the same 3/6/9 m pressure levels.
function fx(x,y,z,dx,dy,dz,sx,sy,sz,width){
  return {start:w(x,y,z),direction:[dx,dz,-dy],span:[sx,sz,-sy],width};
}
const jets14=[
  fx(-3700,-5750,-2180,1,0,0,0,0,1,3.50),
  fx(-3090,-5980,-2320,0,1,0,0,0,1,1)
];
const jets16=[
  fx(-3090,-4830,-2170,1,0,0,0,0,1,2.25),
  fx(-2080,-5090,-2330,0,1,0,1,0,0,3.50),
  fx(-2670,-4350,-2330,1,0,0,0,1,0,3.50)
];
const jets17=[
  fx(-120,-4830,-2190,-1,0,0,0,1,0,3.25),
  fx(-810,-4510,-2210,0,-1,0,1,0,0,3.25),
  fx(-240,-5380,-2090,-1,0,0,0,0,1,6)
];
const pressure= (ink,guide,texture,specs)=>{
  const group=new Group();ink.add(group);
  const effects=specs.map(o=>makePort(group,o,texture,guide));
  // Water-level jets cross the player's ice shell. Keep the direction marks legible through the vapour.
  group.traverse(o=>{if(o.isMesh && o.material.map===texture)o.material.opacity=.32;});
  return seals=>{
    const total=seals.reduce((sum,f)=>sum+f,0);
    effects.forEach((effect,i)=>effect((3+3*(total-seals[i]))*(1-seals[i]),seals[i]>.93));
  };
};

// Only the player changes form; the route sections meet inside the actual slit widths.
const waterStages={
  14:{
    ports:jets14, marks:['第一口 · 向池内推','第二口 · 转向岸边'],
    shore:[-3495,-5750,-2400], start:[-3410,-5750,-2378], turns:[[-3100,-5750,-2378]],
    exit:[-3100,-5370,-2400], keys:['initial','first-leg','solved']
  },
  16:{
    ports:jets16, marks:['第一口 · 横过池面','第二口 · 推向远端','第三口 · 送向东岸'],
    shore:[-2850,-4830,-2400], start:[-2795,-4830,-2378],
    turns:[[-2200,-4830,-2378],[-2200,-4350,-2378]], exit:[-1760,-4350,-2400],
    keys:['initial','first-turn','second-turn','solved']
  }
};

function crossing(scene,guide,id) {
  const g=waterStages[id], ink=new Group();scene.add(ink);
  const texture=vapourTexture(), steam=pressure(ink,guide,texture,g.ports);
  const swimmer=frozenSwimmer();ink.add(swimmer.figure);
  const pts=[g.start,...g.turns,g.exit];
  const marks=g.ports.map((o,i)=>pin('jet-'+id+'-'+i,g.marks[i],o.start,[i%2?-1:1,-1]));
  const who=label('swimmer-'+id,'玩家 · 池岸',g.shore,[-1,1]);
  const end=label('bank-'+id,'上岸处',g.exit,[1,1]);
  const tracks=pts.slice(1).map((to,i)=>line(ink,guide,[pts[i],to].map(([x,y,z])=>[x,y,z+12]),drift));
  const rings=g.turns.map(p=>groundRing(ink,w(...p),.47,drift,guide));
  const states=Object.fromEntries(g.keys.map((k,i)=>[k,i]));
  const last=pts.length-1;
  const p={state:'initial',progress:0,duration:1250,stops:states,pins:[who,...marks,end]};
  p.paint=(t,active)=>{
    p.progress=t;ink.visible=active;
    const stage=Math.min(last-1,Math.floor(Math.max(0,t-.00001))), part=clip(t-stage);
    const segment=stage;
    const onWater=t<last-.03;
    swimmer.setFrozen(ramp(t,.02,.26)*(1-ramp(t,last-.17,last)));
    if(t<.24)moveOn(swimmer.figure,[g.shore,g.start],ramp(t,0,.24));
    else moveOn(swimmer.figure,[pts[stage],pts[stage+1]],ramp(part,stage===0?.24:.08,.95));
    // Pressure is adjusted between the displayed legs. Only the active mouth carries the ice rider.
    const seals=g.ports.map((_,i)=>{
      if(t<.20)return (i===0?0:1)*ramp(t,0,.20);
      if(stage===0)return i===0?0:1;
      const f=ramp(part,0,.31);
      return mix(i===stage-1?0:1,i===stage?0:1,f);
    });
    steam(seals);
    tracks.forEach((a,i)=>a.visible=t>.17 && i<=segment);
    rings.forEach((a,i)=>a.visible=t>=i+.83);
    marks.forEach((m,i)=>m.show=t===0 || i===segment || (onWater && i===segment+1));
    who.text=t===0?'玩家 · 从池岸入水':!onWater?'玩家 · 对岸解冻':part>.88&&segment<last-1?'冰块 · 喷流交接处':'玩家 · 冰块化';
    locate(who,swimmer.figure);
    end.show=t===0 || t>=last-.94;
  };
  p.dispose=()=>texture.dispose();
  return p;
}

function maintenance(scene,model,guide){
  const ink=new Group();scene.add(ink);
  const texture=vapourTexture();
  const nozzle=fx(-3790,-4740,-1850,-1,0,0,0,1,0,7.75);
  const jet=makePort(ink,nozzle,texture,guide);
  const swimmer=frozenSwimmer();swimmer.setFrozen(0);ink.add(swimmer.figure);
  const lower=absoluteActor(model,'PoolLift15Lower'), upper=absoluteActor(model,'PoolLift15Upper');
  const barrier=absoluteActor(model,'PoolBarrier15');
  const foot=[-3050,-3850,-2380], landing=[-3050,-3850,-1880];
  const middle=[landing,[-3350,-3850,-1900],[-3530,-3890,-1900],[-3530,-4720,-1900]];
  const midLift=[-3550,-5250,-1890], topLift=[-3550,-5250,-1290];
  const high=[topLift,[-3550,-5510,-1300],[-3550,-6510,-1300],[-3550,-6660,-1300],[-3760,-6660,-1300],[-4150,-6660,-1300]];
  const pathMiddle=line(ink,guide,middle.map(([x,y,z])=>[x,y,z+10]),green);
  const pathUpper=line(ink,guide,high.map(([x,y,z])=>[x,y,z+10]),green);
  const liftLines=[line(ink,guide,[foot,landing],ice,{dashed:true,width:2.5}),line(ink,guide,[midLift,topLift],ice,{dashed:true,width:2.5})];
  const first=label('service-first','池边升降台',foot,[1,-1]);
  const second=label('service-upper','登上检修道',midLift,[1,-1]);
  const pipe=pin('service-jet','先前推落物体的喷口',nozzle.start,[-1,1]);
  const gate=label('service-gate','贴墙通道的障碍',[-3760,-6660,-1140],[-1,-1]);
  const who=label('service-player','玩家',foot,[-1,1]);
  const p={state:'initial',progress:0,duration:1600,stops:{initial:0,ascend:1,reseal:2,solved:3},pins:[who,gate,pipe,first,second]};
  p.paint=(t,active)=>{
    p.progress=t;ink.visible=active;
    const rise1=ramp(t,.08,.86), rise2=ramp(t,2.17,2.43), freeze=ramp(t,1.74,1.98);
    lower.node.position.copy(lower.home);lower.node.position.y+=5*rise1;
    upper.node.position.copy(upper.home);upper.node.position.y+=6*rise2;
    barrier.node.visible=t<2.86;
    if(t<=1)moveOn(swimmer.figure,[foot,landing],rise1);
    else if(t<=2)moveOn(swimmer.figure,middle,ramp(t,1.01,1.75));
    else if(t<2.17)moveOn(swimmer.figure,[middle.at(-1),midLift],ramp(t,2,2.17));
    else if(t<2.43)moveOn(swimmer.figure,[midLift,topLift],rise2);
    else moveOn(swimmer.figure,high,ramp(t,2.43,3));
    jet(3*(1-freeze),freeze>.92);
    who.text=t<.88?'玩家 · 第一级升降台':t<1.74?'玩家 · 中层落脚处':t<2.16?'玩家 · 从侧后封口':t<2.44?'玩家 · 第二级升降台':'玩家 · 贴墙高路';
    first.position.set(...w(foot[0],foot[1],foot[2]+rise1*500));second.position.set(...w(midLift[0],midLift[1],midLift[2]+rise2*600));
    locate(who,swimmer.figure);
    who.show=t>.04; first.show=t<1.12; second.show=t>=1.73 && t<2.80;
    pipe.show=t>=.75&&t<2.35;pipe.text=freeze>.9?'高处喷口已封':'落物架上的旧喷口';
    gate.show=t===0||t>=2.35;gate.text=barrier.node.visible?'贴墙通道的障碍':'高处通道已清开';
    pathMiddle.visible=t>.89&&t<2.25;pathUpper.visible=t>2.4;
    liftLines[0].visible=t<=1.38;liftLines[1].visible=t>=1.85;
  };
  p.dispose=()=>texture.dispose();
  return p;
}

function bigPool(scene,model,guide){
  const ink=new Group();scene.add(ink);
  const texture=vapourTexture();
  const upperPorts=[fx(-1250,-4930,-1820,1,0,0,0,1,0,3),fx(-1080,-4100,-2210,0,1,0,0,0,1,3.25)];
  const upperSteam=pressure(ink,guide,texture,upperPorts),current=pressure(ink,guide,texture,jets17);
  const block=absoluteActor(model,'PoolBlock17');
  const original=[];block.node.traverse(m=>{if(m.isMesh)original.push([m,m.material]);});
  const frost=new MeshStandardMaterial({side:DoubleSide,color:0xc9edf3,emissive:0x225963,roughness:.3});
  let frozenBefore=false;
  const swimmer=frozenSwimmer();ink.add(swimmer.figure);
  const start=[-860,-4960,-1850],edge=[-713,-4960,-1850],down=[-650,-4960,-2370];
  const from=vec(w(...start)), at=new Vector3();
  const takeoff=[-640,-4260,-2400], blockTip=[-650,-4620,-2320];
  const self=[-650,-4830,-2320],turnA=[-805,-4830,-2368],turnB=[-805,-5380,-2368],out=[-1155,-5380,-2400];
  const drop=line(ink,guide,[start,edge,down],copper,{dashed:true,width:2.7});
  const transfer=line(ink,guide,[[takeoff[0],takeoff[1],takeoff[2]+9],blockTip,self],green);
  const water=[self,turnA,turnB,out];
  const links=water.slice(1).map((point,i)=>line(ink,guide,[water[i],point].map(([x,y,z])=>[x,y,z+14]),drift));
  const pivot=groundRing(ink,w(...turnB),.48,drift,guide);
  const item=label('big-bridge','高处可推物',start,[1,-1]);
  const who=label('big-player','入池前的位置',takeoff,[-1,1]);
  const upperPin=pin('big-push','高处推物喷口',upperPorts[0].start,[-1,-1]);
  const target=label('big-exit','对岸出口',out,[1,1]);
  const ports=jets17.map((s,i)=>pin('big-jet-'+i,['第一股 · 横推','第二股 · 纵推','第三股 · 到岸'][i],s.start,[i===1?-1:1,i===2?1:-1]));
  const p={state:'initial',progress:0,duration:1300,stops:{initial:0,bridge:1,'self-ice':2,crossing:3,solved:4},pins:[who,item,upperPin,...ports,target]};
  p.paint=(t,active)=>{
    p.progress=t;ink.visible=active;
    const launched=ramp(t,.20,.50), falling=clip((t-.5)/.37), frozen=t>.08;
    at.copy(vec(w(...start))).lerp(vec(w(...edge)),launched);
    at.lerp(vec(w(...down)),falling*falling);
    block.node.position.copy(block.home).add(at).sub(from);
    if(frozen!==frozenBefore){frozenBefore=frozen;for(const [mesh,mat] of original)mesh.material=frozen?frost:mat;}
    item.position.copy(at);item.position.y+=.48;item.text=falling>.96?'落入池中的冰块':'高处可推物';
    const climb=ramp(t,1.05,1.50);
    if(t<=1.50){
      moveOn(swimmer.figure,[takeoff,blockTip],climb);
      swimmer.figure.position.y+=1.65*Math.sin(Math.PI*climb);
    }else if(t<=2)moveOn(swimmer.figure,[blockTip,self],ramp(t,1.5,1.8));
    else if(t<=2.45)moveOn(swimmer.figure,[self,turnA],ramp(t,2.03,2.45));
    else if(t<=3)moveOn(swimmer.figure,[turnA,turnB],ramp(t,2.46,2.98));
    else moveOn(swimmer.figure,[turnB,out],ramp(t,3.06,3.96));
    swimmer.setFrozen(ramp(t,1.76,2)*(1-ramp(t,3.86,4)));
    locate(who,swimmer.figure);
    who.text=t<1.47?'玩家 · 池岸':t<=2?'玩家 · 冻结自身':t<3.8?'冰块化的玩家':'玩家 · 对岸解冻';
    who.show=t>=.90;item.show=t<2.37;upperPin.show=t<1.1;target.show=t>2.92;
    upperSteam([0,ramp(t,.03,.19)]);
    let activeJet=t<=2.45?0:t<=3?1:2;
    let q=t<=2.45?ramp(t,1.86,2.04):t<=3?ramp(t,2.45,2.6):ramp(t,3,3.18);
    const seals=jets17.map((_,i)=>{
      if(t<2.45)return (i===0?0:1)*q;
      return mix(i===activeJet-1?0:1,i===activeJet?0:1,q);
    });
    current(seals);ports.forEach((m,i)=>m.show=t>=1.92 && (i===activeJet||i===activeJet+1) && t<3.84);
    drop.visible=t>.08&&t<1.49;transfer.visible=t>=1&&t<=2.12;
    links.forEach((l,i)=>l.visible=t>2.04&&i<=activeJet);
    pivot.visible=t>2.93;
  };
  p.dispose=()=>{texture.dispose();frost.dispose();for(const [m,mat] of original)m.material=mat;};
  return p;
}
export function makePool1417(scene,model,guide){
  return {14:crossing(scene,guide,14),15:maintenance(scene,model,guide),16:crossing(scene,guide,16),17:bigPool(scene,model,guide)};
}
