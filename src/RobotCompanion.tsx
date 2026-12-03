import { useEffect, useRef, useState } from "react";
import { Bot, X, Mic, MicOff, Send, Volume2, VolumeX, MessageCircle, BookOpen } from "lucide-react";
import { askBuddy, isBuddyApiConfigured } from "./buddyApi";

type Mood = "happy" | "thinking" | "celebrate" | "sleepy" | "sad";
type Props = { mood: Mood; onMoodChange: (mood: Mood) => void };
type SpeechResult = { [index: number]: { transcript: string }; length: number };
type SpeechEvent = { results: SpeechResult[] };
type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  onresult: ((event: SpeechEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};
type SpeechWindow = Window & {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
};

const messages: Record<Mood, string> = {
  happy: "Hey! Ready for a little progress? ✨",
  thinking: "Hmm… let's figure this out together.",
  celebrate: "YES! Another win for your JEE journey! 🎉",
  sleepy: "A tiny pause is okay. Recharge well!",
  sad: "A tough moment doesn't define your progress. Try one small step."
};

function localReply(text: string) {
  const value = text.toLowerCase();
  if (/hello|hi|hey|how are you/.test(value)) return "Hey! I'm Vault Buddy. I'm glad you're here. What would you like to talk about?";
  if (/study|jee|chapter|revision|focus/.test(value)) return "Let's make this manageable. Tell me the chapter or topic, and we can break it into small study steps. My full JEE AI brain is still being built, so I won't pretend to know an answer I haven't checked.";
  if (/sad|stress|tired|lonely|upset/.test(value)) return "That sounds like a difficult moment. You don't have to solve everything at once. Want to tell me what's been on your mind?";
  if (/thank/.test(value)) return "You're welcome! One steady step at a time. ✨";
  return "I'm listening. This first version supports basic conversation controls; the secure AI tutor connection is a separate development phase.";
}

export default function RobotCompanion({ mood, onMoodChange }: Props) {
  const [visible, setVisible] = useState(() => localStorage.getItem("jee-vault-robot-hidden-v2") !== "true");
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"study" | "personal">("personal");
  const [temporaryMood, setTemporaryMood] = useState<Mood | null>(null);
  const [input, setInput] = useState("");
  const [reply, setReply] = useState("Hi! I'm Vault Buddy. Personal talking mode is ready for a first test. The full AI connection is coming in a later phase.");
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [loading, setLoading] = useState(false);
  const aiConfigured = isBuddyApiConfigured();
  const recognition = useRef<SpeechRecognitionLike | null>(null);
  const activeMood = temporaryMood ?? mood;
  const SpeechRecognitionCtor = typeof window !== "undefined"
    ? ((window as SpeechWindow).SpeechRecognition || (window as SpeechWindow).webkitSpeechRecognition)
    : undefined;

  useEffect(() => {
    if (!temporaryMood) return;
    const timer = window.setTimeout(() => setTemporaryMood(null), 2600);
    return () => window.clearTimeout(timer);
  }, [temporaryMood]);

  useEffect(() => () => {
    recognition.current?.stop();
    window.speechSynthesis?.cancel();
  }, []);

  function setExpression(next: Mood) {
    setTemporaryMood(next);
    onMoodChange(next);
  }

  function hide() {
    localStorage.setItem("jee-vault-robot-hidden-v2", "true");
    setVisible(false);
    setOpen(false);
    recognition.current?.stop();
    window.speechSynthesis?.cancel();
  }
  function restore() {
    localStorage.removeItem("jee-vault-robot-hidden-v2");
    setVisible(true);
  }
  function speak(text: string) {
    if (!voiceEnabled || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1;
    utterance.pitch = 1.08;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }
  async function sendMessage(value = input) {
    const clean = value.trim();
    if (!clean || loading) return;
    setInput("");
    setLoading(true);
    setExpression("thinking");
    try {
      const answer = aiConfigured
        ? await askBuddy(clean, mode)
        : mode === "study"
          ? "The secure AI tutor is not connected yet. The chat interface is ready, but I won't invent a JEE solution."
          : localReply(clean);
      setReply(answer);
      setExpression(/glad|welcome|steady|great/.test(answer.toLowerCase()) ? "happy" : "thinking");
      speak(answer);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Vault Buddy couldn't answer right now.";
      setReply(message);
      setExpression("sad");
    } finally {
      setLoading(false);
    }
  }
  function toggleMic() {
    if (listening) {
      recognition.current?.stop();
      setListening(false);
      return;
    }
    if (!SpeechRecognitionCtor) {
      setReply("Voice input isn't supported by this browser. Try a recent version of Chrome, or type your message.");
      setExpression("sad");
      return;
    }
    const instance = new SpeechRecognitionCtor();
    instance.lang = "en-IN";
    instance.interimResults = false;
    instance.onresult = (event) => {
      const transcript = Array.from({ length: event.results.length }, (_, i) => event.results[i][0]?.transcript ?? "").join(" ");
      setInput(transcript);
      setListening(false);
      if (transcript.trim()) sendMessage(transcript);
    };
    instance.onerror = () => { setListening(false); setReply("I couldn't hear that clearly. Please try again or type your message."); };
    instance.onend = () => setListening(false);
    recognition.current = instance;
    try { instance.start(); setListening(true); }
    catch { setListening(false); setReply("Microphone couldn't start. Check browser microphone permission."); }
  }

  if (!visible) return <button className="robotRestore" onClick={restore} aria-label="Show robot companion"><Bot size={17}/> Buddy</button>;

  return <aside className="robotCompanion" aria-label="JEE Vault robot companion">
    {open && <section className="buddyPanel" aria-label="Vault Buddy conversation">
      <header className="buddyPanelHeader">
        <div><b>Vault Buddy</b><small>{speaking ? "Speaking…" : listening ? "Listening…" : "Personal companion · Beta"}</small></div>
        <button onClick={() => { setOpen(false); recognition.current?.stop(); setListening(false); window.speechSynthesis?.cancel(); }} aria-label="Close conversation"><X size={17}/></button>
      </header>
      <div className="buddyModes">
        <button className={mode === "study" ? "active" : ""} onClick={() => { setMode("study"); setExpression("thinking"); }}><BookOpen size={14}/> Study</button>
        <button className={mode === "personal" ? "active" : ""} onClick={() => { setMode("personal"); setExpression("happy"); }}><MessageCircle size={14}/> Personal</button>
      </div>
      <div className="buddyReply" aria-live="polite">{loading ? "Buddy is thinking…" : reply}</div>
      <form className="buddyComposer" onSubmit={event => { event.preventDefault(); sendMessage(); }}>
        <input value={input} onChange={event => setInput(event.target.value)} placeholder={mode === "study" ? "Ask about a JEE topic…" : "Talk to Buddy…"} aria-label="Message Vault Buddy"/>
        <button type="submit" aria-label="Send message" disabled={!input.trim() || loading}><Send size={16}/></button>
      </form>
      <div className="buddyVoiceControls">
        <button onClick={toggleMic} className={listening ? "active" : ""} aria-label={listening ? "Stop microphone" : "Start microphone"}>{listening ? <MicOff size={16}/> : <Mic size={16}/>} {listening ? "Stop" : "Talk"}</button>
        <button onClick={() => { setVoiceEnabled(value => !value); if (voiceEnabled) window.speechSynthesis?.cancel(); }} aria-label={voiceEnabled ? "Mute voice" : "Enable voice"}>{voiceEnabled ? <Volume2 size={16}/> : <VolumeX size={16}/>} {voiceEnabled ? "Voice on" : "Voice off"}</button>
      </div>
      <p className="buddyDisclaimer">{aiConfigured ? "AI replies are powered by Gemini. Messages you send are shared with Google; avoid passwords, private documents, and sensitive personal details. Your PDFs are not sent automatically." : "Preview mode: personal replies are local. Connect the secure AI service to enable real JEE tutoring. Your PDFs are never sent automatically."}</p>
    </section>}
    <button className="robotDismiss" onClick={hide} aria-label="Hide robot companion" title="Hide buddy"><X size={13}/></button>
    <button className={`robotCharacter mood-${activeMood} ${speaking ? "is-speaking" : ""} ${listening ? "is-listening" : ""}`} onClick={() => setOpen(value => !value)} aria-label="Open Vault Buddy talking mode" aria-expanded={open}>
      <span className="robot-aura"/>
      <span className="robot-antenna"><i/></span>
      <span className="robot-ear left"/>
      <span className="robot-ear right"/>
      <span className="robot-head">
        <span className="robot-eyes"><i/><i/></span>
        <span className="robot-mouth"/>
        <span className="robot-cheek left"/>
        <span className="robot-cheek right"/>
      </span>
      <span className="robot-neck"/>
      <span className="robot-body"><i className="robot-core"/></span>
      <span className="robot-arm left"/>
      <span className="robot-arm right"/>
      <span className="robot-shadow"/>
    </button>
    <span className="robotCaption">VAULT BUDDY</span>
  </aside>;
}
