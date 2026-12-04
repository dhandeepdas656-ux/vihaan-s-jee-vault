import { useMemo, useState } from "react";
import { BookOpenCheck, CheckCircle2, ChevronDown, ChevronUp, RotateCcw, Star } from "lucide-react";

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
  { id: 8, chapter: "Thermal Properties of Matter", topic: "Calorimetry and thermal expansion", priority: "Medium", level: "Easy", prompt: "A 100 g metal piece at 100°C is placed in 100 g water at 20°C. If the final temperature is 30°C and no heat is lost, the ratio of specific heat of metal to that of water is:", options: ["1/7", "1/3", "3/7", "7/3"], answer: 0, solution: "Heat lost by metal = heat gained by water: 100 cₘ(100−30) = 100 cᵥ(30−20). Thus cₘ/cᵥ = 10/70 = 1/7.", tip: "Check the arithmetic: equal masses cancel, leaving temperature changes in the inverse ratio." },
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
,

  { id: 27, chapter: "Laws of Motion", topic: "Friction and connected bodies", priority: "High", level: "Moderate", prompt: "A 2 kg block is pulled on a rough horizontal floor by a 10 N horizontal force. The coefficient of kinetic friction is 0.2. Take g = 10 m s⁻². Its acceleration is:", options: ["1 m s⁻²", "3 m s⁻²", "5 m s⁻²", "7 m s⁻²"], answer: 1, solution: "Normal force N = mg = 20 N. Kinetic friction f = μN = 4 N. Net force = 10 − 4 = 6 N, so a = Fnet/m = 6/2 = 3 m s⁻².", tip: "Draw the free-body diagram first; friction opposes relative slipping, not necessarily the applied force." },
  { id: 28, chapter: "Laws of Motion", topic: "Circular motion and constraint", priority: "High", level: "Moderate", prompt: "A car moves on a level circular road of radius 50 m. If the coefficient of static friction is 0.2, the maximum speed without skidding is (g = 10 m s⁻²):", options: ["5 m s⁻¹", "10 m s⁻¹", "20 m s⁻¹", "25 m s⁻¹"], answer: 1, solution: "Friction supplies centripetal force: μmg = mv²/r. Thus vmax = √(μrg) = √(0.2×50×10) = √100 = 10 m s⁻¹.", tip: "On a level road, static friction is the centripetal force; mass cancels." },
  { id: 29, chapter: "Work, Energy and Power", topic: "Work-energy theorem", priority: "High", level: "Moderate", prompt: "A 1 kg particle starts with speed 2 m s⁻¹. A net work of 12 J is done on it. Its final speed is:", options: ["2√2 m s⁻¹", "4 m s⁻¹", "2√7 m s⁻¹", "√28 m s⁻¹"], answer: 2, solution: "W = ½m(v² − u²). Hence 12 = ½(v² − 4), so v² = 28 and v = √28 = 2√7 m s⁻¹.", tip: "Use net work and keep the initial kinetic energy term." },
  { id: 30, chapter: "Work, Energy and Power", topic: "Power and variable force", priority: "High", level: "Moderate", prompt: "A force F = 3x² N acts along the x-axis. The work done in moving a particle from x = 0 to x = 2 m is:", options: ["4 J", "6 J", "8 J", "12 J"], answer: 2, solution: "Work W = ∫F dx = ∫₀² 3x² dx = [x³]₀² = 8 J.", tip: "For position-dependent force, integrate F(x) over displacement; do not use F at the endpoint times distance." },
  { id: 31, chapter: "Rotational Motion", topic: "Rolling without slipping", priority: "High", level: "Moderate", prompt: "A solid sphere rolls without slipping with centre speed v. Its rotational kinetic energy is:", options: ["(1/5)Mv²", "(1/2)Mv²", "(2/5)Mv²", "(7/10)Mv²"], answer: 0, solution: "For a solid sphere I = 2MR²/5 and ω = v/R. Therefore Krot = ½Iω² = ½×(2MR²/5)×(v²/R²) = (1/5)Mv².", tip: "Use the correct moment of inertia for the stated body and distinguish rotational from total kinetic energy." },
  { id: 32, chapter: "Rotational Motion", topic: "Torque, angular momentum and moment of inertia", priority: "High", level: "Moderate", prompt: "A constant torque of 4 N m acts on a body with moment of inertia 2 kg m². Its angular acceleration is:", options: ["0.5 rad s⁻²", "2 rad s⁻²", "4 rad s⁻²", "8 rad s⁻²"], answer: 1, solution: "For rotation about a fixed axis, τ = Iα. Thus α = τ/I = 4/2 = 2 rad s⁻².", tip: "Rotational dynamics mirrors F = ma: torque corresponds to force and moment of inertia to mass." },
  { id: 33, chapter: "Thermodynamics", topic: "First law and P–V processes", priority: "High", level: "Moderate", prompt: "An ideal gas expands isobarically at pressure 2×10⁵ Pa from 2 L to 5 L. Work done by the gas is:", options: ["300 J", "400 J", "600 J", "1000 J"], answer: 2, solution: "For constant pressure, W = PΔV. Here ΔV = 3 L = 3×10⁻³ m³. Therefore W = 2×10⁵×3×10⁻³ = 600 J.", tip: "Convert litres to cubic metres before multiplying pressure by volume change." },
  { id: 34, chapter: "Thermodynamics", topic: "Heat engine and efficiency", priority: "High", level: "Moderate", prompt: "A heat engine absorbs 800 J from the source and rejects 500 J to the sink in each cycle. Its efficiency is:", options: ["25%", "37.5%", "62.5%", "75%"], answer: 1, solution: "Work output W = QH − QC = 800 − 500 = 300 J. Efficiency η = W/QH = 300/800 = 0.375 = 37.5%.", tip: "Efficiency is work output divided by heat absorbed from the hot reservoir." },
  { id: 35, chapter: "Electrostatics", topic: "Gauss law and electric field", priority: "High", level: "Moderate", prompt: "A point charge q is placed at the centre of a cube. The electric flux through one face is:", options: ["q/ε₀", "q/(2ε₀)", "q/(4ε₀)", "q/(6ε₀)"], answer: 3, solution: "By Gauss's law, total flux through the cube is q/ε₀. Symmetry distributes it equally among six faces, so flux per face is q/(6ε₀).", tip: "Use symmetry only because the charge is exactly at the cube's centre." },
  { id: 36, chapter: "Electrostatics", topic: "Potential, dipole and capacitors", priority: "High", level: "Moderate", prompt: "A 4 μF capacitor is charged to 10 V and then disconnected from the battery. A dielectric of constant 2 completely fills the gap. The new potential difference is:", options: ["2.5 V", "5 V", "10 V", "20 V"], answer: 1, solution: "After disconnection, charge remains constant. Capacitance doubles to 8 μF, so V' = Q/C' = (CV)/(2C) = 5 V.", tip: "First decide what remains constant: isolated capacitor means charge is constant." },
  { id: 37, chapter: "Current Electricity", topic: "Kirchhoff laws and circuits", priority: "High", level: "Moderate", prompt: "A 6 Ω resistor and a 3 Ω resistor are connected in parallel. This combination is in series with 2 Ω. The equivalent resistance is:", options: ["2 Ω", "3 Ω", "4 Ω", "5 Ω"], answer: 2, solution: "Parallel part: Rp = (6×3)/(6+3) = 2 Ω. In series with 2 Ω, Req = 2 + 2 = 4 Ω.", tip: "Reduce one connection group at a time; parallel first, then series." },
  { id: 38, chapter: "Current Electricity", topic: "Wheatstone/metre bridge and cells", priority: "High", level: "Moderate", prompt: "In a balanced Wheatstone bridge, the four arms P, Q, R and S satisfy:", options: ["P + Q = R + S", "PQ = RS", "P/Q = R/S", "P/R = Q/S only if the galvanometer has resistance"], answer: 2, solution: "At balance, no current flows through the galvanometer and the ratio of resistances in one pair of adjacent arms equals that in the other: P/Q = R/S.", tip: "Write the ratio using the same cyclic order as the bridge diagram." },
  { id: 39, chapter: "Electromagnetic Induction", topic: "Faraday and Lenz law", priority: "High", level: "Moderate", prompt: "The magnetic flux linked with a 50-turn coil changes uniformly from 0.02 Wb to 0.08 Wb in 0.2 s. The magnitude of induced emf is:", options: ["3 V", "6 V", "12 V", "15 V"], answer: 3, solution: "|ε| = N|ΔΦ|/Δt = 50×(0.08−0.02)/0.2 = 15 V.", tip: "Multiply the flux change by the number of turns; check the arithmetic and units carefully." },
  { id: 40, chapter: "Electromagnetic Induction", topic: "Motional emf and inductance", priority: "High", level: "Moderate", prompt: "A 0.4 m conducting rod moves at 5 m s⁻¹ perpendicular to a 0.5 T magnetic field. The induced emf is:", options: ["0.1 V", "0.5 V", "1.0 V", "2.5 V"], answer: 2, solution: "For mutually perpendicular rod, velocity and field, ε = Blv = 0.5×0.4×5 = 1.0 V.", tip: "Check the geometry before using ε = Blv." },
  { id: 41, chapter: "Alternating Current", topic: "LCR impedance and resonance", priority: "High", level: "Moderate", prompt: "In a series LCR circuit, R = 3 Ω and net reactance XL − XC = 4 Ω. The impedance is:", options: ["1 Ω", "4 Ω", "5 Ω", "7 Ω"], answer: 2, solution: "Z = √(R² + (XL−XC)²) = √(9+16) = 5 Ω.", tip: "Impedance is the hypotenuse of the resistance–net-reactance right triangle." },
  { id: 42, chapter: "Alternating Current", topic: "Power factor and transformer", priority: "High", level: "Moderate", prompt: "An ideal transformer has 500 turns in the primary and 100 turns in the secondary. If primary voltage is 220 V, secondary voltage is:", options: ["22 V", "44 V", "110 V", "440 V"], answer: 1, solution: "For an ideal transformer Vs/Vp = Ns/Np = 100/500 = 1/5. Thus Vs = 220/5 = 44 V.", tip: "A smaller secondary-to-primary turns ratio means a step-down transformer." },
  { id: 43, chapter: "Ray Optics", topic: "Lens/mirror formula and combination", priority: "High", level: "Moderate", prompt: "Two thin lenses of powers +2 D and +3 D are in contact. Their equivalent power is:", options: ["1 D", "2.5 D", "5 D", "6 D"], answer: 2, solution: "For thin lenses in contact, equivalent power is the algebraic sum: P = P1 + P2 = 2 + 3 = 5 D.", tip: "Add powers directly; do not add focal lengths." },
  { id: 44, chapter: "Ray Optics", topic: "Prism, refraction and optical instruments", priority: "High", level: "Moderate", prompt: "A ray travels from air into glass of refractive index 1.5. If the angle of incidence is 30°, the sine of the angle of refraction is:", options: ["1/6", "1/3", "1/2", "2/3"], answer: 1, solution: "Snell's law: n1 sin i = n2 sin r. Thus sin r = (1/1.5)×sin30° = (2/3)×(1/2) = 1/3.", tip: "Apply Snell's law to sine values, not directly to the angles." },
  { id: 45, chapter: "Semiconductor Electronics", topic: "Diode and rectifier", priority: "High", level: "Moderate", prompt: "For an ideal diode connected in series with a resistor and a forward-biased DC source, the voltage drop across the diode is:", options: ["0 V", "0.3 V", "0.7 V", "Equal to the supply voltage"], answer: 0, solution: "An ideal forward-biased diode is modeled as a short circuit, so its voltage drop is zero. A real silicon diode has a nonzero forward drop, approximately 0.7 V in a simple model.", tip: "Read whether the question says ideal diode or real silicon diode." },
  { id: 46, chapter: "Semiconductor Electronics", topic: "Logic gates and semiconductor devices", priority: "High", level: "Easy", prompt: "An AND gate gives output 1 when:", options: ["At least one input is 1", "Both inputs are 0", "Both inputs are 1", "The inputs are different"], answer: 2, solution: "For a two-input AND gate, output is 1 only for input pair (1,1). Its truth table outputs 0 for (0,0), (0,1) and (1,0).", tip: "Remember: AND requires every input to be 1." }
