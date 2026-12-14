import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Headphones, Play, Pause, X, Volume2, Waves, CloudRain, AudioWaveform, Piano } from "lucide-react";

type SoundMode = "pulse" | "rain" | "brown" | "keys";

type MozartTrack = { title: string; subtitle: string; url: string; source: string; license: string };
const mozartTracks: MozartTrack[] = [
  { title: "Piano Sonata K.545 — Andante", subtitle: "Gentle solo piano · 3:41", url: "https://commons.wikimedia.org/wiki/Special:Redirect/file/K545_andante.ogg", source: "https://commons.wikimedia.org/wiki/File:K545_andante.ogg", license: "Public domain recording" },
  { title: "Clarinet Concerto K.622 — Adagio", subtitle: "Warm clarinet and orchestra · 7:15", url: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Mozart_Clarinet_Concert_-_2._Adagio.ogg", source: "https://commons.wikimedia.org/wiki/File:Mozart_Clarinet_Concert_-_2._Adagio.ogg", license: "CC BY 2.5 — Markus Krumpöck" },
  { title: "Rondo alla Turca", subtitle: "Bright piano · 3:01", url: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Mozart-Marsz_turecki-%28Romuald_Greiss%29.ogg", source: "https://commons.wikimedia.org/wiki/File:Mozart-Marsz_turecki-(Romuald_Greiss).ogg", license: "Public domain recording" },
  { title: "Eine kleine Nachtmusik — Allegro", subtitle: "Light strings · 5:55", url: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Mozart_-_Eine_kleine_Nachtmusik_-_1._Allegro.ogg", source: "https://commons.wikimedia.org/wiki/File:Mozart_-_Eine_kleine_Nachtmusik_-_1._Allegro.ogg", license: "CC BY-SA 2.0 — Advent Chamber Orchestra" },
  { title: "Piano Concerto No. 21 — Andante excerpt", subtitle: "Calm piano and orchestra · 1:32 excerpt", url: "https://commons.wikimedia.org/wiki/Special:Redirect/file/W._A._Mozart_-_Andante_from_Piano_Concerto_K_467_b._1-23_fading.ogg", source: "https://commons.wikimedia.org/wiki/File:W._A._Mozart_-_Andante_from_Piano_Concerto_K_467_b._1-23_fading.ogg", license: "CC BY-SA 4.0 — Actormusicus; MuseScore General HQ soundfont" }
];

const modes: { id: SoundMode; name: string; detail: string; icon: typeof Waves }[] = [
  { id: "pulse", name: "Focus pulse", detail: "Soft layered tones · 10 Hz beat", icon: AudioWaveform },
  { id: "rain", name: "Rain room", detail: "Gentle filtered rainfall", icon: CloudRain },
  { id: "brown", name: "Brown noise", detail: "Deep, steady background", icon: Waves },
  { id: "keys", name: "Soft keys", detail: "A slow original ambient melody", icon: Piano }
];

export default function StudyMusic() {
  const [open, setOpen] = useState(false);
  const [audioTab, setAudioTab] = useState<"soundscapes" | "mozart">("soundscapes");
  const [trackIndex, setTrackIndex] = useState(0);
  const [trackPlaying, setTrackPlaying] = useState(false);
  const mozartAudioRef = useRef<HTMLAudioElement | null>(null);
  const mozartContextRef = useRef<AudioContext | null>(null);
  const mozartGainRef = useRef<GainNode | null>(null);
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
    if (mozartAudioRef.current) { mozartAudioRef.current.pause(); setTrackPlaying(false); }
    stopAudio();
    const AudioContextConstructor = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextConstructor) return;
    const ctx = new AudioContextConstructor();
    contextRef.current = ctx;
    const master = ctx.createGain();
    // Increase phone output while controlling peaks to reduce harsh clipping.
    master.gain.value = volume / 100 * 1.5;
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -10;
    limiter.knee.value = 8;
    limiter.ratio.value = 10;
    limiter.attack.value = 0.004;
    limiter.release.value = 0.18;
    master.connect(limiter);
    limiter.connect(ctx.destination);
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
    if (masterRef.current) masterRef.current.gain.setTargetAtTime(volume / 100 * 1.5, contextRef.current?.currentTime ?? 0, 0.08);
    if (mozartGainRef.current && mozartContextRef.current) {
      mozartGainRef.current.gain.setTargetAtTime(1 + volume / 100 * 0.8, mozartContextRef.current.currentTime, 0.08);
    }
    if (mozartAudioRef.current) mozartAudioRef.current.volume = 1;
  }, [volume]);

  useEffect(() => () => {
    stopAudio();
    mozartAudioRef.current?.pause();
    if (mozartContextRef.current) void mozartContextRef.current.close();
  }, []);

  function playMozart(index: number) {
    stopAudio();
    const audio = mozartAudioRef.current;
    if (!audio) return;
    const nextIndex = (index + mozartTracks.length) % mozartTracks.length;
    setTrackIndex(nextIndex);
    try {
      if (!mozartContextRef.current) {
        const AudioContextConstructor = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (AudioContextConstructor) {
          const ctx = new AudioContextConstructor();
          const source = ctx.createMediaElementSource(audio);
          const gain = ctx.createGain();
          const limiter = ctx.createDynamicsCompressor();
          limiter.threshold.value = -8;
          limiter.knee.value = 8;
          limiter.ratio.value = 10;
          limiter.attack.value = 0.004;
          limiter.release.value = 0.18;
          gain.gain.value = 1 + volume / 100 * 0.8;
          source.connect(gain);
          gain.connect(limiter);
          limiter.connect(ctx.destination);
          mozartContextRef.current = ctx;
          mozartGainRef.current = gain;
        }
      }
    } catch {
      // If Web Audio routing is unavailable, keep native audio playback.
      mozartGainRef.current = null;
    }
    audio.volume = 1;
    audio.src = mozartTracks[nextIndex].url;
    void (async () => {
      try {
        await mozartContextRef.current?.resume();
        await audio.play();
        setTrackPlaying(true);
      } catch {
        setTrackPlaying(false);
      }
    })();
  }

  function toggleMozart() {
    const audio = mozartAudioRef.current;
    if (!audio) return;
    if (trackPlaying) {
      audio.pause();
      setTrackPlaying(false);
    } else if (audio.src && audio.src === new URL(mozartTracks[trackIndex].url).href) {
      void (async () => {
        try {
          await mozartContextRef.current?.resume();
          await audio.play();
          setTrackPlaying(true);
        } catch {
          setTrackPlaying(false);
        }
      })();
    } else {
      playMozart(trackIndex);
    }
  }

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
        <div style={{display:"flex",gap:8,margin:"12px 0 18px"}}>
          <button type="button" onClick={() => setAudioTab("soundscapes")} aria-pressed={audioTab === "soundscapes"} style={{flex:1,padding:10,borderRadius:12,border:0,fontWeight:700,background:audioTab === "soundscapes" ? "var(--accent, #b9d9ff)" : "var(--surface, #eee)",color:"var(--text, #18212f)"}}>Soundscapes</button>
          <button type="button" onClick={() => setAudioTab("mozart")} aria-pressed={audioTab === "mozart"} style={{flex:1,padding:10,borderRadius:12,border:0,fontWeight:700,background:audioTab === "mozart" ? "var(--accent, #b9d9ff)" : "var(--surface, #eee)",color:"var(--text, #18212f)"}}>Mozart Focus</button>
        </div>
        {audioTab === "mozart" ? <div style={{display:"grid",gap:12}}>
          <div className="studyMusicHeading"><span className="eyebrow">FIVE CLASSICAL SELECTIONS</span><h2>Mozart Focus Collection</h2><p>Stream these recordings while online. Playback is not yet available offline.</p></div>
          <audio ref={mozartAudioRef} crossOrigin="anonymous" preload="none" onPlay={() => setTrackPlaying(true)} onPause={() => setTrackPlaying(false)} onEnded={() => playMozart((trackIndex + 1) % mozartTracks.length)} />
          {mozartTracks.map((track, index) => <div key={track.title} style={{display:"flex",alignItems:"center",gap:10,padding:12,borderRadius:14,background:index === trackIndex ? "var(--card, #eaf2fb)" : "var(--surface, #f4f5f7)",border:index === trackIndex ? "1px solid var(--accent, #8ab7e8)" : "1px solid transparent"}}>
            <button type="button" onClick={() => index === trackIndex && trackPlaying ? toggleMozart() : playMozart(index)} aria-label={(index === trackIndex && trackPlaying ? "Pause " : "Play ") + track.title} style={{border:0,borderRadius:99,width:38,height:38,flexShrink:0,background:"var(--accent, #b9d9ff)",color:"#142033",fontWeight:800}}>{index === trackIndex && trackPlaying ? "Ⅱ" : "▶"}</button>
            <div style={{minWidth:0,flex:1}}><b style={{display:"block",fontSize:13}}>{track.title}</b><small style={{display:"block",opacity:.72,marginTop:3}}>{track.subtitle}</small><small style={{display:"block",opacity:.65,marginTop:2}}>{track.license} · <a href={track.source} target="_blank" rel="noreferrer">Source & terms</a></small></div>
          </div>)}
          <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:18,padding:8}}>
            <button type="button" onClick={() => playMozart(trackIndex - 1)} aria-label="Previous track">⏮</button>
            <button type="button" onClick={toggleMozart} style={{padding:"11px 24px",border:0,borderRadius:99,background:"var(--accent, #b9d9ff)",fontWeight:800,color:"#142033"}}>{trackPlaying ? "Pause" : "Play"}</button>
            <button type="button" onClick={() => playMozart(trackIndex + 1)} aria-label="Next track">⏭</button>
          </div>
          <p className="soundFootnote">Music is for atmosphere, not a proven memory enhancer. Keep the volume comfortable. Audio streams from Wikimedia Commons and needs an internet connection.</p>
        </div> : <>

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
        
        <p className="soundFootnote">These are ambient sound options, not proven memory boosters. Keep the volume comfortable; use whichever sound helps you concentrate.</p>
        </>}
        <label className="soundVolume"><Volume2 size={17}/><span>Volume</span><input type="range" min="0" max="100" value={volume} onChange={event => setVolume(Number(event.target.value))}/><b>{volume}%</b></label>
      </section>
    </div>, document.body)}
  </>;
}
