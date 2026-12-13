const root = '/projects/offshore-factory/walkthrough/assets/';

// Marker centres in the original 2020 × 1320 cutaway, used when WebGL is unavailable.
const plan = [[781,575],[561,155],[832,51],[778,420],[1143,548],[1122,270],[1334,318],
  [1318,550],[1446,461],[1755,370],[1544,872],[1316,988],[1459,762],[1058,865],[1128,682],[1071,1092],[789,978]];

export function mountMap(reader, beats, en, choose) {
  console.assert(beats.length === plan.length && beats.every((beat,i) => Number(beat.dataset.id) === i+1),
    'Factory map and numbered puzzle sections must match.');
  const t = (zh, english) => en ? english : zh;
  const title = t('工厂空间总览','Factory layout');
  const home = document.createElement('section');
  home.id = 'factory-map';
  home.setAttribute('aria-label', title);
  const view = document.createElement('div');
  view.className = 'deck-view';
  view.innerHTML = `
    <div class="deck-heading"><h3>${title}</h3>
      <button type="button" class="deck-expand" aria-haspopup="dialog">${t('放大查看','Expand')}</button>
      <button type="button" class="deck-close">${t('关闭','Close')} ×</button>
    </div>
    <div class="deck-bar">
      <div class="deck-tabs" role="group" aria-label="${t('楼层','Floor')}">
        <button type="button" data-layer="all" aria-pressed="true">${t('全景','Both')}</button>
        <button type="button" data-layer="upper" aria-pressed="false">${t('上层','Upper')} <small>01–10</small></button>
        <button type="button" data-layer="lower" aria-pressed="false">${t('下层','Lower')} <small>11–17</small></button>
      </div>
      <div class="deck-tools">
        <button type="button" aria-label="${t('缩小','Zoom out')}">−</button>
        <button type="button" aria-label="${t('放大','Zoom in')}">+</button>
        <button type="button">${t('复位','Reset')}</button>
      </div>
    </div>
    <div class="deck-field"><div class="deck-surface"></div></div>
    <div class="deck-caption"><span></span><small>${t('拖动旋转','Drag to rotate')}</small></div>`;
  const dialog = document.createElement('dialog');
  dialog.className = 'deck-dialog';
  dialog.setAttribute('aria-label', title);
  home.append(view);
  reader.prepend(home);
  document.body.append(dialog);
  const surface = view.querySelector('.deck-surface');
  const caption = view.querySelector('.deck-caption span');
  const tabs = [...view.querySelectorAll('[data-layer]')];
  const close = view.querySelector('.deck-close');
  view.querySelector('.deck-bar').append(view.querySelector('.deck-expand'));
  let current, layer = 'all', scene;

  function hint(pin) {
    const selected = pin || (current && (layer==='all' || current.classList.contains(layer)) ? current : null);
    caption.textContent = selected ? selected.getAttribute('aria-label') :
      t('点选编号，查看该处的设计与实况。','Select a number to see the design and gameplay.');
  }
  const pins = beats.map((beat, i) => {
    const n = beat.dataset.id;
    const pin = document.createElement('button');
    pin.type = 'button';
    pin.className = 'deck-pin ' + (i < 10 ? 'upper' : 'lower');
    pin.textContent = n;
    pin.setAttribute('aria-label', n.padStart(2,'0') + ' · ' + beat.querySelector('.where span').textContent);
    pin.title = pin.getAttribute('aria-label');
    pin.setAttribute('aria-controls', beat.id);
    pin.style.left = plan[i][0] / 20.2 + '%';
    pin.style.top = plan[i][1] / 13.2 + '%';
    pin.onpointerenter = pin.onfocus = () => hint(pin);
    pin.onpointerleave = pin.onblur = () => hint();
    pin.onclick = () => {
      dismiss();
      choose(beat);
    };
    surface.append(pin);
    return pin;
  });
  hint();

  function setLayer(next) {
    layer = next;
    for (const tab of tabs) tab.setAttribute('aria-pressed', String(tab.dataset.layer === layer));
    scene?.fit(layer);
    hint();
  }
  for (const tab of tabs) tab.onclick = () => setLayer(tab.dataset.layer);
  const [minus,plus,reset] = view.querySelectorAll('.deck-tools button');
  minus.onclick = () => scene.zoom(.8);
  plus.onclick = () => scene.zoom(1.25);
  reset.onclick = () => setLayer(layer);

  function expand() {
    home.style.height = home.offsetHeight + 'px';
    dialog.append(view);
    dialog.showModal();
    close.focus({preventScroll:true});
    if (current && layer !== 'all' && !current.classList.contains(layer)) setLayer('all');
    else scene?.fit(layer);
    init();
  }
  function dismiss() {
    if (!dialog.open) return;
    dialog.close();
    home.append(view);
    home.style.height = '';
  }
  view.querySelector('.deck-expand').onclick = reader.querySelector('.map-open').onclick = expand;
  close.onclick = dismiss;
  dialog.oncancel = e => { e.preventDefault(); dismiss(); };
  dialog.onclick = e => { if (e.target === dialog) dismiss(); };

  const nearby = new IntersectionObserver(entries => {
    if (entries.some(e => e.isIntersecting)) init();
  }, {rootMargin:'400px'});
  nearby.observe(home);
  let started = false;
  async function init() {
    if (started) return;
    started = true;
    nearby.disconnect();
    try {
      scene = await createOverview(surface, pins, en);
      view.classList.add('interactive');
      scene.fit(layer);
    } catch {
      // The authored cutaway and all seventeen links stay usable without WebGL.
      view.classList.remove('interactive');
      view.classList.add('flat');
      surface.replaceChildren(...pins);
    }
  }
  return id => {
    current?.removeAttribute('aria-current');
    current = pins[Number(id)-1];
    current?.setAttribute('aria-current','location');
    if (current && layer!=='all' && !current.classList.contains(layer))
      setLayer(current.classList.contains('lower')?'lower':'upper');
    else if (current?.hidden) scene?.fit(layer);
    hint();
  };
}
async function createOverview(surface, pins, en) {
  const [three, {factoryRoute}, {fiveGeometry}, {upper67Cameras}, {upper810Cameras},
    {pool1113Cameras}, {pool1417Cameras}] = await Promise.all([
      'three-vendor','factory-route','five-geometry','upper-six-seven','upper-eight-ten','pools-11-13','pools-14-17'
    ].map(name => import(root + name + '.js')));
  const {Vector3, Box3, OrthographicCamera, Scene, WebGLRenderer, HemisphereLight,
    DirectionalLight, GLTFLoader, MeshoptDecoder, OrbitControls} = three;
  const {scene:factory} = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(root+'factory.glb');
  const scene = new Scene();
  const {lower, upper, walkway} = factoryRoute.layers;
  const layers = [lower,upper,walkway].map(layer => factory.getObjectByName(layer.name));
  for (const n of [13,14,16]) factory.getObjectByName('PoolCover'+n).visible = false;
  scene.add(factory, new HemisphereLight(0xfffcf4,0xc4ccc6,1.85));
  const sun = new DirectionalLight(0xfff3df,2);
  sun.position.set(-65,145,-95);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {left:-95, right:95, top:95, bottom:-95, near:.1, far:320});
  sun.shadow.mapSize.set(1536,1536);
  sun.shadow.normalBias = .20;
  sun.shadow.bias = -.0018;
  factory.traverse(o => { if(o.isMesh) o.castShadow=o.receiveShadow=true; });
  scene.add(sun);
  scene.updateMatrixWorld(true);

  // The local puzzle cameras use the playable layout. In the cutaway each deck has its own vertical offset.
  const poses = {2:factoryRoute.cameras.seeB,4:factoryRoute.cameras.reachB,
    ...upper67Cameras,...upper810Cameras,...pool1113Cameras,...pool1417Cameras};
  const points = pins.map((pin,i) => {
    const n = i+1;
    if (n===15) return new Box3().setFromObject(factory.getObjectByName('PoolLift15Lower'),true).getCenter(new Vector3());
    const parent = layers[n>10 ? 0 : n===2 || n===3 ? 2 : 1];
    return parent.localToWorld(new Vector3(...(poses[n] || fiveGeometry[n].camera).target));
  });
  const corners = layers.map(group => {
    const {min,max} = new Box3().setFromObject(group,true);
    return Array.from({length:8}, (_,i) => new Vector3(i&1 ? min.x:max.x, i&2 ? min.y:max.y, i&4 ? min.z:max.z));
  });
  const camera = new OrthographicCamera(-1,1,1,-1,.1,700);
  const renderer = new WebGLRenderer({antialias:true, powerPreference:'low-power'});
  renderer.setClearColor(0xf6f6f0);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.type = three.PCFSoftShadowMap;
  const canvas = renderer.domElement;
  canvas.tabIndex = 0;
  canvas.setAttribute('aria-label',en ? 'Factory model. Arrow keys to rotate, plus and minus to zoom, 0 to reset.' : '工厂模型。方向键旋转，加减键缩放，0 复位。');
  surface.prepend(canvas);
  // In the exploded view, trace the lift shafts through the gaps left by the separated floors.
  const shafts = [[26.65,-3.05,26.3,50.9],[-2.7,10.7,26.3,50.9],
    [31.4,-14.25,-25.2,26.3],[-38.2,7.55,-36.1,26.3]].map(([x,z,base,top])=>{
      const line=document.createElement('i');
      line.className='deck-shaft';
      canvas.after(line);
      return {line,from:new Vector3(x,base,z),to:new Vector3(x,top,z)};
    });
  const controls = new OrbitControls(camera,canvas);
  controls.enableDamping = false;
  controls.minPolarAngle=.23;
  controls.maxPolarAngle=1.48;
  controls.rotateSpeed=.68;
  controls.minZoom=.65;
  controls.maxZoom=3.6;
  canvas.style.removeProperty('touch-action');
  canvas.addEventListener('wheel', e=>{
    if (!e.ctrlKey && !e.metaKey && !surface.closest('dialog')) e.stopImmediatePropagation();
  }, {capture:true,passive:true});

  const extent=[];
  let width, height, mode, frame, pinSize, baseScale;
  function fit(next) {
    mode = next;
    width=surface.clientWidth;
    height=surface.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width,height,false);
    pinSize=parseFloat(getComputedStyle(pins[0]).width);
    if(mode==='all') camera.position.set(.215,1.02,-1).normalize().multiplyScalar(170);
    else camera.position.set(.46,1.45,-1).normalize().multiplyScalar(170);
    camera.lookAt(0,0,0);
    camera.updateMatrixWorld();
    // Set the catwalk back on its supports for the upper-deck view.
    const lift = mode==='upper' ? upper.authoredY-walkway.authoredY : 0;
    layers[2].position.y=walkway.authoredY+lift;
    layers[0].position.y = mode==='all' ? -Math.max(0, (640-width)*.065) : 0;
    const bounds = new Box3();
    extent.length=0;
    layers.forEach((group,i)=>{
      group.visible = mode==='all' || (mode==='lower') === (i===0);
      if(!group.visible)return;
      const offset=group.position.y-[lower,upper,walkway][i].authoredY;
      for(const p of corners[i]){
        const point=p.clone().addScaledVector(camera.up,offset);
        extent.push(point);
        bounds.expandByPoint(point.clone().applyMatrix4(camera.matrixWorldInverse));
      }
    });
    const target=bounds.getCenter(new Vector3()).applyMatrix4(camera.matrixWorld);
    const size=bounds.getSize(new Vector3());
    baseScale=Math.max(size.x/(width-pinSize-8), size.y/(height-pinSize-8));
    for (const p of extent) p.sub(target);
    camera.position.add(target);
    controls.target.copy(target);
    camera.zoom=1;
    camera.updateProjectionMatrix();
    renderer.shadowMap.needsUpdate=true;
    controls.update();
    redraw();
  }
  function zoom(factor) {
    camera.zoom=three.MathUtils.clamp(camera.zoom*factor,controls.minZoom,controls.maxZoom);
    camera.updateProjectionMatrix();
    redraw();
  }
  function redraw(){ if(!frame) frame=requestAnimationFrame(draw); }
  function draw() {
    frame=0;
    // Keep both ends in frame when rotating a long deck, preserving manual zoom.
    const inverse=camera.quaternion.clone().invert();
    const point=new Vector3();
    let scale=baseScale;
    for (const p of extent) {
      point.copy(p).applyQuaternion(inverse);
      scale=Math.max(scale,2*Math.abs(point.x)/(width-pinSize-8),2*Math.abs(point.y)/(height-pinSize-8));
    }
    camera.right=width*scale/2;
    camera.left=-camera.right;
    camera.top=height*scale/2;
    camera.bottom=-camera.top;
    camera.updateProjectionMatrix();
    renderer.render(scene,camera);
    for(const {line,from,to} of shafts) {
      line.hidden=mode!=='all';
      if(line.hidden)continue;
      const a=from.clone(), b=to.clone().project(camera);
      if(a.y<0) a.y+=layers[0].position.y;
      a.project(camera);
      line.style.left=(1+a.x)*width/2+'px';
      line.style.top=(1-b.y)*height/2+'px';
      line.style.height=(b.y-a.y)*height/2+'px';
    }
    const visible=[];
    const r=pinSize/2+2;
    pins.forEach((pin,i)=>{
      const p=points[i].clone();
      if(i===1 || i===2) p.y+=layers[2].position.y-walkway.authoredY;
      if(i>=10) p.y+=layers[0].position.y;
      p.project(camera);
      pin.hidden=(mode!=='all' && !pin.classList.contains(mode)) || Math.abs(p.x)>1 || Math.abs(p.y)>1;
      if(pin.hidden) return;
      const x=(1+p.x)*width/2, y=(1-p.y)*height/2;
      visible.push({pin,x,y,lx:x,ly:y});
    });
    // Share the offset between adjacent pins rather than pushing one across a room.
    for(let pass=0;pass<16;pass++){
      let moved=false;
      for(const a of visible){
        for(const b of visible){
          if(a===b)break;
          const dx=a.lx-b.lx, dy=a.ly-b.ly;
          const d=Math.hypot(dx,dy);
          if(d>=2*r-.1)continue;
          const f=(2*r-d)/2;
          const x=d ? dx/d*f : f, y=d ? dy/d*f : 0;
          a.lx+=x;a.ly+=y;b.lx-=x;b.ly-=y;
          moved=true;
        }
        a.lx=three.MathUtils.clamp(a.lx,r,width-r);
        a.ly=three.MathUtils.clamp(a.ly,r,height-r);
      }
      if(!moved)break;
    }
    for(const {pin,x,y,lx,ly} of visible){
      pin.style.left=lx+'px';
      pin.style.top=ly+'px';
      pin.style.setProperty('--stem',Math.max(0,Math.hypot(x-lx,y-ly)-r)+'px');
      pin.style.setProperty('--angle',Math.atan2(y-ly,x-lx)+'rad');
    }
  }
  controls.addEventListener('change',redraw);
  canvas.onkeydown=e=>{
    if(e.altKey || e.metaKey || e.ctrlKey)return;
    if(e.key==='0')fit(mode);
    else if(['+','=','-'].includes(e.key))zoom(e.key==='-' ? .8 : 1.25);
    else if(e.key.startsWith('Arrow')){
      const s=new three.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
      s.theta+=e.key==='ArrowLeft' ? .14 : e.key==='ArrowRight' ? -.14 : 0;
      s.phi+=e.key==='ArrowUp' ? -.12 : e.key==='ArrowDown' ? .12 : 0;
      camera.position.setFromSpherical(s).add(controls.target);
      controls.update();
    } else return;
    e.preventDefault();
  };
  new ResizeObserver(()=>{ if(width!==surface.clientWidth || height!==surface.clientHeight)fit(mode); }).observe(surface);
  return {fit,zoom};
}
