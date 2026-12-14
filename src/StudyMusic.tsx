import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Headphones, Play, Pause, X, Volume2, Waves, CloudRain, AudioWaveform, Piano } from "lucide-react";

type SoundMode = "pulse" | "rain" | "brown" | "keys";
const modes: { id: SoundMode; name: string; detail: string; icon: typeof Waves }[] = [
  { id: "pulse", name: "Focus pulse", detail: "Soft layered tones · 10 Hz beat", icon: AudioWaveform },
  { id: "rain", name: "Rain room", detail: "Gentle filtered rainfall", icon: CloudRain },
  { id: "brown", name: "Brown noise", detail: "Deep, steady background", icon: Waves },
  { id: "keys", name: "Soft keys", detail: "A slow original ambient melody", icon: Piano }
];

export default function StudyMusic() {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<SoundMode>("pulse");
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(65);
  const contextRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const nodesRef = useRef<AudioNode[]>([]);
  const timerRef = useRef<number | null>(null);
  const noteRef = useRef(0);

  function stopAudio() {
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    timerRef.current = null;
    nodesRef.current.forEach(node => {
      try { if ("stop" in node && typeof (node as AudioScheduledSourceNode).stop === "function") (node as AudioScheduledSourceNode).stop(); } catch { /* Already stopped. */ }
      try { node.disconnect(); } catch { /* Already disconnected. */ }
    });
    nodesRef.current = [];
    if (contextRef.current) {
      void contextRef.current.close();
      contextRef.current = null;
    }
    masterRef.current = null;
    setPlaying(false);
  }

  function startAudio(selected: SoundMode) {
    stopAudio();
    const AudioContextConstructor = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextConstructor) return;
    const ctx = new AudioContextConstructor();
    contextRef.current = ctx;
    const master = ctx.createGain();
    // The previous 0.22 ceiling made the default output extremely quiet on phones.
    // Keep headroom while allowing a useful, user-adjustable level up to 80%.
    master.gain.value = volume / 100 * 0.8;
    master.connect(ctx.destination);
    masterRef.current = master;
    const keep = (node: AudioNode) => { nodesRef.current.push(node); return node; };

    if (selected === "pulse") {
      [220, 230].forEach((frequency, index) => {
        const osc = keep(ctx.createOscillator()) as OscillatorNode;
        const gain = keep(ctx.createGain()) as GainNode;
        osc.type = "sine";
        osc.frequency.value = frequency;
        gain.gain.value = index === 0 ? 0.34 : 0.22;
        osc.connect(gain); gain.connect(master); osc.start();
      });
    } else if (selected === "rain" || selected === "brown") {
      const length = ctx.sampleRate * 3;
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let brown = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        brown = (brown + 0.02 * white) / 1.02;
        data[i] = selected === "brown" ? brown * 3.5 : white;
      }
      const source = keep(ctx.createBufferSource()) as AudioBufferSourceNode;
      source.buffer = buffer; source.loop = true;
      const filter = keep(ctx.createBiquadFilter()) as BiquadFilterNode;
      filter.type = selected === "brown" ? "lowpass" : "bandpass";
      filter.frequency.value = selected === "brown" ? 420 : 1150;
      filter.Q.value = selected === "rain" ? 0.55 : 0.7;
      const gain = keep(ctx.createGain()) as GainNode;
      gain.gain.value = selected === "rain" ? 0.48 : 0.75;
      source.connect(filter); filter.connect(gain); gain.connect(master); source.start();
    } else {
      const notes = [261.63, 329.63, 392, 329.63, 293.66, 349.23, 440, 349.23];
      const playNote = () => {
        const osc = ctx.createOscillator();
        const envelope = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = notes[noteRef.current % notes.length];
        envelope.gain.setValueAtTime(0.0001, ctx.currentTime);
        envelope.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.08);
        envelope.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.7);
        osc.connect(envelope); envelope.connect(master);
        osc.start(); osc.stop(ctx.currentTime + 1.8);
        noteRef.current++;
      };
      playNote();
      timerRef.current = window.setInterval(playNote, 1050);
    }
    setPlaying(true);
  }

  useEffect(() => {
    if (masterRef.current) masterRef.current.gain.setTargetAtTime(volume / 100 * 0.8, contextRef.current?.currentTime ?? 0, 0.08);
  }, [volume]);

  useEffect(() => () => stopAudio(), []);

  function chooseMode(next: SoundMode) {
    setMode(next);
    if (playing) startAudio(next);
  }

  const active = modes.find(item => item.id === mode)!;
  const Icon = active.icon;

  return <>
    <button className="studyMusicTrigger" type="button" aria-label="Open study soundscapes" onClick={() => setOpen(true)}><Headphones size={18}/><span>Audio</span></button>
    {open && createPortal(<div className="studyMusicBackdrop" onClick={() => setOpen(false)}>
      <section className={`studyMusicPanel sound-${mode}`} role="dialog" aria-modal="true" aria-label="Study soundscapes" onClick={event => event.stopPropagation()}>
        <div className="studyMusicTop"><span className="studyMusicEyebrow">JEE VAULT AUDIO LAB</span><button className="iconBtn" type="button" aria-label="Close study music" onClick={() => setOpen(false)}><X size={18}/></button></div>
        <div className="soundVisual" aria-hidden="true">
          <div className="soundOrb"><span/><i/><b/></div>
          {mode === "rain" && <div className="rainDrops">{Array.from({length: 18}, (_, i) => <i key={i} style={{left: `${(i * 37) % 100}%`, animationDelay: `${(i % 7) * -0.4}s`}}/>)}</div>}
          {mode === "keys" && <div className="keyGlow"/>}
          {mode === "brown" && <div className="noiseWaves"><i/><i/><i/></div>}
          {mode === "pulse" && <div className="pulseRings"><i/><i/><i/></div>}
        </div>
        <div className="studyMusicHeading"><span className="eyebrow">SET YOUR STUDY ATMOSPHERE</span><h2>Find your focus.</h2><p>Lightweight sounds generated on your device. Nothing is downloaded or saved.</p></div>
        <div className="soundModeGrid">
          {modes.map(item => { const ModeIcon = item.icon; return <button type="button" key={item.id} className={mode === item.id ? "soundModeCard active" : "soundModeCard"} onClick={() => chooseMode(item.id)}><ModeIcon size={19}/><b>{item.name}</b><small>{item.detail}</small></button>; })}
        </div>
        <div className="soundPlayer">
          <div className="soundNow"><span className={playing ? "soundLiveDot live" : "soundLiveDot"}/><div><b>{active.name}</b><small>{playing ? "Playing · device-generated audio" : "Ready when you are"}</small></div></div>
          <button className="soundPlayButton" type="button" onClick={() => playing ? stopAudio() : startAudio(mode)}>{playing ? <Pause size={20} fill="currentColor"/> : <Play size={20} fill="currentColor"/>}{playing ? "Pause" : "Play"}</button>
        </div>
        <label className="soundVolume"><Volume2 size={17}/><span>Volume</span><input type="range" min="0" max="100" value={volume} onChange={event => setVolume(Number(event.target.value))}/><b>{volume}%</b></label>
        <p className="soundFootnote">These are ambient sound options, not proven memory boosters. Keep the volume comfortable; use whichever sound helps you concentrate.</p>
      </section>
    </div>, document.body)}
  </>;
}
