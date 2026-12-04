import { useMemo, useState } from "react";
import { BookOpenCheck, CheckCircle2, ChevronDown, ChevronUp, Filter, RotateCcw, Star } from "lucide-react";

type Item = {
  id: number; chapter: string; topic: string; priority: "High" | "Medium" | "Core";
  level: "Easy" | "Moderate" | "Advanced"; prompt: string; options: string[];
  answer: number; solution: string; tip: string;
};

const topicMap: { chapter: string; priority: Item["priority"]; topics: string[] }[] = [
  { chapter: "Units and Measurements", priority: "High", topics: ["Dimensional analysis", "Significant figures and error propagation"] },
  { chapter: "Kinematics", priority: "High", topics: ["Relative motion", "Projectile motion and graphs"] },
  { chapter: "Laws of Motion", priority: "High", topics: ["Friction and connected bodies", "Circular motion and constraint"] },
  { chapter: "Work, Energy and Power", priority: "High", topics: ["Work-energy theorem", "Power and variable force"] },
  { chapter: "Rotational Motion", priority: "High", topics: ["Rolling without slipping", "Torque, angular momentum and moment of inertia"] },
  { chapter: "Gravitation", priority: "Medium", topics: ["Satellite energy and orbital speed", "Variation of g and gravitational potential"] },
  { chapter: "Properties of Solids and Fluids", priority: "High", topics: ["Elasticity and stress-strain", "Bernoulli equation, viscosity and surface tension"] },
  { chapter: "Thermal Properties of Matter", priority: "Medium", topics: ["Calorimetry and thermal expansion", "Conduction and radiation"] },
  { chapter: "Thermodynamics", priority: "High", topics: ["First law and P–V processes", "Heat engine and efficiency"] },
  { chapter: "Kinetic Theory of Gases", priority: "Medium", topics: ["RMS speed and degrees of freedom", "Pressure and kinetic energy"] },
  { chapter: "Oscillations", priority: "High", topics: ["SHM energy and acceleration", "Spring combinations and pendulum"] },
  { chapter: "Waves", priority: "Medium", topics: ["Standing waves and strings", "Beats and Doppler effect"] },
  { chapter: "Electrostatics", priority: "High", topics: ["Gauss law and electric field", "Potential, dipole and capacitors"] },
  { chapter: "Current Electricity", priority: "High", topics: ["Kirchhoff laws and circuits", "Wheatstone/metre bridge and cells"] },
  { chapter: "Moving Charges and Magnetism", priority: "High", topics: ["Lorentz force and circular path", "Biot–Savart/Ampere law and torque"] },
  { chapter: "Magnetism and Matter", priority: "Medium", topics: ["Bar magnet and magnetic materials", "Earth's magnetism"] },
  { chapter: "Electromagnetic Induction", priority: "High", topics: ["Faraday and Lenz law", "Motional emf and inductance"] },
  { chapter: "Alternating Current", priority: "High", topics: ["LCR impedance and resonance", "Power factor and transformer"] },
  { chapter: "Electromagnetic Waves", priority: "Medium", topics: ["Spectrum and properties", "Displacement current"] },
  { chapter: "Ray Optics", priority: "High", topics: ["Lens/mirror formula and combination", "Prism, refraction and optical instruments"] },
  { chapter: "Wave Optics", priority: "High", topics: ["YDSE fringe width", "Diffraction and polarization"] },
  { chapter: "Dual Nature of Matter", priority: "High", topics: ["Photoelectric equation and graphs", "de Broglie wavelength"] },
  { chapter: "Atoms", priority: "Medium", topics: ["Bohr model and spectral transitions", "Energy levels and radius"] },
  { chapter: "Nuclei", priority: "High", topics: ["Mass defect and binding energy", "Radioactive decay and half-life"] },
  { chapter: "Semiconductor Electronics", priority: "High", topics: ["Diode and rectifier", "Logic gates and semiconductor devices"] },
  { chapter: "Experimental Skills", priority: "Medium", topics: ["Instrument least count and errors", "Graph, slope and practical observations"] }
];

