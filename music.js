'use strict';
/* ============ MURDER INC. — chiptune music (synthesized live with Web Audio, original compositions) ============
 Track format: space-separated steps. A note like A4, C#5 or Bb3; chords joined with + (A3+C4+E4);
 '-' holds the previous note; '.' is a rest. Drums: k kick, s snare, h hat. Bars separated by | for readability. */

const SONGS = {
  title: { name: 'Omerta', step: 60 / 96 / 2, swing: 0, tracks: [
    { w: 'triangle', v: .11, gate: .95, vib: 5, n:
      'E5 - - - A4 B4 | C5 - B4 - A4 - | D5 - - - F5 E5 | D5 - - - - - | B4 - - - G#4 A4 | B4 - D5 - B4 - | C5 - - - B4 A4 | A4 - - - - - |' +
      'A5 - - - G5 F5 | E5 - F5 - A5 - | G5 - - - F5 E5 | D5 - - - - - | E5 - F5 - E5 D5 | C5 - B4 - G#4 - | A4 - - - - - | . . . . . .' },
    { w: 'square', v: .025, gate: .35, n:
      '. . A3+C4+E4 . A3+C4+E4 . | . . A3+C4+E4 . A3+C4+E4 . | . . D4+F4+A4 . D4+F4+A4 . | . . D4+F4+A4 . D4+F4+A4 . | . . D4+E4+G#4 . D4+E4+G#4 . | . . D4+E4+G#4 . D4+E4+G#4 . | . . A3+C4+E4 . A3+C4+E4 . | . . A3+C4+E4 . A3+C4+E4 . |' +
      '. . F3+A3+C4 . F3+A3+C4 . | . . F3+A3+C4 . F3+A3+C4 . | . . D4+F4+A4 . D4+F4+A4 . | . . D4+F4+A4 . D4+F4+A4 . | . . D4+F4+G#4 . D4+F4+G#4 . | . . D4+E4+G#4 . D4+E4+G#4 . | . . A3+C4+E4 . A3+C4+E4 . | . . A3+C4+E4 . E3+G#3+B3 .' },
    { w: 'triangle', v: .16, gate: .8, n:
      'A2 - . . . . | A2 - . . . . | D2 - . . . . | D2 - . . . . | E2 - . . . . | E2 - . . . . | A2 - . . . . | A2 - . . E2 . |' +
      'F2 - . . . . | F2 - . . . . | D2 - . . . . | D2 - . . . . | E2 - . . . . | E2 - . . . . | A2 - . . . . | A2 - . . E2 .' }
  ]},
  map: { name: 'Night on the Docks', step: 60 / 112 / 2, swing: .64, tracks: [
    { w: 'square', v: .04, gate: .8, vib: 4, n:
      'A4 - . F4 A4 - C5 - | B4 - . . G4 F4 D4 - | E4 - - - . . G4 A4 | C#5 - - - . E5 D5 C#5 | D5 - . A4 F4 - D4 - | F4 - Ab4 - D5 - C5 Bb4 | A4 - G4 - C#4 - E4 G4 | F4 - - - D4 - . . |' +
      'D5 - F5 - A5 - G5 F5 | F5 - D5 - B4 - G4 - | E5 - - - G5 - E5 C5 | E5 - C#5 - A4 - . . | D5 F5 A5 - . A5 G5 F5 | Ab5 - - - F5 - D5 - | C#5 - E5 - G5 - E5 C#5 | D5 - - - - - . .' },
    { w: 'triangle', v: .17, gate: .85, n:
      'D3 . F3 . A3 . C4 . | G2 . B2 . D3 . B2 . | C3 . E3 . G3 . G#3 . | A2 . C#3 . E3 . C#3 . | D3 . F3 . A3 . F3 . | Bb2 . D3 . F3 . Ab3 . | A2 . E3 . G3 . C#3 . | D3 . A2 . D3 . C#3 .' },
    { w: 'square', v: .018, gate: .25, n:
      '. . . F4+A4+C5 . . . F4+A4+C5 | . . . F4+B4+D5 . . . F4+B4+D5 | . . . E4+G4+B4 . . . E4+G4+B4 | . . . E4+G4+C#5 . . . E4+G4+C#5 | . . . F4+A4+C5 . . . F4+A4+C5 | . . . Ab4+D5+F5 . . . Ab4+D5+F5 | . . . G4+C#5+E5 . . . G4+C#5+E5 | . . . F4+A4+D5 . . . .' },
    { drums: 1, v: .5, n: 'k . h h s . h h' }
  ]},
  combat: { name: 'Tommy Gun Tarantella', step: .13, swing: 0, tracks: [
    { w: 'square', v: .045, gate: .7, n:
      'B4 E5 G5 B5 G5 E5 | F#5 G5 F#5 E5 D#5 E5 | F#5 A5 F#5 D#5 B4 D#5 | E5 - - B4 - - | C5 E5 A5 C6 A5 E5 | B5 G5 E5 G5 B4 E5 | D#5 F#5 A5 F#5 D#5 B4 | E5 - G4 E4 - - |' +
      'E5 . E5 G5 . B5 | A5 . G5 F#5 . E5 | D#5 . F#5 B5 . A5 | G5 F#5 E5 D#5 E5 - | A5 . C6 B5 . A5 | G5 . B5 E5 . G5 | F#5 D#5 B4 D#5 F#5 A5 | E5 - - - . .' },
    { w: 'triangle', v: .17, gate: .6, n:
      'E2 . . B2 . . | E2 . . B2 . . | B1 . . F#2 . . | E2 . . B2 . . | A2 . . E2 . . | E2 . . B2 . . | B1 . . F#2 . . | E2 . . B1 . .' },
    { w: 'square', v: .022, gate: .3, n:
      '. E4+G4 E4+G4 . E4+G4 E4+G4 | . E4+G4 E4+G4 . E4+G4 E4+G4 | . D#4+A4 D#4+A4 . D#4+A4 D#4+A4 | . E4+G4 E4+G4 . E4+G4 E4+G4 | . C4+E4 C4+E4 . C4+E4 C4+E4 | . E4+G4 E4+G4 . E4+G4 E4+G4 | . D#4+A4 D#4+A4 . D#4+A4 D#4+A4 | . E4+G4 E4+G4 . . .' },
    { drums: 1, v: .55, n: 'k . h s . h | k . h s . h | k . h s . h | k . h s s s' }
  ]},
  boss: { name: 'The Big Boss', step: 60 / 132 / 4, swing: 0, tracks: [
    { w: 'sawtooth', v: .03, gate: .9, vib: 6, n:
      'C5 - - - G4 - - - Ab4 - - - G4 - F4 - | Eb4 - - - Db4 - - - C4 - - - - - - - | C5 - - - Eb5 - - - G5 - - - F5 - Eb5 - | Db5 - - - C5 - - - B4 - - - - - . . |' +
      'G5 . G5 . Ab5 - G5 - F5 . F5 . Eb5 - D5 - | Eb5 - - - Db5 - - - C5 - - - B4 - - - | C5 . Eb5 . G5 . C6 - - - B5 - Ab5 - G5 - | Db5 - - - C5 - - - - - - - . . . .' },
    { w: 'square', v: .07, gate: .55, n:
      'C2 . C2 . C2 . C3 . C2 . C2 . Db2 . C2 . | Ab1 . Ab1 . Ab1 . Ab2 . G1 . G1 . G2 . Db2 .' },
    { w: 'triangle', v: .06, gate: 1, n:
      'C4+Eb4+G4 - - - - - - - - - - - - - - - | Ab3+C4+Eb4 - - - - - - - G3+B3+D4 - - - - - - -' },
    { drums: 1, v: .6, n: 'k . h . s . h . k . k . s . h h | k . h . s . h . k . k . s s s s' }
  ]}
};

