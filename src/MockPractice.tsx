import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Circle, Clock3, Flag, RotateCcw, Send, Trophy, Atom } from "lucide-react";
import PhysicsQuestionBank from "./PhysicsQuestionBank";

type Subject = "Physics" | "Chemistry" | "Mathematics";
type Question = {
  id: number;
  subject: Subject;
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
};

const questions: Question[] = [
  { id: 1, subject: "Physics", prompt: "A body starts from rest and moves with a constant acceleration of 2 m/s². What is its speed after 5 seconds?", options: ["5 m/s", "10 m/s", "12 m/s", "20 m/s"], answer: 1, explanation: "Use v = u + at. With u = 0, a = 2 m/s² and t = 5 s, v = 10 m/s." },
  { id: 2, subject: "Physics", prompt: "Two resistors of 2 Ω and 4 Ω are connected in series across a 12 V battery. The current is:", options: ["1 A", "2 A", "3 A", "6 A"], answer: 1, explanation: "In series, R = 2 + 4 = 6 Ω. Ohm's law gives I = V/R = 12/6 = 2 A." },
  { id: 3, subject: "Physics", prompt: "A constant force of 10 N moves an object 3 m in the direction of the force. Work done is:", options: ["3 J", "10 J", "13 J", "30 J"], answer: 3, explanation: "W = Fs cos θ. Here θ = 0°, so W = 10 × 3 = 30 J." },
  { id: 4, subject: "Chemistry", prompt: "How many moles are present in 18 g of water? (Molar mass = 18 g mol⁻¹)", options: ["0.5 mol", "1 mol", "2 mol", "18 mol"], answer: 1, explanation: "Number of moles = given mass / molar mass = 18/18 = 1 mol." },
  { id: 5, subject: "Chemistry", prompt: "The pH of a 1 × 10⁻³ M strong monoprotic acid (assuming complete dissociation) is:", options: ["1", "2", "3", "11"], answer: 2, explanation: "[H⁺] = 10⁻³ M, so pH = −log₁₀[H⁺] = 3." },
  { id: 6, subject: "Chemistry", prompt: "The oxidation number of Mn in KMnO₄ is:", options: ["+2", "+4", "+6", "+7"], answer: 3, explanation: "K is +1 and four O atoms total −8. Therefore Mn + 1 − 8 = 0, so Mn = +7." },
  { id: 7, subject: "Mathematics", prompt: "If f(x) = x³, then f′(2) equals:", options: ["6", "8", "12", "16"], answer: 2, explanation: "f′(x) = 3x². At x = 2, f′(2) = 3 × 4 = 12." },
  { id: 8, subject: "Mathematics", prompt: "The sum of the roots of x² − 5x + 6 = 0 is:", options: ["−6", "−5", "5", "6"], answer: 2, explanation: "For ax² + bx + c = 0, sum of roots = −b/a = −(−5)/1 = 5." },
  { id: 9, subject: "Mathematics", prompt: "Evaluate ∫₀² x dx.", options: ["1", "2", "3", "4"], answer: 1, explanation: "The antiderivative is x²/2. Evaluating from 0 to 2 gives 4/2 − 0 = 2." }
];

type Attempt = { date: string; score: number; correct: number; incorrect: number; unattempted: number };

const STORAGE_KEY = "jee-vault-mock-attempts-v1";
const DURATION_SECONDS = 27 * 60;

