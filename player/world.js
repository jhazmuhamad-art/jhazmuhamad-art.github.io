/* JHAZ — THE PLAYER: the street and the character behind the menu.
   Everything is low-poly with light baked into the vertex colours, drawn at about 480 lines and dithered to
   15-bit colour, the way a 2004 console did it. The page works without this file: it only replaces a still picture.

   THE CHARACTER is player/player.glb. Replace that file and the new model appears, nothing else to change:
   - it is scaled to 1.8 m, put on the ground and turned to the camera (it should face +Z, the glTF default)
   - if the file has an animation called "idle", that plays; otherwise the bones below are moved by hand
   - bones are found by name (Mixamo names work): Hips, Spine, Spine1/Chest, Neck, Head */
window.PlayerWorld = function(o){
  const T = THREE, still = o.still, phone = matchMedia('(pointer:coarse)').matches;
  const R = new T.WebGLRenderer({canvas:o.canvas, antialias:false, alpha:false, powerPreference:'low-power', preserveDrawingBuffer:!!o.capture});
  R.setPixelRatio(1); R.autoClear = false;
  const S = new T.Scene, FOG = new T.Color('#c6bfaa'); S.fog = new T.Fog(FOG, 9, 118); S.background = FOG;
  const C = new T.PerspectiveCamera(34, 1, .1, 400);
  /* light for the character only: the street brings its own */
  const sun = new T.DirectionalLight('#ffe2b0', 1.25); sun.position.set(1.9, 2.8, -3.4);
  const front = new T.DirectionalLight('#d9d6c6', .55); front.position.set(1.8, 2.2, 5);
  S.add(sun, front, new T.HemisphereLight('#dcdccb', '#6d6552', .62));

  /* two passes: scene at console resolution, then dither, glow and scale up */
  const rt = new T.WebGLRenderTarget(4, 4, {minFilter:T.LinearFilter, magFilter:T.LinearFilter}); rt.texture.encoding = T.sRGBEncoding;
  const post = new T.ShaderMaterial({depthTest:false, depthWrite:false, uniforms:{t:{value:rt.texture}, r:{value:new T.Vector2}}, vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`uniform sampler2D t;uniform vec2 r;varying vec2 v;
    float b4(vec2 p){p=mod(floor(p),4.);float a=mod(p.x,2.),b=mod(p.y,2.),c=floor(p.x/2.),d=floor(p.y/2.);return (4.*mod(2.*b+3.*a-4.*a*b,4.)+mod(2.*d+3.*c-4.*c*d,4.)+.5)/16.;}
    void main(){vec3 c=texture2D(t,v).rgb,g=vec3(0.);vec2 px=1./r;
      for(int i=0;i<8;i++){float a=float(i)*.785;vec2 q=vec2(cos(a),sin(a));g+=max(texture2D(t,v+q*px*3.).rgb-.6,0.)+max(texture2D(t,v+q*px*8.).rgb-.66,0.);}
      c+=g*.07;c=mix(c,vec3(dot(c,vec3(.3,.59,.11))),.12);c=(c-.5)*1.06+.5;
      c=floor(c*31.+b4(v*r))/31.;gl_FragColor=vec4(c,1.);}`});
  const PS = new T.Scene, PC = new T.OrthographicCamera(-1,1,1,-1,0,1); PS.add(new T.Mesh(new T.PlaneGeometry(2,2), post));

  /* camera positions: [x,y,z], [look at], lens. wide = desktop, tall = phone */
  const VIEW = {
    menu:   {wide:[[-.78,1.12,3.75],[-.62,1.08,0],34], tall:[[-.05,1.3,5.1],[0,.62,0],40]},
    start:  {wide:[[-1.0,1.32,3.0],[-.56,1.22,0],34],  tall:[[-.1,1.4,4.2],[0,.72,0],40]},
    work:   {wide:[[-1.7,1.7,1.6],[-1.9,1.62,-8],44],  tall:[[-1.7,1.7,1.6],[-1.9,1.62,-8],50]},
    profile:{wide:[[-.62,1.5,2.05],[-.42,1.42,0],34],  tall:[[-.05,1.6,3.2],[0,1.1,0],38]},
    items:  {wide:[[-.6,1.5,-2.2],[-3.2,1.35,-7],42],  tall:[[-.6,1.5,-2.2],[-3.2,1.35,-7],46]},
    contact:{wide:[[-1.5,1.0,3.3],[-.8,1.15,0],36],    tall:[[-.3,1.2,4.6],[0,.7,0],40]}};
  let W = 1, H = 1, tall = false, now = null, want = null, chr = null, bones = {}, rest = {}, mix = null, street = null, mx = 0, my = 0, hx = 0, hy = 0, paused = false, last = 0, clock = 0, raf = 0, name = 'menu';
  const cam = v => { const c = VIEW[v][tall ? 'tall' : 'wide']; return {p:new T.Vector3(...c[0]), l:new T.Vector3(...c[1]), f:c[2]} };
  function size(){
    const w = o.canvas.clientWidth, h = o.canvas.clientHeight; if(!w || !h) return; tall = w / h < .8;
    H = Math.min(h, tall ? 620 : o.lines || 480); W = Math.round(H * w / h); rt.setSize(W, H); post.uniforms.r.value.set(W, H);
    const k = Math.min(devicePixelRatio || 1, 1.5); R.setSize(Math.round(w*k), Math.round(h*k), false); C.aspect = w / h; want = cam(name); now = cam(name); draw(0);
  }
  function pose(t){
    if(!chr) return; if(mix){ return }
    const s = Math.sin, set = (b, x, y, z) => { if(bones[b]) bones[b].quaternion.copy(rest[b]).multiply(q.setFromEuler(e.set(x, y, z))) }, q = new T.Quaternion, e = new T.Euler;
    const br = s(t*1.55), sw = s(t*.42), g = still ? 0 : 1;
    /* now and then he looks down the street */
    const c = (t % 13) / 13, look = g * (c > .55 && c < .8 ? s((c-.55)/.25*Math.PI) : 0);
    if(bones.hips){ bones.hips.position.copy(rest.hipsP); bones.hips.position.x += g*sw*.012*rest.unit; bones.hips.position.y += g*(br*.0025 - Math.abs(sw)*.004)*rest.unit }
    /* weight on one leg, shoulders the other way */
    set('hips', 0, .05, .035 + g*sw*.018); set('spine', g*br*.010, hx*.06, -.02 - g*sw*.03); set('chest', g*br*.016 + .015, hx*.10 + look*.10 - .05, -.035);
    set('neck', hy*.08, hx*.16 + look*.22, 0); set('head', .03 + hy*.16 - look*.03 + g*s(t*.7)*.012, hx*.26 + look*.36, g*s(t*.5)*.015 + look*.05);
    set('armL', g*br*.012, 0, g*(br*.010 + sw*.012)); set('armR', g*br*.012, 0, g*(-br*.010 + sw*.012));
    set('legL', .0, 0, -.035 - g*sw*.018); set('legR', -.05, 0, -.035 - g*sw*.018);
  }
  const L = new T.Vector3;
  function draw(dt){
    if(!now) return; clock += dt; const k = still || o.capture ? 1 : 1 - Math.exp(-dt*5.5), m = still ? 0 : 1 - Math.exp(-dt*3);
    now.p.lerp(want.p, k); now.l.lerp(want.l, k); now.f += (want.f - now.f)*k; hx += (mx - hx)*m; hy += (my - hy)*m;
    C.position.copy(now.p); C.position.x += hx*.09; C.position.y -= hy*.05; C.lookAt(L.copy(now.l)); C.fov = now.f; C.updateProjectionMatrix();
    if(mix) mix.update(dt); pose(clock);
    R.setRenderTarget(rt); R.clear(); R.render(S, C); R.setRenderTarget(null); R.render(PS, PC);
  }
  function loop(n){ raf = 0; if(paused || document.hidden) return; raf = requestAnimationFrame(loop); if(n - last < 31) return; const d = Math.min(.1, (n - last) / 1000); last = n; draw(d) }   // 30 fps, like then
  function wake(){ if(still){ draw(0); return } if(!raf && !paused){ last = performance.now(); raf = requestAnimationFrame(loop) } }

  const ld = new T.GLTFLoader, get = u => new Promise((r, j) => ld.load(u, r, null, j)), base = o.base == null ? 'player/' : o.base;
  async function loadStreet(){
    const g = await get(base + 'street.glb'), sky = await new Promise((r, j) => new T.TextureLoader().load(base + 'sky.webp', r, null, j)); sky.encoding = T.sRGBEncoding;
    const dome = new T.Mesh(new T.SphereGeometry(340, 18, 8, 0, Math.PI*2, 0, Math.PI*.55), new T.MeshBasicMaterial({map:sky, side:T.BackSide, fog:false})); dome.position.y = -26; dome.rotation.y = 1.2; S.add(dome);
    g.scene.traverse(x => { if(!x.isMesh) return; const a = x.material, cut = a.name === 'paint' || a.name === 'logo';
      if(a.map){ a.map.anisotropy = 4; a.map.minFilter = T.LinearMipmapLinearFilter }
      x.material = new T.MeshBasicMaterial({name:a.name, map:a.map, vertexColors:true, alphaTest:cut ? .5 : 0, side:T.DoubleSide}); x.material.color.setScalar(a.name === 'lamp' ? 2.4 : 2.2);
      if(cut){ x.material.polygonOffset = true; x.material.polygonOffsetFactor = -2 } });
    street = g.scene; S.add(street);
  }
  async function loadCharacter(url){
    const g = await get(url || base + 'player.glb'), m = g.scene, b = new T.Box3().setFromObject(m), h = b.max.y - b.min.y, k = 1.8 / h; if(chr) S.remove(chr);
    m.scale.multiplyScalar(k); m.updateMatrixWorld(true); const c = new T.Box3().setFromObject(m); m.position.y -= c.min.y; m.position.x -= (c.min.x + c.max.x)/2; m.position.z -= (c.min.z + c.max.z)/2;
    chr = new T.Group; chr.add(m); chr.rotation.y = -.20; S.add(chr); bones = {}; rest = {unit:1/k}; mix = null;
    const N = {hips:/hips?$/i, spine:/spine$/i, chest:/(spine1|chest)$/i, neck:/neck$/i, head:/head$/i, armL:/left_?arm$/i, armR:/right_?arm$/i, legL:/left_?upleg$/i, legR:/right_?upleg$/i};
    m.traverse(x => { if(x.isBone) for(const n in N) if(!bones[n] && N[n].test(x.name)){ bones[n] = x; rest[n] = x.quaternion.clone(); if(n === 'hips') rest.hipsP = x.position.clone() }
      if(x.isMesh){ x.frustumCulled = false; const a = x.material; x.material = new T.MeshLambertMaterial({map:a.map, color:a.map ? '#fff' : a.color, skinning:!!x.isSkinnedMesh, vertexColors:!!x.geometry.attributes.color, alphaTest:a.alphaTest || 0}) } });
    const clip = g.animations.find(a => /idle/i.test(a.name)); if(clip && !still){ mix = new T.AnimationMixer(m); mix.clipAction(clip).play() }
    /* contact shadow: one soft blob, like then */
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'), gr = x.createRadialGradient(32,32,4,32,32,31); gr.addColorStop(0,'rgba(18,16,12,.75)'); gr.addColorStop(1,'rgba(18,16,12,0)'); x.fillStyle = gr; x.fillRect(0,0,64,64);
    const sh = new T.Mesh(new T.PlaneGeometry(1.25,.95), new T.MeshBasicMaterial({map:new T.CanvasTexture(cv), transparent:true, depthWrite:false, fog:false})); sh.rotation.x = -Math.PI/2; sh.position.set(.10,.012,.06); chr.add(sh);
  }
  size(); addEventListener('resize', size); document.addEventListener('visibilitychange', wake);
  if(!still && !phone) addEventListener('pointermove', e => { mx = e.clientX/innerWidth*2 - 1; my = e.clientY/innerHeight*2 - 1 }, {passive:true});
  const ready = Promise.all([loadStreet(), loadCharacter().catch(e => console.warn('No character:', e.message))]).then(() => { draw(0); wake() });
  return {ready, loadCharacter, view(v, cut){ name = VIEW[v] ? v : 'menu'; want = cam(name); if(cut || still) now = cam(name); wake() }, pause(p){ paused = p; if(!p) wake() }, tick(t){ clock = t; draw(0) }, scene:S, camera:C, VIEW};
};
