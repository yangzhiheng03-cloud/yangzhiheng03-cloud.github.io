import {
  Box3, Color, ConeGeometry, DirectionalLight, GLTFLoader, Group, HemisphereLight,
  Line2, LineGeometry, LineMaterial, MathUtils, Mesh, MeshBasicMaterial,
  MeshoptDecoder, OrbitControls, OrthographicCamera, PCFSoftShadowMap, Scene,
  Spherical, Vector3, WebGLRenderer
} from './three-vendor.js';
import { factoryRoute } from './factory-route.js';
import { puzzleGeometry } from './puzzle-geometry.js';
import { fiveGeometry } from './five-geometry.js';
import { makeFivePuzzles } from './five-states.js';
import { upper67Cameras, makeUpper67 } from './upper-six-seven.js';
import { upper810Cameras, makeUpper810 } from './upper-eight-ten.js';
import { pool1113Cameras, makePool1113 } from './pools-11-13.js';
import { pool1417Cameras, makePool1417 } from './pools-14-17.js';
import { englishModelLabel } from './model-labels-en.js';

function modelText(text) {
  if (document.documentElement.lang === 'en') return englishModelLabel(text);
  return text.replace(/^一组 (?=[ABC])/, '1').replace(/^二组 (?=[ABC])/, '2');
}

const Y = new Vector3(0, 1, 0);
const colors = { sight: 0xa34f2e, route: 0x126862 };
const presets = {overview:factoryRoute.cameras.overview, 2:factoryRoute.cameras.seeB, 4:factoryRoute.cameras.reachB};
for (const [id,spec] of Object.entries(fiveGeometry)) presets[id]=spec.camera;
Object.assign(presets,upper67Cameras,upper810Cameras,pool1113Cameras,pool1417Cameras);
const svgNS = 'http://www.w3.org/2000/svg';

function makeGuide(scene, points, color, {dashed=false, arrows=false, width=4.2, xray=false, dash=0.65, gap=0.42}={}) {
  if (!points || points.length < 2) throw new Error('缺少路线坐标。');
  const group = new Group();
  const path = points.map(point => new Vector3(...point));
  const lines = new LineGeometry();
  lines.setPositions(path.flatMap(p => p.toArray()));
  const material = new LineMaterial({
    color, linewidth: width, dashed,
    dashSize: dash, gapSize: gap, transparent: true,
    depthWrite: false, depthTest: !xray, polygonOffset: true, polygonOffsetFactor: -2
  });
  const line = new Line2(lines, material);
  line.computeLineDistances();
  // The dashed eye-to-chest line is an annotation viewed from a separate camera.
  line.renderOrder = xray ? 100 : 8;
  group.add(line);
  if (arrows) {
    const geometry = new ConeGeometry(0.24, 0.82, 8);
    const surface = new MeshBasicMaterial({ color, depthWrite: false });
    let sinceArrow = 1.5;
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1], b = path[i];
      const direction = new Vector3().subVectors(b, a);
      const length = direction.length();
      sinceArrow += length;
      if (length < 1.4 || sinceArrow < 5) continue;
      const arrow = new Mesh(geometry, surface);
      arrow.position.lerpVectors(a, b, 0.66);
      arrow.quaternion.setFromUnitVectors(Y, direction.normalize());
      arrow.renderOrder = 9;
      group.add(arrow);
      sinceArrow = 0;
    }
    if (group.children.length === 1) {
      geometry.dispose();
      surface.dispose();
    }
  }
  scene.add(group);
  return group;
}

