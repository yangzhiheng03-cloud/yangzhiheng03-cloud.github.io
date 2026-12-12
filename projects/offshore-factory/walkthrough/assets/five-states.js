import {
  BoxGeometry, CanvasTexture, CylinderGeometry, DoubleSide, Group, MathUtils, Matrix4,
  Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, SphereGeometry, Vector3
} from './three-vendor.js';
import {fiveGeometry} from './five-geometry.js';

const V = a => new Vector3(...a);
const clamp = t => MathUtils.clamp(t, 0, 1);
const smooth = t => { t = clamp(t); return t*t*(3-2*t); };
const rust = 0xb76937, green = 0x126862, muted = 0x637c70, amber = 0xd68235;
const vUp = new Vector3(0,1,0);

// A shared alpha card gives a slit jet a visible, soft edge from either side of the model.
function vapourTexture() {
  const canvas=document.createElement('canvas');
  canvas.width=128; canvas.height=192;
  const context=canvas.getContext('2d');
  const pixels=context.createImageData(canvas.width,canvas.height);
  for (let y=0;y<canvas.height;y++) for(let x=0;x<canvas.width;x++) {
    const u=(x+.5)/canvas.width, v=(y+.5)/canvas.height, lateral=Math.abs(u*2-1);
    const waves=.5+.21*Math.sin(10*u-13*v)+.14*Math.sin(27*u+24*v)+.09*Math.sin(51*u-37*v);
    const edge=clamp((.72+.22*v+.14*waves-lateral)*7);
    const fade=clamp(v*30)*clamp((1-v)*9);
    const i=(y*canvas.width+x)*4;
    const shade=clamp(.12+.64*lateral+.5*waves);
    pixels.data[i]=Math.round(255-80*shade); pixels.data[i+1]=Math.round(253-83*shade);
    pixels.data[i+2]=Math.round(242-76*shade);
    pixels.data[i+3]=Math.round(255*fade*edge*(.37+.56*waves));
  }
  context.putImageData(pixels,0,0);
  return new CanvasTexture(canvas);
}

function makePort(parent,spec,texture,guide) {
  const frame=new Group();
  const axis=V(spec.direction).normalize();
  const transverse=V(spec.span || (Math.abs(axis.y)>.90?[1,0,0]:[0,1,0])).normalize();
  const depth=new Vector3().crossVectors(transverse,axis).normalize();
  transverse.crossVectors(axis,depth).normalize();
  frame.setRotationFromMatrix(new Matrix4().makeBasis(transverse,axis,depth));
  frame.position.copy(V(spec.start));
  parent.add(frame);
  const width=spec.width || 1.35;
  const display=new Group();
  frame.add(display);
  const white=new MeshBasicMaterial({map:texture,transparent:true,opacity:.8,side:DoubleSide,depthWrite:false});
  for(const side of [-1,1]) {
    const sheet=new Mesh(new PlaneGeometry(width*1.27,1),white);
    sheet.position.set(0,.5,side*.14);
    sheet.rotation.y=side*.13;
    sheet.renderOrder=6;
    display.add(sheet);
  }
  const traceWidth=width*.36;
  for(const side of [-1,1]) {
    guide(display,[[side*traceWidth,0,0],[side*(traceWidth+.10),.42,0],
      [side*(traceWidth+.18),.95,0]],rust,{width:1.45,dashed:true,dash:.13,gap:.09});
  }
  // The end bar shows how far a falling jet reaches even against the off-white model.
  guide(display,[[-traceWidth-.16,.972,0],[traceWidth+.16,.972,0]],rust,{width:1.8,dashed:true,dash:.26,gap:.17});
  const chevronWidth=Math.min(.31,width*.11);
  guide(display,[[-chevronWidth,.61,.02],[0,.72,.02],[chevronWidth,.61,.02]],rust,{width:2.3});
  const plug=spec.plugRadius;
  const plugShape=plug?new CylinderGeometry(plug,plug,width+.025,32):new BoxGeometry(width,.115,.42);
  const seal=new Mesh(plugShape,
    new MeshStandardMaterial({color:0x64d7de,emissive:0x143e43,roughness:.28}));
  if(plug) seal.rotation.z=Math.PI/2;
  seal.position.y=plug?-.5:.065;
  frame.add(seal);
  return (length,sealed) => {
    seal.visible=sealed;
    display.visible=length>.08;
    display.scale.y=Math.max(.015,length);
  };
}

