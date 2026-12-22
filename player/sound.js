/* Street sound, made in the browser: wind, city, metro, cars, gulls and rain. Loaded when sound is turned on. */
window.StreetSound = function(ac, world, weather){
  const out = ac.createGain(), comp = ac.createDynamicsCompressor(); out.gain.value = 0; out.connect(comp); comp.connect(ac.destination);
  const sr = ac.sampleRate, white = ac.createBuffer(1, sr*3, sr), brown = ac.createBuffer(1, sr*3, sr), w = white.getChannelData(0), b = brown.getChannelData(0); let q = 0;
  for(let i = 0; i < w.length; i++){ w[i] = Math.random()*2 - 1; q = (q + .02*w[i])/1.02; b[i] = q*3.4 } for(let i = 0; i < 2000; i++){ const k = i/2000; b[i] = b[i]*k + b[b.length - 2000 + i]*(1 - k) }
  const amp = (v, to) => { const g = ac.createGain(); g.gain.value = v; g.connect(to || out); return g }, fil = (type, f, Q, to) => { const x = ac.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = Q; x.connect(to); return x };
  const loop = (buf, to) => { const s = ac.createBufferSource(); s.buffer = buf; s.loop = true; s.connect(to); s.start(0, Math.random()*2); return s }, pan = to => { const p = ac.createStereoPanner ? ac.createStereoPanner() : amp(1, to); if(p.pan) p.connect(to); return p };
  /* always there */
  loop(brown, fil('lowpass', 260, .3, amp(.15))); const wind = amp(.05), wf = fil('bandpass', 420, .8, wind); loop(white, wf);
  /* these follow what you see */
  const mp = pan(out), mg = amp(0, mp), mr = amp(0, mp); loop(brown, fil('lowpass', 170, .6, mr)); loop(white, fil('bandpass', 1250, 1.4, mg)); const hum = ac.createOscillator(), hg = amp(0, mp); hum.type = 'triangle'; hum.frequency.value = 196; hum.connect(hg); hum.start();
  const cp = pan(out), cg = amp(0, cp), cr = amp(0, cp); loop(white, fil('bandpass', 780, .7, cg)); loop(brown, fil('lowpass', 260, .8, cr)); const rain = amp(0); loop(white, fil('highpass', 2400, .3, rain));
  const to = (p, v, t) => p.setTargetAtTime(v, ac.currentTime, t || .12); let n = 0, gullAt = ac.currentTime + 3, on = false, timer = 0;
  function gull(t){ const p = pan(out), g = amp(0, p); if(p.pan) p.pan.value = Math.random()*1.4 - .7; const o = ac.createOscillator(); o.type = 'sawtooth'; const f = fil('bandpass', 1900, 3, g); o.connect(f); const m = 2 + Math.floor(Math.random()*3); for(let i = 0; i < m; i++){ const a = t + i*.34; o.frequency.setValueAtTime(900, a); o.frequency.linearRampToValueAtTime(1420, a + .07); o.frequency.exponentialRampToValueAtTime(820, a + .27); g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(.045, a + .05); g.gain.linearRampToValueAtTime(0, a + .28) } o.start(t); o.stop(t + m*.34 + .1) }
  function work(){
    const t = ac.currentTime, s = world() || {metro:0, car:0, metroPan:0, carPan:0}, e = weather(); n++;
    if(n % 2) return; to(wind.gain, .045 + .03*Math.sin(t*.31) + .02*Math.sin(t*.83), .5); to(wf.frequency, 420 + 160*Math.sin(t*.27), .5);
    to(mr.gain, s.metro*.95); to(mg.gain, s.metro*(.045 + (Math.floor(t*4.6) % 4 < 2 ? .05 : 0)), .03); to(hg.gain, s.metro*.014); to(cg.gain, s.car*s.car*.34); to(cr.gain, s.car*.55); to(rain.gain, e.sky === 'rain' ? .055 : 0, .6); if(mp.pan) to(mp.pan, Math.max(-.9, Math.min(.9, s.metroPan))); if(cp.pan) to(cp.pan, s.carPan);
    if(t > gullAt){ if(!e.n || e.n < .6) gull(t + .05); gullAt = t + 9 + Math.random()*16 }
  }
  return {on(){ if(on) return; on = true; to(out.gain, .55, .5); timer = setInterval(work, 60); work() }, off(){ on = false; clearInterval(timer); to(out.gain, 0, .08); }, out};
};
