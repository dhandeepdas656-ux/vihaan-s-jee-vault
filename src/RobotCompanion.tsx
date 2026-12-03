import { useEffect, useState } from "react";
import { Bot, X } from "lucide-react";

type Mood = "happy" | "thinking" | "celebrate" | "sleepy" | "sad";
type Props = { mood: Mood; onMoodChange: (mood: Mood) => void };

const messages: Record<Mood, string> = {
  happy: "Hey! Ready for a little progress? ✨",
  thinking: "Hmm… let's figure this out together.",
  celebrate: "YES! Another win for your JEE journey! 🎉",
  sleepy: "A tiny pause is okay. Recharge well!",
  sad: "A tough moment doesn't define your progress. Try one small step."
};

export default function RobotCompanion({ mood, onMoodChange }: Props) {
  const [visible, setVisible] = useState(() => localStorage.getItem("jee-vault-robot-hidden-v2") !== "true");
  const [bubble, setBubble] = useState(false);
  const [temporaryMood, setTemporaryMood] = useState<Mood | null>(null);
  const activeMood = temporaryMood ?? mood;

  useEffect(() => {
    if (!temporaryMood) return;
    const timer = window.setTimeout(() => setTemporaryMood(null), 2600);
    return () => window.clearTimeout(timer);
  }, [temporaryMood]);

  function hide() {
    localStorage.setItem("jee-vault-robot-hidden-v2", "true");
    setVisible(false);
    setBubble(false);
  }
  function restore() {
    localStorage.removeItem("jee-vault-robot-hidden-v2");
    setVisible(true);
  }

  if (!visible) return <button className="robotRestore" onClick={restore} aria-label="Show robot companion"><Bot size={17}/> Buddy</button>;

  return <aside className="robotCompanion" aria-label="JEE Vault robot companion">
    {bubble && <div className="robotBubble" role="status"><button className="robotBubbleClose" onClick={() => setBubble(false)} aria-label="Close message"><X size={13}/></button>{messages[activeMood]}</div>}
    <button className="robotDismiss" onClick={hide} aria-label="Hide robot companion" title="Hide buddy"><X size={13}/></button>
    <button className={`robotCharacter mood-${activeMood}`} onClick={() => {
      setBubble(value => !value);
      setTemporaryMood("happy");
      onMoodChange("happy");
    }} aria-label="Talk to your robot companion">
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