function groundRing(parent,point,radius,color,guide) {
  const pts=[];
  for(let i=0;i<=32;i++) {
    const a=i*Math.PI/16;
    pts.push([point[0]+Math.cos(a)*radius,point[1]+.055,point[2]+Math.sin(a)*radius]);
  }
  return guide(parent,pts,color,{width:2.6});
}

function hazardStripe(parent,position,route,span,guide) {
  const axis=V(route.at(-1)).sub(V(route[0])); axis.y=0;axis.normalize();
  let across=new Vector3(axis.z,0,-axis.x);
  if(across.lengthSq()<.1)across=V([1,0,0]);
  const group=new Group();
  parent.add(group);
  group.position.copy(V(position));
  group.position.y+=.065;
  const extent=Math.max(1.3,Math.min(3.8,span || 2.5))*.5;
  for(const shift of [-.22,0,.22]) {
    const a=axis.clone().multiplyScalar(shift).addScaledVector(across,-extent);
    const b=axis.clone().multiplyScalar(shift).addScaledVector(across, extent);
    guide(group,[a.toArray(),b.toArray()],amber,{width:shift===0?5:2.2});
  }
  return group;
}

function pin(id,text,point,side=[1,-1]) {
  return {id,text,position:V(point),side,show:true};
}

function makeSteamPuzzle(scene,id,spec,guide,texture) {
  const ink=new Group(); scene.add(ink);
  const entry=id==='1';
  const firstPort=entry?spec.doorway:spec.low;
  const secondPort=entry?spec.sideJet:spec.high;
  const low=makePort(ink,firstPort,texture,guide);
  const second=makePort(ink,secondPort,texture,guide);
  const approach=guide(ink,spec.approach,muted,{arrows:true,width:3.3});
  const path=guide(ink,spec.route,green,{arrows:true,width:4.4});
  const firstCrossing=entry?spec.doorwayCrossing:spec.lowCrossing;
  const lowStop=hazardStripe(ink,firstCrossing,[spec.approach.at(-1),firstCrossing],entry?firstPort.width:firstPort.length,guide);
  const secondDirection=entry?[spec.hallApproach.at(-1),spec.crossing]:spec.route;
  const secondStop=hazardStripe(ink,spec.crossing,secondDirection,entry?secondPort.length:secondPort.width,guide);
  const firstPoint=pin('jet-low-'+id,entry?'门洞顶喷口':'低处喷口',firstPort.start);
  const nextPoint=pin(entry?'jet-side-1':'jet-high-3',entry?'管束侧喷口':'高处喷口',secondPort.start,entry?[1,-1]:[-1,-1]);
  const detail=entry?pin('ray-1','射线装置取得处',spec.pickup,[-1,1]):pin('cross-3','蒸汽挡住栈道',spec.crossing,[1,1]);
  const first=V(spec.route[0]), end=V(spec.crossing);
  const nearEnd=end.clone().lerp(first,Math.min(.55,1.15/Math.max(.2,end.distanceTo(first))));
  const midApproach=guide(ink,entry?spec.hallApproach:[spec.route[0],nearEnd.toArray()],entry?green:muted,{arrows:true,width:3.3});
  const p={progress:0,state:'initial',stops:{initial:0,[entry?'first-sealed':'low-sealed']:1,solved:2},
    duration:960,pins:[firstPoint,nextPoint,detail]};
  p.paint=(phase,active)=>{
    p.progress=phase; ink.visible=active;
    const closure=smooth(phase/.64);
    low(firstPort.length*(1-closure),closure>.93);
    lowStop.visible=closure<.80;
    firstPoint.text=closure>.93?(entry?'门洞顶喷口已封':'低口已封'):(entry?'门洞顶喷口':'低处喷口');
    const reach=smooth((phase-.25)/.6);
    const seal=smooth((phase-1.16)/.64);
    const length=entry?secondPort.length:MathUtils.lerp(secondPort.length,secondPort.extendedLength,reach);
    second(length*(1-seal),seal>.95);
    secondStop.visible=(entry || reach>.64) && seal<.34;
    detail.show=entry?phase<.75:secondStop.visible;
    nextPoint.text=seal>.95?(entry?'管束侧喷口已封':'高口已封'):(entry?'管束侧喷口':'高处喷口');
    approach.visible=closure<.94;
    midApproach.visible=closure>=.94 && seal<.95;
    path.visible=seal>=.95;
  };
  return p;
}

