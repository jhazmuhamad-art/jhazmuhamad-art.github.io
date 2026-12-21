/* The Jouz inflatable stage (jz-inflatable.js from jouzstudio.com), made to carry projects instead of clothes.
   Same camera, light, springs, poke and spin. New here: a "card" shape, so any screen or picture can be inflated,
   moving textures for motion work, and pieces that load one by one because there are eight of them.
   A piece is {shape:'shirt'|'person'|'card', front:{img,crop}, back:{img,crop}, video, colors}. */
window.JouzStage = function(o){
  const T = THREE, P = o.pieces, st = o.stage, still = o.still;
  const phone = matchMedia('(pointer:coarse)').matches || innerWidth < 760, q0 = phone ? 2 : 1, N = 200 / q0, TX = phone ? 768 : 1024;
  let cur = o.start || 0;
  const R = new T.WebGLRenderer({antialias:true, alpha:true, preserveDrawingBuffer:!!o.capture});
  R.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.75 : 2)); R.outputEncoding = T.sRGBEncoding;
  st.insertBefore(R.domElement, st.firstChild);
  const S = new T.Scene, C = new T.PerspectiveCamera(26, 1, .1, 60); C.position.z = 11;
  const es = new T.Scene; es.background = new T.Color('#8d8086');
  [[0,6,2,9,3,5],[-7,2,4,2,6,3.2],[7,0,3,1.2,5,1.6],[0,-6,2,9,3,.9]].forEach(a => { const m = new T.Mesh(new T.PlaneGeometry(a[3],a[4]), new T.MeshBasicMaterial({color:new T.Color(a[5],a[5],a[5]), side:2})); m.position.set(a[0],a[1],a[2]); m.lookAt(0,0,0); es.add(m) });
  const env = new T.PMREMGenerator(R).fromScene(es, .03).texture;
  const key = new T.DirectionalLight('#fff', .36); key.position.set(-4,6,6); S.add(key, new T.HemisphereLight('#fff', '#d6d0cd', .72));

  const pic = u => new Promise((r, j) => { const i = new Image; i.onload = () => r(i); i.onerror = j; i.src = u });
  const cv = s => { const c = document.createElement('canvas'); c.width = c.height = s; return c };
  const others = () => { const n = P.length; return [(cur + n - 1) % n, (cur + 1) % n] };

  /* heights: from the shop's shape file, or computed for a card with this width/height */
  function heights(p, box){
    const H = new Float32Array(N * N);
    if(p.shape !== 'card'){
      const b = atob(JZ_SHAPES[p.shape].h), F = j => (b.charCodeAt(2*j) + 256 * b.charCodeAt(2*j+1)) / 65535;
      for(let y = 0; y < N; y++) for(let x = 0; x < N; x++){ const j = (y*200 + x) * q0; H[y*N+x] = q0 < 2 ? F(j) : (F(j) + F(j+1) + F(j+200) + F(j+201)) / 4 }
      return H;
    }
    const mn = Math.min(box.w, box.h), rad = box.rad;
    for(let y = 0; y < N; y++) for(let x = 0; x < N; x++){
      const u = Math.abs((x+.5)/N - .5) - box.w/2 + rad, v = Math.abs((y+.5)/N - .5) - box.h/2 + rad;
      const d = rad - Math.hypot(Math.max(u,0), Math.max(v,0)) - Math.min(Math.max(u,v),0);
      if(d > 0){ const e = Math.min(1, d / (mn*.42)); H[y*N+x] = Math.sqrt(1 - (1-e)*(1-e)) * Math.max(.34, mn*.72) }
    }
    return H;
  }
  function rr(x, X, Y, W, H, r){ x.beginPath(); x.moveTo(X+r,Y); x.arcTo(X+W,Y,X+W,Y+H,r); x.arcTo(X+W,Y+H,X,Y+H,r); x.arcTo(X,Y+H,X,Y,r); x.arcTo(X,Y,X+W,Y,r); x.closePath() }
  const natural = i => [i.naturalWidth || i.videoWidth, i.naturalHeight || i.videoHeight];
  function paint(c, img, crop, box){
    const x = c.getContext('2d'), s = c.width, n = natural(img), k = crop || [0,0,n[0],n[1]], r = (box.w/box.h) / (k[2]/k[3]);
    let [a,b,w,h] = k; if(r < 1){ a += w*(1-r)/2; w *= r } else if(r > 1.001) h /= r;         // cover, from the top
    const e = 5; x.drawImage(img, a, b, w, h, (.5-box.w/2)*s - e, (.5-box.h/2)*s - e, box.w*s + 2*e, box.h*s + 2*e);
  }

  const O = [], busy = [];
  async function mk(i){
    const p = P[i], card = p.shape === 'card', f = p.front && await pic(p.front.img), bk = p.back && await pic(p.back.img);
    let box = {w:1, h:1, rad:0};
    if(card){ const n = natural(f), k = p.front.crop || [0,0,n[0],n[1]], a = Math.max(.5, k[2]/k[3]), m = Math.max(a, 1); box = {w:a/m, h:1/m}; box.rad = Math.min(box.w, box.h) * .15 }
    let al, sh;
    if(card){
      const c = cv(512), x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0,0,512,512); x.fillStyle = '#fff'; rr(x, (.5-box.w/2)*512, (.5-box.h/2)*512, box.w*512, box.h*512, box.rad*512); x.fill(); al = new T.CanvasTexture(c);
      const d = cv(192), y = d.getContext('2d'); y.fillStyle = '#000'; y.fillRect(0,0,192,192); y.shadowColor = '#fff'; y.shadowBlur = 22; y.fillStyle = '#fff'; const z = 128; rr(y, 96-box.w*z/2+6, 96-box.h*z/2+6, box.w*z-12, box.h*z-12, box.rad*z); y.fill(); y.fill(); sh = new T.CanvasTexture(d);
    } else { al = new T.Texture(await pic(JZ_SHAPES[p.shape].m)); al.needsUpdate = true; sh = new T.Texture(await pic(JZ_SHAPES[p.shape].s)); sh.needsUpdate = true }
    const H = heights(p, box), g = new T.Group, U = {uLag:{value:new T.Vector3}, uP:{value:new T.Vector3}, uK:{value:0}, uI:{value:1}};
    let live = null;
    for(const s of [1,-1]){
      const pos = new Float32Array(N*N*3), uv = new Float32Array(N*N*2), ix = [];
      for(let y = 0; y < N; y++) for(let x = 0; x < N; x++){
        const j = y*N+x, u = (x+.5)/N, v = (y+.5)/N; pos.set([u-.5, .5-v, s*H[j]*.2], j*3); uv.set([s < 0 && p.back ? 1-u : u, 1-v], j*2);
        if(x < N-1 && y < N-1){
          let near = 0; for(let a = -1; a < 3 && !near; a++) for(let c = -1; c < 3; c++) if(H[Math.min(N-1,Math.max(0,y+a))*N + Math.min(N-1,Math.max(0,x+c))] > 0){ near = 1; break }
          if(near){ const q = [j,j+N,j+1,j+1,j+N,j+N+1]; if(s < 0){ q[1] = j+1; q[2] = j+N; q[4] = j+N+1; q[5] = j+N } ix.push(...q) }
        }
      }
      const ge = new T.BufferGeometry; ge.setAttribute('position', new T.BufferAttribute(pos,3)); ge.setAttribute('uv', new T.BufferAttribute(uv,2)); ge.setIndex(ix); ge.computeVertexNormals();
      let tx = null;
      if(f){
        const c = cv(TX); if(s < 0 && bk) paint(c, bk, p.back.crop, box); else paint(c, f, p.front.crop, box);
        tx = new T.CanvasTexture(c); tx.encoding = T.sRGBEncoding; tx.anisotropy = 8; if(s > 0) live = {c, tx};
      }
      const m = new T.MeshPhysicalMaterial({map:tx, color:p.tint || '#fff', alphaMap:al, alphaTest:p.shape === 'shirt' ? .68 : .5, envMap:env, envMapIntensity:p.shape === 'shirt' ? .08 : .16, roughness:p.shape === 'shirt' ? .95 : .42, clearcoat:p.shape === 'shirt' ? 0 : .22, clearcoatRoughness:.25});
      m.onBeforeCompile = q => { Object.assign(q.uniforms, U);
        q.vertexShader = 'uniform vec3 uLag,uP;uniform float uK,uI;\n' + q.vertexShader
        .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvec2 dd=position.xy-uP.xy;float gg=step(0.,position.z*uP.z)*exp(-dot(dd,dd)/.011)*uK;objectNormal.xy-=gg*2.*dd/.011;objectNormal.z/=max(uI,.1);objectNormal=normalize(objectNormal);')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.z=transformed.z*uI-sign(uP.z)*gg;transformed.xy+=dd*gg*1.6;float far=dot(position.xy,position.xy);transformed+=uLag*far*1.8;transformed.x+=uLag.x*position.y*.5;') };
      const me = new T.Mesh(ge, m); me.frustumCulled = false; g.add(me);
    }
    const shm = new T.Mesh(new T.PlaneGeometry(1.5,1.5), new T.MeshBasicMaterial({alphaMap:sh, transparent:true, depthWrite:false, color:'#5a1f35', opacity:.34})); shm.renderOrder = -1;
    S.add(shm, g); g.visible = shm.visible = false;
    let vid = null;
    if(p.video && live && !phone && !still && !o.capture){ vid = document.createElement('video'); vid.muted = vid.loop = vid.playsInline = true; vid.preload = 'none'; vid.src = p.video }
    return {g, U, sh:shm, box, live, vid, vt:-1, k0:card ? .84 : 1, x:0,y:0,s:.1,vx:0,vy:0,vs:0,r:0,vr:0,i:.2,vi:0,k:0,vk:0,lx:0,vl:0, lim:card && !p.back, off:true};
  }
  const need = i => busy[i] || (busy[i] = mk(i).then(x => { O[i] = x; return x }));

  let wide = false, W = 1, Hh = 1, hw = 1, hh = 1, base = 3, drag = null, vis = true, lost = false;
  const pv = new T.Vector3, side = i => i ? [hw*.74, wide ? hh*.36 : -hh*.52] : [-hw*.8, wide ? -hh*.5 : hh*.5];
  function fit(){
    W = st.clientWidth; Hh = st.clientHeight; if(!W || !Hh) return;
    R.setSize(W, Hh, false); C.aspect = W/Hh; const off = innerWidth >= 960 ? 380 : 0; C.setViewOffset(W, Hh, off/2, 0, W, Hh); C.updateProjectionMatrix();
    hh = Math.tan(13*Math.PI/180)*11; hw = hh*(W-off)/Hh; wide = !!off; base = wide ? Math.min(hw*1.6, hh*1.42) : Math.min(hw*1.62, hh*1.5);
    [0,1].forEach(i => { const [x,y] = side(i); pv.set(x,y,-1).project(C); const b = o.near[i]; b.hidden = !wide; b.style.left = Math.max(48, Math.min(W-48, (pv.x*.5+.5)*W)) + 'px'; b.style.top = (-pv.y*.5+.5)*Hh + 'px' });
  }
  new ResizeObserver(fit).observe(st); fit();
  new IntersectionObserver(e => vis = e[0].isIntersecting).observe(st);

  /* poke it, spin it */
  const ray = new T.Raycaster, mo = new T.Vector2;
  st.addEventListener('pointerdown', e => { const q = O[cur]; if(!q || e.target.closest('button')) return;
    const b = st.getBoundingClientRect(); mo.set((e.clientX-b.left)/b.width*2-1, 1-(e.clientY-b.top)/b.height*2); ray.setFromCamera(mo, C); const t = ray.intersectObject(q.g, true)[0]; drag = {x:e.clientX}; st.setPointerCapture(e.pointerId);
    if(t){ q.U.uP.value.copy(q.g.worldToLocal(t.point.clone())); q.vk = 1.5; q.hold = 1 } });
  st.addEventListener('pointermove', e => { const q = O[cur]; if(!drag || !q) return; const d = e.clientX - drag.x; drag.x = e.clientX; q.r += d*.011; q.vr = d*.011*60; q.vl -= d*.028 });
  const end = () => { drag = null; O.forEach(q => q && (q.hold = 0)) }; st.addEventListener('pointerup', end); st.addEventListener('pointercancel', end);

  const spr = (q,k,v,t,w,z,d) => { q[v] += ((t-q[k])*w*w - 2*z*w*q[v])*d; q[k] += q[v]*d };
  function step(d, t){
    const ot = others();
    O.forEach((q, i) => { if(!q) return;
      const main = i === cur, n = ot.indexOf(i), on = main || (wide && n >= 0); q.g.visible = q.sh.visible = on; if(!on){ q.off = true; return }
      const [x,y] = main ? [0, wide ? hh*.06 : -hh*.02] : side(n), s = (main ? base : base*.36) * q.k0;
      if(q.off){ q.off = false; q.x = x; q.y = y; q.s = s*(still ? 1 : .35); q.i = still ? 1 : .3; q.vx = q.vy = q.vs = q.vi = 0 }
      spr(q,'x','vx',x,7,.8,d); spr(q,'y','vy',y,7,.8,d); spr(q,'s','vs',s,9,.5,d); spr(q,'i','vi',1,10,.32,d); spr(q,'k','vk',q.hold ? .085 : 0,17,.26,d); spr(q,'lx','vl',0,15,.18,d);
      if(!(main && drag)) spr(q,'r','vr', q.lim || !main ? 0 : Math.round((q.r + q.vr*.22)/Math.PI)*Math.PI, 3.6,.5,d);
      if(q.lim) q.r = Math.max(-1, Math.min(1, q.r));
      const b = still ? 0 : 1; q.g.position.set(q.x, q.y + b*Math.sin(t*1.3+i*2)*.07, main ? 0 : -1); q.g.scale.setScalar(Math.max(.01, q.s));
      q.g.rotation.set(b*Math.sin(t*.9+i)*.06, q.r + (main ? b*Math.sin(t*.7)*.16 : (n ? -.5 : .5) + b*Math.sin(t*.6+i)*.25), (main ? 0 : (n ? -.2 : .22)) + b*Math.sin(t*.8+i)*.035);
      q.sh.position.set(q.x + q.s*.07, q.y - q.s*.1, main ? -1.6 : -2); q.sh.scale.set(Math.max(.01, q.s*(.35+.75*Math.abs(Math.cos(q.r)))), Math.max(.01, q.s*1.1), 1); q.sh.material.color.set(P[cur].colors[3]);
      q.U.uI.value = Math.max(.04, q.i + b*.025*Math.sin(t*2.1)); q.U.uK.value = q.k; q.U.uLag.value.set(Math.max(-.3, Math.min(.3, q.lx*.5)), Math.max(-.2, Math.min(.2, -q.vy*.03)), 0);
    });
  }
  /* motion work moves on the object itself */
  function film(){
    O.forEach((q, i) => { if(!q || !q.vid) return; const go = i === cur && vis && !o.covered();
      if(!go){ if(!q.vid.paused) q.vid.pause(); return }
      if(q.vid.paused && !q.wait){ q.wait = true; q.vid.play().catch(() => {}).then(() => q.wait = false) }
      if(q.vid.readyState > 1 && Math.abs(q.vid.currentTime - q.vt) > .04){ q.vt = q.vid.currentTime; paint(q.live.c, q.vid, null, q.box); q.live.tx.needsUpdate = true } });
  }
  let last = 0, clock = 0, slow = 0, fr = 0;
  R.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; R.domElement.hidden = true; o.flat.hidden = false });
  function draw(n){ if(lost) return; requestAnimationFrame(draw);
    const run = vis && !document.hidden && !(o.covered() && innerWidth < 760);
    if(run && last && ++fr > 30){ slow += n - last; if(fr === 90){ if(slow/60 > 26 && R.getPixelRatio() > 1){ R.setPixelRatio(Math.max(1, R.getPixelRatio()*.7)); fit() } fr = slow = 0 } }
    const d = Math.min(.033, (n-last)/1000 || .016); last = n; if(!run){ film(); return }
    for(let i = 0; i < 2; i++) step(d/2, clock += d/2); film(); R.render(S, C) }

  /* the piece on stage first, then its neighbours, then the rest when there is time */
  async function show(i){
    cur = i; o.flat.hidden = !!O[i]; const q = await need(i); if(cur !== i || lost) return;
    o.flat.hidden = true; q.off = q.off && !q.seen; if(!still){ q.vi = 6; q.vr += q.lim || !q.seen ? 0 : 5; if(!q.seen) q.r = -.45 } q.seen = true;
    if(innerWidth >= 960) for(const n of others()) await need(n).catch(() => {});
  }
  const ready = o.capture ? Promise.resolve() : show(cur).then(() => { requestAnimationFrame(draw);
    const idle = window.requestIdleCallback || (f => setTimeout(f, 300)); let i = 0; const more = () => { if(i >= P.length || lost) return; need(i++).catch(() => {}).then(() => idle(more)) }; if(!phone) setTimeout(more, 2500) });
  return {ready, show, fit,
    /* a still product photo of one piece, used for the tiles: see README, "Product shots" */
    async shot(i, size, ry){ const q = await need(i); O.forEach(z => z && (z.g.visible = z.sh.visible = false)); q.g.visible = true; q.g.position.set(0,0,0); q.g.rotation.set(.05, ry || 0, 0); q.g.scale.setScalar(4.3); q.U.uI.value = 1;
      R.setPixelRatio(1); R.setSize(size, size, false); C.aspect = 1; C.clearViewOffset(); C.updateProjectionMatrix(); R.render(S, C); return R.domElement.toDataURL('image/png') }};
};