const questions: Item[] = [
  { id: 1, chapter: "Units and Measurements", topic: "Dimensional analysis", priority: "High", level: "Moderate", prompt: "The time period T of a small oscillation is assumed to depend on mass m, length l and acceleration due to gravity g as T = k mᵃ lᵇ gᶜ. The values of a, b and c are:", options: ["0, 1/2, −1/2", "1/2, 1, −1/2", "0, 1, −1", "1, 0, −1"], answer: 0, solution: "Dimensions: [T] = [M]ᵃ[L]ᵇ[LT⁻²]ᶜ = [M]ᵃ[L]ᵇ⁺ᶜ[T]⁻²ᶜ. Equating powers gives a = 0, −2c = 1 ⇒ c = −1/2, and b + c = 0 ⇒ b = 1/2.", tip: "Write dimensions on both sides and equate each independent power." },
  { id: 2, chapter: "Kinematics", topic: "Projectile motion and graphs", priority: "High", level: "Moderate", prompt: "A projectile is launched with speed 20 m s⁻¹ at 30° to the horizontal. Take g = 10 m s⁻². Its time of flight and horizontal range are:", options: ["1 s, 20√3 m", "2 s, 20√3 m", "2 s, 40 m", "4 s, 20√3 m"], answer: 1, solution: "T = 2u sinθ/g = 2×20×(1/2)/10 = 2 s. R = u² sin2θ/g = 400×(√3/2)/10 = 20√3 m.", tip: "Resolve the launch velocity first; use range only for same launch and landing height." },
  { id: 3, chapter: "Laws of Motion", topic: "Friction and connected bodies", priority: "High", level: "Moderate", prompt: "A 4 kg block rests on a rough horizontal surface with coefficient of friction 0.25. A horizontal force of 8 N is applied. Taking g = 10 m s⁻², the frictional force is:", options: ["0 N", "2 N", "8 N", "10 N"], answer: 2, solution: "Normal reaction N = mg = 40 N, so limiting friction is μN = 10 N. Since applied force 8 N is below the limit, the block remains at rest and static friction adjusts to 8 N opposite the applied force.", tip: "Static friction is self-adjusting; it is not always equal to μN." },
  { id: 4, chapter: "Work, Energy and Power", topic: "Work-energy theorem", priority: "High", level: "Moderate", prompt: "A 2 kg particle moving at 3 m s⁻¹ experiences a constant net force that does 16 J of work. Its final speed is:", options: ["4 m s⁻¹", "5 m s⁻¹", "√41 m s⁻¹", "7 m s⁻¹"], answer: 1, solution: "Work-energy theorem: W = ½m(v² − u²). Thus 16 = 1×(v² − 9), so v² = 25 and v = 5 m s⁻¹.", tip: "Use net work, not work by one force unless all other work is zero." },
  { id: 5, chapter: "Rotational Motion", topic: "Rolling without slipping", priority: "High", level: "Moderate", prompt: "A solid cylinder rolls without slipping on a horizontal surface with centre-of-mass speed v. Its total kinetic energy is:", options: ["½Mv²", "¾Mv²", "Mv²", "¼Mv²"], answer: 1, solution: "K = ½Mv² + ½Iω². For a solid cylinder I = ½MR² and rolling gives ω = v/R. Hence K = ½Mv² + ¼Mv² = ¾Mv².", tip: "For rolling, include both translational and rotational kinetic energy." },
  { id: 6, chapter: "Gravitation", topic: "Satellite energy and orbital speed", priority: "Medium", level: "Moderate", prompt: "A satellite moves in a circular orbit of radius r around a planet of mass M. Its orbital speed is:", options: ["√(GMr)", "√(GM/r)", "GM/r", "√(2GM/r)"], answer: 1, solution: "Equate gravitational force to centripetal force: GMm/r² = mv²/r. Therefore v = √(GM/r).", tip: "The escape speed at the same radius is √2 times orbital speed." },
  { id: 7, chapter: "Properties of Solids and Fluids", topic: "Bernoulli equation, viscosity and surface tension", priority: "High", level: "Moderate", prompt: "For steady ideal-fluid flow through a horizontal pipe, the speed at a section becomes twice its original value. The pressure there changes by:", options: ["Increases by 3ρv²/2", "Decreases by 3ρv²/2", "Decreases by ρv²/2", "Remains unchanged"], answer: 1, solution: "Bernoulli for horizontal flow: P + ½ρv² = constant. If speed changes from v to 2v, ΔP = ½ρ(v² − 4v²) = −3ρv²/2.", tip: "In a horizontal pipe, higher flow speed corresponds to lower static pressure." },
  { id: 8, chapter: "Thermal Properties of Matter", topic: "Calorimetry and thermal expansion", priority: "Medium", level: "Easy", prompt: "A 100 g metal piece at 100°C is placed in 100 g water at 20°C. If the final temperature is 30°C and no heat is lost, the ratio of specific heat of metal to that of water is:", options: ["1/7", "1/3", "3/7", "7/3"], answer: 2, solution: "Heat lost by metal = heat gained by water: 100 cₘ(100−30) = 100 cᵥ(30−20). Thus cₘ/cᵥ = 10/70 = 1/7. Correct option is A.", tip: "Check the arithmetic: equal masses cancel, leaving temperature changes in the inverse ratio." },
  { id: 9, chapter: "Thermodynamics", topic: "First law and P–V processes", priority: "High", level: "Moderate", prompt: "An ideal gas absorbs 500 J of heat and does 200 J of work on the surroundings. The change in its internal energy is:", options: ["700 J", "300 J", "−300 J", "−700 J"], answer: 1, solution: "Using ΔU = Q − W, with heat absorbed Q = +500 J and work done by gas W = +200 J, ΔU = 300 J.", tip: "Fix the sign convention before substituting values." },
  { id: 10, chapter: "Kinetic Theory of Gases", topic: "RMS speed and degrees of freedom", priority: "Medium", level: "Easy", prompt: "At the same temperature, the ratio of rms speeds of hydrogen and oxygen molecules is (H₂ and O₂):", options: ["1/4", "1/2", "2", "4"], answer: 3, solution: "vᵣₘₛ ∝ 1/√M. The ratio is √(32/2) = √16 = 4.", tip: "At equal temperature, lighter molecules have greater rms speed." },
  { id: 11, chapter: "Oscillations", topic: "SHM energy and acceleration", priority: "High", level: "Moderate", prompt: "A particle performs SHM with amplitude A. At displacement x = A/2, the ratio of kinetic energy to total energy is:", options: ["1/4", "1/2", "3/4", "√3/2"], answer: 2, solution: "Total energy E = ½kA². Potential energy U = ½kx² = ½kA²/4 = E/4. Therefore K/E = 1 − 1/4 = 3/4.", tip: "In SHM, U/E = x²/A² and K/E = 1 − x²/A²." },
  { id: 12, chapter: "Waves", topic: "Standing waves and strings", priority: "Medium", level: "Moderate", prompt: "A string fixed at both ends has length 1 m and wave speed 100 m s⁻¹. Its fundamental frequency is:", options: ["25 Hz", "50 Hz", "100 Hz", "200 Hz"], answer: 1, solution: "For the fundamental mode, λ₁ = 2L = 2 m. Thus f₁ = v/λ₁ = 100/2 = 50 Hz.", tip: "For a string fixed at both ends, the fundamental has half a wavelength along its length." },
  { id: 13, chapter: "Electrostatics", topic: "Potential, dipole and capacitors", priority: "High", level: "Moderate", prompt: "Two identical capacitors of capacitance C are connected in series across a battery of voltage V. The energy stored in the combination is:", options: ["½CV²", "¼CV²", "CV²", "2CV²"], answer: 1, solution: "Series equivalent capacitance Cₑq = C/2. Stored energy U = ½CₑqV² = ¼CV².", tip: "Find equivalent capacitance before applying U = ½CV²." },
  { id: 14, chapter: "Current Electricity", topic: "Wheatstone/metre bridge and cells", priority: "High", level: "Moderate", prompt: "A wire of resistance 10 Ω is stretched uniformly to twice its original length, with volume unchanged. Its new resistance is:", options: ["5 Ω", "10 Ω", "20 Ω", "40 Ω"], answer: 3, solution: "R = ρL/A. Constant volume gives A' = A/2 when L' = 2L. Hence R' = ρ(2L)/(A/2) = 4R = 40 Ω.", tip: "For constant volume, doubling length halves area, so resistance becomes four times." },
  { id: 15, chapter: "Moving Charges and Magnetism", topic: "Lorentz force and circular path", priority: "High", level: "Moderate", prompt: "A charged particle enters a uniform magnetic field perpendicular to its velocity. If its speed is doubled, its circular orbit radius becomes:", options: ["Half", "Unchanged", "Double", "Four times"], answer: 2, solution: "Magnetic force provides centripetal force: |q|vB = mv²/r, so r = mv/(|q|B). Radius is directly proportional to speed; it doubles.", tip: "Magnetic force changes direction, not speed, when velocity is perpendicular to B." },
  { id: 16, chapter: "Magnetism and Matter", topic: "Bar magnet and magnetic materials", priority: "Medium", level: "Easy", prompt: "The magnetic field lines of a bar magnet outside the magnet are directed:", options: ["From south to north", "From north to south", "In closed circles only inside the magnet", "Randomly"], answer: 1, solution: "By convention, outside a bar magnet field lines emerge from the north pole and enter the south pole. They form continuous closed loops through the magnet.", tip: "Magnetic field lines never begin or end; they form closed loops." },
  { id: 17, chapter: "Electromagnetic Induction", topic: "Motional emf and inductance", priority: "High", level: "Moderate", prompt: "A straight conductor of length 0.5 m moves at 4 m s⁻¹ perpendicular to a 0.2 T magnetic field. The motional emf is:", options: ["0.04 V", "0.2 V", "0.4 V", "2.5 V"], answer: 2, solution: "For mutually perpendicular length, velocity and field, ε = Blv = 0.2×0.5×4 = 0.4 V.", tip: "Use ε = Blv only for the perpendicular arrangement; otherwise include the appropriate sine factor." },
  { id: 18, chapter: "Alternating Current", topic: "LCR impedance and resonance", priority: "High", level: "Moderate", prompt: "In a series LCR circuit at resonance, the impedance is:", options: ["Zero", "R", "ωL", "1/(ωC)"], answer: 1, solution: "At resonance Xᴸ = Xᶜ, so net reactance is zero. The impedance Z = √(R² + (Xᴸ−Xᶜ)²) = R.", tip: "At resonance, current is maximum for a fixed voltage and power factor is 1." },
  { id: 19, chapter: "Electromagnetic Waves", topic: "Spectrum and properties", priority: "Medium", level: "Easy", prompt: "Which electromagnetic radiation has the highest frequency?", options: ["Microwaves", "Ultraviolet", "X-rays", "Gamma rays"], answer: 3, solution: "In increasing frequency, the order is radio, microwave, infrared, visible, ultraviolet, X-rays, gamma rays. Gamma rays have the highest frequency.", tip: "Higher frequency means shorter wavelength in vacuum because c = fλ." },
  { id: 20, chapter: "Ray Optics", topic: "Lens/mirror formula and combination", priority: "High", level: "Moderate", prompt: "A convex lens of focal length 20 cm forms a real image of an object placed 30 cm in front of it. The image distance is:", options: ["12 cm", "30 cm", "40 cm", "60 cm"], answer: 3, solution: "Using 1/f = 1/v − 1/u with Cartesian signs: f = +20 cm, u = −30 cm. Thus 1/v = 1/20 − 1/30 = 1/60, so v = +60 cm.", tip: "Write the sign convention explicitly before using the lens formula." },
  { id: 21, chapter: "Wave Optics", topic: "YDSE fringe width", priority: "High", level: "Moderate", prompt: "In YDSE, wavelength is 600 nm, slit separation is 0.3 mm and screen distance is 1.5 m. Fringe width is:", options: ["1 mm", "2 mm", "3 mm", "4 mm"], answer: 2, solution: "β = λD/d = (600×10⁻⁹×1.5)/(0.3×10⁻³) = 3×10⁻³ m = 3 mm.", tip: "Convert nm and mm to metres before calculating." },
  { id: 22, chapter: "Dual Nature of Matter", topic: "Photoelectric equation and graphs", priority: "High", level: "Moderate", prompt: "The work function of a metal is 2 eV. Light of photon energy 5 eV is incident on it. The stopping potential is:", options: ["2 V", "3 V", "5 V", "7 V"], answer: 1, solution: "Einstein equation gives Kmax = hν − φ = 5 − 2 = 3 eV. Since eVstop = Kmax, stopping potential is 3 V.", tip: "Numerically, maximum kinetic energy in eV equals stopping potential in volts." },
  { id: 23, chapter: "Atoms", topic: "Bohr model and spectral transitions", priority: "Medium", level: "Moderate", prompt: "In the Bohr model, the radius of the third orbit of hydrogen is:", options: ["a₀", "3a₀", "6a₀", "9a₀"], answer: 3, solution: "For hydrogen, rₙ = n²a₀. At n = 3, r₃ = 9a₀.", tip: "Bohr orbit radius varies as n², while energy varies as −1/n²." },
  { id: 24, chapter: "Nuclei", topic: "Radioactive decay and half-life", priority: "High", level: "Moderate", prompt: "A radioactive sample has a half-life of 10 days. The fraction remaining after 30 days is:", options: ["1/2", "1/4", "1/8", "1/16"], answer: 2, solution: "30 days correspond to 3 half-lives. Remaining fraction = (1/2)³ = 1/8.", tip: "Count the number of half-lives first, then use (1/2)ⁿ." },
  { id: 25, chapter: "Semiconductor Electronics", topic: "Diode and rectifier", priority: "High", level: "Moderate", prompt: "A p–n junction diode is forward biased when:", options: ["p-side is connected to negative and n-side to positive", "p-side is connected to positive and n-side to negative", "both sides are at the same potential", "the junction is left open"], answer: 1, solution: "Forward bias connects the p-side to the positive terminal and n-side to the negative terminal. This reduces the depletion barrier and allows substantial current.", tip: "Forward bias reduces the depletion-layer width; reverse bias increases it." },
  { id: 26, chapter: "Experimental Skills", topic: "Instrument least count and errors", priority: "Medium", level: "Easy", prompt: "A vernier caliper has 1 main-scale division = 1 mm and 10 vernier divisions = 9 main-scale divisions. Its least count is:", options: ["0.01 mm", "0.1 mm", "0.9 mm", "1.9 mm"], answer: 1, solution: "One VSD = 0.9 mm. Least count = 1 MSD − 1 VSD = 1.0 − 0.9 = 0.1 mm.", tip: "Least count is the difference between one main-scale division and one vernier-scale division." }
];