function scaleFigure() {
  const figure=new Group();
  const coat=new MeshStandardMaterial({color:0x237a78,roughness:.77});
  const dark=new MeshStandardMaterial({color:0x233f40,roughness:.84});
  const helmet=new MeshStandardMaterial({color:0xdbede0,roughness:.65});
  const round=new SphereGeometry(1,12,9);
  function joint(x,y,z,sx,sy,sz,material) {
    const m=new Mesh(round,material);
    m.position.set(x,y,z);m.scale.set(sx,sy,sz);
    figure.add(m);return m;
  }
  const limbs=new CylinderGeometry(.071,.083,1,8);
  function limb(a,b,material) {
    const direction=V(b).sub(V(a));
    const m=new Mesh(limbs,material);
    m.position.copy(V(a)).lerp(V(b),.5);m.scale.y=direction.length();
    m.quaternion.setFromUnitVectors(vUp,direction.normalize());figure.add(m);
  }
  for(const side of [-1,1]){
    limb([side*.12,.87,0],[side*.14,.13,side*.06],dark);
    joint(side*.14,.084,side*.06+.02,.095,.085,.155,dark);
    limb([side*.21,1.34,0],[side*.28,1.03,.025],coat);
    limb([side*.28,1.03,.025],[side*.25,.88,.11],dark);
  }
  joint(0,1.16,0,.246,.38,.165,coat);
  joint(0,1.61,0,.153,.172,.144,helmet);
  figure.traverse(o=>{if(o.isMesh)o.castShadow=true;});
  return figure;
}

function jump(from,to,t) {
  const result=from.clone().lerp(to,t);
  const rise=Math.max(0,to.y-from.y);
  result.y+=4*(.26+rise*.5)*t*(1-t);
  return result;
}
function jumpLine(from,to) {
  return Array.from({length:19},(_,i)=>jump(from,to,i/18).toArray());
}