function markers(pane, navigate, puzzles) {
  const a = factoryRoute.anchors;
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('fr-marker-lines');
  pane.append(svg);
  const items = [
    { id: 'B', text: 'B · 宝箱', point: a.B, label: '栈道下的宝箱 B', side: [-1, 1] },
    { id: '2', text: '2 · 栈道', point: a.eye, label: '切换到第 2 题，在栈道上看见宝箱', side: [-1, -1] },
    { id: '4', text: '4 · 回廊', point: a.block4, label: '切换到第 4 题，从回廊绕向宝箱', side: [1, 1] },
    { id: 'lift', text: '升降台下口', point: puzzleGeometry['4'].route[0], label: '取宝路线起点，升降台下口', side: [-1, -1] },
    { id: 'block', text: '挡路物', point: a.block4, label: '挡路物', side: [1,-1] },
    { id: 'opened', text: '让出的入口', point: a.block4, label: '原来被挡住的入口', side: [-1,1] },
    { id: 'inlet', text: '栏外调压点', point: puzzleGeometry['4'].inlet, label: '栏外调节压力的喷口', side: [-1,-1] }
  ];
  for(const [id,p] of Object.entries(puzzles)){
    for(const hint of p.pins || [])items.push({id:hint.id,text:hint.text,side:hint.side,position:hint.position,puzzleId:id,hint});
  }
  for (const item of items) {
    if(!item.position)item.position = new Vector3(...item.point);
    const button = item.id === '2' || item.id === '4';
    const tag = document.createElement(button ? 'button' : 'span');
    tag.className = 'fr-pin';
    tag.dataset.pin = item.id;
    tag.textContent = modelText(item.text);
    if (button) {
      tag.type = 'button';
      tag.setAttribute('aria-label', modelText(item.label));
      tag.addEventListener('click', () => navigate(item.id));
    } else tag.setAttribute('aria-label', modelText(item.label || item.text));
    const line = document.createElementNS(svgNS, 'line');
    const dot = document.createElementNS(svgNS, 'circle');
    dot.setAttribute('r', item.id === 'B' ? '3.7' : '2.8');
    line.dataset.pin = dot.dataset.pin = item.id;
    svg.append(line, dot);
    pane.append(tag);
    Object.assign(item, { line, dot, tag });
  }
  const projected = new Vector3();
  return function place(camera, width, height, current, puzzle) {
    const visible = [];
    for (const item of items) {
      const {tag, line, dot} = item;
      const active = current==='2' || current==='4';
      const inMode = (item.puzzleId===current && item.hint.show) || (item.id==='B' && (active || current==='overview')) || (item.id==='2' && current==='2') ||
        (current==='overview' && (item.id==='2' || item.id==='4')) || (item.id==='lift' && current==='4') ||
        (active && item.id==='block') || (current==='4' && item.id==='opened' && puzzle.progress>.97) ||
        (current==='4' && item.id==='inlet');
      if (item.hint && item.text!==item.hint.text) {
        item.text=item.hint.text;
        tag.textContent=modelText(item.text);
        tag.setAttribute('aria-label',tag.textContent);
      }
      if (active && item.id==='block') {
        item.position.copy(puzzle.marker);
        const label=puzzle.progress<.01?'挡路物':puzzle.progress>.97?(current==='4'?'冰块 · 墙间凹槽':'冰块停靠处'):'冰块';
        if (item.text!==label) {
          item.text=label;
          tag.textContent=modelText(label);
          tag.setAttribute('aria-label',tag.textContent);
        }
      }
      if (active && item.id==='opened') item.position.copy(puzzle.gapMarker);
      projected.copy(item.position).project(camera);
      const valid = inMode && Math.abs(projected.x) < 1 && Math.abs(projected.y) < 1 &&
        projected.z >= -1 && projected.z <= 1;
      tag.hidden = !valid;
      line.style.display = dot.style.display = valid ? '' : 'none';
      if (!valid) continue;
      if (tag.tagName === 'BUTTON') tag.disabled = item.id === current;
      item.x = (projected.x * 0.5 + 0.5) * width;
      item.y = (0.5 - projected.y * 0.5) * height;
      visible.push(item);
    }
    // Reserve all dots and place long labels first while both sides are still free.
    const used = visible.map(({x,y}) => ({left:x-4,top:y-4,right:x+4,bottom:y+4}));
    visible.sort((a,b)=>b.tag.offsetWidth-a.tag.offsetWidth);
    for (const {x,y,tag,line,dot,side,id} of visible) {
      const tw = tag.offsetWidth, th = tag.offsetHeight;
      const [sx, sy] = side;
      let best;
      for (const [dx,dy] of [[sx,sy],[-sx,sy],[sx,-sy],[-sx,-sy]]) {
        for (const length of [id === 'B' ? 30 : 14, 42, 70, 98, 126]) {
          const left = MathUtils.clamp(x + (dx < 0 ? -tw-length : length), 5, Math.max(5, width-tw-5));
          const top = MathUtils.clamp(y + (dy < 0 ? -th-length : length), 6, Math.max(6, height-th-6));
          let cost = length + (dx===sx ? 0 : 7) + (dy===sy ? 0 : 7);
          for (const r of used) {
            if (left < r.right+5 && left+tw > r.left-5 && top < r.bottom+4 && top+th > r.top-4) cost += 1000;
          }
          if (!best || cost < best.cost) best = {cost,left,top,right:left+tw,bottom:top+th};
        }
      }
      used.push(best);
      tag.style.transform = 'translate(' + Math.round(best.left) + 'px,' + Math.round(best.top) + 'px)';
      const endX = MathUtils.clamp(x, best.left, best.right), endY = MathUtils.clamp(y, best.top, best.bottom);
      for (const [key,value] of Object.entries({x1:x,y1:y,x2:endX,y2:endY})) line.setAttribute(key,String(value));
      dot.setAttribute('cx',String(x));dot.setAttribute('cy',String(y));
    }
  };
}

