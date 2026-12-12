import { DoubleSide, Group, MeshStandardMaterial, Vector3 } from './three-vendor.js';
import { ueToWorld as w } from './factory-route.js';
import { groundRing, makePort, pin, scaleFigure, vapourTexture } from './five-states.js';
import { frozenSwimmer } from './pool-player.js';

const green = 0x126862, ochre = 0xb56536, blue = 0x17476b, muted = 0x657d70;
const V = p => new Vector3(...p);
const clamp = v => Math.max(0,Math.min(1,v));
const ease = v => { v=clamp(v); return v*v*(3-2*v); };
const camera = (target,offset,width,height) => ({
  target:w(...target),position:w(...target.map((v,i)=>v+offset[i])),width,height
});
export const pool1113Cameras = {
  11:camera([-5770,-5375,-1575],[-1000,1100,1300],17.0,12.2),
  12:camera([-4315,-4900,-2095],[-800,-1100,1900],21.6,17.2),
  13:camera([-5250,-6300,-2100],[-320,-1450,2630],29.5,17.1)
};
function path(points){return points.map(p=>V(w(...p)));}
function travel(points,t,dest){
  const dist=points.slice(1).map((p,i)=>p.distanceTo(points[i]));
  let u=clamp(t)*dist.reduce((sum,n)=>sum+n,0);
  for(let i=0;i<dist.length;i++){
    if(u<=dist[i] || i===dist.length-1)return dest.lerpVectors(points[i],points[i+1],clamp(u/Math.max(.001,dist[i])));
    u-=dist[i];
  }
  return dest.copy(points[0]);
}
function line(parent,guide,points,color,options={}) {
  return guide(parent,points.map(p=>[p.x,p.y+.06,p.z]),color,{arrows:true,width:3.5,...options});
}

function firstBank(scene,guide) {
  const ink=new Group();scene.add(ink);
  const player=scaleFigure();ink.add(player);
  // The safe strip runs between WaterHazard3 and WaterHazard2 on the -1600 cm shelf.
  const shore=path([[-5490,-5580,-1600],[-5910,-5580,-1600],[-5910,-5070,-1600],[-5340,-5070,-1600]]);
  const fall=path([[-5490,-5580,-1600],[-5490,-5470,-1600],[-5490,-5395,-1600]]);
  const walking=line(ink,guide,shore,green);
  const entry=groundRing(ink,shore[0].toArray(),.4,muted,guide);
  const miss=line(ink,guide,fall,ochre,{width:2.5,dashed:true,dash:.25,gap:.17});
  const hazard=groundRing(ink,fall.at(-1).toArray(),.45,ochre,guide);
  const resetArc=path([[-5490,-5395,-1590],[-5400,-5425,-1510],[-5380,-5530,-1505],[-5470,-5570,-1560]]);
  const returned=line(ink,guide,resetArc,ochre,{width:2,dashed:true,dash:.22,gap:.16,arrows:false});
  const strip=pin('narrow-bank-11','两池之间的窄岸',shore[1].clone().lerp(shore[2],.53).toArray(),[-1,-1]);
  const edge=pin('start-11','池边安全点',shore[0].toArray(),[1,1]);
  const water=pin('risk-11','生化池',fall.at(-1).toArray(),[1,-1]);
  const p={state:'initial',progress:0,duration:1400,stops:{initial:0,reset:1,solved:2},pins:[strip,edge,water]};
  p.paint=(phase,active)=>{
    p.progress=phase;ink.visible=active;
    const falling=phase<.82;
    if(falling){
      travel(fall,ease(phase/.52),player.position);
      player.position.y-=1.25*ease((phase-.52)/.25);
      player.visible=phase<.75;
    }else{
      player.visible=true;travel(shore,ease(phase-1),player.position);
    }
    player.rotation.y=phase<1?0:Math.PI*.5;
    walking.visible=phase>1.015;
    miss.visible=phase>.025&&phase<1.03;
    returned.visible=phase>=.8&&phase<1.03;
    hazard.visible=phase>.25&&phase<1.03;
    entry.visible=phase<1.4;
    strip.show=phase<.1||phase>=1;water.show=phase<1.05;
    edge.show=phase<1.45;edge.text=phase>=.82?'回到安全岸':'池边安全点';
    water.text=phase>.25?'误入池水':'生化池';
  };
  return p;
}