,
  { id: 47, chapter: "Units and Measurements", topic: "Significant figures and error propagation", priority: "High", level: "Moderate", prompt: "A length is measured as (2.0 ± 0.1) cm. The percentage uncertainty in the measured length is:", options: ["2%", "5%", "10%", "20%"], answer: 1, solution: "Percentage uncertainty = (absolute uncertainty / measured value) × 100 = (0.1 / 2.0) × 100 = 5%.", tip: "For a single measured quantity, divide the absolute uncertainty by the measured value." },
  { id: 48, chapter: "Kinematics", topic: "Relative motion", priority: "High", level: "Moderate", prompt: "Two trains move in the same direction at 72 km h⁻¹ and 54 km h⁻¹. The speed of the faster train relative to the slower train is:", options: ["3 m s⁻¹", "5 m s⁻¹", "18 m s⁻¹", "35 m s⁻¹"], answer: 1, solution: "Relative speed in the same direction is the difference: 72 − 54 = 18 km h⁻¹. Converting, 18 × 5/18 = 5 m s⁻¹.", tip: "Same direction: subtract speeds. Opposite directions: add magnitudes." },
  { id: 49, chapter: "Gravitation", topic: "Variation of g and gravitational potential", priority: "Medium", level: "Moderate", prompt: "At a height equal to the radius R of Earth above its surface, the acceleration due to gravity is approximately:", options: ["g/2", "g/3", "g/4", "g/8"], answer: 2, solution: "The distance from Earth's centre is r = R + R = 2R. Since g(r) = GM/r², the value becomes GM/(2R)² = g/4.", tip: "Height is measured from the surface; first convert it to distance from Earth's centre." },
  { id: 50, chapter: "Properties of Solids and Fluids", topic: "Elasticity and stress-strain", priority: "High", level: "Moderate", prompt: "A wire of length L and cross-sectional area A is stretched by force F within its elastic limit. If Young's modulus is Y, its extension is:", options: ["YA/(FL)", "FL/(YA)", "FA/(YL)", "YL/(FA)"], answer: 1, solution: "Young's modulus Y = (stress)/(strain) = (F/A)/(ΔL/L) = FL/(AΔL). Rearranging gives ΔL = FL/(AY).", tip: "Keep stress = force/area and strain = extension/original length distinct." },
  { id: 51, chapter: "Thermal Properties of Matter", topic: "Conduction and radiation", priority: "Medium", level: "Moderate", prompt: "A uniform slab conducts heat at a steady rate. If its thickness is doubled while its area, temperature difference and material remain unchanged, the rate of heat flow becomes:", options: ["Twice", "Half", "Four times", "Unchanged"], answer: 1, solution: "For steady conduction, H/t = kAΔT/L. The rate is inversely proportional to thickness L, so doubling L halves the rate.", tip: "Use the proportionality in Fourier's law before substituting." },
  { id: 52, chapter: "Kinetic Theory of Gases", topic: "Pressure and kinetic energy", priority: "Medium", level: "Moderate", prompt: "An ideal gas has number density n and average translational kinetic energy per molecule ε. Its pressure is:", options: ["nε", "2nε/3", "3nε/2", "nε/3"], answer: 1, solution: "Kinetic theory gives P = (2/3) × (translational kinetic energy per unit volume). The energy per unit volume is nε, hence P = 2nε/3.", tip: "Distinguish energy per molecule ε from energy per unit volume nε." },
  { id: 53, chapter: "Oscillations", topic: "Spring combinations and pendulum", priority: "High", level: "Moderate", prompt: "A mass m is attached to two identical ideal springs, each of spring constant k, connected in parallel. The time period of small oscillations is:", options: ["2π√(m/k)", "2π√(m/2k)", "2π√(2m/k)", "π√(m/k)"], answer: 1, solution: "For springs in parallel, k_eq = k + k = 2k. Therefore T = 2π√(m/k_eq) = 2π√(m/2k).", tip: "Parallel spring constants add; series spring constants combine reciprocally." },
  { id: 54, chapter: "Waves", topic: "Beats and Doppler effect", priority: "Medium", level: "Easy", prompt: "Two tuning forks of frequencies 256 Hz and 260 Hz are sounded together. The number of beats heard per second is:", options: ["2", "4", "8", "516"], answer: 1, solution: "Beat frequency is the absolute difference of the two frequencies: |260 − 256| = 4 Hz.", tip: "Beat frequency is a difference, not the sum or average." },
  { id: 55, chapter: "Moving Charges and Magnetism", topic: "Biot–Savart/Ampere law and torque", priority: "High", level: "Moderate", prompt: "The magnetic field at the centre of a circular loop carrying current I is B. If its radius is doubled while current stays the same, the field at the centre becomes:", options: ["2B", "B", "B/2", "B/4"], answer: 2, solution: "For a single circular loop, B = μ₀I/(2R). The field is inversely proportional to radius, so doubling R gives B/2.", tip: "Identify the geometry before selecting the Biot–Savart result." },
  { id: 56, chapter: "Moving Charges and Magnetism", topic: "Biot–Savart/Ampere law and torque", priority: "High", level: "Moderate", prompt: "A magnetic dipole of moment m is placed in a uniform magnetic field B. The magnitude of torque is maximum when the angle between m and B is:", options: ["0°", "30°", "60°", "90°"], answer: 3, solution: "The torque magnitude is τ = mB sinθ. It is maximum when sinθ = 1, which occurs at θ = 90°.", tip: "Torque is zero for parallel or antiparallel alignment and maximum for perpendicular alignment." },
  { id: 57, chapter: "Magnetism and Matter", topic: "Earth's magnetism", priority: "Medium", level: "Moderate", prompt: "At a place, the angle of dip is 60°. If the total magnetic field is B, its horizontal component is:", options: ["B/2", "B/√2", "√3B/2", "B"], answer: 0, solution: "The horizontal component is H = B cosδ. With δ = 60°, H = B cos60° = B/2.", tip: "The dip angle is measured from the horizontal, so H = B cosδ." },
  { id: 58, chapter: "Electromagnetic Waves", topic: "Displacement current", priority: "Medium", level: "Moderate", prompt: "In an ideal charging capacitor circuit, the displacement current between the plates is equal in magnitude to:", options: ["Zero", "Half the conduction current in the wires", "The conduction current in the wires", "Twice the conduction current in the wires"], answer: 2, solution: "Maxwell's displacement current accounts for the changing electric field between the plates. During ideal charging, its magnitude equals the conduction current in the connecting wires.", tip: "This equality preserves current continuity in the capacitor circuit." },
  { id: 59, chapter: "Wave Optics", topic: "Diffraction and polarization", priority: "High", level: "Moderate", prompt: "For single-slit Fraunhofer diffraction, the first minimum occurs when slit width a and diffraction angle θ satisfy:", options: ["a sinθ = λ", "a cosθ = λ", "2a sinθ = λ", "a sinθ = λ/2"], answer: 0, solution: "The minima in single-slit diffraction occur at a sinθ = mλ, where m = 1, 2, 3, ... . For the first minimum, m = 1.", tip: "Do not confuse the single-slit minimum condition with the double-slit bright-fringe condition." },
  { id: 60, chapter: "Dual Nature of Matter", topic: "de Broglie wavelength", priority: "High", level: "Moderate", prompt: "An electron is accelerated from rest through a potential difference V. If the accelerating potential is increased to 4V, its de Broglie wavelength becomes:", options: ["4λ", "2λ", "λ/2", "λ/4"], answer: 2, solution: "For a non-relativistic electron, λ = h/√(2meV), so λ is proportional to 1/√V. Increasing V to 4V reduces the wavelength by a factor of 2.", tip: "For particles accelerated from rest, momentum varies as the square root of potential difference." },
  { id: 61, chapter: "Atoms", topic: "Energy levels and radius", priority: "Medium", level: "Moderate", prompt: "In hydrogen, the photon energy emitted when an electron makes a transition from n = 3 to n = 2 is approximately:", options: ["1.51 eV", "1.89 eV", "3.40 eV", "10.2 eV"], answer: 1, solution: "The energy levels are E_n = −13.6/n² eV. The emitted photon energy is 13.6(1/2² − 1/3²) = 13.6(5/36) ≈ 1.89 eV.", tip: "For emission, subtract the lower (more negative) final energy from the initial energy to get a positive photon energy." },
  { id: 62, chapter: "Nuclei", topic: "Mass defect and binding energy", priority: "High", level: "Moderate", prompt: "The mass defect of a nucleus is 0.20 u. Using 1 u = 931.5 MeV/c², its binding energy is:", options: ["46.6 MeV", "93.2 MeV", "186.3 MeV", "931.5 MeV"], answer: 2, solution: "Binding energy = Δmc² = 0.20 × 931.5 MeV = 186.3 MeV.", tip: "Multiply the mass defect in atomic mass units by 931.5 to obtain energy in MeV." },
  { id: 63, chapter: "Experimental Skills", topic: "Graph, slope and practical observations", priority: "Medium", level: "Easy", prompt: "A displacement–time graph for a particle is a straight line with constant positive slope. The particle has:", options: ["Zero velocity", "Constant positive velocity", "Constant acceleration", "Increasing velocity"], answer: 1, solution: "The slope of a displacement–time graph represents velocity. A straight line with constant positive slope therefore represents constant positive velocity.", tip: "Remember: slope of displacement–time gives velocity; slope of velocity–time gives acceleration." }


  {id:64,chapter:"Units and Measurements",topic:"Dimensional analysis",priority:"High",level:"Easy",prompt:"The dimensions of impulse are the same as those of:",options:["Force","Momentum","Work","Power"],answer:1,solution:"Impulse = force × time = MLT⁻² × T = MLT⁻¹, the dimensions of momentum.",tip:"Use dimensions to identify equivalent physical quantities."},
  {id:65,chapter:"Units and Measurements",topic:"Dimensional analysis",priority:"High",level:"Moderate",prompt:"If the units of mass, length and time are each doubled, the numerical value of a force expressed in the new system is:",options:["Unchanged","Doubled","Halved","Eight times"],answer:0,solution:"New force unit = (2M)(2L)/(2T)² = ML/T², equal to the old force unit. Its numerical value is unchanged.",tip:"Apply the time scale factor with its square in the force unit."},
  {id:66,chapter:"Units and Measurements",topic:"Dimensional analysis",priority:"High",level:"Moderate",prompt:"Which expression has the dimensions of energy?",options:["mv/r","mv²","mv²/r","mvr"],answer:1,solution:"[mv²] = M(LT⁻¹)² = ML²T⁻², which is the dimension of energy.",tip:"Check all base dimensions M, L and T."},
  {id:67,chapter:"Units and Measurements",topic:"Dimensional analysis",priority:"High",level:"Moderate",prompt:"The frequency of a mass-spring oscillator depends on spring constant k and mass m. Which dependence is dimensionally possible?",options:["√(k/m)","√(m/k)","k/m","km"],answer:0,solution:"[k] = MT⁻², so [k/m] = T⁻². Its square root has dimensions T⁻¹, the dimension of frequency.",tip:"Dimensional analysis cannot determine a dimensionless numerical factor."},
  {id:68,chapter:"Units and Measurements",topic:"Dimensional analysis",priority:"High",level:"Easy",prompt:"The dimensional formula of pressure is:",options:["MLT⁻²","ML⁻¹T⁻²","ML²T⁻²","M⁰L⁻¹T⁻²"],answer:1,solution:"Pressure = force/area = (MLT⁻²)/L² = ML⁻¹T⁻².",tip:"Pressure and energy density have identical dimensions."},
  {id:69,chapter:"Units and Measurements",topic:"Dimensional analysis",priority:"High",level:"Moderate",prompt:"A quantity X is defined as (force × velocity)/power. X is:",options:["Dimensionless","A time","A length","A mass"],answer:0,solution:"Force × velocity has dimensions MLT⁻² × LT⁻¹ = ML²T⁻³, the dimensions of power. The ratio is dimensionless.",tip:"A ratio of quantities with identical dimensions has no dimensions."},
  {id:70,chapter:"Units and Measurements",topic:"Dimensional analysis",priority:"High",level:"Moderate",prompt:"If y = at + bt² represents displacement as a function of time, the dimensions of b are:",options:["LT⁻¹","LT⁻²","L","T⁻²"],answer:1,solution:"Each term in the sum must have dimensions of length. Thus [b]T² = L, so [b] = LT⁻².",tip:"Every additive term in a physical equation must have the same dimensions."},
  {id:71,chapter:"Units and Measurements",topic:"Dimensional analysis",priority:"High",level:"Easy",prompt:"Which pair has identical dimensions but represents different physical quantities?",options:["Work and torque","Force and pressure","Momentum and energy","Power and force"],answer:0,solution:"Both work and torque have dimensions force × distance = ML²T⁻², but work is scalar while torque is an axial vector.",tip:"Dimensional equality does not imply physical equivalence."},
  {id:72,chapter:"Units and Measurements",topic:"Dimensional analysis",priority:"High",level:"Moderate",prompt:"The speed of a transverse wave on a stretched string depends on tension F and linear mass density μ. Which expression has the dimensions of speed?",options:["√(Fμ)","√(F/μ)","F/μ","μ/F"],answer:1,solution:"[F/μ] = (MLT⁻²)/(ML⁻¹) = L²T⁻². Its square root has dimensions LT⁻¹.",tip:"Linear mass density is mass per unit length."},


  {id:73,chapter:"Units and Measurements",topic:"Significant figures and error propagation",priority:"High",level:"Easy",prompt:"How many significant figures are present in 0.004050?",options:["3","4","5","6"],answer:1,solution:"Leading zeros are not significant. The digits 4, 0, 5 and final decimal zero are significant, giving four.",tip:"Captive zeros and trailing decimal zeros count; leading zeros do not."},
  {id:74,chapter:"Units and Measurements",topic:"Significant figures and error propagation",priority:"High",level:"Easy",prompt:"Evaluate 12.4 + 3.26 with correct precision.",options:["15.66","15.7","15.660","16.0"],answer:1,solution:"The sum is 15.66. For addition, retain the least number of decimal places: one, so the result is 15.7.",tip:"Addition and subtraction are rounded by decimal places."},
  {id:75,chapter:"Units and Measurements",topic:"Significant figures and error propagation",priority:"High",level:"Moderate",prompt:"A length is measured as (5.0 ± 0.1) cm. Its percentage error is:",options:["0.2%","2%","5%","10%"],answer:1,solution:"Percentage error = (0.1/5.0) × 100 = 2%.",tip:"Percentage error is relative error multiplied by 100."},
  {id:76,chapter:"Units and Measurements",topic:"Significant figures and error propagation",priority:"High",level:"Moderate",prompt:"If z = xy and percentage errors in x and y are 2% and 3%, the maximum percentage error in z is:",options:["1%","5%","6%","0.5%"],answer:1,solution:"For a product, maximum fractional errors add: 2% + 3% = 5%.",tip:"For products and quotients, add percentage errors."},
  {id:77,chapter:"Units and Measurements",topic:"Significant figures and error propagation",priority:"High",level:"Moderate",prompt:"If R = A²/B³ and percentage errors in A and B are 1% and 2%, the maximum percentage error in R is:",options:["3%","5%","6%","8%"],answer:3,solution:"The relative error is 2(1%) + 3(2%) = 8%, because the powers multiply the corresponding percentage errors.",tip:"Use absolute values of exponents when propagating maximum errors."},
  {id:78,chapter:"Units and Measurements",topic:"Significant figures and error propagation",priority:"High",level:"Easy",prompt:"The number 8.376 rounded to three significant figures is:",options:["8.37","8.38","8.40","8.376"],answer:1,solution:"Retain 8, 3 and 7. The next digit is 6, so 7 rounds up to 8: 8.38.",tip:"Inspect the first discarded digit to decide rounding."},
  {id:79,chapter:"Units and Measurements",topic:"Significant figures and error propagation",priority:"High",level:"Moderate",prompt:"The side of a square is measured with a maximum percentage error of 1%. The maximum percentage error in its area is:",options:["1%","2%","3%","4%"],answer:1,solution:"Area A = l², so ΔA/A ≈ 2Δl/l. The maximum percentage error is 2%.",tip:"A squared quantity doubles the percentage error."},
  {id:80,chapter:"Units and Measurements",topic:"Significant figures and error propagation",priority:"High",level:"Easy",prompt:"Four readings of a length are 2.1 cm, 2.2 cm, 2.0 cm and 2.1 cm. Their mean is:",options:["2.0 cm","2.1 cm","2.2 cm","2.4 cm"],answer:1,solution:"Mean = (2.1 + 2.2 + 2.0 + 2.1)/4 = 8.4/4 = 2.1 cm.",tip:"For repeated observations, calculate the arithmetic mean."},
  {id:81,chapter:"Units and Measurements",topic:"Significant figures and error propagation",priority:"High",level:"Easy",prompt:"In 0.006020, which zeros are significant?",options:["Only zeros before 6","Only the zero between 6 and 2","Only the final zero","The zero between 6 and 2 and the final zero"],answer:3,solution:"Zeros before 6 are leading and insignificant. The zero between nonzero digits and the final decimal zero are significant.",tip:"A decimal trailing zero communicates measurement precision."},


  {id:82,chapter:"Kinematics",topic:"Relative motion",priority:"High",level:"Easy",prompt:"A moves east at 4 m/s and B moves east at 1 m/s. Velocity of A relative to B is:",options:["5 m/s east","3 m/s east","3 m/s west","4 m/s east"],answer:1,solution:"v_AB = v_A − v_B = 4 − 1 = 3 m/s east.",tip:"Relative velocity is a vector difference."},
  {id:83,chapter:"Kinematics",topic:"Relative motion",priority:"High",level:"Moderate",prompt:"Two cars move towards each other at 20 m/s and 15 m/s. Their closing speed is:",options:["5 m/s","15 m/s","20 m/s","35 m/s"],answer:3,solution:"For opposite directions, relative speed is the sum: 20 + 15 = 35 m/s.",tip:"Approaching objects have closing speed equal to the sum of their speeds."},
  {id:84,chapter:"Kinematics",topic:"Relative motion",priority:"High",level:"Moderate",prompt:"A boat moves at 5 m/s relative to still water; river current is 3 m/s east. If the boat points east, its ground speed is:",options:["2 m/s east","3 m/s east","5 m/s east","8 m/s east"],answer:3,solution:"Ground velocity = boat velocity relative to water + current = 5 + 3 = 8 m/s east.",tip:"Add velocities using the relation v_boat,ground = v_boat,water + v_water,ground."},
  {id:85,chapter:"Kinematics",topic:"Relative motion",priority:"High",level:"Moderate",prompt:"Rain falls vertically at 10 m/s. A person runs horizontally at 10 m/s. Magnitude of rain velocity relative to the person is:",options:["10 m/s","10√2 m/s","20 m/s","5√2 m/s"],answer:1,solution:"The relative velocity has perpendicular components 10 m/s vertically and 10 m/s horizontally. Magnitude = √(100 + 100) = 10√2 m/s.",tip:"For perpendicular relative-velocity components, use Pythagoras."},
  {id:86,chapter:"Kinematics",topic:"Relative motion",priority:"High",level:"Moderate",prompt:"Two trains of lengths 100 m and 150 m move in the same direction at 20 m/s and 15 m/s. Time for the faster train to overtake completely is:",options:["10 s","25 s","50 s","100 s"],answer:2,solution:"Relative speed = 20 − 15 = 5 m/s. Distance = 100 + 150 = 250 m. Time = 250/5 = 50 s.",tip:"For complete overtaking, the relative distance includes both train lengths."},
  {id:87,chapter:"Kinematics",topic:"Relative motion",priority:"High",level:"Moderate",prompt:"A swimmer moves at 4 m/s perpendicular to a river bank relative to water. Current is 3 m/s. Magnitude of ground velocity is:",options:["1 m/s","4 m/s","5 m/s","7 m/s"],answer:2,solution:"The components are perpendicular, so ground speed = √(4² + 3²) = 5 m/s.",tip:"The ground-velocity direction differs from the swimmer's heading."},
  {id:88,chapter:"Kinematics",topic:"Relative motion",priority:"High",level:"Moderate",prompt:"Particle A has velocity 6î m/s and B has velocity 8ĵ m/s. Magnitude of velocity of A relative to B is:",options:["2 m/s","10 m/s","14 m/s","48 m/s"],answer:1,solution:"v_AB = 6î − 8ĵ. Its magnitude is √(6² + 8²) = 10 m/s.",tip:"Subtract vectors first, then find the magnitude."},
  {id:89,chapter:"Kinematics",topic:"Relative motion",priority:"High",level:"Easy",prompt:"Two cyclists move in opposite directions at 6 m/s and 4 m/s. Their relative speed is:",options:["2 m/s","4 m/s","6 m/s","10 m/s"],answer:3,solution:"Opposite directions give relative speed 6 + 4 = 10 m/s.",tip:"Assign signs to velocities before subtracting."},
  {id:90,chapter:"Kinematics",topic:"Relative motion",priority:"High",level:"Moderate",prompt:"An aircraft has velocity 100 km/h north relative to air. Wind blows east at 100 km/h. Its ground speed is:",options:["100 km/h","100√2 km/h","200 km/h","50√2 km/h"],answer:1,solution:"The two components are perpendicular. Ground speed = √(100² + 100²) = 100√2 km/h.",tip:"Aircraft and wind velocities must be added as vectors."},

  {id:91,chapter:"Kinematics",topic:"Projectile motion and graphs",priority:"High",level:"Easy",prompt:"For ideal projectile motion, the horizontal acceleration is:",options:["g","g/2","Zero","Dependent on mass"],answer:2,solution:"Gravity acts vertically downward. With air resistance neglected, horizontal acceleration is zero.",tip:"Resolve projectile motion into independent horizontal and vertical components."},
  {id:92,chapter:"Kinematics",topic:"Projectile motion and graphs",priority:"High",level:"Moderate",prompt:"A projectile is launched at 20 m/s at 30° above horizontal. Taking g = 10 m/s², its maximum height is:",options:["5 m","10 m","15 m","20 m"],answer:0,solution:"H = u²sin²θ/(2g) = 400 × 1/4 ÷ 20 = 5 m.",tip:"Only the vertical component determines maximum height."},
  {id:93,chapter:"Kinematics",topic:"Projectile motion and graphs",priority:"High",level:"Moderate",prompt:"For a projectile launched and landing at the same level with fixed speed, range is maximum at:",options:["30°","45°","60°","90°"],answer:1,solution:"R = u²sin2θ/g. The maximum occurs when sin2θ = 1, hence θ = 45°.",tip:"This assumes equal launch and landing heights."},
  {id:94,chapter:"Kinematics",topic:"Projectile motion and graphs",priority:"High",level:"Moderate",prompt:"A projectile is launched at 20 m/s at 60°. For g = 10 m/s², its time of flight is:",options:["√3 s","2 s","2√3 s","4 s"],answer:2,solution:"T = 2u sinθ/g = 40 × √3/2 ÷ 10 = 2√3 s.",tip:"Time of flight depends on the initial vertical velocity."},
  {id:95,chapter:"Kinematics",topic:"Projectile motion and graphs",priority:"High",level:"Easy",prompt:"At the highest point of an ideal projectile trajectory:",options:["Velocity is zero","Vertical velocity is zero","Acceleration is zero","Horizontal velocity is zero"],answer:1,solution:"Only the vertical component of velocity becomes zero momentarily. Horizontal velocity remains constant and acceleration is g downward.",tip:"Do not confuse zero vertical velocity with zero total velocity."},
  {id:96,chapter:"Kinematics",topic:"Projectile motion and graphs",priority:"High",level:"Moderate",prompt:"Two projectiles are launched with equal speeds at 30° and 60° on level ground. Their ranges are:",options:["In ratio 1:2","In ratio 2:1","Equal","In ratio 1:√3"],answer:2,solution:"Range is proportional to sin2θ. sin60° = sin120° = √3/2, so the ranges are equal.",tip:"Complementary launch angles give equal ranges on level ground."},
  {id:97,chapter:"Kinematics",topic:"Projectile motion and graphs",priority:"High",level:"Easy",prompt:"Initial horizontal and vertical velocity components of a projectile are 12 m/s and 5 m/s. Initial speed is:",options:["7 m/s","13 m/s","17 m/s","60 m/s"],answer:1,solution:"u = √(12² + 5²) = 13 m/s.",tip:"The speed is the magnitude of the velocity vector."},
  {id:98,chapter:"Kinematics",topic:"Projectile motion and graphs",priority:"High",level:"Moderate",prompt:"A projectile is launched at 10 m/s at 30° and lands at its launch height. For g = 10 m/s², range is:",options:["5√3 m","10 m","10√3 m","20 m"],answer:0,solution:"R = u²sin2θ/g = 100 × sin60°/10 = 5√3 m.",tip:"Use sin2θ in the range formula."},
  {id:99,chapter:"Kinematics",topic:"Projectile motion and graphs",priority:"High",level:"Advanced",prompt:"A projectile is launched at speed u at angle θ. At what time is its velocity perpendicular to its initial velocity?",options:["u/(g sinθ)","u/(g cosθ)","2u sinθ/g","u/g"],answer:0,solution:"Initial velocity is (u cosθ,u sinθ); at time t it is (u cosθ,u sinθ−gt). Their dot product is u²−ug t sinθ. Setting it to zero gives t = u/(g sinθ).",tip:"Perpendicular vectors have zero dot product."},

];