function makePuzzle(scene, model, spec, id) {
  const block=model.getObjectByName(spec.nodeName);
  if (!block) throw new Error('模型缺少挡路物 '+spec.nodeName);
  const initial=block.position.clone(), start=new Vector3(...spec.start), end=new Vector3(...spec.end);
  const delta=new Vector3().subVectors(end,start);
  const surfaces=[];
  block.traverse(obj=>{
    if (!obj.isMesh) return;
    surfaces.push({mesh:obj, original:obj.material});
  });
  const iceMaterial=surfaces.map(({original})=>{
    const freeze=mat=>{
      const frozen=mat.clone();
      frozen.vertexColors=false;
      frozen.map=null;
      frozen.color.setHex(0x47b8c7);
      if (frozen.emissive) frozen.emissive.setHex(0x103c44);
      if ('roughness' in frozen) frozen.roughness=.32;
      return frozen;
    };
    return Array.isArray(original)?original.map(freeze):freeze(original);
  });
  const guides=new Group();scene.add(guides);
  const approach=makeGuide(guides,spec.approach,0x637c70,{width:3.2,arrows:true});
  const route=makeGuide(guides,spec.route,colors.route,{arrows:true});
  const opened=makeGuide(guides,spec.opened,0x35a366,{width:8});
  opened.children[0].renderOrder=10;
  const gapMarker=new Vector3(...spec.opened[1]);
  const x=start.x,z=start.z,y=start.y-spec.size[1]/2+.095;
  const w=spec.size[0]/2,d=spec.size[2]/2;
  const corners=[[x-w,y,z-d],[x+w,y,z-d],[x+w,y,z+d],[x-w,y,z+d],[x-w,y,z-d]];
  const original=makeGuide(guides,corners,0xad633b,{dashed:true,width:2.8,dash:.27,gap:.17});
  const displacement=id==='4'?makeGuide(guides,[
    [x,y+.19,z],
    [end.x,y+.19,end.z+spec.size[2]/2+.12]
  ],0x2b97a8,{width:2.4,arrows:true}):null;
  const nozzle=new Vector3(...spec.port.start), jet=new Vector3(...spec.port.direction).normalize();
  const across=new Vector3(0,1,0).cross(jet).normalize();
  const vertical=new Vector3().crossVectors(jet,across).normalize();
  const tip=nozzle.clone().addScaledVector(jet,.10);
  const capPoints=[];
  for(let i=0;i<=24;i++){
    const angle=i*Math.PI/12;
    capPoints.push(tip.clone().addScaledVector(across,.37*Math.cos(angle)).addScaledVector(vertical,.37*Math.sin(angle)).toArray());
  }
  const cap=new Group();guides.add(cap);
  makeGuide(cap,capPoints,0x198596,{width:2.8});
  const seal=new Mesh(new ConeGeometry(.36,.06,24),new MeshBasicMaterial({color:0xaee5e8}));
  seal.quaternion.setFromUnitVectors(Y,jet);
  seal.position.copy(tip);
  cap.add(seal);
  const inletCap=spec.inlet ? cap.clone() : null;
  if(inletCap){
    inletCap.position.subVectors(new Vector3(...spec.inlet),nozzle);
    guides.add(inletCap);
  }
  const steam=new Group();guides.add(steam);
  for(const f of [-1,0,1]){
    const a=tip.clone().addScaledVector(across,.15*f);
    const b=a.clone().addScaledVector(jet,f===0?1.4:1.08).addScaledVector(across,.14*f);
    makeGuide(steam,[a.toArray(),b.toArray()],0xb96532,{width:2.6});
  }
  let frozen=false, wasGhosted=false;
  const stops=id==='4'?{initial:0,pushing:.55,solved:1}:{initial:0,solved:1};
  const puzzle={progress:0,state:'initial',stops,duration:820,marker:start.clone(),gapMarker};
  puzzle.paint=(t,active,ghosted=false)=>{
    puzzle.progress=t;
    guides.visible=active;
    block.position.copy(initial).addScaledVector(delta,t);
    if(ghosted!==wasGhosted){
      wasGhosted=ghosted;
      for(const material of iceMaterial.flat()){
        material.opacity=ghosted ? .17 : 1;
        material.transparent=ghosted;
        material.depthWrite=!ghosted;
        material.needsUpdate=true;
      }
    }
    const freeze=t>.001;
    if(frozen!==freeze){
      frozen=freeze;
      surfaces.forEach(({mesh,original},j)=>{mesh.material=freeze?iceMaterial[j]:original;});
    }
    puzzle.marker.copy(start).addScaledVector(delta,t);
    puzzle.marker.y+=spec.size[1]*.28;
    const open=t>=.98;
    approach.visible=!open;route.visible=open;opened.visible=open;
    original.visible=t>.12;
    if(displacement)displacement.visible=open;
    cap.visible=(id==='2'&&!freeze)||open;
    if(inletCap)inletCap.visible=freeze;
    steam.visible=freeze&&!open;
  };
  puzzle.dispose=()=>{
    surfaces.forEach(({mesh,original},i)=>{
      mesh.material=original;
      for(const m of [].concat(iceMaterial[i]))m.dispose();
    });
  };
  return puzzle;
}