// Both branch outlets belong to UE's SteamNetwork7. Blocking B raises A from 3 to 6 m.
function bridgePool(scene,model,guide) {
  const block=model.getObjectByName('PuzzleBlock12');
  if(!block)throw new Error('下层落物池缺少原始桥块。');
  const ink=new Group();scene.add(ink);
  const texture=vapourTexture();
  const push=makePort(ink,{start:w(-3790,-4740,-1850),direction:[-1,0,0],span:[0,0,1],width:7.77},texture,guide);
  const down=makePort(ink,{start:w(-4700,-5320,-2040),direction:[0,-1,0],span:[1,0,0],width:9},texture,guide);
  const origin=block.position.clone();
  const [start,edge,end]=path([[-4210,-4730,-1840],[-4360,-4730,-1840],[-4445,-4730,-2344]]);
  const blockCenter=new Vector3(),surfaces=[];
  block.traverse(o=>{if(o.isMesh)surfaces.push([o,o.material]);});
  const frost=new MeshStandardMaterial({side:DoubleSide,color:0xc9edf3,roughness:.3,emissive:0x225963});
  const fall=line(ink,guide,[start,edge,end],ochre,{dashed:true,width:2.8,dash:.32,gap:.22});
  const route=path([[-4435,-4185,-2400],[-4445,-4240,-2375],[-4445,-4310,-2294],[-4445,-5145,-2294]]);
  const from=route.at(-1),other=V(w(-4445,-5470,-2400));
  for(let i=1;i<=13;i++){
    const t=i/13,v=from.clone().lerp(other,t);v.y+=.88*Math.sin(Math.PI*t);route.push(v);
  }
  route.push(V(w(-4515,-5540,-2400)));
  const walk=line(ink,guide,route,green);
  const player=scaleFigure();ink.add(player);
  const pos=pin('long-block-12','高处的长条物体',start.toArray(),[-1,-1]);
  const far=pin('landing-12','对岸',other.toArray(),[1,1]);
  const drive=pin('pressure-12','上方推物喷口',w(-3790,-4740,-1850),[1,-1]);
  const linked=pin('lower-jet-12','相连的下喷口',w(-4700,-5320,-2040),[-1,1]);
  const p={state:'initial',progress:0,duration:1120,stops:{initial:0,frozen:1,bridge:2,solved:3},pins:[pos,linked,drive,far]};
  let previous=false;
  p.paint=(phase,active)=>{
    p.progress=phase;ink.visible=active;
    const ice=phase>.42,sealed=ease((phase-1.03)/.27);
    const sliding=ease((phase-1.26)/.32);
    const dropping=clamp((phase-1.58)/.34);
    blockCenter.lerpVectors(start,edge,sliding);
    if(dropping>0){
      blockCenter.lerpVectors(edge,end,dropping);
      blockCenter.y=edge.y+(end.y-edge.y)*dropping*dropping;
    }
    block.position.copy(origin).add(blockCenter).sub(start);
    if(ice!==previous){previous=ice;for(const [mesh,mat] of surfaces)mesh.material=ice?frost:mat;}
    push(3+3*sealed,false);down(3*(1-sealed),sealed>.96);
    pos.position.copy(blockCenter);pos.position.y+=.4;
    pos.text=phase>1.95?'浮在池面的桥块':ice?'已冻结的长条物体':'高处的长条物体';
    drive.show=phase<2.12;linked.show=phase<2.12;far.show=phase>1.92;
    linked.text=sealed>.96?'下喷口已封':'相连的下喷口';
    walk.visible=phase>2.01;fall.visible=phase>1.26&&phase<2.05;
    travel(route,ease(phase-2),player.position);
    player.rotation.y=0;
  };
  p.dispose=()=>{texture.dispose();frost.dispose();for(const [m,mat] of surfaces)m.material=mat;};
  return p;
}