const quickPriorityChapters = new Set([
  "Ray Optics", "Current Electricity", "Rotational Motion", "Units and Measurements",
  "Properties of Solids and Fluids", "Kinematics", "Moving Charges and Magnetism",
  "Electrostatics", "Laws of Motion", "Wave Optics"
]);

// Historical paper analysis: 2024–26 share and average questions per paper.
// Chapter labels are aligned to the closest chapter names used in this practice bank.
const recentAnalysis = [
  { chapter: "Ray Optics", share: "6.4%", perPaper: "1.71", rank: 1 },
  { chapter: "Current Electricity", share: "6.3%", perPaper: "1.69", rank: 2 },
  { chapter: "Rotational Motion", share: "6.1%", perPaper: "1.64", rank: 3 },
  { chapter: "Units and Measurements", share: "6.1%", perPaper: "1.64", rank: 4 },
  { chapter: "Properties of Solids and Fluids", share: "5.1%", perPaper: "1.36", rank: 5 },
  { chapter: "Kinematics", share: "4.8%", perPaper: "1.28", rank: 6 },
  { chapter: "Moving Charges and Magnetism", share: "4.8%", perPaper: "1.28", rank: 7 },
  { chapter: "Electrostatics", share: "4.6%", perPaper: "1.22", rank: 8 },
  { chapter: "Laws of Motion", share: "4.5%", perPaper: "1.21", rank: 9 },
  { chapter: "Wave Optics", share: "4.3%", perPaper: "1.14", rank: 10 },
  { chapter: "Thermodynamics", share: "3.5%", perPaper: "0.95", rank: 14 },
  { chapter: "Gravitation", share: "3.2%", perPaper: "0.84", rank: 15 },
  { chapter: "Kinetic Theory of Gases", share: "3.1%", perPaper: "0.83", rank: 16 },
  { chapter: "Electromagnetic Waves", share: "3.0%", perPaper: "0.81", rank: 17 },
  { chapter: "Alternating Current", share: "2.9%", perPaper: "0.78", rank: 18 },
  { chapter: "Atoms", share: "2.8%", perPaper: "0.76", rank: 19 },
  { chapter: "Work, Energy and Power", share: "2.8%", perPaper: "0.76", rank: 20 },
  { chapter: "Electromagnetic Induction", share: "2.8%", perPaper: "0.74", rank: 21 },
  { chapter: "Oscillations", share: "2.6%", perPaper: "0.71", rank: 22 },
  { chapter: "Nuclei", share: "2.6%", perPaper: "0.69", rank: 23 },
  { chapter: "Waves", share: "1.9%", perPaper: "0.52", rank: 24 },
  { chapter: "Thermal Properties of Matter", share: "1.9%", perPaper: "0.50", rank: 25 },
  { chapter: "Magnetism and Matter", share: "0.9%", perPaper: "0.24", rank: 27 }
];


