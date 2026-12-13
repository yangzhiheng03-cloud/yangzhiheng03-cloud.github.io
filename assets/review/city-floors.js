// Times refer to the full UE5 recording. The excerpts use the same clock.
(() => {
  const t = (cn,en) => document.documentElement.lang.startsWith('zh') ? cn : en;
  const levels = ['B1','1F','2F','3F'];
  // Positions are sampled from the walkthrough, not engine telemetry.
  // District in metres, museum in the plan's 10 cm units.
  const track = [
    [0,'city',-230,203,t('南侧高地','Overlook'),29],[7,'city',-223,189,null,29],
    [14,'city',-235,185,null,29],[18,'city',-235,171,null,21],[20,'city',-235,153,null,21],
    [22,'city',-216,153,null,21],[25,'city',-190,153,null,12],[28,'city',-175,153,null,12],
    [30,'city',-175,123,null,12],[32,'city',-175,108,null,7],[33,'city',-157,108,null,7],
    [36,'city',-145,108],[43,'city',-100,79,t('馆前广场','Museum plaza')],[49,'city',-93,72],[55,'city',-93,51],
    [56,'1F',445,837,t('正门','Main entrance')],[60,'1F',445,705],[62,'1F',445,655,t('前厅','Lobby')],
    [64,'1F',445,568],[66,'1F',290,568,t('一号展区','Gallery 1')],[73,'1F',223,568],
    [78,'1F',90,568],[80,'1F',90,373,t('门廊','Corridor')],[86,'1F',90,195],
    [89,'1F',107,110],[91,'1F',107,77],[93,'1F',42,77,t('洗手间','Restroom')],
    [95,'1F',107,77],[97,'1F',107,195],[100,'1F',240,195,t('三号展区','Gallery 3')],
    [103,'1F',276,210],[104,'1F',276,39,t('四号展区','Gallery 4')],[109,'1F',276,196],
    [113,'1F',389,196,t('架空层','Mezzanine')],[116,'1F',429,258],
    [119,'2F',448,566,t('五号展区','Gallery 5')],[128,'2F',415,679,t('瞭望台','Lookout')],
    [132,'2F',448,566],[134,'2F',588,566],[135,'2F',588,451,t('六号展区','Gallery 6')],[136,'2F',588,388],
    [139,'2F',588,322],[140,'2F',531,309],[141,'2F',531,244],[142,'2F',569,189],
    [144,'2F',569,30,t('回廊岔路','Junction')],[147,'2F',569,30],[149,'2F',294,30],
    [150,'2F',273,98],[152,'2F',224,205,t('七号展区','Gallery 7')],[155,'2F',183,227],[159,'2F',82,255,t('八号展区入口','Gallery 8 entrance')],
    [163,'2F',79,101,t('跨层通道','Shortcut')],[166,'2F',79,76],[169,'2F',145,76],
    [176,'2F',145,46],[177,'1F',145,46,t('洗手间','Restroom')],[179,'1F',107,77],
    [181,'1F',107,195],[182,'1F',279,210,t('三号展区','Gallery 3')],[188,'1F',279,39,t('四号展区','Gallery 4')],
    [190,'1F',279,196],[192,'1F',429,196,t('架空层','Mezzanine')],[195,'1F',460,232],
    [197,'1F',508,232],[199,'1F',508,451],[200,'1F',550,451],[202,'1F',802,502,t('大展区','Main hall')],
    [209,'1F',545,447],[212,'1F',363,438,t('通风管道','Air duct')],[218,'1F',230,371,t('环形楼梯','Spiral stairs')],
    [226,'2F',230,371,t('七号展区','Gallery 7')],[229,'2F',90,254],[232,'2F',82,541,t('八号展区','Gallery 8')],
    [237.55,'2F',82,541],[241,'2F',82,541],[243,'2F',82,244],[244,'2F',224,205],[246,'2F',294,30],[248,'2F',569,30,t('回廊岔路','Junction')],
    [253,'2F',609,51],[254,'2F',695,51],[255,'2F',760,116,t('修复室','Studio')],[259,'2F',797,275],
    [260,'2F',798,310],[262,'2F',838,374],[265,'2F',786,529,t('办公室','Office')],[273,'2F',786,529],
    [277,'3F',860,46,t('后勤楼梯','Service stairs')],[280,'3F',812,252,t('库房','Storeroom')],
    [289,'3F',845,286],[304,'3F',683,283],[310,'3F',558,273,t('保险室','Vault')],
    [312,'3F',558,273],[314,'3F',558,168],[316,'3F',622,168,t('E1 井道','E1 shaft')],
    [317,'3F',622,168],[319,'B1',622,168,t('E1 平台','E1 landing')],[323,'B1',622,168],
    [325,'B1',660,168,t('地下通道','Tunnel')],[330,'B1',660,22],[337,'B1',660,-194],[339,'B1',660,-197],
    [344,'B1',660,-197,t('地下坡道','Ramp')],[348,'B1',660,-194],[352,'B1',660,22],
    [359,'B1',660,168],[361,'B1',622,168,t('E1 上行','E1 ascent')],[363,'B1',622,168],
    [369,'3F',622,168,t('保险室外','Vault landing')],[371,'3F',622,168],
    [378,'3F',843,270,t('库房','Storeroom')],[383,'3F',860,46,t('后勤楼梯','Service stairs')],
    [385,'2F',797,275,t('修复室','Studio')],[387,'2F',797,275],[389,'2F',760,116],
    [390,'2F',802,76,t('E2 货梯','E2 freight lift')],[391.5,'2F',870,32],
    [392.5,'1F',870,32,t('卸货区','Loading bay')],[393,'1F',870,74],[395,'1F',790,74],
    [398,'1F',576,74],[400,'1F',576,152,t('大展区','Main hall')],[405,'1F',865,177],
    [408,'1F',941,177,t('侧门','Side exit')],[417,'1F',965,-118,t('东北楼梯','NE stairs')],
    [421,'B1',965,-118,t('停车区','Parking')],[427,'B1',243,330],[432,'B1',732,788,t('E3 接驳区','E3 landing')],
    [444,'B1',-42,927,t('西南楼梯','SW stairs')],[450,'1F',-42,927,t('馆前广场','Museum plaza')],
    [456,'1F',409,794],[458,'city',-104,68,t('博物馆外街道','Museum approach')],[471,'city',-92,95]
  ];
  const segment = (a,b) => track.filter(([s]) => s >= a && s <= b);
  // The chapter clips define the recorded legs. Unfilmed approaches stay separate.
  const routes = {};
  for (const {dataset:{scene,from,to}} of document.querySelectorAll('.cy-board [data-scene]')) {
    routes[scene==='service' ? 'service-return' : scene] = segment(+from,+to);
  }
  routes.approach = segment(0,55);
  const recorded = Object.keys(routes);
  const recordingAt = time => recorded.find(key=>time>=routes[key][0][0] && time<=routes[key].at(-1)[0]);
  routes.service = [[0,'1F',721,-23],[0,'1F',721,74],...routes['service-return'].slice(1).reverse()];
  const cue = s => track.find(row => row[0] === s);
  const stamp = s => [Math.floor(s/60),Math.floor(s%60)].map(n=>String(n).padStart(2,'0')).join(':');

  const sites = {
    city:[0,'museum','school','bank','church','factory'], whole:[62,144,310],
    '1F':[62,93,100,113,202,392.5], '2F':[144,255,135,152,163,232,119],
    '3F':[310,316,280], B1:[325,421,432],
    front:[62,100,93],gallery:[135,144,152],studio:[232,144,255],
    service:[392.5,255],'service-return':[255,392.5],shortcut:[163,93],
    escape:[316,310,325],vault:[325,316,310],layers:[62,144,310,325]
  };
  const cityPins = {
    museum:[-93,13,0,t('博物馆','Museum')],school:[-69,19,-102,t('学校','School')],
    bank:[-165,24,-197,t('银行','Bank')],church:[173,43,-185,t('教堂','Church')],
    factory:[144,17,121,t('工厂','Factory')]
  };
  const titleOf = id=>cityPins[id]?.[3] || cue(+id)[4];
  // The pin and its passage share a data-guide key. Route times are absolute, clip offsets are local.
  const destinations = {
    0: [0], museum: [43],
    school: [0,7.9,t('高地远景 · 学校在博物馆正后方。','Overlook · The school is directly behind the museum.')],
    bank: [0,5.8,t('高地远景 · 左侧的阶梯形建筑是银行。','Overlook · The stepped building on the left is the bank.')],
    church: [40,0,t('馆前广场 · 右侧远处可见教堂尖顶。','Museum plaza · The church spire is visible in the distance on the right.')],
    factory: [null], // Only the district plan identifies the factory in the available material.
    62: [60], 93: [89], 100: [99,1], 113: [108,5.5], 202: [198,4],
    392.5: ['#cy-entry-service',389],
    119: [119], 163: ['#cy-shortcut-shortcut',163], 232: [226,3],
    280: [277,3], 310: [309,2], 316: ['#cy-exit-escape',315],
    325: ['#cy-entry-vault',344], 421: [417,4], 432: [432],
  };
  const forkViews = {20:135,22:144,24:255,26:152};
  for (const id of Object.values(forkViews))
    destinations[id]=[id===255 ? '#cy-junction-studio' : '#cy-junction-gallery',id===135 ? 136 : id];
  const filmBox = document.querySelector('.cf-film');
  const copy = document.querySelector('.cy-copy');
  const walk = document.querySelector('.cf-walk');
  const field = walk.parentElement;
  const districtTitle = copy.querySelector('#district h2');
  function sizeGuide() {
    field.style.setProperty('--district-height',districtTitle.getBoundingClientRect().height+'px');
    if (!walk.classList.contains('cf-expanded'))
      field.style.setProperty('--guide-height',walk.offsetHeight+'px');
  }
  const guideObserver = new ResizeObserver(sizeGuide);
  guideObserver.observe(walk);
  guideObserver.observe(districtTitle);
  const video = filmBox.querySelector('video');
  const follow = walk.querySelector('[data-follow]');
  const pressed = (button,on) => button.setAttribute('aria-pressed',String(on));
  const follows = () => follow.getAttribute('aria-pressed') === 'true';
  const play = v => v.play().catch(() => v.focus({preventScroll:true}));
  function jump(s) {
    pressed(follow,true);
    video.currentTime = s;
    play(video);
  }
  const chapters = filmBox.querySelector('.cf-cues');
  const names = {
    approach:t('南侧高地','Overlook'), front:t('正门','Entrance'), gallery:t('参观路线','Visitor route'),
    shortcut:t('跨层通道','Shortcut'), studio:t('修复室','Studio'), escape:t('E1 下行','E1 down'),
    vault:t('E1 上行','E1 up'), 'service-return':t('E2 下行','E2 down'), parking:t('停车区','Parking')
  };
  for (const [key,title] of Object.entries(names)) {
    const s = key==='parking' ? 421 : routes[key][0][0];
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.second = s;
    button.dataset.leg = key;
    button.innerHTML = '<time>' + stamp(s) + '</time> ' + title;
    button.onclick = () => jump(s);
    chapters.append(button);
  }
  let lastStop, lastLeg;
  function updateTitle() {
    const time = video.currentTime;
    const stop = track.findLast(row => row[0]<=time && row[4]);
    const leg = time>=421 && time<444 ? 'parking' : recordingAt(time);
    if (stop === lastStop && leg === lastLeg) return;
    lastStop = stop;
    lastLeg = leg;
    const [,floor,,,title] = stop;
    filmBox.querySelector('.cf-now strong').textContent = (floor==='city' ? t('城区','District') : floor) + ' · ' + title;
    for (const button of chapters.children) {
      if (button.dataset.leg === leg) button.setAttribute('aria-current','location');
      else button.removeAttribute('aria-current');
    }
  }
  for (const event of ['timeupdate','seeking','seeked']) video.addEventListener(event,updateTitle);
  updateTitle();

  function mount(host,T,model,district) {
    let area=filmBox;
    const stage = host.querySelector('.cf-stage');
    const canvas = stage.querySelector('canvas');
    const svg = stage.querySelector('svg');
    const marker = svg.querySelector('.cf-marker');
    const labels = host.querySelector('.cf-labels');
    const museum = model;
    const scene = new T.Scene();
    const sun = new T.DirectionalLight(0xfff7ea,1.65);
    sun.position.set(-210,480,230);
    scene.add(museum,sun,new T.HemisphereLight(0xfaffff,0xe6e3d5,1.72));
    if (district) scene.add(district);
    const renderer = new T.WebGLRenderer({canvas,alpha:true,antialias:true});
    renderer.setPixelRatio(Math.min(devicePixelRatio,2));
    renderer.shadowMap.enabled = sun.castShadow = true;
    renderer.shadowMap.autoUpdate = false;
    const side = innerWidth < 740 ? 1024 : 2048;
    sun.shadow.mapSize.set(side,side);
    sun.shadow.normalBias = .1;
    sun.shadow.bias = -.00015;
    scene.traverse(node=>{
      if (node.isMesh && !node.material.transparent) node.castShadow = node.receiveShadow = true;
    });
    const camera = new T.OrthographicCamera(-1,1,1,-1,1,2200);
    const controls = new T.OrbitControls(camera,canvas);
    controls.minZoom = .65;
    controls.maxZoom = 7;
    controls.maxPolarAngle = Math.PI*.49;
    controls.minPolarAngle = .001;
    controls.zoomToCursor = true;
    canvas.addEventListener('wheel',e=>{
      if (!e.ctrlKey && !e.metaKey) e.stopImmediatePropagation();
    },{capture:true});
    const parts = museum.children.map(node => ({node,base:node.position.y}));
    const floorNodes = Object.fromEntries(levels.map(f=>[f,museum.getObjectByName('Floor_'+f)]));
    function point([,floor,x,z,,y=0]) {
      if (floor==='city') return new T.Vector3(x,y+2,z);
      const slope = floor==='B1' && x>578 && x<707 ? 3.88*T.MathUtils.clamp((-76-z)/102,0,1) : 0;
      return floorNodes[floor].position.clone().add(new T.Vector3((x-450)/10,1.6+slope,(z-335)/10));
    }
    let mode, rise, floors, width, heightPx, path, inset, angle, center, spread;
    let film = video;
    let pins = [];
    let visible = false, frame, changing = false;
    const height = f => (levels.indexOf(f)-1)*rise;
    const project = p => {
      const v = p.clone().project(camera);
      return [(v.x+1)*width*.5,(1-v.y)*heightPx*.5];
    };

    const picker = walk.querySelector('select');
    let selected,currentMark,landing,pendingPlace;
    function describe(id) {
      if (selected===id) return;
      selected=id;
      picker.value=String(id);
      for (const [button] of pins) {
        if (button.dataset.place) pressed(button,button.dataset.place===String(id));
      }
    }
    function releasePlace() {
      if (!landing) return;
      landing.anchor.removeAttribute('data-located');
      landing.media?.pause();
      landing=null;
      previous=null;
    }
    function inspect(id) {
      if (walk.classList.contains('cf-expanded')) {
        pendingPlace=id;
        expand.click();
        return;
      }
      releasePlace();
      film?.pause();
      film=null;
      currentMark=null;
      pressed(follow,true);
      describe(id);
      placePins();
      tick();
      const [source,time=0,caption]=destinations[id];
      const shot=Object.keys(forkViews).find(key=>forkViews[key]===id);
      const anchor=copy.querySelector(shot ? '#junction-photo [data-shot="'+shot+'"] figcaption' : '[data-guide="'+id+'"]');
      const scene=typeof source==='string' ? copy.querySelector(source) : anchor;
      const label=cityPins[id] || id===0 ? t('城区外景','District exterior') : cue(id)[1];
      const detail={shot,scene,source,label:caption || label+' · '+titleOf(id)};
      copy.dispatchEvent(new CustomEvent('city-locate',{detail}));
      const media=detail.media;
      landing={anchor,media};
      anchor.dataset.located=id;
      if (media) {
        media.pause();
        media.muted=true;
        media.preload='metadata';
        media.currentTime=time-Number(scene.dataset.from || 0);
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) play(media);
      }
      const panel=walk.getBoundingClientRect();
      const stacked=copy.getBoundingClientRect().left<panel.right;
      const top=parseFloat(getComputedStyle(walk).top)+(stacked ? panel.height+8 : 0);
      window.scrollBy({top:anchor.getBoundingClientRect().top-top,behavior:'instant'});
      landing.y=scrollY;
    }
    picker.onchange=()=>inspect(sites[mode].find(id=>String(id)===picker.value));
    chapters.addEventListener('click',releasePlace,true);
    document.querySelector('.city-layout .contents').addEventListener('click',event=>{
      if (event.target.closest('a')) {
        releasePlace();
        pressed(follow,true);
        previous=null;
        scheduleReading();
      }
    });
    function landmarks() {
      pins = [];
      labels.replaceChildren();
      const ids=sites[mode];
      picker.replaceChildren(...ids.map(id=>new Option(titleOf(id),String(id))));
      function pin(p,label,id,floor) {
        const item=document.createElement('button');
        item.type='button';
        item.textContent=label;
        if (floor) {
          item.dataset.floor=floor;
          item.setAttribute('aria-label',t('单独查看 ','Isolate ')+floor);
          item.onclick=()=>chooseMode(floor);
        } else {
          item.dataset.place=id;
          item.setAttribute('aria-label',t('查看设计 · ','View design notes for ')+label);
          item.onclick=()=>inspect(id);
        }
        pins.push([item,p]);
        labels.append(item);
      }
      if (mode==='layers' || spread || path && floors.length>1) {
        for (const f of floors) {
          const pos = f==='3F' ? [43,-22] : f==='B1' ? [-47,37] : [-34,26];
          pin(floorNodes[f].position.clone().add(new T.Vector3(pos[0],2,pos[1])),f,null,f);
        }
      }
      for (const id of ids) {
        const p=cityPins[id] ? new T.Vector3(...cityPins[id]) : point(cue(id));
        pin(p,titleOf(id),id);
      }
      const first=ids.includes(selected) ? selected : ids[0];
      selected=null;
      describe(first);
    }
    function placePins() {
      const used = [];
      const active = pins.find(([item])=>item.dataset.place===String(selected));
      for (const pin of active ? [active,...pins.filter(p=>p!==active)] : pins) {
        const [item,p]=pin;
        const [px,py] = project(p);
        const w = item.offsetWidth/2, h = item.offsetHeight;
        item.style.visibility='hidden';
        if (px<0 || px>width || py<0 || py>heightPx) continue;
        const slots = [py-h-9,py+9].flatMap(y=>[0,w-9,9-w].map(dx=>
          [Math.max(w+4,Math.min(width-w-4,px+dx)),y]));
        const slot = slots.find(([x,y])=>y>=3 && y+h<=heightPx-3 &&
          !used.some(([a,b,r])=>Math.abs(a-x)<r+w+3 && Math.abs(b-y)<h+3));
        if (!slot) continue;
        const [x,y]=slot;
        used.push([x,y,w]);
        item.style.visibility='visible';
        item.classList.toggle('cf-below',y>py);
        item.style.setProperty('--tip',Math.max(6,Math.min(w*2-6,px-x+w))+'px');
        item.style.left = x+'px';
        item.style.top = y+'px';
      }
    }
    const linework = svg.querySelector('.cf-path');
    const progress = svg.querySelector('.cf-progress');
    let traced, lengths;
    function drawTrace(rows) {
      traced = rows;
      linework.style.display = rows ? '' : 'none';
      if (!rows) return;
      const pts = rows.map(row=>project(point(row)));
      const line = 'M'+pts.join('L');
      for (const sel of ['.cf-trail','.cf-under','.cf-progress']) svg.querySelector(sel).setAttribute('d',line);
      lengths = [0];
      for (let i=1;i<pts.length;i++) {
        lengths.push(lengths[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
      }
      const transfer = rows.findIndex(row=>row[1]!==rows[0][1]);
      svg.querySelector('.cf-transfer').setAttribute('d',spread && transfer>0 ? 'M'+pts[transfer-1]+'L'+pts[transfer] : '');
      const [x,y] = pts.at(-1);
      const [a,b] = pts.findLast(([px,py])=>Math.hypot(x-px,y-py)>2) || pts[0];
      svg.querySelector('.cf-end').setAttribute('transform','translate('+x+' '+y+') rotate('+Math.atan2(y-b,x-a)*180/Math.PI+')');
      svg.querySelector('.cf-start').setAttribute('cx',pts[0][0]);
      svg.querySelector('.cf-start').setAttribute('cy',pts[0][1]);
    }
    function locate(reproject=false) {
      if (!width || !heightPx) return;
      const full = film===video;
      const time = film ? film.currentTime + (full ? 0 : path[0][0]) : 0;
      const leg = full ? recordingAt(time) : path ? mode : null;
      const rows = routes[leg] || track;
      const i = Math.max(0,rows.findLastIndex(row=>row[0]<=time));
      const a = rows[i], b = rows[i+1] || a;
      const cross = leg && rows[0][1]!==rows.at(-1)[1];
      const multi = mode==='layers' || spread || !!path;
      const desired = cross ? leg : a[1];
      if (full && follows() && mode!==desired) {
        show(desired);
        return;
      }
      const onScreen = !!path || mode===a[1] || (multi && a[1]!=='city' && floors.includes(a[1]));
      const trace = onScreen && (!cross || multi) ? routes[leg] : null;
      if (trace!==traced || reproject) drawTrace(trace);
      const active = film && onScreen && follows();
      marker.style.display = active ? '' : 'none';
      linework.classList.toggle('cf-live',!!active);
      if (!active) return;
      const last = track.findLast(row=>row[0]<=time && row[4]);
      if (last!==currentMark) {
        currentMark=last;
        const matching=sites[mode].find(id=>titleOf(id)===last[4]);
        if (matching!==undefined && selected!==matching) {
          describe(matching);
          placePins();
        }
      }
      // Hold at documented viewpoints outside the measured clips.
      const fraction = leg && b!==a && (!cross || multi || b[1]===a[1]) ? (time-a[0])/(b[0]-a[0]) : 0;
      const pos = point(a);
      if (fraction) pos.lerp(point(b),fraction);
      const [x,y] = project(pos);
      marker.setAttribute('cx',x);
      marker.setAttribute('cy',y);
      if (trace) {
        const length = lengths[i]+fraction*((lengths[i+1]??lengths[i])-lengths[i]);
        progress.setAttribute('stroke-dasharray',length+' '+(lengths.at(-1)+1));
      }
    }
    function render() {
      if (changing || !width) return;
      renderer.render(scene,camera);
      placePins();
      locate(true);
    }
    function fit() {
      if (!width || !heightPx) return;
      const aspect = width/heightPx;
      const half = Math.max(inset[0]/aspect,inset[1])/2;
      camera.left = -half*aspect;
      camera.right = half*aspect;
      camera.top = half;
      camera.bottom = -half;
      camera.updateProjectionMatrix();
      render();
    }
    function reset(top=false) {
      changing = true;
      controls.target.copy(center);
      camera.position.copy(top ? new T.Vector3(0,1,.001) : angle).setLength(1000).add(center);
      camera.zoom = 1;
      controls.update();
      changing = false;
      fit();
    }
    function show(key,top=false) {
      mode = key;
      path = routes[mode];
      host.dataset.route = path ? mode : 'full';
      host.dataset.mode = path ? (path[0][1]===path.at(-1)[1] ? path[0][1] : 'layers') : mode;
      const city = mode==='city';
      if (!district) {
        host.classList.toggle('cf-map-only',city);
        host.querySelector('.cf-status').hidden = !city;
        host.querySelector('.cf-status').textContent = t('城区平面图 · 馆内可查看 3D','District plan · Museum available in 3D');
      }
      const stack = mode==='layers';
      floors = path ? [...new Set(path.map(row=>row[1]))] : levels.includes(mode) ? [mode] : levels;
      const e1 = mode==='vault'||mode==='escape';
      const e2 = mode.startsWith('service');
      const pair = e2 || mode==='shortcut';
      spread = top && !city && floors.length>1;
      rise = stack ? 38 : e1 ? 19 : pair ? 54 : 4.6;
      if (district) district.visible = city;
      if (city) museum.position.set(-93.26,.76,-2.89);
      else museum.position.set(0,0,0);
      for (const {node,base} of parts) {
        const shaft = node.name.startsWith('Shaft_');
        const floor = node.name.slice(6);
        node.visible = shaft ? !spread && (e1 ? node.name==='Shaft_E1' : e2 ? node.name==='Shaft_E2' : floors.length===4) : floors.includes(floor);
        node.position.set(0,base*rise/4.6,0);
        if (spread && node.visible) {
          const index = [...floors].sort((a,b)=>levels.indexOf(a)-levels.indexOf(b)).indexOf(floor);
          node.position.x = index%2 ? 63 : -63;
          node.position.z = floors.length===4 ? (index<2 ? 46 : -57) : 0;
        }
        if (shaft) node.scale.y = rise/4.6;
      }
      center = new T.Vector3(0,0,0);
      angle = new T.Vector3(-.28,1.12,1);
      inset = [154,116];
      if (city) {
        angle.set(-.32,1.17,1);
        inset = [665,515];
      } else if (spread) {
        center.set(0,0,4);
        inset = [260, floors.length===4?226:128];
      } else if (stack || e1 || pair) {
        angle.set(-.32,.48,1);
        center.set(0,(height(floors[0])+height(floors.at(-1)))/2,3);
        inset = stack ? [155,176] : [155,118];
      } else if (mode==='3F') {
        center.set(24.5,height('3F'),-17);
        inset = [54,43];
      } else if (floors[0]==='2F' || mode==='front') {
        center.set(0,mode==='front'?0:height('2F'),mode==='front'?7:1);
        inset = mode==='front' ? [127,95] : [116,88];
      } else {
        center.set(0,mode==='whole'?4:height(mode),4);
      }
      for (const button of walk.querySelectorAll('.cf-switch button')) pressed(button,button.dataset.mode===host.dataset.mode);
      const r = city ? 345 : spread ? 178 : stack ? 130 : 95;
      sun.shadow.intensity = stack || pair || e1 ? .32 : .85;
      Object.assign(sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:1,far:1050});
      sun.shadow.camera.updateProjectionMatrix();
      renderer.shadowMap.needsUpdate = true;
      landmarks();
      reset(top);
    }
    function resize() {
      width = stage.clientWidth;
      heightPx = stage.clientHeight;
      if (!width || !heightPx) return;
      renderer.setSize(width,heightPx,false);
      fit();
    }

    function tick() {
      cancelAnimationFrame(frame);
      locate();
      if (visible && film && !film.paused && !film.ended && !film.seeking) frame = requestAnimationFrame(tick);
    }
    function toggle() {
      if (landing) {
        const current=landing.media;
        if (current) current.paused ? play(current) : current.pause();
        return;
      }
      if (film) {
        if (film.paused) play(film);
        else film.pause();
      } else if (area?.matches('.cy-board')) {
        const scene=area.querySelector('[data-scene]:not([hidden])');
        const clip=scene.querySelector('video');
        if (clip) play(clip);
        else scene.querySelector('[data-start]')?.click();
      }
    }
    function chooseMode(key) {
      releasePlace();
      film?.pause();
      film=null;
      currentMark=null;
      pressed(follow,false);
      show(key);
    }
    const views = {district:'full',museum:'255',process:'layers',escape:'310'};
    function focusArea(target) {
      if (!target) return;
      area=target;
      const name=target.dataset.guide || views[target.id];
      const board = name==='route';
      const next = board ? target.querySelector('[data-scene]:not([hidden]) video') : name==='full' ? video : null;
      if (film && film!==next) film.pause();
      film=next;
      if (name==='full') {
        if (mode!=='city' && video.currentTime<56) show('city');
      } else {
        const id = name==='junction' ? forkViews[target.dataset.current] : cityPins[name] ? name : +name;
        const key = board ? (target.hasAttribute('data-reverse') ? 'service-return' : target.dataset.choice)
          : cityPins[name] ? 'city' : Number.isFinite(id) ? cue(id)[1] : name;
        if (key!==mode) {
          if (key.startsWith('service') && mode.startsWith('service')) {
            mode=host.dataset.route=key;
            path=routes[mode];
            landmarks();
            render();
          } else show(key);
        }
        if (destinations[id]) describe(id);
        else if (board || name==='city') describe(sites[key][0]);
        placePins();
      }
      tick();
    }
    // The entry comparison stays in the layered view until a reader selects a route.
    const stops=[...copy.querySelectorAll('.level-chapter,[data-guide]:not(tr)')];
    let previous;
    function reading(force=false) {
      if (walk.classList.contains('cf-expanded')) return;
      const model=walk.getBoundingClientRect();
      const top=copy.getBoundingClientRect().left>model.left+10 ? model.top : model.bottom;
      const line=top+(innerHeight-top)*.36;
      if (landing) {
        const {anchor,media,y}=landing;
        if (!force && (Math.abs(scrollY-y)<3 || (anchor.getBoundingClientRect().top<=line &&
          (media || anchor).getBoundingClientRect().bottom>top+12))) return;
        releasePlace();
      }
      const atEnd=scrollY+innerHeight>=document.documentElement.scrollHeight-1;
      let target=atEnd ? stops.at(-1) : stops.findLast(el=>el.getBoundingClientRect().top<=line) || filmBox;
      if (target.id==='district') target=filmBox;
      if (!force && film && !film.paused && film.getBoundingClientRect().bottom>top && film.getBoundingClientRect().top<innerHeight) return;
      if (!force && target===previous) return;
      previous=target;
      if (follows()) focusArea(target);
    }
    function followTarget(target) {
      releasePlace();
      previous=target;
      pressed(follow,true);
      focusArea(target);
    }
    for (const button of walk.querySelectorAll('.cf-switch button')) {
      button.onclick=()=>chooseMode(button.dataset.mode);
    }
    follow.onclick=()=>{
      releasePlace();
      pressed(follow,!follows());
      if (follows()) reading(true);
      else film?.pause();
    };
    copy.addEventListener('city-focus',e=>followTarget(e.target));
    copy.addEventListener('play',e=>{
      if (e.target===landing?.media) return;
      const target=e.target.closest('[data-guide]');
      if (target) followTarget(target);
    },true);
    for (const event of ['playing','pause','seeking','seeked','timeupdate']) {
      copy.addEventListener(event,e=>{
        if (e.target===video && e.type==='seeking' && follows() && area===filmBox) film=video;
        if (e.target===film) tick();
      },true);
    }
    let pending=false;
    function scheduleReading() {
      if (pending) return;
      pending=true;
      requestAnimationFrame(()=>{pending=false;reading();});
    }
    document.addEventListener('scroll',scheduleReading,{passive:true});
    window.addEventListener('resize',scheduleReading);
    new ResizeObserver(scheduleReading).observe(copy);
    function zoom(factor) {
      camera.zoom = T.MathUtils.clamp(camera.zoom*factor,controls.minZoom,controls.maxZoom);
      fit();
    }
    const panel = walk;
    const expand = host.querySelector('[data-action=expand]');
    function expanded(on) {
      panel.classList.toggle('cf-expanded',on);
      pressed(expand,on);
      expand.textContent = on ? t('退出大图','Collapse') : t('放大查看','Expand');
      if (on) landing?.media?.pause();
      else if (pendingPlace!==undefined) {
        const id=pendingPlace;
        pendingPlace=undefined;
        requestAnimationFrame(()=>inspect(id));
      }
    }
    document.addEventListener('fullscreenchange',()=>expanded(document.fullscreenElement===panel));
    document.addEventListener('keydown',e=>{
      if (e.key==='Escape' && panel.classList.contains('cf-expanded')) expand.click();
    });
    expand.onclick = async () => {
      if (document.fullscreenElement===panel) return document.exitFullscreen();
      if (panel.classList.contains('cf-expanded')) return expanded(false);
      try { await panel.requestFullscreen(); }
      catch { expanded(true); }
    };
    host.querySelector('[data-action=out]').onclick = () => zoom(1/1.3);
    host.querySelector('[data-action=in]').onclick = () => zoom(1.3);
    host.querySelector('[data-action=top]').onclick = () => show(mode,true);
    host.querySelector('[data-action=reset]').onclick = () => show(mode);
    stage.onkeydown = e => {
      if (e.target!==stage || e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.key===' ' || e.key==='Enter') toggle();
      else if (e.key==='Home') show(mode);
      else if (e.key==='+' || e.key==='-') zoom(e.key==='+'?1.3:1/1.3);
      else if (e.key.startsWith('Arrow')) {
        const offset = camera.position.clone().sub(controls.target);
        const s = new T.Spherical().setFromVector3(offset);
        s.theta += e.key==='ArrowLeft'?-.19:e.key==='ArrowRight'?.19:0;
        s.phi += e.key==='ArrowUp'?-.14:e.key==='ArrowDown'?.14:0;
        camera.position.setFromSpherical(s).add(controls.target);
        controls.update();
      } else return;
      e.preventDefault();
    };
    let down;
    canvas.onpointerdown = e => { down = e.isPrimary ? [e.clientX,e.clientY] : null; };
    canvas.onclick = e => {
      if (down && Math.hypot(e.clientX-down[0],e.clientY-down[1])<4) toggle();
    };
    controls.addEventListener('change',render);
    new IntersectionObserver(([entry])=>{
      visible = entry.isIntersecting;
      tick();
    }).observe(host);
    show('city');
    resize();
    reading(true);
    new ResizeObserver(resize).observe(stage);
    host.querySelector('.cf-status').hidden = !host.classList.contains('cf-map-only');
    host.dataset.ready = 'true';
  }

  function unavailable(host,error) {
    console.warn('3D',error);
    const status = host.querySelector('.cf-status');
    const stage = host.querySelector('.cf-stage');
    const firstInterior = copy.querySelector('#museum');
    const refresh = () => {
      const city = firstInterior.getBoundingClientRect().top>innerHeight/2 &&
        (filmBox.getBoundingClientRect().bottom<0 || video.currentTime<56 || video.currentTime>=458);
      host.classList.toggle('cf-map-only',city);
      host.classList.toggle('cf-overview',!city);
    };
    walk.querySelector('.cf-switch').hidden = walk.querySelector('.cf-focus').hidden = true;
    video.addEventListener('timeupdate',refresh);
    document.addEventListener('scroll',refresh,{passive:true});
    refresh();
    stage.removeAttribute('tabindex');
    stage.removeAttribute('aria-label');
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.textContent = t('重新加载模型','Reload model');
    status.replaceChildren(t('静态示意图','Static view'),retry);
    retry.onclick = async () => {
      retry.disabled = true;
      video.removeEventListener('timeupdate',refresh);
      document.removeEventListener('scroll',refresh);
      host.classList.remove('cf-overview','cf-map-only');
      try {
        await loadView(host);
        walk.querySelector('.cf-switch').hidden = walk.querySelector('.cf-focus').hidden = false;
        stage.tabIndex = 0;
        stage.setAttribute('aria-label',stage.dataset.controls);
        stage.focus({preventScroll:true});
      } catch (e) { unavailable(host,e); }
    };
  }
  // Avoid reserving WebGL contexts while the reader is still in the text chapters.
  const nearby = new IntersectionObserver(entries=>{
    for (const {target,isIntersecting} of entries) {
      if (!isIntersecting) continue;
      nearby.unobserve(target);
      loadView(target).catch(error=>unavailable(target,error));
    }
  },{rootMargin:'1050px 0px'});
  async function loadView(host) {
    const stage = host.querySelector('.cf-stage');
    stage.dataset.controls ||= stage.getAttribute('aria-label');
    const T = await import('/projects/offshore-factory/walkthrough/assets/three-vendor.js');
    const load = name => new T.GLTFLoader().loadAsync('/assets/review/city-'+name+'.glb').then(gltf=>gltf.scene);
    const museum = load('museum');
    const city = load('district').catch(()=>null);
    const [model,district] = await Promise.all([museum,city]);
    mount(host,T,model,district);
  }
  document.querySelectorAll('[data-city-floors]').forEach(host=>nearby.observe(host));
})();