function makeImpactPuzzle(scene,model,spec,guide,texture) {
  const block=model.getObjectByName(spec.nodeName),enemy=model.getObjectByName(spec.enemyName);
  if(!block||!enemy)throw new Error('第5题缺少落物或高温机器人。');
  const bOrigin=block.position.clone(),eOrigin=enemy.position.clone();
  const start=V(spec.blockStart),edge=V(spec.edge),end=V(spec.end);
  const ground=V(spec.groundFoot), takeoff=V(spec.takeoff || spec.groundFoot);
  const step=V(spec.blockFoot), blockExit=V(spec.blockExit || spec.blockFoot), ledge=V(spec.ledgeFoot);
  const enemyStart=V(spec.enemy),enemyEnd=V(spec.enemyImpact || spec.enemy);
  const ink=new Group(); scene.add(ink);
  const player=scaleFigure();ink.add(player);
  const steam=makePort(ink,spec.port,texture,guide);
  const groundMark=groundRing(ink,takeoff.toArray(),.37,green,guide);
  const landing=groundRing(ink,spec.blockFoot,.37,green,guide);
  const platform=groundRing(ink,spec.ledgeFoot,.37,green,guide);
  const walk=new Group();ink.add(walk);
  if(ground.distanceTo(takeoff)>.1)guide(walk,[ground.toArray(),takeoff.toArray()],green);
  guide(walk,jumpLine(takeoff,step),green,{width:3});
  if(step.distanceTo(blockExit)>.1)guide(walk,[step.toArray(),blockExit.toArray()],green,{width:3});
  guide(walk,jumpLine(blockExit,ledge),green,{width:3});
  const descent=Array.from({length:16},(_,i)=>{
    const t=i/15;
    const point=edge.clone().lerp(end,t);
    point.y=MathUtils.lerp(edge.y,end.y,t*t);
    return point.toArray();
  });
  const trace=guide(ink,[start.toArray(),...descent],rust,{dashed:true,width:2.7,dash:.32,gap:.21});
  const impactCircle=groundRing(ink,[end.x,ground.y,end.z],.8,rust,guide);
  const frozen=new MeshStandardMaterial({side:DoubleSide,color:0x4fbac7,roughness:.33,emissive:0x10363e});
  const surfaces=[];block.traverse(m=>{if(m.isMesh)surfaces.push([m,m.material]);});
  const bPin=pin('drop-5','高处落物',spec.blockStart,[1,-1]);
  const ePin=pin('enemy-5','高温机器人',spec.enemy,[-1,1]);
  const pPin=pin('climb-5','高台落脚点',spec.ledgeFoot,[-1,-1]);
  const figurePin=pin('player-5','玩家',spec.groundFoot,[1,1]);
  const groundPin=pin('launch-5','地面起跳点',takeoff.toArray(),[1,-1]);
  const p={progress:0,state:'initial',stops:{initial:0,impact:1,solved:2},duration:1480,
    pins:[bPin,ePin,pPin,figurePin,groundPin]};
  const moved=new Vector3();let isFrozen=false;
  p.paint=(phase,active)=>{
    p.progress=phase;ink.visible=active;
    const pushed=smooth((phase-.13)/.32),fall=clamp((phase-.45)/.4);
    const thrust=smooth((phase-.06)/.14)*(1-smooth((phase-.48)/.20));
    steam(spec.port.length*thrust,false);
    if(fall===0)moved.lerpVectors(start,edge,pushed);
    else {moved.lerpVectors(edge,end,fall);moved.y=MathUtils.lerp(edge.y,end.y,fall*fall);}
    block.position.copy(bOrigin).add(moved).sub(start);
    bPin.position.copy(moved);bPin.position.y+= (spec.size?.[1] || 1.2)*.46;
    const cold=phase>.065;
    if(cold!==isFrozen){isFrozen=cold;for(const [m,normal] of surfaces)m.material=cold?frozen:normal;}
    const lure=smooth(phase/.43);
    enemy.position.copy(eOrigin).addScaledVector(enemyEnd.clone().sub(enemyStart),lure);
    ePin.position.lerpVectors(enemyStart,enemyEnd,lure);
    enemy.visible=fall<.96;
    impactCircle.visible=fall>=.91 && phase<=1.13;
    ePin.show=enemy.visible;
    bPin.text=fall<.96?'高处落物':phase<1.1?'落物击中敌人':'落物顶 · 第一次落脚';
    if(phase>1.1)bPin.position.copy(step);
    trace.visible=phase>.07 && phase<1.9;
    const ascent=clamp(phase-1);
    if (ascent<=.12) player.position.lerpVectors(ground,takeoff,smooth(ascent/.12));
    else if (ascent<=.36) player.position.copy(jump(takeoff,step,clamp((ascent-.12)/.24)));
    else if (ascent<=.43) player.position.copy(step);
    else if (ascent<=.65) player.position.lerpVectors(step,blockExit,smooth((ascent-.43)/.22));
    else player.position.copy(jump(blockExit,ledge,clamp((ascent-.65)/.31)));
    figurePin.position.copy(player.position);figurePin.position.y+=1.4;
    figurePin.text=ascent>.92?'玩家 · 高台':'玩家';
    figurePin.show=ascent>0 && ascent<.92;
    pPin.text=ascent>=.92?'玩家登上高台':'高台落脚点';
    groundMark.visible=true;
    groundPin.show=ascent>=.92;
    walk.visible=ascent>.03;landing.visible=platform.visible=ascent>.04;
  };
  p.dispose=()=>{for(const [m,original] of surfaces)m.material=original;frozen.dispose();};
  return p;
}

export function makeFivePuzzles(scene,model,guide) {
  const texture=vapourTexture();
  const one=makeSteamPuzzle(scene,'1',fiveGeometry['1'],guide,texture);
  const three=makeSteamPuzzle(scene,'3',fiveGeometry['3'],guide,texture);
  const five=makeImpactPuzzle(scene,model,fiveGeometry['5'],guide,texture);
  one.dispose=()=>texture.dispose();
  return {1:one,3:three,5:five};
}

export { makePort, vapourTexture, scaleFigure, groundRing, pin, hazardStripe };