export async function createFactoryViewer(container, { onStatus, onInteract, onNavigate } = {}) {
  onStatus?.('loading', modelText('正在读取厂房模型…'));
  let renderer, model;
  const stage = document.createElement('div');
  stage.className = 'fr-viewport';
  try {
    renderer = new WebGLRenderer({ alpha: false, antialias: true, powerPreference: 'low-power' });
    renderer.setClearColor(0xf3f3ed, 1);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false;
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    model = (await loader.loadAsync(new URL('./factory.glb', import.meta.url).href)).scene;
    for (const layer of Object.values(factoryRoute.layers)) {
      const node = model.getObjectByName(layer.name);
      if (!node) throw new Error('模型层未找到：' + layer.name);
      node.position.y = layer.previewY;
    }
  } catch (error) {
    renderer?.dispose();
    onStatus?.('error', modelText('模型暂时无法加载。'));
    throw error;
  }
  const canvas = renderer.domElement;
  canvas.tabIndex = 0;
  canvas.setAttribute('aria-keyshortcuts', 'Space Enter');
  canvas.setAttribute('aria-description', document.documentElement.lang === 'en'
    ? 'Click or press Space to pause or play. Drag to rotate.' : '单击或按空格键暂停或播放，拖动旋转。');
  canvas.setAttribute('aria-label',modelText('工厂三维模型。方向键旋转，Shift 加方向键平移，加减号缩放，数字 0 复位。'));
  stage.append(canvas);
  const overlay=document.createElement('div');overlay.className='fr-markers';stage.append(overlay);
  container.append(stage);
  const scene = new Scene();
  scene.add(model);
  const camera = new OrthographicCamera(-50,50,50,-50,0.05,1200);
  const controls = new OrbitControls(camera,canvas);
  // OrbitControls locks touch and wheel input even when the reader only wants to scroll.
  canvas.style.removeProperty('touch-action');
  function keepReading(event) {
    if (!container.matches('.study-viewport') && !document.documentElement.matches('.tour-embedded:not(.tour-wide)')) return;
    if (event.type === 'wheel' ? !event.ctrlKey && !event.metaKey :
        event.pointerType === 'touch' && !stage.classList.contains('fr-touch')) {
      event.stopImmediatePropagation();
    }
  }
  const gestures = ['wheel','pointerdown','pointercancel'];
  for (const type of gestures) canvas.addEventListener(type,keepReading,{capture:true,passive:true});
  controls.enableDamping = false;
  controls.screenSpacePanning = true;
  controls.rotateSpeed = 0.78;
  controls.zoomSpeed = 0.92;
  controls.minZoom = 0.35;
  controls.maxZoom = 34;
  controls.minPolarAngle = 0.045; controls.maxPolarAngle = Math.PI * 0.89;
  const gallery = model.getObjectByName(factoryRoute.layers.walkway.name);
  const upperFloor = model.getObjectByName(factoryRoute.layers.upper.name);
  const poolCovers = ['13','14','16'].map(id => [id,model.getObjectByName('PoolCover'+id)]);
  const gallerySurfaces = [];
  model.traverse(node => { if(node.isMesh) {node.castShadow=true;node.receiveShadow=true;} });
  gallery.traverse(node => {
    if (!node.isMesh) return;
    const copy = mat => {const m=mat.clone();gallerySurfaces.push(m);return m;};
    node.material = Array.isArray(node.material) ? node.material.map(copy) : copy(node.material);
  });
  scene.add(new HemisphereLight(0xfffcf4,0xc4ccc6,1.6));
  const bounds = new Box3().setFromObject(model);
  const center = bounds.getCenter(new Vector3());
  const radius = Math.max(20,bounds.getSize(new Vector3()).length()*0.58);
  const sun = new DirectionalLight(0xfff5e8,2);
  sun.position.copy(center).add(new Vector3(-42,86,-53).normalize().multiplyScalar(radius*2));
  sun.target.position.copy(center);scene.add(sun.target,sun);
  Object.assign(sun.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:0.1,far:radius*4});
  sun.shadow.camera.updateProjectionMatrix();
  sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=0.20;sun.shadow.bias=-0.0018;
  const sight=makeGuide(scene,factoryRoute.sightLine,colors.sight,{dashed:true,xray:true,width:2.8});
  const puzzles=Object.fromEntries(Object.entries(puzzleGeometry).map(([id,spec])=>[id,makePuzzle(scene,model,spec,id)]));
  Object.assign(puzzles,makeFivePuzzles(scene,model,makeGuide),makeUpper67(scene,model,makeGuide),makeUpper810(scene,model,makeGuide));
  Object.assign(puzzles,makePool1113(scene,model,makeGuide),makePool1417(scene,model,makeGuide));
  const place=markers(overlay,id=>onNavigate ? onNavigate(id) : focus(id),puzzles);
  let mode='overview', width=1, height=1, transition=null, motion=null, frame=0, dead=false, free=false;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  function requestDraw(){if(!dead&&!frame) frame=requestAnimationFrame(draw);}
  function poseZoom(preset){
    const viewWidth=preset.width, viewHeight=preset.height ?? viewWidth*.53;
    return MathUtils.clamp(100/Math.max(viewHeight,viewWidth*height/width),controls.minZoom,controls.maxZoom);
  }
  function preset(){return presets[mode];}
  function draw(now) {
    frame=0;if(dead) return;
    if(transition){
      const t=Math.min(1,(now-transition.at)/620), blend=t*t*(3-2*t), tr=transition;
      controls.target.lerpVectors(tr.from,tr.to,blend);
      const a=tr.start,b=tr.end;
      const s=new Spherical(MathUtils.lerp(a.radius,b.radius,blend), MathUtils.lerp(a.phi,b.phi,blend), a.theta+tr.delta*blend);
      camera.position.setFromSpherical(s).add(controls.target);
      camera.zoom=Math.exp(MathUtils.lerp(Math.log(tr.fromZoom),Math.log(poseZoom(preset())),blend));
      camera.updateProjectionMatrix();controls.update();
      if(t===1)transition=null;else requestDraw();
    }
    if(motion && motion.pausedAt == null){
      const t=MathUtils.clamp((now-motion.at)/motion.duration,0,1);
      const eased=t*t*(3-2*t);
      puzzles[mode].paint(MathUtils.lerp(motion.from,motion.to,eased),true);
      renderer.shadowMap.needsUpdate=true;
      if(t===1)motion=null;else requestDraw();
    }
    camera.updateMatrixWorld(true);
    renderer.render(scene,camera);
    if(!overlay.hidden) place(camera,width,height,mode,puzzles[mode]);
  }
  function applyLayers() {
    const readingRoute=mode==='4' || mode==='1';
    const readingPool=Number(mode)>=11;
    upperFloor.visible = gallery.visible = !readingPool;
    for (const [id,cover] of poolCovers) {
      if (cover) cover.visible = mode !== id;
    }
    for(const mat of gallerySurfaces){
      mat.opacity=readingRoute ? .17 : 1;
      mat.transparent=readingRoute;mat.depthWrite=!readingRoute;mat.needsUpdate=true;
    }
    gallery.traverse(o=>{if(o.isMesh)o.castShadow=!readingRoute;});
    renderer.shadowMap.needsUpdate=true;
    sight.visible=mode==='2';
    motion=null;
    for(const [id,p] of Object.entries(puzzles)) {
      // Direct links to a later pool must show earlier bridges and shortcuts in place.
      let state=p.state;
      if (Number(id)>=11 && id!==mode) {
        state=readingPool && Number(id)<Number(mode) ? 'solved' : 'initial';
      }
      p.paint(p.stops[state],id===mode,readingRoute&&id==='2');
    }
    stage.dataset.mode=mode;
    stage.dataset.puzzleState=puzzles[mode]?.state||'';
  }
  function setState(state,{immediate=false}={}) {
    const puzzle=puzzles[mode];
    if(!puzzle||dead||!Object.hasOwn(puzzle.stops,state))return;
    const to=puzzle.stops[state];
    if(puzzle.state===state && !immediate)return;
    puzzle.state=state;
    stage.dataset.puzzleState=state;
    if(immediate||reduced.matches||puzzle.progress===to){
      motion=null;puzzle.paint(to,true);renderer.shadowMap.needsUpdate=true;
    }else{
      motion={from:puzzle.progress,to,at:performance.now(),duration:Math.max(160,puzzle.duration*Math.abs(to-puzzle.progress))};
    }
    requestDraw();
  }
  function pauseMotion(paused) {
    if (!motion) return;
    if (paused) motion.pausedAt ??= performance.now();
    else if (motion.pausedAt != null) {
      motion.at += performance.now() - motion.pausedAt;
      delete motion.pausedAt;
      requestDraw();
    }
  }
  function focus(id,{immediate=false}={}) {
    const next=String(id);
    if(!Object.hasOwn(presets,next)||dead)return;
    mode=next;free=false;applyLayers();
    const p=preset(),to=new Vector3(...p.target), eye=new Vector3(...p.position);
    if(immediate||reduced.matches){
      transition=null;controls.target.copy(to);camera.position.copy(eye);camera.zoom=poseZoom(p);
      camera.updateProjectionMatrix();controls.update();
    } else {
      const start=new Spherical().setFromVector3(camera.position.clone().sub(controls.target));
      const end=new Spherical().setFromVector3(eye.sub(to));
      const delta=MathUtils.euclideanModulo(end.theta-start.theta+Math.PI,Math.PI*2)-Math.PI;
      transition={at:performance.now(),from:controls.target.clone(),to,start,end,delta,fromZoom:camera.zoom};
    }
    requestDraw();
  }
  function beginFree() {
    transition=null;
    if(!free){free=true;onInteract?.();}
  }
  function zoomBy(factor){
    if(!(factor>0)||!Number.isFinite(factor)||dead)return;
    beginFree();camera.zoom=MathUtils.clamp(camera.zoom*factor,controls.minZoom,controls.maxZoom);
    camera.updateProjectionMatrix();controls.update();requestDraw();
  }
  function onKey(e) {
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if (e.key==='+'||e.key==='='||e.key==='-') {e.preventDefault();zoomBy(e.key==='-' ? .8 : 1.25);return;}
    if (e.key==='0'||e.key==='Home'){e.preventDefault();focus(mode);return;}
    if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();beginFree();
    const horiz=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
    const vert=e.key==='ArrowUp'?-1:e.key==='ArrowDown'?1:0;
    if(e.shiftKey){
      const d=(camera.top-camera.bottom)/camera.zoom*.06;
      const shift=new Vector3().setFromMatrixColumn(camera.matrixWorld,0).multiplyScalar(horiz*d);
      shift.addScaledVector(new Vector3().setFromMatrixColumn(camera.matrixWorld,1),-vert*d);
      controls.target.add(shift);camera.position.add(shift);
    }else{
      const s=new Spherical().setFromVector3(camera.position.clone().sub(controls.target));
      s.theta-=horiz*.13;s.phi=MathUtils.clamp(s.phi+vert*.1,controls.minPolarAngle,controls.maxPolarAngle);
      camera.position.setFromSpherical(s).add(controls.target);
    }
    controls.update();requestDraw();
  }
  function resize(){
    const w=Math.round(stage.clientWidth),h=Math.round(stage.clientHeight);
    if(!w||!h||dead)return;
    width=w;height=h;renderer.setSize(w,h,false);
    const ratio=w/h;camera.left=-50*ratio;camera.right=50*ratio;
    if(!free&&!transition)camera.zoom=poseZoom(preset());
    camera.updateProjectionMatrix();requestDraw();
  }
  controls.addEventListener('start',beginFree);
  controls.addEventListener('change',requestDraw);
  canvas.addEventListener('keydown',onKey);
  const ro=new ResizeObserver(resize);ro.observe(stage);resize();focus('overview',{immediate:true});
  function dispose(){
    if(dead)return;dead=true;cancelAnimationFrame(frame);ro.disconnect();
    for (const type of gestures) canvas.removeEventListener(type,keepReading,true);
    controls.removeEventListener('start',beginFree);controls.removeEventListener('change',requestDraw);
    canvas.removeEventListener('keydown',onKey);controls.dispose();
    Object.values(puzzles).forEach(p=>p.dispose?.());
    const geometries=new Set(),materials=new Set();
    scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)for(const m of [].concat(o.material))materials.add(m);});
    for(const g of geometries)g.dispose();for(const m of materials)m.dispose();
    sun.shadow.dispose();renderer.dispose();stage.remove();
  }
  onStatus?.('ready',modelText('工厂模型已加载。'));
  return {
    focus,setState,pauseMotion,reset:()=>focus(mode),zoomBy,dispose,
    setTouchEnabled(enabled) { stage.classList.toggle('fr-touch',enabled); },
    setLabelsVisible(visible) { overlay.hidden=!visible; if(visible) requestDraw(); }
  };
}
