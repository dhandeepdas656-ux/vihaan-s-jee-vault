import { useEffect, useRef, useState } from "react";
import { Bot, X, Mic, MicOff, Send, Volume2, VolumeX, MessageCircle, BookOpen, Square, Trash2 } from "lucide-react";
import { askBuddy, isBuddyApiConfigured, type BuddyHistoryMessage, type BuddyLanguage, type BuddyMode, type BuddyStyle } from "./buddyApi";

type Mood = "happy" | "thinking" | "celebrate" | "sleepy" | "sad" | "surprised" | "concerned" | "confident";
type Props = {
  mood: Mood;
  onMoodChange: (mood: Mood) => void;
  studyProgress?: string;
};
type ChatMessage = { id: string; role: "user" | "buddy"; text: string; mode: BuddyMode };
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

const STORAGE_KEY = "jee-vault-buddy-chat-v1";
const STYLE_KEY = "jee-vault-buddy-style-v1";
const LANGUAGE_KEY = "jee-vault-buddy-language-v1";

function loadMessages(): ChatMessage[] {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]") as ChatMessage[];
    return Array.isArray(value)
      ? value.filter(item => item && typeof item.text === "string" && (item.role === "user" || item.role === "buddy")).slice(-30)
      : [];
  } catch {
    return [];
  }
}

function localReply(text: string, language: BuddyLanguage, style: BuddyStyle): string {
  const value = text.toLowerCase();
  if (language === "hi") {
    if (/नमस्ते|हेलो|हाय|कैसे हो/.test(value)) return "नमस्ते! मैं Vault Buddy हूँ। आज किस बारे में बात करना चाहोगे?";
    if (/पढ़ाई|जेईई|चैप्टर|रिवीजन/.test(value)) return "चलो इसे छोटे और आसान steps में बाँटते हैं। कौन-सा topic समझना है?";
    if (/उदास|तनाव|थका|अकेला/.test(value)) return "यह समय मुश्किल लग सकता है। एक-एक कदम लेते हैं। क्या तुम बताना चाहोगे कि मन में क्या चल रहा है?";
    if (/धन्यवाद|शुक्रिया/.test(value)) return "तुम्हारा स्वागत है! लगातार छोटे कदम भी बड़ी प्रगति बनाते हैं।";
    return "मैं सुन रहा हूँ। अभी मेरा AI connection preview में है, लेकिन हम बातचीत जारी रख सकते हैं।";
  }
  if (/hello|hi|hey|how are you/.test(value)) return "Hey! I'm Vault Buddy. What would you like to talk about today?";
  if (/study|jee|chapter|revision|focus/.test(value)) return "Let's make this manageable. Tell me the chapter or topic, and we'll break it into small study steps.";
  if (/sad|stress|tired|lonely|upset/.test(value)) return "That sounds like a difficult moment. You don't have to solve everything at once. Want to tell me what's been on your mind?";
  if (/thank/.test(value)) return "You're welcome! One steady step at a time. ✨";
  const ending = style === "expressive" ? " I'm here to help you think it through. ✨" : style === "calm" ? " We can take it one step at a time." : "";
  return "I'm listening. The secure AI connection isn't active yet, so this is a local preview reply." + ending;
}

function chooseMood(userText: string, answer: string): Mood {
  const text = (userText + " " + answer).toLowerCase();
  if (/wow|surpris|unexpected|अरे वाह|हैरान/.test(text)) return "surprised";
  if (/stress|worried|difficult|hard time|upset|तनाव|परेशान/.test(text)) return "concerned";
  if (/completed|solved|excellent|you did it|great work|शानदार|पूरा कर/.test(text)) return "celebrate";
  if (/confident|you can do|believe|कर सकते हो/.test(text)) return "confident";
  if (/sad|lonely|tired|उदास|अकेला|थका/.test(text)) return "concerned";
  return "happy";
}

