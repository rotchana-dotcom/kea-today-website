/* The sound of the walk, made by the browser itself (no files, no cost). Bells climb on the in-breath and fall on the
   out-breath; night air, crickets and soft steps underneath. Kept above 250 Hz, or phone speakers only give a hum. */
window.KeaSound = function (ac) {
  var R = ac.sampleRate, out = ac.createDynamicsCompressor(), main = ac.createGain(), wet = ac.createGain(), rev = ac.createConvolver(), later = [], beat = 0;
  out.threshold.value = -14; out.ratio.value = 4; main.gain.value = .95; main.connect(out); out.connect(ac.destination);
  function noise(sec, fn) { var b = ac.createBuffer(2, R * sec, R); for (var c = 0; c < 2; c++) { var d = b.getChannelData(c), s = 0; for (var i = 0; i < d.length; i++) { s = s * .82 + (Math.random() * 2 - 1) * .18; d[i] = fn ? (Math.random() * 2 - 1) * fn(i / d.length) : s * 2.4; } } return b; }
  rev.buffer = noise(3, function (t) { return Math.pow(1 - t, 3.2); }); wet.gain.value = .42; wet.connect(rev); rev.connect(main);
  var air = ac.createBufferSource(), af = ac.createBiquadFilter(), ag = ac.createGain(); air.buffer = noise(6); air.loop = true; af.type = "bandpass"; af.Q.value = .7; af.frequency.value = 480; ag.gain.value = 0; air.connect(af); af.connect(ag); ag.connect(main);
  // one chord per breath: [pad notes], [bell notes, low to high]
  var C = [[[261.6, 329.6, 392], [392, 523.3, 659.3, 784, 1046.5]], [[261.6, 329.6, 440], [440, 523.3, 659.3, 880, 1046.5]], [[261.6, 349.2, 440], [349.2, 523.3, 698.5, 880, 1046.5]], [[293.7, 392, 493.9], [392, 587.3, 784, 987.8, 1174.7]], [[329.6, 440, 523.3], [440, 659.3, 880, 1046.5, 1318.5]], [[293.7, 349.2, 493.9], [392, 587.3, 698.5, 987.8, 1174.7]]];
  function bell(f, t, v, pan) {
    var g = ac.createGain(), p = ac.createStereoPanner ? ac.createStereoPanner() : null, os = [];
    [[1, 1, 2.6], [2.001, .32, 1.3], [3.01, .1, .6]].forEach(function (h) { var o = ac.createOscillator(), e = ac.createGain(); o.frequency.value = f * h[0]; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(v * h[1], t + .012); e.gain.exponentialRampToValueAtTime(.0001, t + h[2]); o.connect(e); e.connect(g); o.start(t); o.stop(t + h[2] + .05); os.push(o); });
    if (p) { p.pan.value = pan || 0; g.connect(p); p.connect(main); p.connect(wet); } else { g.connect(main); g.connect(wet); } later.push({ t: t, g: g });
  }
  function pad(notes, t, len, v) { notes.forEach(function (f, i) { [-3, 4].forEach(function (d) { var o = ac.createOscillator(), e = ac.createGain(); o.type = "sine"; o.frequency.value = f; o.detune.value = d + i; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(v, t + 2.2); e.gain.setValueAtTime(v, t + len - 3); e.gain.linearRampToValueAtTime(0, t + len); o.connect(e); e.connect(main); e.connect(wet); o.start(t); o.stop(t + len + .1); }); }); }
  function cricket(t, n, pan) { for (var i = 0; i < n; i++) { var o = ac.createOscillator(), e = ac.createGain(), a = t + i * .062; o.frequency.value = 4100 + pan * 300; e.gain.setValueAtTime(0, a); e.gain.linearRampToValueAtTime(.02, a + .012); e.gain.linearRampToValueAtTime(0, a + .042); o.connect(e); e.connect(main); o.start(a); o.stop(a + .05); } }
  var tap = noise(.09, function (t) { return Math.pow(1 - t, 5); });
  function step(t) { var s = ac.createBufferSource(), f = ac.createBiquadFilter(), e = ac.createGain(); s.buffer = tap; f.type = "bandpass"; f.frequency.value = 620 + Math.random() * 160; f.Q.value = 1.1; e.gain.value = .2; s.connect(f); f.connect(e); e.connect(main); s.start(t); }
  function breeze(t, f, v, k) { af.frequency.cancelScheduledValues(t); ag.gain.cancelScheduledValues(t); af.frequency.setTargetAtTime(f, t, k); ag.gain.setTargetAtTime(v, t, k); }
  function hush(t) { later.forEach(function (x) { if (x.t > t + .02) x.g.gain.setValueAtTime(0, t); }); later = []; }
  return {
    start: function (t) { air.start(t); breeze(t, 480, .05, 1.5); },
    night: function (t) { cricket(t, 3 + Math.floor(Math.random() * 3), Math.random() * 2 - 1); },
    inn: function (t) { var c = C[beat % C.length]; hush(t); breeze(t, 1250, .24, 1.3); pad(c[0], t, 7.5, .009); c[1].forEach(function (f, i) { bell(f, t + .05 + i * .78, .12 + i * .009, -.4 + i * .2); }); },
    out: function (t, walks) { var c = C[beat % C.length]; hush(t); breeze(t, 420, .06, 1.5); c[1].slice(0, 4).reverse().forEach(function (f, i) { bell(f, t + .1 + i * .85, .105 - i * .012, .3 - i * .2); }); if (walks) { beat++; for (var i = 0; i < 6; i++) step(t + .25 + i * .63); } },
    light: function (t) { hush(t); breeze(t, 500, .04, 2); pad([261.6, 329.6, 392, 523.3], t, 8, .014); [523.3, 659.3, 784, 1046.5, 1318.5, 1568, 2093].forEach(function (f, i) { bell(f, t + i * .17, .13 - i * .007, -.5 + i * .16); }); bell(523.3, t + 1.7, .14, 0); bell(784, t + 1.72, .11, .2); bell(1046.5, t + 1.75, .09, -.2); beat = 0; }
  };
};
