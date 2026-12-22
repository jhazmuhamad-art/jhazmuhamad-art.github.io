/* JHAZ — THE PLAYER: the street and the character behind the menu.
   Everything is low-poly with light baked into the vertex colours, drawn at about 480 lines and dithered to
   15-bit colour, the way a 2004 console did it. The page works without this file: it only replaces a still picture.

   THE CHARACTER is player/player.glb. Replace that file and the new model appears, nothing else to change:
   - it is scaled to 1.8 m, put on the ground and turned to the camera (it should face +Z, the glTF default)
   - if the file has an animation called "idle", that plays; otherwise the bones below are moved by hand
   - bones are found by name (Mixamo names work): Hips, Spine, Spine1/Chest, Neck, Head, and for waving and
     holding a phone also LeftArm, LeftForeArm, LeftHand and the same on the right
   - changing clothes needs parts called "long", "jersey" and "cap" in the file. Without them that menu stays away */
window.PlayerWorld = function(o){
  const T = THREE, still = o.still, phone = matchMedia('(pointer:coarse)').matches;
  const R = new T.WebGLRenderer({canvas:o.canvas, antialias:false, alpha:false, powerPreference:'low-power', preserveDrawingBuffer:!!o.capture});
  R.setPixelRatio(1); R.autoClear = false;
  const S = new T.Scene, FOG = new T.Color('#c6bfaa'); S.fog = new T.Fog(FOG, 9, 118); S.background = FOG;
  const C = new T.PerspectiveCamera(34, 1, .35, 400);
  /* light for the character only: the street brings its own */
  const sun = new T.DirectionalLight('#ffe2b0', 1.25); sun.position.set(1.9, 2.8, -3.4);
  const front = new T.DirectionalLight('#d9d6c6', .55); front.position.set(1.8, 2.2, 5);
  const hemi = new T.HemisphereLight('#dcdccb', '#6d6552', .62); S.add(sun, front, hemi);

  /* time and weather. n = night 0..1, warm = low sun 0..1, sky = '', cloud, rain, snow or fog. Shared by all street materials */
  const U = {uN:{value:0}, uDay:{value:new T.Color(1,1,1)}, uDim:{value:new T.Color(.13,.16,.25)}}, ENV = {n:0, warm:0, sky:''}, white = new T.Color(1,1,1), tmpC = new T.Color;
  const mixC = (c, a, b, k) => c.set(a).lerp(tmpC.set(b), k);
  function env(x){
    Object.assign(ENV, x); const n = ENV.n, w = ENV.warm, s = ENV.sky, wet = s === 'rain', dull = s && s !== '' ? 1 : 0;
    U.uN.value = n; U.uDay.value.setRGB(1 + .10*w, 1 - .16*w, 1 - .34*w); if(dull) U.uDay.value.multiply(tmpC.setRGB(wet ? .66 : .80, wet ? .71 : .84, wet ? .78 : .90)); if(s === 'snow') U.uDay.value.multiplyScalar(1.12);
    mixC(FOG, w > .02 ? '#cfa988' : '#c6bfaa', '#1c2333', n); if(dull && n < .5) FOG.lerp(tmpC.set(wet ? '#8d9190' : '#b4b6b0'), .75*(1 - n)); S.fog.color.copy(FOG);
    S.fog.near = s === 'fog' ? 2 : wet ? 5 : 9; S.fog.far = s === 'fog' ? 36 : wet ? 84 : s === 'snow' ? 70 : 118 + n*30;
    if(sky3){ const c = sky3.material.color.setRGB(1 + .12*w, 1 - .14*w, 1 - .34*w); if(dull) c.multiply(tmpC.setRGB(.78, .82, .88)); c.lerp(tmpC.setRGB(.10, .13, .22), n); sky3.visible = s !== 'fog' }
    /* the character: sun by day, the nearest street lamp after dark */
    mixC(sun.color, '#ffe2b0', '#8ea6d8', n); sun.intensity = (dull ? .55 : 1.25)*(1 - n) + .55*n; mixC(front.color, '#d9d6c6', '#ffb469', n); front.intensity = .55 + .35*n; front.position.set(1.8 + 1.6*n, 2.2 + 2.6*n, 5 - 1.8*n);
    mixC(hemi.color, '#dcdccb', '#56648c', n); hemi.intensity = (dull ? .78 : .62)*(1 - n) + .50*n;
    if(windows){ windows.visible = n > .04; windows.material.opacity = Math.min(1, n*1.4) } glows.forEach(g => { g.visible = n > .04; g.material.opacity = g.userData.k*n });
    boards.forEach(b => b.g.visible = !tall || name === 'work' || name === 'photo');   // on a phone nothing hangs behind his head
    boards.forEach(b => b.pic.map && b.pic.color.setScalar(b.lit ? .90 : (name === "work" ? .80 : .62) - .10*n)); drops.rain.visible = wet && !still; drops.snow.visible = s === 'snow' && !still; draw(0);
  }

  const GRADE = 'vec3 b=c*vec3(.80,.95,1.24);b=mix(vec3(dot(b,vec3(.3,.59,.11))),b,1.12);c=mix(c,b,gk);';   // the blue of the whole picture
  /* two passes: scene at console resolution, then dither, glow and scale up */
  const rt = new T.WebGLRenderTarget(4, 4, {minFilter:T.LinearFilter, magFilter:T.LinearFilter}); rt.texture.encoding = T.sRGBEncoding;
  const post = new T.ShaderMaterial({depthTest:false, depthWrite:false, uniforms:{t:{value:rt.texture}, r:{value:new T.Vector2}, g0:{value:.07}, gk:{value:1}}, vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`uniform sampler2D t;uniform vec2 r;uniform float g0,gk;varying vec2 v;
    float b4(vec2 p){p=mod(floor(p),4.);float a=mod(p.x,2.),b=mod(p.y,2.),c=floor(p.x/2.),d=floor(p.y/2.);return (4.*mod(2.*b+3.*a-4.*a*b,4.)+mod(2.*d+3.*c-4.*c*d,4.)+.5)/16.;}
    void main(){vec3 c=texture2D(t,v).rgb,g=vec3(0.);vec2 px=1./r;
      for(int i=0;i<${phone ? 4 : 8};i++){float a=float(i)*${phone ? '1.5708+.4' : '.785'};vec2 q=vec2(cos(a),sin(a));g+=max(texture2D(t,v+q*px*3.).rgb-.6,0.)+max(texture2D(t,v+q*px*8.).rgb-.66,0.);}
      c+=g*g0${phone ? '*2.' : ''};c=mix(c,vec3(dot(c,vec3(.3,.59,.11))),.12);c=(c-.5)*1.06+.5;${GRADE}
      c=floor(c*31.+b4(v*r))/31.;gl_FragColor=vec4(c,1.);}`});
  const PS = new T.Scene, PC = new T.OrthographicCamera(-1,1,1,-1,0,1); PS.add(new T.Mesh(new T.PlaneGeometry(2,2), post));

  /* camera positions: [x,y,z], [look at], lens. wide = desktop, tall = phone */
  const VIEW = {
    menu:   {wide:[[-.78,1.12,3.75],[-.62,1.08,0],34], tall:[[-.05,1.3,5.1],[0,.74,0],40]},
    work:   {wide:[[-1.7,1.7,1.6],[-1.9,1.62,-8],44],  tall:[[-1.7,1.7,1.6],[-1.9,1.62,-8],50]},
    about:  {wide:[[-.62,1.5,2.05],[-.42,1.42,0],34],  tall:[[-.05,1.6,3.2],[0,1.1,0],38]},
    skills: {wide:[[-.6,1.5,-2.2],[-3.2,1.35,-7],42],  tall:[[-.6,1.5,-2.2],[-3.2,1.35,-7],46]},
    contact:{wide:[[-1.5,1.0,3.3],[-.8,1.15,0],36],    tall:[[-.3,1.2,4.6],[0,.7,0],40]},
    outfit: {wide:[[-.95,1.2,3.0],[-.62,1.02,0],36],   tall:[[-.05,1.35,4.3],[0,.62,0],40]},
    photo:  {wide:[[0,1.2,4],[0,1,0],38],              tall:[[0,1.2,4.6],[0,1,0],44]}};
  /* where each project hangs in the street: [x, y, z] of the middle, the way it faces (degrees, 0 = towards you, 90 = to the right), height in metres, kind, lens */
  const SPOTS = [
    {at:[11.6,4.6,-17], face:-34, h:4.2, kind:'board', lens:38}, {at:[-.62,1.42,-9.6], face:-2, h:1.75, kind:'case', lens:40},
    {at:[-4.15,1.66,-17.0], face:90, h:1.62, kind:'paper', lens:42, turn:26}, {at:[-4.40,1.62,1.0], face:90, h:1.95, kind:'paper', lens:46, turn:28},
    {at:[4.6,3.65,-32.6], face:0, h:4.4, kind:'screen', lens:30}, {at:[-4.13,1.72,-9.78], face:90, h:2.05, kind:'frame', lens:42, turn:24},
    {at:[1.0,1.46,-19.5], face:-6, h:1.95, kind:'case', lens:38}, {at:[-4.40,1.62,-13.4], face:90, h:1.9, kind:'paper', lens:42, turn:24}];
  let sky3 = null, W = 1, H = 1, tall = false, now = null, want = null, chr = null, bones = {}, rest = {}, mix = null, mx = 0, my = 0, hx = 0, hy = 0, paused = false, last = 0, clock = 0, raf = 0, name = 'menu';
  const boards = [], glows = [], drops = {rain:new T.Object3D, snow:new T.Object3D}; let windows = null, spot = -1, orb = {a:-.2, e:.06, r:4}, go = null, shift = 0, wantS = 0;
  const cam = v => {
    if(v === 'photo'){ const r = orb.r, y = 1.0 + Math.sin(orb.e)*r; return {p:new T.Vector3(Math.max(-3.7, Math.sin(orb.a)*Math.cos(orb.e)*r), Math.max(.18, y), Math.cos(orb.a)*Math.cos(orb.e)*r), l:new T.Vector3(0, .98 + (4 - r)*.08, 0), f:tall ? 44 : 38, s:0} }
    if(v === 'work' && spot > -1){   /* stand in front of the board, a little to the side, so it fills the free part of the screen */
      const b = SPOTS[spot], w = b.h*boards[spot].ratio, lens = tall ? 62 : b.lens, t = Math.tan(lens*Math.PI/360), A = W/H, d = Math.max(b.h / (tall ? .66 : .60), w / (A*(tall ? .84 : .50))) / 2 / t, a = (b.face + (b.turn == null ? 12 : b.turn)*(b.face === 90 ? -1 : 1))*Math.PI/180;
      const l = new T.Vector3(...b.at); if(!tall) l.y -= b.h*.13; return {p:new T.Vector3(b.at[0] + Math.sin(a)*d, Math.max(.6, b.at[1] - b.h*.10), b.at[2] + Math.cos(a)*d), l, f:lens, s:tall ? 0 : .205} }
    const c = VIEW[v][tall ? 'tall' : 'wide']; return {p:new T.Vector3(...c[0]), l:new T.Vector3(...c[1]), f:c[2], s:0} };
  /* walking from place to place: half a second, around the character and never through him */
  function travel(cut){
    want = cam(name); if(cut || still || !now){ now = cam(name); go = null; shift = want.s; return }
    const a = now.p.clone(), m = a.clone().lerp(want.p, .5), d = want.p.clone().sub(a), L2 = d.x*d.x + d.z*d.z, k = L2 ? Math.max(0, Math.min(1, -(a.x*d.x + a.z*d.z)/L2)) : 0, cx = a.x + d.x*k, cz = a.z + d.z*k, near = Math.hypot(cx, cz);
    if(near < .85 && k > .02 && k < .98) m.x += (cx <= 0 ? -1 : 1)*(1.0 - near)*2.2;
    go = {t:0, w:0, a, m, l:now.l.clone(), f:now.f, s:shift, len:d.length()};
  }
  /* picture lines and time between frames. Too slow for the device? Then it steps down by itself */
  const STEPS = [[1, 16], [.78, 16], [.78, 33], [.64, 33]]; let step = 0, seenW = 0, seenH = 0;
  function size1(){ size(true) }
  function size(only){ only = only === true;
    const w = o.canvas.clientWidth, h = o.canvas.clientHeight; if(!w || !h || (!only && w === seenW && h === seenH)) return; seenW = w; seenH = h; tall = w / h < .8;
    const h1 = Math.min(h, Math.round((tall ? 620 : name === 'work' && spot > -1 ? 720 : o.lines || 480) * STEPS[step][0])), w1 = Math.round(h1 * w / h); post.uniforms.g0.value = name === 'work' && spot > -1 ? .012 : .07; post.uniforms.gk.value = name === 'work' && spot > -1 ? .15 : 1;   // your work keeps its own colours

    if(w1 !== W || h1 !== H){ W = w1; H = h1; rt.setSize(W, H); post.uniforms.r.value.set(W, H); R.setSize(W, H, false) }
    if(only) return; C.aspect = w / h; travel(true); draw(0);
  }
  function pose(t, dt){
    if(!chr) return; if(mix){ return }
    const s = Math.sin, set = (b, x, y, z) => { if(bones[b]) bones[b].quaternion.copy(rest[b]).multiply(q.setFromEuler(e.set(x, y, z))) }, q = new T.Quaternion, e = new T.Euler;
    const br = s(t*1.55), sw = s(t*.42), g = still ? 0 : 1;
    /* now and then he looks down the street */
    const c = (t % 13) / 13, look = g * (c > .55 && c < .8 ? s((c-.55)/.25*Math.PI) : 0);
    if(bones.hips){ bones.hips.position.copy(rest.hipsP); bones.hips.position.x += g*sw*.012*rest.unit; bones.hips.position.y += g*(br*.0025 - Math.abs(sw)*.004)*rest.unit }
    /* weight on one leg, shoulders the other way */
    set('hips', 0, .05, .035 + g*sw*.018); set('spine', g*br*.010, hx*.06, -.02 - g*sw*.03); set('chest', g*br*.016 + .015, hx*.10 + look*.10 - .05, -.035);
    set('neck', hy*.08, hx*.16 + look*.22, 0); set('head', .03 + hy*.16 - look*.03 + g*s(t*.7)*.012, hx*.26 + look*.36, g*s(t*.5)*.015 + look*.05);
    /* a wave, or his phone when you leave him waiting */
    const ph = act === 'phone' && !still ? 1 : 0, wv = act === 'wave' ? 1 : 0; kP += (ph - kP)*(1 - Math.exp(-dt*2.8)); kW += (wv - kW)*(1 - Math.exp(-dt*5.2)); if(act && clock > actEnd) act = '';
    if(kP > .01){ bones.head && bones.head.quaternion.slerp(rest.head.clone().multiply(q.setFromEuler(e.set(.34, -.16, 0))), kP); set('neck', .12*kP + hy*.08*(1-kP), hx*.16*(1-kP), 0) }
    chr.updateMatrixWorld(true); const hang = g*(br*.012 + sw*.010);   /* arms hang loose, whatever pose the model was made in */
    aim('armL','foreL', [.36 + hang,-.94,-.01], 1); aim('foreL','handL', [.13 + hang*.6,-.97,.20], 1); aim('armR','foreR', [-.36 + hang,-.94,-.01], 1); aim('foreR','handR', [-.13 + hang*.6,-.97,.20], 1);
    if(kP > .01){ aim('armR','foreR', [-.30,-.92,.22], kP); aim('foreR','handR', [.40 + s(t*2.1)*.02,.42,.80], kP) }
    if(kW > .01){ aim('armL','foreL', [.42,-.86,.30], kW); aim('foreL','handL', [.26 + s(t*8.5)*.30,1,.34], kW) }
    if(phoneM){ phoneM.visible = kP > .35 && !!bones.handR; if(phoneM.visible){ bones.handR.getWorldPosition(phoneM.position); phoneM.position.add(vA.set(.02,.055,.05)); bones.head.getWorldPosition(vB); vB.y += .1; phoneM.lookAt(vB) } }
    set('legL', .0, 0, -.035 - g*sw*.018); set('legR', -.05, 0, -.035 - g*sw*.018);
  }
  /* turn one bone so it points at a direction, whatever way the rig was built */
  const vA = new T.Vector3, vB = new T.Vector3, qA = new T.Quaternion, qB = new T.Quaternion, qC = new T.Quaternion; let act = '', actEnd = 0, kP = 0, kW = 0, phoneM = null, quiet = 0;
  function aim(b, child, dir, k){
    const x = bones[b], c = bones[child]; if(!x || !c) return; x.getWorldPosition(vA); c.getWorldPosition(vB); vB.sub(vA).normalize(); vA.set(...dir).normalize().applyQuaternion(chr.getWorldQuaternion(qA));
    qB.setFromUnitVectors(vB, vA); qC.identity().slerp(qB, k); x.getWorldQuaternion(qA); qC.multiply(qA); x.parent.getWorldQuaternion(qA).invert(); x.quaternion.copy(qA.multiply(qC)); x.updateMatrixWorld(true);
  }
  function gesture(a, sec){ act = a; actEnd = clock + (sec || 2.6) }
  const L = new T.Vector3, live = [], sense = {metro:0, metroPan:0, car:0, carPan:0};
  function draw(dt){
    if(!now) return; clock += dt; quiet += dt; const m = still ? 0 : 1 - Math.exp(-dt*3); hx += (mx - hx)*m; hy += (my - hy)*m; let bob = 0;
    if(name === 'menu' && quiet > 11 && !act && !mix){ gesture('phone', 9); quiet = -14 }
    if(go){ const wall = performance.now(); if(!go.w) go.w = wall - 16; go.t = Math.min(1, (wall - go.w)/500); const k = go.t, x = k*k*(3 - 2*k), y = 1 - x; now.p.set(0,0,0).addScaledVector(go.a, y*y).addScaledVector(go.m, 2*x*y).addScaledVector(want.p, x*x); now.l.copy(go.l).lerp(want.l, x); now.f = go.f + (want.f - go.f)*x; shift = go.s + (want.s - go.s)*x; bob = Math.sin(k*Math.PI*3)*Math.sin(k*Math.PI)*Math.min(.05, go.len*.012); if(k >= 1) go = null }
    else if(name === 'photo'){ const c = cam('photo'), k = 1 - Math.exp(-dt*12); now.p.lerp(c.p, dt ? k : 1); now.l.lerp(c.l, dt ? k : 1); now.f = c.f; shift = 0 }
    const free = name === 'photo' ? 0 : 1; C.position.copy(now.p); C.position.x += hx*.09*free; C.position.y += bob - hy*.05*free; C.lookAt(L.copy(now.l)); C.fov = now.f; if(shift > .001) C.setViewOffset(W, H, -shift*W, 0, W, H); else if(C.view) C.clearViewOffset(); C.updateProjectionMatrix();
    for(const n in drops) if(drops[n].material && drops[n].visible){ drops[n].position.copy(C.position); drops[n].material.uniforms.t.value = clock }
    if(mix) mix.update(dt); pose(clock, dt); if(sky3 && !still) sky3.rotation.y = 1.2 + clock*.0022; for(const f of live) f(clock);
    if(o.tag && bones.head && name === 'menu'){ bones.head.getWorldPosition(L); L.y += .32; L.project(C); o.tag(Math.round((L.x + 1)/2*seenW), Math.round((1 - L.y)/2*seenH)) }
    R.setRenderTarget(rt); R.clear(); R.render(S, C); R.setRenderTarget(null); R.render(PS, PC);
  }
  let slow = 0, count = 0;
  function loop(n){
    raf = 0; if(paused || document.hidden) return; raf = requestAnimationFrame(loop); const gap = STEPS[step][1], d = n - last; if(d < gap - 4) return; last = n;
    /* every 45 frames: are we keeping up? A single hiccup does not count */
    if(d < 400){ slow += Math.min(d, gap*3); if(++count === 45){ if(slow/count > gap*1.35 && step < STEPS.length - 1){ step++; size1() } slow = count = 0 } }
    draw(Math.min(.1, d/1000));
  }
  function wake(){ if(still){ draw(0); return } if(!raf && !paused){ slow = count = 0; last = performance.now(); raf = requestAnimationFrame(loop) } }

  const ld = new T.GLTFLoader, get = u => new Promise((r, j) => ld.load(u, r, null, j)), base = o.base == null ? 'player/' : o.base;
  async function loadStreet(){
    const g = await get(base + 'street.glb'), sky = await new Promise((r, j) => new T.TextureLoader().load(base + 'sky.webp', r, null, j)); sky.encoding = T.sRGBEncoding;
    const dome = new T.Mesh(new T.SphereGeometry(340, 18, 8, 0, Math.PI*2, 0, Math.PI*.55), new T.MeshBasicMaterial({map:sky, side:T.BackSide, fog:false})); dome.position.y = -26; dome.rotation.y = 1.2; S.add(dome); sky3 = dome;
    paint(g.scene); S.add(g.scene);
  }
  /* street parts carry their own light in the vertex colours: one set for the day, one for the night */
  function paint(root, moving){
    root.traverse(x => { if(!x.isMesh) return; const a = x.material, cut = a.name === 'paint' || a.name === 'logo';
      if(a.name === 'win'){ windows = x; x.material = new T.MeshBasicMaterial({vertexColors:true, transparent:true, side:T.DoubleSide, depthWrite:false}); x.material.color.setScalar(1.15); x.visible = false; return }
      if(a.map){ a.map.anisotropy = phone ? 2 : 4; a.map.minFilter = T.LinearMipmapLinearFilter } const two = !!x.geometry.attributes.color_1, lit = moving && a.name === 'glass' && moving === 'metro';
      const m = x.material = new T.MeshBasicMaterial({name:a.name, map:a.map, vertexColors:true, alphaTest:cut ? .5 : 0, side:T.DoubleSide}); m.color.setScalar(a.name === 'lamp' ? 2.4 : 2.2);
      m.onBeforeCompile = h => { Object.assign(h.uniforms, U); h.vertexShader = 'uniform float uN;uniform vec3 uDay,uDim;' + (two ? 'attribute vec4 color_1;' : '') + '\n' + h.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb = vColor.rgb*uDay*(1.-uN) + ' + (two ? 'pow(color_1.rgb,vec3(.86))*2.3' : lit ? 'vec3(9.,6.6,3.6)*.42' : 'vColor.rgb*uDim') + '*uN;') };
      m.customProgramCacheKey = () => 'street' + two + lit;
      if(cut){ m.polygonOffset = true; m.polygonOffsetFactor = -2 } });
  }
  const soft = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32,32,1,32,32,32); g.addColorStop(0,'#fff'); g.addColorStop(.18,'rgba(255,255,255,.55)'); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0,0,64,64); return new T.CanvasTexture(c) })();
  function glow(color, size, k, parent, x, y, z){ const g = new T.Sprite(new T.SpriteMaterial({map:soft, color, blending:T.AdditiveBlending, transparent:true, depthWrite:false, fog:false, opacity:0})); g.scale.set(size, size, 1); g.position.set(x, y, z); g.visible = false; g.userData.k = k; parent.add(g); glows.push(g); return g }
  [[3.6,-12.4],[3.6,-25],[8.35,-9],[8.35,-20],[8.35,-31]].forEach(p => glow('#ffb45e', 2.3, .75, S, p[0], 5.8, p[1]));

  /* rain and snow: moved in the shader, always around the camera */
  function weather(){
    const mk = (n, line) => { const N = line ? 2*n : n, p = new Float32Array(N*3), e = new Float32Array(N); for(let i = 0; i < n; i++){ const x = Math.random()*18 - 9, y = Math.random()*9, z = Math.random()*18 - 9; for(let j = 0; j < (line ? 2 : 1); j++){ const q = line ? i*2 + j : i; p.set([x, y, z], q*3); e[q] = line ? j : Math.random()*6 } }
      const g = new T.BufferGeometry; g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('e', new T.BufferAttribute(e, 1));
      const m = new T.ShaderMaterial({transparent:true, depthWrite:false, uniforms:{t:{value:0}}, vertexShader:line ? 'uniform float t;attribute float e;void main(){vec3 p=position;p.y=mod(p.y-t*11.,9.)-4.+e*.34;p.x+=e*.05+p.y*.12;gl_Position=projectionMatrix*viewMatrix*vec4(p+modelMatrix[3].xyz,1.);}' : 'uniform float t;attribute float e;void main(){vec3 p=position;p.y=mod(p.y-t*(.8+e*.1),9.)-4.;p.x+=sin(t*.9+e*3.)*.35;p.z+=cos(t*.7+e*2.)*.3;vec4 v=viewMatrix*vec4(p+modelMatrix[3].xyz,1.);gl_PointSize=clamp(14./-v.z,1.,5.);gl_Position=projectionMatrix*v;}', fragmentShader:'void main(){gl_FragColor=vec4(' + (line ? '.80,.84,.86,.34' : '.95,.95,.93,.85') + ');}'});
      const o3 = line ? new T.LineSegments(g, m) : new T.Points(g, m); o3.frustumCulled = false; o3.visible = false; S.add(o3); return o3 };
    drops.rain = mk(phone ? 280 : 620, true); drops.snow = mk(phone ? 320 : 700, false);
  }
  if(!o.capture) weather();

  /* ---------- the boards with your projects ---------- */
  const TL = new T.TextureLoader, flat = (c, k) => { const m = new T.MeshBasicMaterial({color:new T.Color(c).convertSRGBToLinear()}); m.onBeforeCompile = h => { Object.assign(h.uniforms, U); h.fragmentShader = 'uniform float uN;uniform vec3 uDay;\n' + h.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=mix(uDay,vec3(.32,.34,.42),uN);') }; m.customProgramCacheKey = () => 'flat'; return m };
  const iron = flat('#3f403a'), steel = flat('#6f6e63'), wood = flat('#5a4a38');
  (o.projects || []).forEach((p, i) => {
    const s = SPOTS[i % SPOTS.length], h = s.h, w = h*p.ratio, g = new T.Group, box = (a, b, c, x, y, z, m) => { const q = new T.Mesh(new T.BoxGeometry(a, b, c), m); q.position.set(x, y, z); g.add(q) }; g.position.set(...s.at); g.rotation.y = s.face*Math.PI/180;
    const pic = new T.MeshBasicMaterial({color:'#0c0c0a', fog:false}), P = new T.Mesh(new T.PlaneGeometry(w, h), pic); P.position.z = .03; g.add(P);
    if(s.kind === 'board'){ box(w + .3, h + .3, .16, 0, 0, -.07, iron); [-.32, .32].forEach(k => box(.22, s.at[1] + .2, .22, k*w, -s.at[1]/2 - .1, -.26, steel)); box(w + .3, .06, .7, 0, -h/2 - .25, .25, steel) }
    if(s.kind === 'case'){ box(w + .16, h + .16, .20, 0, 0, -.09, iron); box(w*.8, s.at[1] - h/2, .14, 0, -h/2 - (s.at[1] - h/2)/2, -.09, iron); box(w + .16, .10, .24, 0, h/2 + .12, -.09, steel) }
    if(s.kind === 'screen'){ box(w + .3, h + .3, .3, 0, 0, -.16, iron); [-.36, .36].forEach(k => box(.12, 1.3, .12, k*w, h/2 + .55, -.2, steel)) }
    if(s.kind === 'frame') box(Math.max(w + .2, 2.42), h + .2, .06, 0, 0, -.012, wood);
    if(s.kind === 'paper'){ const r = new T.Mesh(new T.PlaneGeometry(w + .07, h + .07), flat('#cfc7b0')); r.position.z = .018; r.rotation.z = .004; g.add(r) }
    S.add(g); boards.push({g, pic, ratio:p.ratio, lit:s.kind === 'case' || s.kind === 'screen', p, asked:false, vid:null});
  });
  function boardPic(i){ const b = boards[i]; if(!b || b.asked) return; b.asked = true; const im = new Image; im.src = b.p.img;
    im.decode().then(() => { const c = document.createElement('canvas'), q = phone ? 512 : 1024; c.width = b.ratio > .75 ? q : q/2; c.height = b.ratio > 1.5 ? q/2 : q; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = phone ? 2 : 4; b.still = t; if(b.pic.map) return; b.pic.map = t; b.pic.needsUpdate = true; env({}) }).catch(() => { b.asked = false }) }
  let film = null;
  function boardFilm(i){   /* a moving cover plays on its board while you look at it */
    if(film){ const f = film; film = null; f.v.pause(); f.v.removeAttribute('src'); f.v.load(); if(f.b.still){ f.b.pic.map = f.b.still; f.b.pic.needsUpdate = true } f.t.dispose() }
    const b = boards[i]; if(!b || !b.p.video || still || phone) return; const v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.src = b.p.video; const t = new T.VideoTexture(v), me = film = {v, b, t}; t.encoding = T.sRGBEncoding;
    v.addEventListener('playing', () => { if(film !== me) return; b.pic.map = t; b.pic.color.set('#fff'); b.pic.needsUpdate = true }, {once:true}); v.play().catch(() => {});
  }

  /* ---------- hidden things: five juice packs, birds that fly off, cars that flash ---------- */
  const packs = [], birds = [], motors = [], AT = [[3.45,1.06,-5.75],[1.75,.16,-10.6],[-3.75,1.24,-8.2],[2.0,1.0,-1.2],[-3.55,.16,-2.35]], ray = new T.Raycaster, ball = new T.Sphere;
  if(!o.capture && o.packs) TL.load((o.base == null ? 'player/' : o.base) + 'outfits/pack.webp', t => { t.encoding = T.sRGBEncoding; const lin = c => new T.MeshBasicMaterial({color:new T.Color(c).convertSRGBToLinear()}), red = lin('#c8434a'), dark = lin('#9c2a31'), face = new T.MeshBasicMaterial({map:t, color:'#b9b9b9'}), wh = lin('#e6e0d2');
    AT.forEach((p, i) => { if(o.packs.indexOf(i) > -1) return; const g = new T.Group; g.add(new T.Mesh(new T.BoxGeometry(.13,.19,.08), [dark, dark, red, dark, face, face])); const s1 = new T.Mesh(new T.CylinderGeometry(.007,.007,.08,5), wh), s2 = new T.Mesh(new T.CylinderGeometry(.007,.007,.055,5), wh); s1.position.set(.025,.13,0); s2.position.set(.047,.172,0); s2.rotation.z = -1.1; g.add(s1, s2); g.position.set(...p); S.add(g); packs.push({g, i, y:p[1], gone:0});
    }); live.push(t => packs.forEach(k => { k.g.rotation.y = t*1.5 + k.i; k.g.position.y = k.y + Math.sin(t*2.2 + k.i)*.02 + k.gone*k.gone*1.6; if(k.gone){ k.gone += .05; k.g.rotation.y += k.gone*9; k.g.scale.setScalar(Math.max(.01, 1 - k.gone*.8)); if(k.gone > 1.2) k.g.visible = false } })); if(still) draw(0) });
  [[3.55,-7.4],[3.6,-13.4],[8.6,-19]].forEach(p => motors.push({p:new T.Vector3(p[0], .7, p[1]), r:1.5, lamps:[[-.62,.5,2.05],[.62,.5,2.05],[-.62,.5,-2.05],[.62,.5,-2.05]].map(q => { const g = glow('#ff9a2e', .9, 0, S, p[0] + q[0], q[1], p[1] + q[2]); glows.pop(); return g }), end:0}));
  live.push(t => motors.forEach(m => { const on = t < m.end && Math.floor((m.end - t)*3.4) % 2 === 0; m.lamps.forEach(l => { l.visible = on; l.material.opacity = 1 }) }));
  function hit(x, y, press){
    ray.setFromCamera({x:x/innerWidth*2 - 1, y:1 - y/innerHeight*2}, C); const R1 = ray.ray, far = [], test = (p, r, f) => { ball.center.copy(p); ball.radius = r; if(R1.intersectsSphere(ball)) far.push([p.distanceTo(C.position), f]) };
    packs.forEach(k => { if(!k.gone) test(k.g.position, phone ? .30 : .20, () => { if(press) k.gone = .05; return {kind:'pack', id:k.i} }) });
    birds.forEach(b => { if(!b.fly) test(b.g.position, phone ? .34 : .24, () => { if(press){ b.fly = clock || .01 } return {kind:'bird'} }) });
    motors.forEach(m => test(m.p, 1.15, () => { if(press) m.end = clock + 2.6; return {kind:'car'} }));
    if(chr){ [.35,.9,1.45].forEach(h => test(new T.Vector3(chr.position.x, h, chr.position.z), .30, () => { if(press) gesture('wave', 2.2); return {kind:'player'} })) }
    far.sort((a, b) => a[0] - b[0]); const best = far.find(f => f[1] && true); if(!best) return null; const r = best[1](); if(press && still){ packs.forEach(k => { if(k.gone) k.g.visible = false }); draw(0) } return r;
  }

  /* ---------- life in the street: metro, cars, gulls, pigeons, a loose newspaper, drifting sky ----------
     Everything follows the clock, so it costs almost nothing and never jumps. Off with reduced motion. */
  async function loadLife(){
    if(still || o.capture) return; const g = await get(base + 'movers.glb'); paint(g.scene.getObjectByName('metro'), 'metro'); g.scene.children.concat(g.scene.children[0] ? g.scene.children[0].children : []).forEach(c => { if(c.name !== 'metro' && !c.getObjectByName('metro')) paint(c, 'x') }); const part = n => g.scene.getObjectByName(n);
    const put = (x, sc) => { x.scale.setScalar(sc || 1); S.add(x); return x }, copy = n => { const c = part(n).clone(true); c.position.set(0,0,0); return c }, tint = (x, c) => { x.traverse(m => { if(m.isMesh && m.material.name === 'carpaint'){ m.material = m.material.clone(); m.material.color.multiply(new T.Color(c)) } }); return x };
    /* the metro passes every 26 seconds, one way and then the other */
    const metro = put(tint(copy('metro'), '#c9c1a4'));
    live.push(t => { const n = Math.floor((t + 20) / 26), k = (t + 20) % 26 / 9, d = n % 2 ? 1 : -1; metro.visible = k < 1; metro.position.set(d*(-92 + 184*k), 7.25, d > 0 ? -39.6 : -36); sense.metro = k < 1 ? Math.pow(Math.sin(k*Math.PI), 1.5) : 0; sense.metroPan = d*(2*k - 1); sense.car = 0 });
    /* cars: towards you on the left lane, away on the right. [lane x, direction, seconds between, start, speed, colour] */
    [[5.05, 1, 17, 12, 8.5, '#d8cfb4'], [5.05, 1, 29, 1, 9.5, '#8d7a62'], [7.05, -1, 21, 6, 9, '#a9ad83']].forEach(c => { const m = put(tint(copy('car'), c[5])); if(c[1] < 0) m.rotation.y = Math.PI; const far = 80 / c[4];
      live.push(t => { const k = (t + c[3]) % c[2]; m.visible = k < far; const z = -66 + k*c[4]; m.position.set(c[0], -.13 + Math.sin(t*9 + c[3])*.006, c[1] > 0 ? z : -z - 52);
        if(m.visible){ const q = Math.exp(-m.position.distanceTo(C.position)/10); if(q > sense.car){ sense.car = q; sense.carPan = Math.max(-1, Math.min(1, (m.position.x - C.position.x)/8)) } } });
      [-.56,.56].forEach(q => { glow('#ffe9bd', 1.0, .9, m, q, .52, 2.12); glow('#ff3b22', .5, .8, m, q, .56, -2.06) });
      const pool = new T.Mesh(new T.PlaneGeometry(2.6, 6), new T.MeshBasicMaterial({map:soft, color:'#ffdca0', blending:T.AdditiveBlending, transparent:true, depthWrite:false, fog:false, opacity:0})); pool.rotation.x = -Math.PI/2; pool.position.set(0, .03, 5); pool.userData.k = .34; pool.visible = false; m.add(pool); glows.push(pool) });
    /* gulls circle between the flats */
    for(let i = 0; i < 5; i++){ const b = new T.Group, l = copy('wing'), r = copy('wing'); r.scale.x = -1; b.add(copy('gull'), l, r); put(b, .95);
      live.push(t => { const a = t*(.13 + i*.012) + i*1.9, R1 = 4 + i*1.3; b.position.set(-1 + Math.cos(a)*R1, 7.6 + i*.45 + Math.sin(t*.5 + i)*.4, -23 + Math.sin(a)*R1*.7); b.rotation.set(0, -a, .22); const f = Math.sin(t*5.2 + i*2) * (Math.sin(t*.45 + i*1.7) > -.1 ? .5 : .06); l.rotation.z = f; r.rotation.z = -f }) }
    /* pigeons pecking on the pavement */
    [[-1.75,-4.6,.6],[-2.25,-5.5,2.2],[-1.15,-6.3,4.4],[.55,-7.6,1.4]].forEach((p, i) => { const b = new T.Group, h = copy('phead'); b.add(copy('pigeon'), h); put(b, 1.25); const w1 = copy('wing'), w2 = copy('wing'); [w1, w2].forEach((w, j) => { w.scale.set(j ? -.24 : .24, .24, .5); w.position.set(0, .15, 0); w.visible = false; b.add(w) }); const me = {g:b, fly:0}; birds.push(me);
      live.push(t => { if(me.fly){ const f = t - me.fly; if(f > 12 || f < 0){ me.fly = 0; w1.visible = w2.visible = false } else { if(!me.o) me.o = b.position.clone(); const u = Math.min(f, 5), sd = i % 2 ? 1 : -1; b.visible = f < 5; w1.visible = w2.visible = true; w1.rotation.z = Math.sin(f*24)*.9; w2.rotation.z = -w1.rotation.z; b.position.set(me.o.x + sd*u*u*.35, me.o.y + u*1.3 + u*u*.16, me.o.z - u*1.9); b.rotation.set(-.35, Math.atan2(sd*u*.7, -1.9), 0); return } } me.o = null; b.visible = true; b.rotation.x = 0; const s = t*.32 + i*2.1, w = Math.floor(s), k = Math.min(1, (s - w)*3.2), q = n => [Math.sin(n*2.4 + i)*.42, Math.cos(n*1.7 + i*3)*.36], A = q(w), B = q(w + 1), e = k*k*(3 - 2*k); b.position.set(p[0] + A[0] + (B[0]-A[0])*e, 0, p[1] + A[1] + (B[1]-A[1])*e);
        b.rotation.y = Math.atan2(B[0]-A[0], B[1]-A[1]) ; const pk = k >= 1 ? Math.max(0, Math.sin(t*7 + i*2)) * (Math.sin(t*1.3 + i) > 0 ? 1 : 0) : 0; h.rotation.x = pk*.9; h.position.set(0, -pk*.05, k < 1 ? Math.sin(t*16)*.02 : pk*.04) }) });
    /* one page of a newspaper on the wind */
    const cv = document.createElement('canvas'); cv.width = 32; cv.height = 44; const x = cv.getContext('2d'); x.fillStyle = '#cfc8b2'; x.fillRect(0,0,32,44); x.fillStyle = '#6d6858'; x.fillRect(3,3,26,5); for(let i = 0; i < 9; i++){ x.fillRect(3, 12 + i*3, 12, 1); x.fillRect(17, 12 + i*3, 12, 1) }
    const news = put(new T.Mesh(new T.PlaneGeometry(.30,.42,2,1), new T.MeshBasicMaterial({map:new T.CanvasTexture(cv), side:T.DoubleSide}))); news.material.map.encoding = T.sRGBEncoding; news.geometry.attributes.position.setZ(0, .07); news.geometry.attributes.position.setZ(2, .05); news.geometry.attributes.position.setZ(3, .06);
    live.push(t => { const k = (t + 9) % 19 / 12, h = Math.abs(Math.sin(k*13)) * Math.max(0, Math.sin(k*Math.PI)) * .55; news.visible = k < 1; news.position.set(1.7 - k*5.2, .05 + h, -9 + k*5.5 + Math.sin(k*9)*.5); news.rotation.set(-1.5 + h*3.4 + Math.sin(k*26)*.25, k*7, h*2.2) });
  }
  /* clothes: top = late, late-pink or batik. hat = olive or black */
  let parts = {}, own = {}, outfit = null; const wardrobe = {};
  function dress(x){
    outfit = x; if(!parts.long || !parts.jersey || !parts.cap) return false; parts.jersey.visible = x.top === 'batik'; parts.long.visible = x.top !== 'batik';
    const wear = (part, file) => { const set = t => { parts[part].material.map = t; parts[part].material.needsUpdate = true; draw(0) }; if(!file) return set(own[part]); if(wardrobe[file]) return set(wardrobe[file]); TL.load(base + 'outfits/' + file, t => { t.flipY = false; t.encoding = T.sRGBEncoding; wardrobe[file] = t; if(outfit === x) set(t) }) };
    if(x.top !== 'batik') wear('long', x.top === 'late-pink' ? 'late-pink.webp' : ''); wear('cap', x.hat === 'black' ? 'hat-black.webp' : ''); return true;
  }
  async function loadCharacter(url){
    const g = await get(url || base + 'player.glb'), m = g.scene, b = new T.Box3().setFromObject(m), h = b.max.y - b.min.y, k = 1.8 / h; if(chr) S.remove(chr);
    m.scale.multiplyScalar(k); m.updateMatrixWorld(true); const c = new T.Box3().setFromObject(m); m.position.y -= c.min.y; m.position.x -= (c.min.x + c.max.x)/2; m.position.z -= (c.min.z + c.max.z)/2;
    chr = new T.Group; chr.add(m); chr.rotation.y = -.20; S.add(chr); bones = {}; rest = {unit:1/k}; mix = null;
    const N = {hips:/hips?$/i, spine:/spine$/i, chest:/(spine1|chest)$/i, neck:/neck$/i, head:/head$/i, armL:/left_?arm$/i, armR:/right_?arm$/i, foreL:/left_?forearm$/i, foreR:/right_?forearm$/i, handL:/left_?hand$/i, handR:/right_?hand$/i, legL:/left_?upleg$/i, legR:/right_?upleg$/i};
    m.traverse(x => { if(x.isBone) for(const n in N) if(!bones[n] && N[n].test(x.name)){ bones[n] = x; rest[n] = x.quaternion.clone(); if(n === 'hips') rest.hipsP = x.position.clone() }
      if(x.isMesh){ x.frustumCulled = false; const a = x.material; x.material = new T.MeshLambertMaterial({map:a.map, color:a.map ? '#fff' : a.color, skinning:!!x.isSkinnedMesh, vertexColors:!!x.geometry.attributes.color, alphaTest:a.alphaTest || 0}) } });
    parts = {}; ['long','jersey','cap'].forEach(n => m.traverse(x => { if(x.isMesh && (x.name === n || (x.parent && x.parent.name === n))) parts[n] = x })); if(parts.jersey) parts.jersey.visible = false; own = {long:parts.long && parts.long.material.map, cap:parts.cap && parts.cap.material.map}; if(outfit) dress(outfit);
    const clip = g.animations.find(a => /idle/i.test(a.name)); if(clip && !still){ mix = new T.AnimationMixer(m); mix.clipAction(clip).play() }
    /* contact shadow: one soft blob, like then */
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'), gr = x.createRadialGradient(32,32,4,32,32,31); gr.addColorStop(0,'rgba(18,16,12,.75)'); gr.addColorStop(1,'rgba(18,16,12,0)'); x.fillStyle = gr; x.fillRect(0,0,64,64);
    const sh = new T.Mesh(new T.PlaneGeometry(1.25,.95), new T.MeshBasicMaterial({map:new T.CanvasTexture(cv), transparent:true, depthWrite:false, fog:false})); sh.rotation.x = -Math.PI/2; sh.position.set(.10,.012,.06); chr.add(sh);
    if(!phoneM){ phoneM = new T.Group; const bd = new T.Mesh(new T.BoxGeometry(.075,.145,.010), new T.MeshBasicMaterial({color:'#1a1a18'})), sc = new T.Mesh(new T.PlaneGeometry(.064,.128), new T.MeshBasicMaterial({color:'#dfe6df'})); sc.position.z = .006; phoneM.add(bd, sc); phoneM.visible = false; S.add(phoneM) }
  }
  size(); addEventListener('resize', size); document.addEventListener('visibilitychange', wake);
  if(!still && !phone) addEventListener('pointermove', e => { quiet = Math.min(quiet, 0); mx = e.clientX/innerWidth*2 - 1; my = e.clientY/innerHeight*2 - 1 }, {passive:true});
  const ready = Promise.all([loadStreet(), loadCharacter().catch(e => console.warn('No character:', e.message))]).then(() => loadLife().catch(e => console.warn('Street without traffic:', e && e.message))).then(() => { R.compile(S, C); env({}); wake() });
  return {ready, loadCharacter, env, sense, dress, gesture, hit, SPOTS,
    get quality(){ return [step, W, H] },
    get canDress(){ return !!(parts.long && parts.jersey && parts.cap) },
    view(v, cut){ const was = name; name = VIEW[v] ? v : 'menu'; quiet = 0; if(name === 'photo'){ mx = my = 0; orb = {a:-.2, e:.06, r:tall ? 4.8 : 3.9} } if(name !== 'work') boardFilm(-1); if(name === 'contact' && was !== 'contact') setTimeout(() => gesture('wave', 2.6), 450); if((was === 'work') !== (name === 'work')) size1(); if(was !== name) env({}); travel(cut); wake() },
    board(i, cut){ spot = i; boardPic(i); if(name === 'work'){ boardFilm(i); size1(); travel(cut); wake() } }, preload(i){ boardPic(i) },
    look(x, y){ quiet = 0; mx = x; my = y; if(act === 'phone') act = '' }, poke(){ quiet = 0; if(act === 'phone') act = '' },
    orbit(dx, dy, z){ orb.a = Math.max(-1.25, Math.min(1.25, orb.a - dx)); orb.e = Math.max(-.18, Math.min(.75, orb.e + dy)); orb.r = Math.max(1.5, Math.min(6, orb.r*(z || 1))); if(still) draw(0) },
    snap(){ draw(0); const c = document.createElement('canvas'); const k = Math.max(2, Math.round(1500/Math.max(W, H))), x = c.getContext('2d'); c.width = W*k; c.height = H*k; x.drawImage(o.canvas, 0, 0, c.width, c.height); return c },
    pause(p){ paused = p; if(film) p ? film.v.pause() : film.v.play().catch(() => {}); if(!p) wake() }, tick(t){ clock = t; draw(0) }, step(d){ draw(d) }, scene:S, camera:C, VIEW};
};