export default function RobotCompanion({ mood, onMoodChange, studyProgress = "" }: Props) {
  const [visible, setVisible] = useState(() => localStorage.getItem("jee-vault-robot-hidden-v2") !== "true");
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<BuddyMode>("personal");
  const [temporaryMood, setTemporaryMood] = useState<Mood | null>(null);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>(loadMessages);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [loading, setLoading] = useState(false);
  const [language, setLanguage] = useState<BuddyLanguage>(() => localStorage.getItem(LANGUAGE_KEY) === "hi" ? "hi" : "en");
  const [style, setStyle] = useState<BuddyStyle>(() => {
    const saved = localStorage.getItem(STYLE_KEY);
    return saved === "expressive" || saved === "calm" ? saved : "balanced";
  });
  const [includeProgress, setIncludeProgress] = useState(false);
  const aiConfigured = isBuddyApiConfigured();
  const recognition = useRef<SpeechRecognitionLike | null>(null);
  const activeMood = temporaryMood ?? mood;
  const SpeechRecognitionCtor = typeof window !== "undefined"
    ? ((window as SpeechWindow).SpeechRecognition || (window as SpeechWindow).webkitSpeechRecognition)
    : undefined;
  const visibleMessages = messages.filter(message => message.mode === mode);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-30)));
  }, [messages]);
  useEffect(() => { localStorage.setItem(LANGUAGE_KEY, language); }, [language]);
  useEffect(() => { localStorage.setItem(STYLE_KEY, style); }, [style]);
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
    setListening(false);
    setSpeaking(false);
  }
  function restore() {
    localStorage.removeItem("jee-vault-robot-hidden-v2");
    setVisible(true);
  }
  function stopSpeech() {
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  }
  function speak(text: string) {
    if (!voiceEnabled || !("speechSynthesis" in window)) return;
    stopSpeech();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = style === "calm" ? 0.92 : style === "expressive" ? 1.04 : 1;
    utterance.pitch = style === "expressive" ? 1.16 : 1.04;
    utterance.lang = language === "hi" ? "hi-IN" : "en-IN";
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }
  async function sendMessage(value = input) {
    const clean = value.trim();
    if (!clean || loading) return;
    setInput("");
    const previous = visibleMessages.slice(-8).map(item => ({
      role: item.role === "user" ? "user" : "model",
      text: item.text,
    })) as BuddyHistoryMessage[];
    const userMessage: ChatMessage = { id: `u-${Date.now()}`, role: "user", text: clean, mode };
    setMessages(current => [...current, userMessage].slice(-30));
    setLoading(true);
    setExpression("thinking");
    try {
      const answer = aiConfigured
        ? await askBuddy(clean, mode, language, style, previous, mode === "study" && includeProgress ? studyProgress : "")
        : mode === "study"
          ? language === "hi"
            ? "अभी secure AI tutor connection चालू नहीं है। Chat interface तैयार है, लेकिन मैं बिना जाँचे JEE का उत्तर नहीं बनाऊँगा।"
            : "The secure AI tutor isn't connected yet. The chat interface is ready, but I won't invent a JEE solution."
          : localReply(clean, language, style);
      const buddyMessage: ChatMessage = { id: `b-${Date.now()}`, role: "buddy" as const, text: answer, mode };
      setMessages(current => [...current, buddyMessage].slice(-30));
      setExpression(chooseMood(clean, answer));
      speak(answer);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Vault Buddy couldn't answer right now.";
      setMessages(current => [...current, { id: `e-${Date.now()}`, role: "buddy" as const, text: message, mode }].slice(-30));
      setExpression("concerned");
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
      setMessages(current => [...current, { id: `e-${Date.now()}`, role: "buddy" as const, text: language === "hi" ? "इस browser में voice input उपलब्ध नहीं है। आप message type कर सकते हैं।" : "Voice input isn't supported by this browser. Try a recent version of Chrome, or type your message.", mode }].slice(-30));
      setExpression("concerned");
      return;
    }
    const instance = new SpeechRecognitionCtor();
    instance.lang = language === "hi" ? "hi-IN" : "en-IN";
    instance.interimResults = false;
    instance.onresult = (event) => {
      const transcript = Array.from({ length: event.results.length }, (_, i) => event.results[i][0]?.transcript ?? "").join(" ");
      setInput(transcript);
      setListening(false);
      if (transcript.trim()) void sendMessage(transcript);
    };
    instance.onerror = () => {
      setListening(false);
      setMessages(current => [...current, { id: `e-${Date.now()}`, role: "buddy" as const, text: language === "hi" ? "आवाज़ साफ़ नहीं सुनाई दी। फिर कोशिश करें या message type करें।" : "I couldn't hear that clearly. Please try again or type your message.", mode }].slice(-30));
    };
    instance.onend = () => setListening(false);
    recognition.current = instance;
    try { instance.start(); setListening(true); }
    catch {
      setListening(false);
      setMessages(current => [...current, { id: `e-${Date.now()}`, role: "buddy" as const, text: "Microphone couldn't start. Check browser microphone permission.", mode }].slice(-30));
    }
  }
  function clearConversation() {
    if (!window.confirm("Clear Vault Buddy's saved conversations from this device?")) return;
    setMessages([]);
    stopSpeech();
  }

  if (!visible) return <button className="robotRestore" onClick={restore} aria-label="Show robot companion"><Bot size={17}/> Buddy</button>;

  return <aside className="robotCompanion" aria-label="JEE Vault robot companion">
    {open && <section className="buddyPanel" aria-label="Vault Buddy conversation">
      <header className="buddyPanelHeader">
        <div><b>Vault Buddy</b><small>{speaking ? "Speaking…" : listening ? "Listening…" : "Your JEE companion · Beta"}</small></div>
        <div className="buddyHeaderActions">
          <button onClick={clearConversation} aria-label="Clear saved conversation" title="Clear conversation"><Trash2 size={15}/></button>
          <button onClick={() => { setOpen(false); recognition.current?.stop(); setListening(false); stopSpeech(); }} aria-label="Close conversation"><X size={17}/></button>
        </div>
      </header>
      <div className="buddyModes">
        <button className={mode === "study" ? "active" : ""} onClick={() => { setMode("study"); setExpression("thinking"); }}><BookOpen size={14}/> Study</button>
        <button className={mode === "personal" ? "active" : ""} onClick={() => { setMode("personal"); setExpression("happy"); }}><MessageCircle size={14}/> Personal</button>
      </div>
      <div className="buddyPreferences">
        <div className="buddyPreferenceRow"><span>Language</span><div>
          <button className={language === "en" ? "active" : ""} onClick={() => setLanguage("en")}>English</button>
          <button className={language === "hi" ? "active" : ""} onClick={() => setLanguage("hi")}>हिन्दी</button>
        </div></div>
        <div className="buddyPreferenceRow"><span>Conversation style</span><div>
          <button className={style === "balanced" ? "active" : ""} onClick={() => setStyle("balanced")}>Balanced</button>
          <button className={style === "expressive" ? "active" : ""} onClick={() => setStyle("expressive")}>Expressive</button>
          <button className={style === "calm" ? "active" : ""} onClick={() => setStyle("calm")}>Calm</button>
        </div></div>
      </div>
      {mode === "study" && <label className="buddyProgressToggle">
        <input type="checkbox" checked={includeProgress} onChange={event => setIncludeProgress(event.target.checked)} disabled={!studyProgress}/>
        Include my chapter progress (no PDFs or notes)
      </label>}
      <div className="buddyReply" aria-live="polite">
        {visibleMessages.length === 0 && <p className="buddyWelcome">{language === "hi" ? "नमस्ते! मैं Vault Buddy हूँ। आज कैसे मदद करूँ?" : "Hi! I'm Vault Buddy. What would you like to work on today?"}</p>}
        {visibleMessages.map(message => <div key={message.id} className={`buddyMessage ${message.role === "user" ? "fromUser" : "fromBuddy"}`}>
          <span>{message.role === "user" ? (language === "hi" ? "आप" : "You") : "Buddy"}</span>
          <p>{message.text}</p>
        </div>)}
        {loading && <div className="buddyThinking">Buddy is thinking…</div>}
      </div>
      <form className="buddyComposer" onSubmit={event => { event.preventDefault(); void sendMessage(); }}>
        <input value={input} onChange={event => setInput(event.target.value)} placeholder={mode === "study" ? (language === "hi" ? "JEE का सवाल पूछें…" : "Ask about a JEE topic…") : (language === "hi" ? "Buddy से बात करें…" : "Talk to Buddy…")} aria-label="Message Vault Buddy"/>
        <button type="submit" aria-label="Send message" disabled={!input.trim() || loading}><Send size={16}/></button>
      </form>
      <div className="buddyVoiceControls">
        <button onClick={toggleMic} className={listening ? "active" : ""} aria-label={listening ? "Stop microphone" : "Start microphone"}>{listening ? <MicOff size={16}/> : <Mic size={16}/>} {listening ? "Stop" : "Talk"}</button>
        <button onClick={() => { setVoiceEnabled(value => !value); if (voiceEnabled) stopSpeech(); }} aria-label={voiceEnabled ? "Mute voice" : "Enable voice"}>{voiceEnabled ? <Volume2 size={16}/> : <VolumeX size={16}/>} {voiceEnabled ? "Voice on" : "Voice off"}</button>
        <button onClick={stopSpeech} disabled={!speaking} aria-label="Interrupt spoken reply"><Square size={14}/> Interrupt</button>
      </div>
      <p className="buddyDisclaimer">{aiConfigured
        ? "AI mode: the text you send and up to 8 recent messages from this mode are shared with Google through the configured service. If enabled, chapter names/statuses are also shared. Google’s free tier may use submitted content to improve products. Avoid sensitive personal details. Your PDFs and notes are never attached automatically."
        : "Local preview: chat history and style preferences stay on this device. Connect the secure AI service to enable real JEE tutoring. Your PDFs and notes are never sent automatically."} <button onClick={clearConversation}>Clear chat</button></p>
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