export default function PhysicsQuestionBank() {
  const [chapter, setChapter] = useState("All chapters");
  const [level, setLevel] = useState("All levels");
  const [query, setQuery] = useState("");
  const [showSolutions, setShowSolutions] = useState<Record<number, boolean>>({});
  const [done, setDone] = useState<number[]>([]);
  const [importantOnly, setImportantOnly] = useState(false);
  const [showTopics, setShowTopics] = useState(true);

  const visible = useMemo(() => questions.filter(q =>
    (chapter === "All chapters" || q.chapter === chapter) &&
    (level === "All levels" || q.level === level) &&
    (!importantOnly || q.priority === "High") &&
    (query.trim() === "" || `${q.chapter} ${q.topic} ${q.prompt}`.toLowerCase().includes(query.toLowerCase()))
  ), [chapter, level, query, importantOnly]);

  const completed = done.length;
  return <section className="physicsBank">
    <header className="physicsBankHero">
      <span className="eyebrow">PHYSICS ONLY · JEE MAIN FOCUS</span>
      <h2>Topic-wise question practice</h2>
      <p>Practice mapped to recurring 2024–2026 JEE Main topic patterns. Questions below are original practice questions—not copied PYQs.</p>
      <div className="physicsBankStats"><div><b>{topicMap.length}</b><span>Chapters mapped</span></div><div><b>{questions.length}</b><span>Practice questions</span></div><div><b>{completed}/{questions.length}</b><span>Marked solved</span></div></div>
    </header>

    <div className="physicsBankNotice"><Star size={16}/><span><b>Priority guide:</b> High = recurring/high-focus topic in recent analyses; Medium = useful syllabus coverage. Priority is a study guide, not a prediction.</span></div>

    <div className="physicsBankToolbar">
      <label>Search topics or questions<input value={query} onChange={e => setQuery(e.target.value)} placeholder="e.g. Gauss law, lens, SHM"/></label>
      <label>Chapter<select value={chapter} onChange={e => setChapter(e.target.value)}><option>All chapters</option>{topicMap.map(x => <option key={x.chapter}>{x.chapter}</option>)}</select></label>
      <label>Difficulty<select value={level} onChange={e => setLevel(e.target.value)}>{["All levels","Easy","Moderate","Advanced"].map(x => <option key={x}>{x}</option>)}</select></label>
      <button className={importantOnly ? "active" : ""} onClick={() => setImportantOnly(v => !v)}><Star size={15}/>{importantOnly ? "Showing high priority" : "High priority only"}</button>
    </div>

    <div className="physicsTopicHead"><div><span className="eyebrow">RECENT PAPER TOPIC MAP</span><h3>What to cover in each chapter</h3></div><button onClick={() => setShowTopics(v => !v)}>{showTopics ? <ChevronUp size={17}/> : <ChevronDown size={17}/>} {showTopics ? "Hide" : "Show"}</button></div>
    {showTopics && <div className="physicsTopicGrid">{topicMap.filter(x => chapter === "All chapters" || chapter === x.chapter).map(x => <article key={x.chapter}><div><b>{x.chapter}</b><span className={x.priority.toLowerCase()}>{x.priority} focus</span></div><ul>{x.topics.map(t => <li key={t}>{t}</li>)}</ul></article>)}</div>}

    <div className="physicsTopicHead"><div><span className="eyebrow">SOLVE & REVIEW</span><h3>{visible.length} practice questions</h3></div><button onClick={() => { setShowSolutions({}); setDone([]); }}><RotateCcw size={15}/> Reset progress</button></div>
    {visible.length === 0 ? <p className="mockMuted">No questions match these filters yet. Try another chapter or difficulty.</p> : visible.map((q, i) => <article className="physicsPracticeQuestion" key={q.id}>
      <div className="physicsPracticeMeta"><span>Q{q.id} · {q.chapter}</span><div><span className={q.priority.toLowerCase()}>{q.priority} priority</span><span>{q.level}</span></div></div>
      <small className="physicsTopicTag">{q.topic}</small>
      <h4>{q.prompt}</h4>
      <div className="physicsPracticeOptions">{q.options.map((option, oi) => <div key={option}><b>{String.fromCharCode(65 + oi)}</b><span>{option}</span></div>)}</div>
      <div className="physicsPracticeActions">
        <button onClick={() => setShowSolutions(s => ({...s,[q.id]:!s[q.id]}))}>{showSolutions[q.id] ? "Hide solution" : "Show solution"}</button>
        <button className={done.includes(q.id) ? "solved" : ""} onClick={() => setDone(d => d.includes(q.id) ? d.filter(x => x !== q.id) : [...d,q.id])}>{done.includes(q.id) ? <CheckCircle2 size={15}/> : <BookOpenCheck size={15}/>} {done.includes(q.id) ? "Solved" : "Mark solved"}</button>
      </div>
      {showSolutions[q.id] && <div className="physicsPracticeSolution"><b>Correct answer: {String.fromCharCode(65 + q.answer)}. {q.options[q.answer]}</b><p>{q.solution}</p><small><b>Exam tip:</b> {q.tip}</small></div>}
    </article>)}
    <p className="physicsBankFoot">This is a curated starter bank covering the current Physics chapter map. Use official shift-wise PYQs alongside it; a topic appearing in past papers does not guarantee it will appear again.</p>
  </section>;
}
