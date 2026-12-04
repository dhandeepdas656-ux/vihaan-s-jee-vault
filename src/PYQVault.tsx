import { useEffect, useMemo, useState } from "react";
import { BookOpen, Clock3, ExternalLink, FileText, Filter, Play, Pause, RotateCcw, Search, Target } from "lucide-react";

type Subject = "All" | "Physics" | "Chemistry" | "Mathematics";
type Props = { query: string };

const years = Array.from({ length: 10 }, (_, index) => 2026 - index);
const resources = [
  {
    name: "NTA official documents",
    detail: "Official question papers and answer-key notices where publicly available",
    url: "https://jeemain.nta.nic.in/documents/",
    tag: "Official"
  },
  {
    name: "AglaSem PYQ archive",
    detail: "Year-wise and shift-wise paper links; check each paper and key before practice",
    url: "https://admission.aglasem.com/jee-main-previous-year-question-papers/",
    tag: "Archive"
  },
  {
    name: "eSaral solved papers",
    detail: "JEE Main papers with worked-solution resources for 2019–2026",
    url: "https://www.esaral.com/jee/jee-main-question-paper/",
    tag: "Solutions"
  },
  {
    name: "JEE Main timed PYQ practice",
    detail: "Year-wise, chapter-wise questions and timed-test practice",
    url: "https://jeeneetpyqs.com/jee-main",
    tag: "Practice"
  }
];

const focusSets: Record<Exclude<Subject, "All">, string[]> = {
  Physics: ["Electrostatics & Current Electricity", "Modern Physics", "Ray & Wave Optics", "Thermodynamics", "Magnetism, EMI & AC"],
  Chemistry: ["Chemical Bonding & Coordination Compounds", "GOC, Isomerism & named reactions", "Chemical Kinetics & Solutions", "Equilibrium & Thermodynamics", "Biomolecules, d- and f-Block"],
  Mathematics: ["Matrices & Determinants", "Vectors & 3D Geometry", "Limits, Continuity & Differentiability", "Definite & Indefinite Integration", "Quadratic Equations & Sequences"]
};

export default function PYQVault({ query }: Props) {
  const [year, setYear] = useState(2026);
  const [subject, setSubject] = useState<Subject>("All");
  const [seconds, setSeconds] = useState(3 * 60 * 60);
  const [running, setRunning] = useState(false);
  const [mockStarted, setMockStarted] = useState(false);

  useEffect(() => {
    if (!running || seconds <= 0) return;
    const timer = window.setInterval(() => setSeconds(value => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [running, seconds]);

  const visibleResources = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return resources;
    return resources.filter(item => `${item.name} ${item.detail} ${item.tag}`.toLowerCase().includes(term))
      .concat(years.some(item => String(item) === term) ? resources.slice(0, 2) : []);
  }, [query]);

  const formatTime = (value: number) => {
    const hours = Math.floor(value / 3600);
    const minutes = Math.floor((value % 3600) / 60);
    const secs = value % 60;
    return [hours, minutes, secs].map(part => String(part).padStart(2, "0")).join(":");
  };

  const yearNote = year <= 2018
    ? "CBSE-era papers: use these mainly for chapter-wise concept practice; paper format differs from today's exam."
    : year <= 2024
      ? "NTA-era papers: use chapter-wise first, then full-shift practice. Older Section B rules differ from the current pattern."
      : "Closest to the current 2027 pattern. Prioritise complete shift papers under timed conditions.";

  return <section className="pyqVault">
    <div className="pyqHero">
      <span className="eyebrow">PRACTICE. ANALYSE. IMPROVE.</span>
      <h2>JEE Main <em>PYQ Vault</em></h2>
      <p>2017–2026 papers, chapter-wise revision, answer-key checks and timed mock practice in one place.</p>
      <div className="pyqStats">
        <div><b>10</b><span>Years</span></div>
        <div><b>3</b><span>Subjects</span></div>
        <div><b>180</b><span>Minutes / mock</span></div>
      </div>
    </div>

    <div className="pyqSectionHead"><div><span className="eyebrow">PAPER FINDER</span><h3>Choose year & subject</h3></div><Filter size={19}/></div>
    <div className="pyqYearGrid">
      {years.map(item => <button key={item} className={year === item ? "selected" : ""} onClick={() => setYear(item)}>{item}</button>)}
    </div>
    <p className="pyqYearNote">{yearNote}</p>
    <div className="pyqSubjectTabs">
      {(["All", "Physics", "Chemistry", "Mathematics"] as Subject[]).map(item =>
        <button key={item} className={subject === item ? "active" : ""} onClick={() => setSubject(item)}>{item}</button>
      )}
    </div>

    <div className="pyqSectionHead"><div><span className="eyebrow">TRUSTED SOURCES</span><h3>{year} question papers</h3></div><FileText size={19}/></div>
    <div className="pyqResourceList">
      {visibleResources.map(item => <a className="pyqResource" href={item.url} target="_blank" rel="noreferrer" key={item.name}>
        <span className="pyqResourceIcon"><BookOpen size={19}/></span>
        <span className="pyqResourceText"><b>{item.name}</b><small>{item.detail}</small><i>{item.tag} · Open archive and select {year}{subject !== "All" ? ` / ${subject}` : ""}</i></span>
        <ExternalLink size={17}/>
      </a>)}
      {visibleResources.length === 0 && <p className="pyqEmpty">No source matches that search. Try “papers”, “solutions” or “practice”.</p>}
    </div>

    <div className="pyqSectionHead"><div><span className="eyebrow">HIGH-VALUE REVISION</span><h3>Priority PYQ sets</h3></div><Target size={19}/></div>
    <p className="pyqMuted">Suggested practice areas, not guaranteed questions. Use the current syllabus and your error log to decide what to revise.</p>
    <div className="pyqFocusGrid">
      {(subject === "All" ? (["Physics", "Chemistry", "Mathematics"] as const) : [subject]).map(item =>
        <article className="pyqFocusCard" key={item}>
          <b>{item}</b>
          <ol>{focusSets[item].map(topic => <li key={topic}>{topic}</li>)}</ol>
        </article>
      )}
    </div>

    <div className="pyqMockCard">
      <span className="eyebrow">MOCK MODE</span>
      <h3>Full-shift exam timer</h3>
      <p>Use a complete paper from a trusted archive, attempt it without interruptions, then analyse every wrong and skipped question.</p>
      <div className="pyqTimer">{formatTime(seconds)}</div>
      <div className="pyqTimerActions">
        <button onClick={() => { setRunning(value => !value); setMockStarted(true); }} disabled={seconds === 0}>
          {running ? <Pause size={16}/> : <Play size={16}/>} {running ? "Pause timer" : "Start 3-hour timer"}
        </button>
        <button className="secondary" onClick={() => { setRunning(false); setSeconds(3 * 60 * 60); setMockStarted(false); }}><RotateCcw size={16}/> Reset</button>
      </div>
      {mockStarted && <p className="pyqTimerHint">{seconds === 0 ? "Time is up. Record your score and review mistakes." : "Timer running locally on this device. Open a full paper below to attempt it."}</p>}
      <a className="pyqMockLink" href="https://jeeneetpyqs.com/jee-main" target="_blank" rel="noreferrer"><ExternalLink size={16}/> Open timed PYQ papers</a>
    </div>

    <div className="pyqTip"><Clock3 size={18}/><span><b>Best order for JEE 2027:</b> Start with 2025–2026 full papers for current pattern, use 2021–2024 for extra practice, and use 2017–2020 mainly for chapter-wise concepts. Always match answer keys by question ID when the source uses shuffled options.</span></div>
  </section>;
}