const MUSIC = (() => {
  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const hz = n => { const m = /^([A-G])([#b]?)(\d)$/.exec(n); if (!m) return 0;
    const midi = 12 * (+m[3] + 1) + SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
    return 440 * Math.pow(2, (midi - 69) / 12); };
  const parsed = {};
  for (const [k, s] of Object.entries(SONGS)) parsed[k] = s.tracks.map(t => t.n.replace(/\|/g, ' ').trim().split(/\s+/));
  let ac = null, out = null, noise = null, timer = null, cur = null, want = null, step = 0, nextT = 0;
  function ctx() {
    if (ac) return ac;
    ac = (typeof getAC === 'function') ? getAC() : new (window.AudioContext || window.webkitAudioContext)();
    out = ac.createGain(); out.gain.value = .55; out.connect(ac.destination);
    const len = ac.sampleRate * .3; noise = ac.createBuffer(1, len, ac.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return ac;
  }
  function tone(f, t, dur, w, v, vib) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = w; o.frequency.setValueAtTime(f, t);
    if (vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = vib; lg.gain.value = f * .006; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur + .05); }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .01);
    g.gain.setValueAtTime(v, t + Math.max(.01, dur - .04)); g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .02);
  }
  function drum(kind, t, v) {
    if (kind === 'k') {
      const o = ac.createOscillator(), g = ac.createGain();
      o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(40, t + .12);
      g.gain.setValueAtTime(v * .5, t); g.gain.exponentialRampToValueAtTime(.001, t + .15);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + .16); return;
    }
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noise; f.type = kind === 'h' ? 'highpass' : 'bandpass'; f.frequency.value = kind === 'h' ? 7000 : 1800;
    const len = kind === 'h' ? .04 : .12;
    g.gain.setValueAtTime(v * (kind === 'h' ? .12 : .3), t); g.gain.exponentialRampToValueAtTime(.001, t + len);
    s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + len + .01);
  }
  function schedule() {
    if (!cur || !ac) return;
    const S = SONGS[cur], P = parsed[cur];
    while (nextT < ac.currentTime + .15) {
      const sw = S.swing && step % 2 === 1 ? S.step * (S.swing - .5) * 2 : 0;
      S.tracks.forEach((tr, ti) => {
        const seq = P[ti], tok = seq[step % seq.length];
        if (tok === '.' || tok === '-') return;
        if (tr.drums) { drum(tok, nextT + sw, tr.v); return; }
        let hold = 1; while (seq[(step + hold) % seq.length] === '-' && hold < seq.length) hold++;
        const dur = Math.max(.05, hold * S.step * (tr.gate || .9));
        tok.split('+').forEach(n => { const f = hz(n); if (f) tone(f, nextT + sw, dur, tr.w, tr.v, tr.vib); });
      });
      nextT += S.step; step++;
    }
  }
  function start(name) {
    cur = name; step = 0;
    if (!ac) return;
    out.gain.cancelScheduledValues(ac.currentTime);
    out.gain.setValueAtTime(0, ac.currentTime); out.gain.linearRampToValueAtTime(.55, ac.currentTime + .4);
    nextT = ac.currentTime + .08;
    if (!timer) timer = setInterval(schedule, 40);
  }
  function stop() { cur = null; if (timer) { clearInterval(timer); timer = null; } }
  return {
    want(name) { want = name; if (!META.music) { if (cur) stop(); return; } if (ac && name !== cur) start(name); },
    unlock() { if (!META.music) return; try { ctx(); if (ac.state === 'suspended') ac.resume(); if (want && cur !== want) start(want); } catch (e) { } },
    toggle(on) { if (!on) stop(); else this.unlock(); },
    pause(p) { if (!ac) return; try { p ? ac.suspend() : ac.resume(); } catch (e) { } },
    get playing() { return cur; }
  };
})();
