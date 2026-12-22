/* Street sound, made in the browser: wind, city, metro, cars, gulls, rain and a soft beat. Loaded when somebody turns sound on.
   YOUR OWN TRACK: put it in this folder and write its name here, for example 'beat.mp3'. It then replaces the beat below. */
const BEAT = '';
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
  /* the beat: 82 bpm, four chords, a little swing. Original, written for this page */
  const bus = amp(.55), dark = fil('lowpass', 4200, .3, bus), step = 60/82/4, C = [[52,59,62,66,67],[45,55,60,64,71],[50,57,61,66,69],[47,54,57,62,66]], hz = m => 440*Math.pow(2, (m - 69)/12); let pos = 0, next = 0;
  const tone = (f, t, len, v, type, dest) => { const o = ac.createOscillator(), g = amp(0, dest || dark); o.type = type || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0004, t + len); o.connect(g); o.start(t); o.stop(t + len + .02) };
  const hiss = (t, len, v, f, type) => { const s = ac.createBufferSource(), g = amp(0); s.buffer = white; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0004, t + len); g.disconnect(); g.connect(bus); s.connect(fil(type || 'highpass', f, .7, g)); s.start(t, Math.random()*2, len + .02) };
  function kick(t, v){ const o = ac.createOscillator(), g = amp(0, bus); o.frequency.setValueAtTime(118, t); o.frequency.exponentialRampToValueAtTime(44, t + .13); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0004, t + .32); o.connect(g); o.start(t); o.stop(t + .34) }
  function sixteenth(p, t0){
    const s = p % 16, bar = Math.floor(p/16), c = C[bar % 4], t = t0 + (s % 2 ? step*.22 : 0);
    if(s === 0) c.slice(1).forEach((m, i) => { tone(hz(m), t + i*.018, 2.6, .085); tone(hz(m)*2, t + i*.018, 1.1, .032); tone(hz(m)*4, t + i*.018, .4, .010) }); if(s === 10 && bar % 2) c.slice(2).forEach(m => tone(hz(m), t, .9, .055));
    if(s === 0 || s === 10 || (s === 7 && bar % 2)) kick(t, s ? .24 : .34); if(s === 4 || s === 12){ hiss(t, 0.17, .26, 1700, 'bandpass'); tone(186, t, .09, .07, 'triangle', bus) } if(s % 2 === 0 || (s === 15 && bar % 4 === 3)) hiss(t, .035, s % 4 === 2 ? .085 : .05, 7000);
    if(s === 0 || s === 7 || s === 10) tone(hz(c[0] - (c[0] > 49 ? 24 : 12)), t, s ? .34 : .62, .15, 'sine', bus);
    const mel = [[3,71],[6,74],[11,69],[38,76],[43,74],[46,71],[70,66],[75,69],[99,74],[107,71],[110,69]], k = mel.find(x => x[0] === p % 128); if(k) tone(hz(k[1] + 0), t, 1.0, .085, 'triangle');
  }
  let el = null; if(BEAT){ el = new Audio('player/' + BEAT); el.loop = true; ac.createMediaElementSource(el).connect(amp(.5)) }
  function work(){
    const t = ac.currentTime, s = world() || {metro:0, car:0, metroPan:0, carPan:0}, e = weather(); n++;
    if(!el) while(next < t + .25){ if(next < t) next = t + .06; sixteenth(pos++, next); next += step }
    if(n % 2) return; to(wind.gain, .045 + .03*Math.sin(t*.31) + .02*Math.sin(t*.83), .5); to(wf.frequency, 420 + 160*Math.sin(t*.27), .5);
    to(mr.gain, s.metro*.95); to(mg.gain, s.metro*(.045 + (Math.floor(t*4.6) % 4 < 2 ? .05 : 0)), .03); to(hg.gain, s.metro*.014); to(cg.gain, s.car*s.car*.34); to(cr.gain, s.car*.55); to(rain.gain, e.sky === 'rain' ? .055 : 0, .6); if(mp.pan) to(mp.pan, s.metroPan*.9); if(cp.pan) to(cp.pan, s.carPan);
    if(t > gullAt){ if(!e.n || e.n < .6) gull(t + .05); gullAt = t + 9 + Math.random()*16 }
  }
  return {on(){ if(on) return; on = true; next = 0; to(out.gain, .8, .5); if(el) el.play().catch(() => {}); timer = setInterval(work, 60); work() }, off(){ on = false; clearInterval(timer); to(out.gain, 0, .08); if(el) el.pause() }, sixteenth, out};
};