function selfIce(scene,model,guide) {
  const door=model.getObjectByName('PuzzleDoor13');
  const lift=model.getObjectByName('PoolLift13');
  if(!door||!lift)throw new Error('冰块化教学区缺少回访的单向门或升降台。');
  const ink=new Group();scene.add(ink);
  const texture=vapourTexture();
  const jets=[
    makePort(ink,{start:w(-5510,-6740,-2120),direction:[-1,0,0],span:[0,1,0],width:1.0},texture,guide),
    makePort(ink,{start:w(-5410,-6660,-2290),direction:[1,0,0],span:[0,0,1],width:2.25},texture,guide),
    makePort(ink,{start:w(-5630,-6740,-1840),direction:[0,1,0],span:[1,0,0],width:1},texture,guide)
  ];
  // This plume intersects the frozen player for the whole crossing.
  ink.traverse(item=>{if(item.material?.map===texture)item.material.opacity=.27;});
  const {figure,setFrozen}=frozenSwimmer();ink.add(figure);
  const doorHome=door.position.clone(),doorQ=door.quaternion.clone(),up=new Vector3(0,1,0);
  const hinge=door.parent.worldToLocal(V(w(-4290,-5900,-2410)));
  const liftBase=lift.position.clone();
  const stair=path([[-4430,-5790,-2400],[-4570,-5540,-2400],[-4800,-5510,-2400],[-4866,-5620,-2400]]);
  for(let i=1;i<=12;i++){
    const a=Math.PI*.5*i/12;
    stair.push(V(w(-5110+244*Math.cos(a),-5620-244*Math.sin(a),-2400+300*i/12)));
  }
  stair.push(...path([[-5250,-5864,-2100],[-5300,-5864,-2100],[-5380,-5880,-2400],[-5660,-5930,-2400],[-6120,-5960,-2400],[-6200,-6040,-2372]]));
  const liftRide=path([[-6200,-6040,-2372],[-6200,-6040,-1772]]);
  const device=path([[-6200,-6040,-1772],[-6220,-6250,-1800],[-6250,-6460,-1800]]);
  const getToWater=path([[-6200,-6040,-2372],[-5820,-6060,-2400],[-5530,-6250,-2400],[-5530,-6530,-2400],[-5390,-6660,-2400]]);
  const drift=path([[-5390,-6660,-2390],[-5250,-6660,-2390],[-4580,-6660,-2390],[-4490,-6660,-2390]]);
  const back=path([[-4490,-6660,-2400],[-4120,-6660,-2400],[-4055,-6430,-2400],[-4055,-5800,-2400],[-4220,-5800,-2400],[-4410,-5800,-2400],[-4450,-5680,-2400],[-4520,-5635,-2400]]);
  const floatLine=line(ink,guide,drift,blue,{width:4.2});
  const exit=line(ink,guide,back,green);
  const fromLift=line(ink,guide,[...liftRide,...device.slice(1)],green,{width:2.8});
  const near=pin('door-13','单向门 · 此侧锁住',w(-4290,-5790,-2220),[1,-1]);
  const ability=pin('self-power-13','E · 自身冰块化装置',w(-6250,-6510,-1700),[-1,-1]);
  const jet=pin('pool-drive-13','向对岸喷射的喷口',w(-5410,-6660,-2290),[-1,1]);
  const frozen=pin('floater-13','玩家 · 冰块化',drift[0].toArray(),[1,-1]);
  const p={state:'initial',progress:0,duration:1900,stops:{initial:0,acquired:1,afloat:2,solved:3},pins:[near,ability,jet,frozen]};
  p.paint=(phase,active)=>{
    p.progress=phase;ink.visible=active;
    const liftTravel=ease((phase-.53)/.24)*(1-ease((phase-1.17)/.21));
    lift.position.copy(liftBase);lift.position.y+=6*liftTravel;
    if(phase<.53)travel(stair,ease(phase/.53),figure.position);
    else if(phase<.77)travel(liftRide,liftTravel,figure.position);
    else if(phase<1.17)travel(device,phase<=1?ease((phase-.77)/.22):1-ease((phase-1)/.17),figure.position);
    else if(phase<1.38)travel(liftRide,liftTravel,figure.position);
    else if(phase<1.71)travel(getToWater,ease((phase-1.38)/.32),figure.position);
    else if(phase<2.4)travel(drift,ease((phase-1.72)/.60),figure.position);
    else travel(back,ease((phase-2.4)/.59),figure.position);
    const freeze=ease((phase-1.64)/.11)*(1-ease((phase-2.35)/.13));
    setFrozen(freeze);
    figure.rotation.y=phase>=1.7&&phase<=2.5?Math.PI*.5:0;
    const pressure=ease((phase-1.18)/.20),closer=ease((phase-1.46)/.21);
    jets[0](3*(1-closer),closer>.96);jets[1](3+3*pressure+3*closer,false);jets[2](3*(1-pressure),pressure>.96);
    const open=ease((phase-2.83)/.13)*Math.PI*.47;
    door.position.copy(doorHome).sub(hinge).applyAxisAngle(up,open).add(hinge);
    door.quaternion.copy(doorQ);door.rotateOnWorldAxis(up,open);
    near.show=phase<.22||phase>2.48;near.text=open>1.32?'已从另一侧开门':'单向门 · 此侧锁住';
    ability.show=phase<1.5;jet.show=phase>=1.45&&phase<2.5;
    frozen.show=freeze>.70;frozen.position.copy(figure.position);frozen.position.y+=1.1;
    fromLift.visible=phase>.52&&phase<=1.04;floatLine.visible=freeze>.1;exit.visible=phase>=2.47;
  };
  p.dispose=()=>{lift.position.copy(liftBase);door.position.copy(doorHome);door.quaternion.copy(doorQ);texture.dispose();};
  return p;
}
export function makePool1113(scene,model,guide){
  return {11:firstBank(scene,guide),12:bridgePool(scene,model,guide),13:selfIce(scene,model,guide)};
}