const repeatedConcepts2026 = [
  { name: "Logic Gates", count: 10 },
  { name: "Hooke’s Law", count: 9 },
  { name: "Lens Maker’s Formula", count: 9 },
  { name: "Dimensions", count: 9 },
  { name: "Adiabatic Process", count: 8 },
  { name: "Projectile Motion", count: 6 },
  { name: "Parallel Grouping of Resistance", count: 5 },
  { name: "Einstein Photoelectric Equation", count: 5 }
];

export default function PhysicsQuestionBank() {
  const [chapter, setChapter] = useState("All chapters");
  const [topic, setTopic] = useState("All topics");
  const [level, setLevel] = useState("All levels");
  const [query, setQuery] = useState("");
  const [showSolutions, setShowSolutions] = useState<Record<number, boolean>>({});
  const [answers, setAnswers] = useState<Record<number, number>>(() => {
    try { return JSON.parse(localStorage.getItem("jee-vault-physics-answers-v2") || "{}") as Record<number, number>; } catch { return {}; }
  });
  const [done, setDone] = useState<number[]>(() => {
    try { return JSON.parse(localStorage.getItem("jee-vault-physics-solved-v2") || "[]") as number[]; } catch { return []; }
  });
  const [practiceRoute, setPracticeRoute] = useState<"important" | "all">("important");
  const [showTopics, setShowTopics] = useState(true);

  const availableTopics = useMemo(() => topicMap
    .filter(item => chapter === "All chapters" || item.chapter === chapter)
    .flatMap(item => item.topics), [chapter]);

  const visible = useMemo(() => {
    const filtered = questions.filter(q =>
      (chapter === "All chapters" || q.chapter === chapter) &&
      (topic === "All topics" || q.topic === topic) &&
      (level === "All levels" || q.level === level) &&
      (practiceRoute === "all" || quickPriorityChapters.has(q.chapter)) &&
      (query.trim() === "" || `${q.chapter} ${q.topic} ${q.prompt}`.toLowerCase().includes(query.toLowerCase()))
    );
    if (practiceRoute === "important") {
      const rank = new Map(recentAnalysis.map(item => [item.chapter, item.rank]));
      filtered.sort((a, b) => (rank.get(a.chapter) ?? 99) - (rank.get(b.chapter) ?? 99) || a.id - b.id);
    }
    return filtered;
  }, [chapter, topic, level, query, practiceRoute]);

  const attempted = Object.keys(answers).length;
  const correct = questions.filter(q => answers[q.id] === q.answer).length;
  const completedTopics = topicMap.flatMap(group => group.topics)
    .filter(name => questions.some(q => q.topic === name && done.includes(q.id))).length;
  const totalTopics = topicMap.reduce((sum, group) => sum + group.topics.length, 0);
  const topicCoverage = topicMap.flatMap(group => group.topics.map(name => ({
    name,
    chapter: group.chapter,
    count: questions.filter(q => q.topic === name).length
  })));
  const topicsAtTarget = topicCoverage.filter(item => item.count >= 10).length;
  const questionsNeeded = topicCoverage.reduce((sum, item) => sum + Math.max(0, 10 - item.count), 0);

  function chooseAnswer(id: number, option: number) {
    setAnswers(previous => {
      const next = { ...previous, [id]: option };
      try { localStorage.setItem("jee-vault-physics-answers-v2", JSON.stringify(next)); } catch { /* storage may be unavailable */ }
      return next;
    });
  }

  function toggleDone(id: number) {
    setDone(previous => {
      const next = previous.includes(id) ? previous.filter(value => value !== id) : [...previous, id];
      try { localStorage.setItem("jee-vault-physics-solved-v2", JSON.stringify(next)); } catch { /* storage may be unavailable */ }
      return next;
    });
  }

  function resetProgress() {
    setAnswers({});
    setDone([]);
    setShowSolutions({});
    try {
      localStorage.removeItem("jee-vault-physics-answers-v2");
      localStorage.removeItem("jee-vault-physics-solved-v2");
    } catch { /* storage may be unavailable */ }
  }

  return <section className="physicsBank">
    <header className="physicsBankHero">
      <span className="eyebrow">PHYSICS ONLY · JEE MAIN FOCUS</span>
      <h2>Topic-wise question practice</h2>
      <p>Original practice questions mapped to the chapter/topic plan. These are not copied PYQs or guaranteed predictions.</p>
      <div className="physicsBankStats">
        <div><b>{topicMap.length}</b><span>Chapters mapped</span></div>
        <div><b>{questions.length}</b><span>Questions available</span></div>
        <div><b>{correct}/{attempted}</b><span>Correct / attempted</span></div>
        <div><b>{topicsAtTarget}/{totalTopics}</b><span>Topics with 10+ questions</span></div>
      </div>
      <div className="physicsBankProgress"><div><span>Topics with at least one marked-solved question</span><b>{completedTopics}/{totalTopics}</b></div><i><span style={{width:`${completedTopics/totalTopics*100}%`}}/></i></div>
      <div className="physicsCoverageProgress"><div><span>Question-bank target: 10 questions per topic</span><b>{topicsAtTarget}/{totalTopics} topics complete</b></div><i><span style={{width:`${topicsAtTarget/totalTopics*100}%`}}/></i><small>{questionsNeeded} additional questions needed to reach the minimum across all mapped topics. Counts reflect questions actually in the bank.</small></div>
    </header>

    <div className="physicsBankNotice"><Star size={16}/><span><b>Priority guide:</b> High and Medium are revision priorities, not predictions. A topic is not considered mastered just because one question is solved.</span></div>


    <section className="physicsAnalysisPanel">
      <div className="physicsTopicHead"><div><span className="eyebrow">LAST 3 YEARS · 2024–2026</span><h3>What to practise first</h3></div><span className="physicsAnalysisBadge">Trend guide</span></div>
      <p>Ranked by counted question share across analysed shifts, not a guarantee for the next paper. Use this to order revision—not to skip the rest.</p>
      <div className="physicsAnalysisGrid">
        {recentAnalysis.slice(0,10).map(item => <div key={item.chapter}><b>#{item.rank} {item.chapter}</b><span>{item.share} of questions · {item.perPaper} per paper</span></div>)}
      </div>
      <details className="physicsAnalysisDetails"><summary>Show more chapter trends</summary><div className="physicsAnalysisGrid">{recentAnalysis.slice(10).map(item => <div key={item.chapter}><b>#{item.rank} {item.chapter}</b><span>{item.share} · {item.perPaper} per paper</span></div>)}</div></details>
      <div className="physicsRepeated2026"><b>Repeated concepts reported in 2026</b><div>{repeatedConcepts2026.map(item => <span key={item.name}>{item.name}<strong>{item.count}×</strong></span>)}</div></div>
      <small>Source: Shiwam’s Classes counted 1,550 Physics questions from 58 shifts in 2024–26. Repeated-concept counts are separately reported by Edurack for 2026. Chapter labels and grouping can vary by analysis provider. Historical frequency is not a prediction.</small>
    </section>
    <div className="physicsRouteSwitch">
      <div><b>Choose your practice route</b><span>{practiceRoute === "important" ? "Short-time route: recent high-frequency chapters first." : "Full route: questions from every mapped topic."}</span></div>
      <div><button className={practiceRoute === "important" ? "active" : ""} onClick={() => setPracticeRoute("important")}>Important first</button><button className={practiceRoute === "all" ? "active" : ""} onClick={() => setPracticeRoute("all")}>All topics</button></div>
    </div>
    <div className="physicsBankToolbar">
      <label>Search topics or questions<input value={query} onChange={e => setQuery(e.target.value)} placeholder="e.g. Gauss law, lens, SHM"/></label>
      <label>Chapter<select value={chapter} onChange={e => {setChapter(e.target.value);setTopic("All topics");}}><option>All chapters</option>{topicMap.map(x => <option key={x.chapter}>{x.chapter}</option>)}</select></label>
      <label>Topic<select value={topic} onChange={e => setTopic(e.target.value)}><option>All topics</option>{availableTopics.map(name => <option key={name}>{name}</option>)}</select></label>
      <label>Difficulty<select value={level} onChange={e => setLevel(e.target.value)}>{["All levels","Easy","Moderate","Advanced"].map(x => <option key={x}>{x}</option>)}</select></label>
      <span className="physicsRouteHint"><Star size={15}/> {practiceRoute === "important" ? "Showing high-yield route" : "Showing complete topic bank"}</span>
    </div>

    <div className="physicsTopicHead"><div><span className="eyebrow">CHAPTER ROADMAP</span><h3>Topics to cover</h3></div><button onClick={() => setShowTopics(v => !v)}>{showTopics ? <ChevronUp size={17}/> : <ChevronDown size={17}/>} {showTopics ? "Hide" : "Show"}</button></div>
    {showTopics && <div className="physicsTopicGrid">{topicMap.filter(x => chapter === "All chapters" || x.chapter === chapter).map(group => <article key={group.chapter}><div><b>{group.chapter}</b><span className={group.priority.toLowerCase()}>{group.priority} focus</span></div><ul>{group.topics.map(name => {
      const topicQuestions = questions.filter(q => q.topic === name);
      const solvedCount = topicQuestions.filter(q => done.includes(q.id)).length;
      return <li key={name}><span>{name}</span><small>{topicQuestions.length}/10+ questions · {solvedCount} solved</small></li>;
    })}</ul></article>)}</div>}

    <div className="physicsTopicHead"><div><span className="eyebrow">ACTIVE PRACTICE</span><h3>{visible.length} questions</h3></div><button onClick={resetProgress}><RotateCcw size={15}/> Reset progress</button></div>
    {visible.length === 0 ? <p className="mockMuted">No questions match these filters yet. Try another topic or difficulty.</p> : visible.map(q => {
      const chosen = answers[q.id];
      const answered = chosen !== undefined;
      const isCorrect = chosen === q.answer;
      return <article className="physicsPracticeQuestion" key={q.id}>
        <div className="physicsPracticeMeta"><span>Q{q.id} · {q.chapter}</span><div><span className={q.priority.toLowerCase()}>{q.priority} priority</span><span>{q.level}</span></div></div>
        <small className="physicsTopicTag">{q.topic}</small>
        <h4>{q.prompt}</h4>
        <div className="physicsPracticeOptions">{q.options.map((option, oi) => <button type="button" key={option} className={answered && oi === q.answer ? "correct" : answered && oi === chosen ? "incorrect" : ""} disabled={answered} onClick={() => chooseAnswer(q.id, oi)}><b>{String.fromCharCode(65 + oi)}</b><span>{option}</span></button>)}</div>
        {answered && <div className={`physicsAnswerFeedback ${isCorrect ? "right" : "wrong"}`}>{isCorrect ? "Correct answer." : `Not quite. Correct answer: ${String.fromCharCode(65 + q.answer)}.`} {isCorrect ? "Now review why the method works." : "Read the worked solution and retry this idea later."}</div>}
        <div className="physicsPracticeActions">
          <button onClick={() => setShowSolutions(s => ({...s,[q.id]:!s[q.id]}))}>{showSolutions[q.id] ? "Hide solution" : "Show worked solution"}</button>
          <button className={done.includes(q.id) ? "solved" : ""} onClick={() => toggleDone(q.id)}>{done.includes(q.id) ? <CheckCircle2 size={15}/> : <BookOpenCheck size={15}/>} {done.includes(q.id) ? "Marked solved" : "Mark solved"}</button>
          {answered && <button onClick={() => setAnswers(previous => {const next={...previous};delete next[q.id];try{localStorage.setItem("jee-vault-physics-answers-v2",JSON.stringify(next));}catch{}return next;})}>Try again</button>}
        </div>
        {showSolutions[q.id] && <div className="physicsPracticeSolution"><b>Correct answer: {String.fromCharCode(65 + q.answer)}. {q.options[q.answer]}</b><p>{q.solution}</p><small><b>Exam tip:</b> {q.tip}</small></div>}
      </article>;
    })}
    <p className="physicsBankFoot">Coverage is shown honestly: topic progress means you marked at least one available question solved; it does not certify mastery. Complete the question set and then practise official shift-wise PYQs and timed mixed sets.</p>
  </section>;
}