export default function MockPractice() {
  const [practiceMode, setPracticeMode] = useState<"mock" | "physics">("mock");
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [marked, setMarked] = useState<number[]>([]);
  const [seconds, setSeconds] = useState(DURATION_SECONDS);
  const [running, setRunning] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [review, setReview] = useState(false);
  const [attempts, setAttempts] = useState<Attempt[]>(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]") as Attempt[]; } catch { return []; }
  });

  useEffect(() => {
    if (!running || submitted || seconds <= 0) return;
    const timer = window.setInterval(() => setSeconds(value => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [running, submitted, seconds]);

  useEffect(() => {
    if (seconds === 0 && !submitted) finishTest();
  }, [seconds, submitted]);

  const current = questions[index];
  const correct = questions.filter(question => answers[question.id] === question.answer).length;
  const incorrect = questions.filter(question => answers[question.id] !== undefined && answers[question.id] !== question.answer).length;
  const unattempted = questions.length - correct - incorrect;
  const score = correct * 4 - incorrect;
  const subjectStats = useMemo(() => (["Physics", "Chemistry", "Mathematics"] as Subject[]).map(subject => ({
    subject,
    total: questions.filter(question => question.subject === subject).length,
    right: questions.filter(question => question.subject === subject && answers[question.id] === question.answer).length
  })), [answers]);

  function finishTest() {
    if (submitted) return;
    setRunning(false);
    setSubmitted(true);
    const result = { date: new Date().toISOString(), score, correct, incorrect, unattempted };
    setAttempts(previous => {
      const next = [result, ...previous].slice(0, 10);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }

  function startOver() {
    setIndex(0);
    setAnswers({});
    setMarked([]);
    setSeconds(DURATION_SECONDS);
    setRunning(false);
    setSubmitted(false);
    setReview(false);
  }

  function toggleMarked() {
    setMarked(previous => previous.includes(current.id) ? previous.filter(id => id !== current.id) : [...previous, current.id]);
  }

  function formatTime(value: number) {
    return [Math.floor(value / 60), value % 60].map(part => String(part).padStart(2, "0")).join(":");
  }

  if (practiceMode === "physics") return <section className="mockPractice"><button className="secondary" onClick={() => setPracticeMode("mock")}><ArrowLeft size={16}/> Back to Mock Test</button><PhysicsQuestionBank/></section>;

  if (submitted) return <section className="mockPractice">
    <div className="mockHeader"><span className="eyebrow">PRACTICE TEST COMPLETE</span><h2>Your performance</h2><p>This is an original starter practice set, not an official JEE Main paper.</p><button className="secondary" onClick={() => setPracticeMode("physics")}><Atom size={16}/> Open Physics topic practice</button></div>
    <div className="mockScoreCard"><Trophy size={26}/><strong>{score} / 36</strong><span>Score · +4 correct · −1 incorrect · 0 unattempted</span></div>
    <div className="mockResultGrid">
      <div><b>{correct}</b><span>Correct</span></div><div><b>{incorrect}</b><span>Incorrect</span></div><div><b>{unattempted}</b><span>Skipped</span></div>
    </div>
    <div className="mockSectionTitle"><h3>Subject-wise accuracy</h3></div>
    {subjectStats.map(item => <div className="mockSubjectResult" key={item.subject}><span>{item.subject}</span><b>{item.right}/{item.total}</b><div><i style={{ width: `${item.right / item.total * 100}%` }}/></div></div>)}
    <div className="mockActions"><button className="primary" onClick={() => setReview(true)}>Review answers</button><button className="secondary" onClick={startOver}><RotateCcw size={16}/> Try again</button></div>
    {review && <div className="mockReviewList">{questions.map(question => <article key={question.id} className="mockReviewItem"><b>Q{question.id} · {question.subject}</b><p>{question.prompt}</p><span className={answers[question.id] === question.answer ? "right" : "wrong"}>{answers[question.id] === undefined ? "Not attempted" : answers[question.id] === question.answer ? "Correct" : `Your answer: ${question.options[answers[question.id]]}`}</span><p className="mockExplanation">Correct answer: {question.options[question.answer]}. {question.explanation}</p></article>)}</div>}
    <div className="mockSectionTitle"><h3>Recent attempts</h3></div>
    {attempts.length === 0 ? <p className="mockMuted">Your saved attempts will appear here.</p> : attempts.map((attempt, i) => <div className="mockAttempt" key={attempt.date}><span>{i === 0 ? "Latest" : new Date(attempt.date).toLocaleDateString()}</span><b>{attempt.score}/36</b><small>{attempt.correct} correct · {attempt.incorrect} incorrect · {attempt.unattempted} skipped</small></div>)}
  </section>;

  return <section className="mockPractice">
    <div className="mockHeader"><span className="eyebrow">VAULT PRACTICE ENGINE</span><h2>Starter mock test</h2><p>9 original practice questions · 3 per subject · 27 minutes · +4/−1 marking</p><button className="secondary" onClick={() => setPracticeMode("physics")}><Atom size={16}/> Physics topic practice · trend-ranked question bank</button></div>
    <div className="mockExamBar"><span><Clock3 size={16}/> {formatTime(seconds)}</span><button onClick={() => setRunning(value => !value)}>{running ? "Pause" : "Start timer"}</button><span>{Object.keys(answers).length}/9 answered</span></div>
    <div className="mockQuestionPalette">{questions.map((question, i) => <button key={question.id} onClick={() => setIndex(i)} className={`${index === i ? "current" : ""} ${answers[question.id] !== undefined ? "answered" : ""} ${marked.includes(question.id) ? "marked" : ""}`} aria-label={`Question ${i + 1}`}>{i + 1}</button>)}</div>
    <article className="mockQuestionCard">
      <div className="mockQuestionMeta"><span>QUESTION {index + 1} OF 9</span><b>{current.subject}</b></div>
      <h3>{current.prompt}</h3>
      <div className="mockOptions">{current.options.map((option, optionIndex) => <button key={option} className={answers[current.id] === optionIndex ? "selected" : ""} onClick={() => setAnswers(previous => ({ ...previous, [current.id]: optionIndex }))}><span>{String.fromCharCode(65 + optionIndex)}</span>{option}</button>)}</div>
    </article>
    <div className="mockQuestionActions"><button className={marked.includes(current.id) ? "marked" : ""} onClick={toggleMarked}><Flag size={15}/>{marked.includes(current.id) ? "Marked" : "Mark for review"}</button><button onClick={() => setAnswers(previous => { const next = { ...previous }; delete next[current.id]; return next; })}>Clear response</button></div>
    <div className="mockPager"><button className="secondary" disabled={index === 0} onClick={() => setIndex(value => value - 1)}><ArrowLeft size={16}/> Previous</button><button className="primary" onClick={() => index === questions.length - 1 ? finishTest() : setIndex(value => value + 1)}>{index === questions.length - 1 ? <><Send size={15}/> Submit</> : <>Next <ArrowRight size={16}/></>}</button></div>
    <div className="mockLegend"><span><i className="answered"/> Answered</span><span><i className="marked"/> Review</span><span><i className="empty"/> Unanswered</span></div>
    <p className="mockDisclaimer">Demo practice set only. It is not a full 75-question JEE Main mock or a collection of PYQs.</p>
  </section>;
}
