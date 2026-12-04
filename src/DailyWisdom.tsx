import { useEffect, useMemo, useState } from "react";
import { Bookmark, BookmarkCheck, Check, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";

type Theme = { topic:string; hook:string; principle:string; example:string; action:string };
type Lens = { category:string; angle:string; example:string; action:string };
const themes: Theme[] = [
{topic:"Make better decisions",hook:"A good decision starts with a clear question.",principle:"Separate what you know, what you assume and what you still need to find out. Then compare realistic options against the same criteria.",example:"Before choosing a course, compare its syllabus, time, cost and the work it helps you do.",action:"Write the decision, two options and three comparison criteria."},
{topic:"Protect your attention",hook:"Your attention is a limited resource.",principle:"Frequent interruptions make it harder to stay with complex work. Reduce avoidable switches and give one task a clear time window.",example:"Keep one tab open for the task and check messages after a planned work block.",action:"Try one 20-minute distraction-free session."},
{topic:"Build useful habits",hook:"Make the next good action easy to start.",principle:"A reliable cue, a small action and a repeatable time make habits easier to practise. Start small before increasing difficulty.",example:"After breakfast, review one page of notes; repeat before adding more pages.",action:"Attach a two-minute action to an existing routine."},
{topic:"Understand money",hook:"A budget is a map for your money.",principle:"Track income and spending, separate needs from wants, and plan for goals. A budget should fit real circumstances, not an unrealistic ideal.",example:"Record transport, food and subscriptions for a week before deciding what to change.",action:"Write down every expense for seven days."},
{topic:"Think critically",hook:"A confident claim still needs evidence.",principle:"Check the source, date, evidence and alternative explanations. Distinguish facts, interpretations and opinions.",example:"A viral graph may leave out its scale or the group being measured.",action:"Verify one surprising claim before sharing it."},
{topic:"Communicate clearly",hook:"Clarity is a form of respect.",principle:"State the context, the point and the next step. Ask a question when you are unsure instead of guessing another person's meaning.",example:"Could you explain what you mean by the second step? I want to make sure I understand.",action:"Turn one vague message into a clear request."},
{topic:"Learn deeply",hook:"Remembering requires retrieval, not just rereading.",principle:"Try to recall an idea without looking, check what you missed and revisit it later. Spaced practice helps strengthen memory.",example:"Close the book and explain a concept in your own words, then correct the gaps.",action:"Use a five-minute self-test after learning."},
{topic:"Plan your future",hook:"Build skills that keep doors open.",principle:"A plan gives direction, while transferable skills preserve options. Review plans when you gain new information.",example:"Alongside a career-specific skill, practise writing, numeracy and problem-solving.",action:"Choose one transferable skill to practise this week."},
{topic:"Stay safe online",hook:"Your personal information has value.",principle:"Share the minimum necessary, use unique passwords and enable two-step verification where possible. Never share login codes with strangers.",example:"A message asking for an OTP to 'verify' your account is a warning sign.",action:"Review one account's security settings."},
{topic:"Understand psychology",hook:"A thought is not automatically a fact.",principle:"Notice the thought, look for evidence and consider another explanation. Feelings are real experiences, but interpretations can be checked.",example:"Instead of 'I never improve', look at what changed between your first and latest attempt.",action:"Replace one absolute statement with a specific observation."},
{topic:"Manage uncertainty",hook:"You do not need certainty to take a sensible next step.",principle:"List what is known, what is unknown and what small action could reduce uncertainty without creating unnecessary risk.",example:"Ask for the official eligibility criteria before making plans around an exam.",action:"Find one reliable source for an unanswered question."},
{topic:"Build a reputation",hook:"Reliability is built in small moments.",principle:"Keep realistic promises, communicate delays early and finish agreed tasks. Trust grows when actions match words.",example:"If you cannot meet a deadline, explain early and suggest a realistic alternative.",action:"Choose one small promise and keep it today."},
{topic:"Understand investing",hook:"Higher possible returns usually come with higher risk.",principle:"No investment return is guaranteed. Learn about risk, fees, time horizon and diversification before making decisions; avoid pressure and quick-profit promises.",example:"A stranger promising to double money quickly is a major warning sign, not an opportunity.",action:"Learn the difference between saving and investing."},
{topic:"Use technology wisely",hook:"A tool can help thinking, but cannot replace judgement.",principle:"Check outputs from AI and other tools, protect private data and understand work before relying on it.",example:"Use an AI explanation as a starting point, then verify it with a textbook or trusted source.",action:"Fact-check one important digital answer."},
{topic:"Improve conversations",hook:"Listen to understand before preparing your reply.",principle:"Summarise the other person's point and ask if you understood correctly. This reduces avoidable conflict.",example:"So your main concern is the timing, not the task itself—is that right?",action:"Ask one clarifying question in your next conversation."},
{topic:"Understand probability",hook:"Possible does not mean likely.",principle:"Probability describes likelihood, not certainty. Ask how often something happens and what evidence supports the estimate.",example:"One person winning a prize does not tell you the chance for every participant.",action:"When you hear 'it can happen', ask 'how often?'"},
{topic:"Protect your energy",hook:"Rest is part of effective learning.",principle:"Sleep, breaks and a sustainable routine support attention and memory. More hours are not automatically better hours.",example:"After a focused session, step away briefly and return with a defined next task.",action:"Set a consistent wind-down time tonight."},
{topic:"Solve problems",hook:"Define the problem before searching for a solution.",principle:"A clear problem statement prevents wasted effort. Identify the goal, constraints and what success would look like.",example:"Instead of 'my app is broken', write which screen fails, what you expected and what happened.",action:"Describe one problem in a single precise sentence."},
{topic:"Understand inflation",hook:"Money's purchasing power can change over time.",principle:"Inflation is a general rise in prices. Compare changes in costs over time rather than assuming the same amount always buys the same basket.",example:"If everyday items become more expensive, the same allowance buys fewer items.",action:"Learn what a consumer price index measures."},
{topic:"Give useful feedback",hook:"Feedback should describe work, not attack identity.",principle:"Point to a specific behaviour, explain its effect and suggest a next step. Actionable feedback is easier to use.",example:"The explanation needs one more example is useful; you are bad at this is not.",action:"Give one specific, respectful suggestion."},
{topic:"Create opportunities",hook:"Small finished projects can demonstrate ability.",principle:"A portfolio of clear, completed work gives others evidence of what you can do. Explain the goal, your role and what you learned.",example:"A simple webpage with a short project note can show practical learning.",action:"Finish one small project and document it."},
{topic:"Avoid scams",hook:"Urgency and secrecy are common pressure tactics.",principle:"Pause when someone demands immediate payment, asks for codes or promises guaranteed profit. Verify independently with a trusted person or official channel.",example:"Do not click a payment link just because a message says your account will close today.",action:"Memorise: pause, verify, then decide."},
{topic:"Think long term",hook:"Compare today's comfort with tomorrow's consequences.",principle:"Look at immediate effects and longer-term effects. Neither should be ignored; the best choice often balances both.",example:"Practising a difficult basic skill may feel slow now but make future tasks easier.",action:"Write the one-week and one-year effects of a choice."},
{topic:"Read information carefully",hook:"A headline is not the whole story.",principle:"Read beyond the headline. Check sample size, date, method and limitations before accepting a conclusion.",example:"A survey of a small group may not represent an entire country.",action:"Open the original source behind one headline."},
{topic:"Develop curiosity",hook:"Broad knowledge helps connect ideas.",principle:"Explore subjects beyond your immediate goals. History, economics, science and art can offer new ways to understand everyday questions.",example:"Basic economics can help explain why prices and incentives influence choices.",action:"Learn five new terms from an unfamiliar subject."},
{topic:"Make routines resilient",hook:"A useful plan should survive an ordinary bad day.",principle:"Set a minimum version of a habit for busy days. Consistency is easier when the plan does not depend on perfect conditions.",example:"If a full workout is not possible, a short walk may preserve the routine.",action:"Define the smallest version of one important habit."},
{topic:"Understand compound growth",hook:"Time can change how growth accumulates.",principle:"Compounding means growth can build on earlier growth. Real results depend on rates, fees, inflation, taxes and risk; nothing is guaranteed.",example:"Interest left in an account may itself earn interest over time.",action:"Compare simple interest with compound interest."},
{topic:"Handle mistakes",hook:"A mistake is information about the process.",principle:"Identify what happened, why it happened and what change could prevent a repeat. Avoid turning one outcome into a judgement about your whole ability.",example:"If you misread a question, practise underlining its exact requirement next time.",action:"Write one lesson from a recent mistake."},
{topic:"Review your direction",hook:"A plan should guide you, not trap you.",principle:"Review goals periodically against new evidence, interests and circumstances. Adjusting a plan after learning more is sensible.",example:"At month-end, note what worked, what changed and what deserves attention next.",action:"Schedule a ten-minute monthly review."},
{topic:"Make knowledge useful",hook:"Knowledge becomes powerful when you apply it.",principle:"After learning an idea, explain it, test it or use it to solve a small real problem. Application reveals gaps that passive reading can hide.",example:"After learning percentages, calculate a discount and check the final price.",action:"Apply one thing you learned today."}
];

const lenses: Lens[] = [
{category:"Future & Planning",angle:"Plan for options",example:"Keep a main route and a realistic alternative; both can use the same foundational skills.",action:"Write one goal and one backup route."},
{category:"Psychology",angle:"Notice your mental pattern",example:"Name the thought or feeling, then check what the evidence actually says.",action:"Pause and write one balanced interpretation."},
{category:"Money & Financial Literacy",angle:"Use a money lens",example:"Compare cost, risk, fees and long-term value instead of focusing on a flashy promise.",action:"Check one financial term before making a choice."},
{category:"Communication",angle:"Make the message clearer",example:"State the context, your point and the next step without blaming the other person.",action:"Practise one clear question or request."},
{category:"Career & Skills",angle:"Turn it into a skill",example:"A small finished task can show more than a long list of plans.",action:"Choose a small skill-building task."},
{category:"Technology",angle:"Check the tool",example:"Understand what a tool can and cannot do, and verify important outputs.",action:"Test one claim or result before relying on it."},
{category:"Discover Neuroscience",angle:"Explore how the brain works",example:"Neuroscience studies the brain and nervous system, including how networks of neurons support perception, movement, memory and learning.",action:"Learn one brain-related term and explain it in your own words."},
{category:"Decision Making",angle:"Compare choices fairly",example:"Use the same criteria for each option and include possible downsides.",action:"List two options and three criteria."},
{category:"Digital Safety",angle:"Protect your information",example:"Avoid sharing passwords, one-time codes or unnecessary personal details.",action:"Review one privacy setting."},
{category:"Learning & Habits",angle:"Practise deliberately",example:"Recall the idea from memory, check gaps and repeat after a delay.",action:"Do a short self-test today."}
];

const neuroscienceFacts = [
"Neurons communicate at specialised junctions called synapses. Chemical messengers called neurotransmitters can carry signals across many synapses.",
"The brain is plastic: experience and practice can change the strength and organisation of neural connections over time.",
"The hippocampus is important for forming many kinds of new memories and for navigating places.",
"The prefrontal cortex contributes to planning, decision-making and controlling attention; it works with many other brain regions.",
"The cerebellum helps coordinate movement and balance, and also contributes to some forms of learning.",
"Your senses do not simply record the world. The brain combines incoming signals with context and prior expectations to interpret them.",
"Sleep supports memory processing. Different sleep stages are associated with different aspects of memory and brain function.",
"Attention is selective: the brain prioritises some information while much other information receives less processing.",
"Neuroplasticity does not mean the brain can learn anything instantly. Change depends on practice, feedback, time and many biological factors.",
"The amygdala is part of a network involved in processing emotionally important information; it is not simply a single 'fear centre'.",
"Working memory lets you temporarily hold and use a limited amount of information while doing a task.",
"The brain uses prediction as well as sensory input to interpret what is happening around you.",
"Motor learning improves through repeated practice and feedback, as the nervous system refines movement patterns.",
"Neurons have specialised structures: dendrites receive many inputs, while axons carry signals away from the cell body.",
"The blood-brain barrier helps regulate which substances move from the bloodstream into much of the brain tissue.",
"Different brain regions work in networks. Complex abilities such as language and reasoning do not live in only one tiny spot.",
"Memory is reconstructive. Recalling an event can involve rebuilding it from stored information rather than replaying a perfect recording.",
"The visual system processes features such as edges, motion and colour through interacting pathways.",
"Glial cells support neurons in several ways, including maintaining the environment around them and helping with insulation.",
"Stress can affect attention and memory. Its effects depend on intensity, duration, context and the individual.",
"Neurotransmitters are chemical signalling molecules; the same neurotransmitter can have different effects in different circuits.",
"The brain's reward systems help learning by signalling outcomes that matter, but motivation is influenced by many interacting factors.",
"Language uses distributed brain networks for understanding and producing speech, reading and writing.",
"Brain development continues through adolescence and into early adulthood, with different systems maturing on different timelines.",
"Exercise can influence brain health through several pathways, including blood flow, sleep and molecules involved in neural function.",
"Habits involve learning in brain circuits that connect cues, actions and outcomes; habits can be reshaped with repeated practice.",
"Pain is an experience created by the nervous system using sensory, emotional and contextual information; it is not a simple damage meter.",
"Smell has close connections with brain systems involved in emotion and memory, which helps explain why scents can evoke vivid recollections.",
"The spinal cord is part of the central nervous system and carries information between the brain and the rest of the body.",
"Scientific understanding of the brain changes as new methods and evidence emerge; a single brain scan rarely explains a person's thoughts or personality."
];


type AnimeQuote = { line:string; note:string; scene:string; mood:string };
const animeQuotes: AnimeQuote[] = [
{line:"You do not need to become fearless. You only need to take the next honest step.",note:"Courage can be quiet. Begin while the doubt is still there.",scene:"Before the first train",mood:"dawn"},
{line:"A slow chapter is still part of the story.",note:"Progress is not measured by how fast someone else moves.",scene:"The long way home",mood:"blue"},
{line:"Even the night sky is made of distant lights.",note:"Small efforts matter, even when the result is not visible yet.",scene:"A sky full of stars",mood:"night"},
{line:"Do not let one difficult day write your whole identity.",note:"A hard moment is an event, not your entire story.",scene:"Rain on the window",mood:"rain"},
{line:"Your future is built in ordinary minutes.",note:"A little practice, repeated with care, becomes meaningful over time.",scene:"The quiet library",mood:"gold"},
{line:"You can change direction without calling the journey a failure.",note:"Learning something new can make a different path the wiser one.",scene:"The crossroads",mood:"dawn"},
{line:"Some victories are simply keeping a promise to yourself.",note:"Quiet consistency deserves recognition too.",scene:"The empty sports field",mood:"blue"},
{line:"Do not race someone whose road you cannot see.",note:"People have different starting points, support and challenges.",scene:"Clouds over the city",mood:"night"},
{line:"A closed door can teach you what to build next.",note:"Disappointment can become information for your next attempt.",scene:"The old station",mood:"rain"},
{line:"Let curiosity be louder than the fear of looking new.",note:"Every expert once had a first question.",scene:"The rooftop observatory",mood:"gold"},
{line:"You are allowed to begin again with better knowledge.",note:"A reset is not wasted when you carry the lesson forward.",scene:"Morning after rain",mood:"dawn"},
{line:"Protect the dream, but respect the daily work it asks of you.",note:"Ambition becomes useful when it has a practical next step.",scene:"The workshop lights",mood:"blue"},
{line:"Not every quiet season is an empty season.",note:"Some growth happens before anyone else can notice it.",scene:"Winter garden",mood:"night"},
{line:"Be proud of the questions that make you think deeper.",note:"Good questions are often the beginning of real understanding.",scene:"The classroom at dusk",mood:"gold"},
{line:"You can be kind and still have boundaries.",note:"Respect includes how you treat yourself and your time.",scene:"The lantern street",mood:"rain"},
{line:"A plan is a compass, not a cage.",note:"Adjust it when evidence, priorities or circumstances change.",scene:"The mountain pass",mood:"dawn"},
{line:"Your attention is a small light. Choose where to point it.",note:"Give important things a fair chance by reducing needless distractions.",scene:"City lights below",mood:"blue"},
{line:"The strongest comeback begins with an honest review.",note:"Notice what worked, what did not and what you can change.",scene:"The practice room",mood:"gold"},
{line:"You do not have to explain every step to people who are not walking it.",note:"Listen to useful feedback, but keep ownership of your choices.",scene:"A quiet bridge",mood:"night"},
{line:"Make room for wonder; the world is bigger than today's worry.",note:"Learning beyond your routine can open unexpected doors.",scene:"The ocean horizon",mood:"dawn"},
{line:"Discipline is remembering what matters when the mood changes.",note:"Make the useful action small enough to repeat.",scene:"The early train",mood:"blue"},
{line:"A mistake is a map of where your method needs work.",note:"Study the process instead of turning one result into a label.",scene:"The notebook desk",mood:"gold"},
{line:"Do not confuse being busy with moving forward.",note:"Choose one meaningful task and finish it with care.",scene:"The station clock",mood:"rain"},
{line:"You can admire someone else's light without dimming your own.",note:"Inspiration does not need to become comparison.",scene:"Festival lanterns",mood:"night"},
{line:"Rest is not leaving the journey; it is caring for the traveller.",note:"Recovery helps make effort sustainable.",scene:"The lakeside evening",mood:"blue"},
{line:"The next version of you is shaped by what you practise today.",note:"Choose a small action that matches the person you hope to become.",scene:"Sunrise on the stairs",mood:"dawn"},
{line:"Be patient with the parts of life that take practice.",note:"Skill, trust and understanding are built through repeated effort.",scene:"The old dojo",mood:"gold"},
{line:"A meaningful life is made of more than one achievement.",note:"Make space for health, relationships, curiosity and joy too.",scene:"The summer festival",mood:"rain"},
{line:"When the path feels unclear, make the next step clear.",note:"You do not need the whole map to take a sensible first step.",scene:"The glowing footpath",mood:"night"},
{line:"Keep becoming someone your younger self would feel safe with.",note:"Let your progress include patience, honesty and kindness.",scene:"The last light of day",mood:"dawn"}
];


type CharacterQuote = AnimeQuote & { character:string; series:string };
const characterQuotes: CharacterQuote[] = [

{character:"Floch Forster",series:"Attack on Titan",line:"Strong opinions deserve careful examination before they become decisions.",note:"Pause to compare evidence, consequences and other perspectives.",scene:"The city square",mood:"rain"},
{character:"Pieck Finger",series:"Attack on Titan",line:"A calm mind can notice options that panic overlooks.",note:"Slow down enough to assess the situation before choosing.",scene:"The quiet watch",mood:"night"},
{character:"Gabi Braun",series:"Attack on Titan",line:"Learning can change the story you tell yourself about other people.",note:"Seek context and listen before judging.",scene:"A wider horizon",mood:"dawn"},
{character:"Ymir",series:"Attack on Titan",line:"Self-respect includes making choices that reflect your own values.",note:"Notice when outside pressure is steering your decisions.",scene:"The open sky",mood:"gold"},
{character:"Sakura Haruno",series:"Naruto",line:"Real strength includes patience, practice and asking for help.",note:"Build skills steadily and learn from people with experience.",scene:"The healing garden",mood:"dawn"},
{character:"Rock Lee",series:"Naruto",line:"A consistent routine can make progress visible over time.",note:"Practise fundamentals and track small improvements.",scene:"The training steps",mood:"gold"},
{character:"Jiraiya",series:"Naruto",line:"A good teacher helps you become curious, not dependent.",note:"Ask questions and practise explaining ideas independently.",scene:"The travelling road",mood:"blue"},
{character:"Gaara",series:"Naruto",line:"The way you treat others can change as you learn and grow.",note:"Choose empathy and accountability in everyday interactions.",scene:"The desert sunrise",mood:"dawn"},
{character:"Usopp",series:"One Piece",line:"Creativity helps you find another route when the first plan fails.",note:"Experiment with safe alternatives and learn from each attempt.",scene:"The workshop deck",mood:"gold"},
{character:"Franky",series:"One Piece",line:"Build things with care, then improve them through testing.",note:"A first version is a starting point; feedback makes it better.",scene:"The shipyard",mood:"blue"},
{character:"Brook",series:"One Piece",line:"A little joy can help you keep perspective during hard work.",note:"Make room for humour, rest and meaningful connections.",scene:"The music deck",mood:"night"},
{character:"Jinbe",series:"One Piece",line:"Steadiness matters when emotions and circumstances become turbulent.",note:"Take a breath, gather facts and respond thoughtfully.",scene:"The calm sea",mood:"dawn"},
{character:"Kyojuro Rengoku",series:"Demon Slayer",line:"Bring care and commitment to the task in front of you.",note:"Focus on doing the next useful thing with integrity.",scene:"The flame-lit station",mood:"gold"},
{character:"Giyu Tomioka",series:"Demon Slayer",line:"Quiet effort still counts, even when it goes unnoticed.",note:"Measure your progress by honest practice, not applause.",scene:"The waterfall path",mood:"blue"},
{character:"Shinobu Kocho",series:"Demon Slayer",line:"Knowledge becomes useful when paired with thoughtful action.",note:"Check reliable information before making important choices.",scene:"The butterfly garden",mood:"dawn"},
{character:"Kento Nanami",series:"Jujutsu Kaisen",line:"Protect your time by deciding what deserves your effort.",note:"Set realistic priorities and make space for recovery.",scene:"The evening city",mood:"night"},
{character:"Maki Zenin",series:"Jujutsu Kaisen",line:"Your growth is not limited by someone else's expectations.",note:"Choose a skill and practise it with a plan that fits you.",scene:"The training hall",mood:"gold"},
{character:"Yuta Okkotsu",series:"Jujutsu Kaisen",line:"Confidence can grow through responsibility and steady support.",note:"Ask for guidance and take manageable steps toward competence.",scene:"The quiet courtyard",mood:"blue"},
{character:"Toru Oikawa",series:"Haikyuu!!",line:"Talent improves when preparation meets honest feedback.",note:"Review performance and choose one specific adjustment.",scene:"The practice court",mood:"gold"},
{character:"Kei Nishinoya",series:"Haikyuu!!",line:"A team gets stronger when everyone contributes with purpose.",note:"Notice what your group needs and communicate clearly.",scene:"The gym lights",mood:"dawn"},
{character:"Piccolo",series:"Dragon Ball",line:"Patience and repetition are part of becoming dependable.",note:"Keep practising the basics even after you improve.",scene:"The quiet lookout",mood:"blue"},
{character:"Gohan",series:"Dragon Ball",line:"Curiosity and learning can be strengths in their own right.",note:"Make time to explore interests beyond one narrow goal.",scene:"The study desk",mood:"gold"},
{character:"All Might",series:"My Hero Academia",line:"Encouragement matters most when it helps someone take their own step.",note:"Support others without taking away their independence.",scene:"The city at sunrise",mood:"dawn"},
{character:"Katsuki Bakugo",series:"My Hero Academia",line:"Turn frustration into a specific plan for improvement.",note:"Identify one skill to practise instead of reacting to a setback.",scene:"The training arena",mood:"night"},
{character:"Kurapika",series:"Hunter × Hunter",line:"Strong goals still need balance, reflection and sound judgement.",note:"Review the cost of a choice as well as its possible reward.",scene:"The archive room",mood:"blue"},
{character:"Leorio",series:"Hunter × Hunter",line:"A useful ambition connects personal effort with helping others.",note:"Build practical skills that can make a positive difference.",scene:"The hospital garden",mood:"dawn"},
{character:"Stark",series:"Frieren: Beyond Journey's End",line:"Bravery can mean taking one manageable step while uncertain.",note:"Break intimidating tasks into smaller actions.",scene:"The mountain village",mood:"gold"},
{character:"Himmel",series:"Frieren: Beyond Journey's End",line:"Small acts of kindness can stay meaningful for a long time.",note:"Choose one considerate action without expecting a reward.",scene:"The flower meadow",mood:"dawn"},
{character:"Rukia Kuchiki",series:"Bleach",line:"A new perspective can help you understand an old problem.",note:"Try explaining the issue from another person's point of view.",scene:"The moonlit bridge",mood:"night"},
{character:"Ichigo Kurosaki",series:"Bleach",line:"Responsibility begins with noticing what is within your control.",note:"Separate what you can influence from what you cannot.",scene:"The city rooftops",mood:"blue"},
{character:"L",series:"Death Note",line:"Careful reasoning begins by checking assumptions.",note:"Look for evidence that could prove your first idea wrong.",scene:"The midnight desk",mood:"night"},
{character:"Misa Amane",series:"Death Note",line:"Self-worth should not depend on someone else's approval.",note:"Keep your own values and trusted support in view.",scene:"The city lights",mood:"gold"}
,
{character:"Eren Yeager",series:"Attack on Titan",line:"Freedom asks you to understand the weight of your choices.",note:"Think beyond the first impulse; choices affect other people too.",scene:"Wings of freedom",mood:"night"},
{character:"Mikasa Ackerman",series:"Attack on Titan",line:"Protect what matters, but remember to protect your own future too.",note:"Care and courage work best with balance and clear judgement.",scene:"A promise kept",mood:"dawn"},
{character:"Armin Arlert",series:"Attack on Titan",line:"A curious mind can find a door where fear sees a wall.",note:"Ask questions, gather evidence and consider another point of view.",scene:"The map room",mood:"blue"},
{character:"Levi Ackerman",series:"Attack on Titan",line:"When the moment comes, make the best choice with what you know.",note:"You cannot control every outcome, but you can prepare thoughtfully.",scene:"Quiet resolve",mood:"rain"},
{character:"Erwin Smith",series:"Attack on Titan",line:"A meaningful goal is built from many difficult, deliberate steps.",note:"Break a large ambition into actions you can take today.",scene:"The long horizon",mood:"gold"},
{character:"Hange Zoë",series:"Attack on Titan",line:"Stay curious enough to question what everyone assumes.",note:"Curiosity and careful testing help turn uncertainty into learning.",scene:"The experiment room",mood:"blue"},
{character:"Jean Kirstein",series:"Attack on Titan",line:"You can grow into responsibility before you feel fully ready.",note:"Start with one useful contribution and learn as you go.",scene:"First light",mood:"dawn"},
{character:"Sasha Blouse",series:"Attack on Titan",line:"Make space for small joys while working toward big goals.",note:"A good life needs more than achievement; notice the good around you.",scene:"The warm kitchen",mood:"gold"},
{character:"Historia Reiss",series:"Attack on Titan",line:"Your identity is not limited to the role others chose for you.",note:"Reflect on your values and make choices that are genuinely yours.",scene:"The open field",mood:"dawn"},
{character:"Reiner Braun",series:"Attack on Titan",line:"Strength includes admitting when you need help or a new plan.",note:"Honest reflection is a better starting point than pretending.",scene:"After the storm",mood:"rain"},
{character:"Annie Leonhart",series:"Attack on Titan",line:"Quiet persistence can carry you through a long season of practice.",note:"Small repeated efforts build skill more reliably than sudden bursts.",scene:"The training ground",mood:"blue"},
{character:"Connie Springer",series:"Attack on Titan",line:"Do not underestimate the value of showing up for your team.",note:"Reliability is a skill: communicate, contribute and follow through.",scene:"Together on the road",mood:"gold"},
{character:"Naruto Uzumaki",series:"Naruto",line:"A setback can become a reason to learn, not a reason to quit.",note:"Review what happened and choose one thing to improve next time.",scene:"The village at sunrise",mood:"dawn"},
{character:"Sasuke Uchiha",series:"Naruto",line:"Focus is powerful when it is guided by a clear purpose.",note:"Decide what matters before giving your attention away.",scene:"The quiet path",mood:"night"},
{character:"Itachi Uchiha",series:"Naruto",line:"Look beyond what is visible before deciding what is true.",note:"Context matters; seek evidence before reaching a conclusion.",scene:"The moonlit leaves",mood:"night"},
{character:"Kakashi Hatake",series:"Naruto",line:"A strong team makes room for trust, learning and different strengths.",note:"Ask for help when needed and share what you know.",scene:"The practice field",mood:"blue"},
{character:"Shikamaru Nara",series:"Naruto",line:"A calm plan can save energy for the decisions that matter.",note:"Prioritise, simplify and avoid making every task urgent.",scene:"Cloud watching",mood:"gold"},
{character:"Hinata Hyuga",series:"Naruto",line:"Confidence can grow quietly each time you try again.",note:"Notice your progress instead of waiting to feel fearless.",scene:"The morning practice",mood:"dawn"},
{character:"Monkey D. Luffy",series:"One Piece",line:"Keep your sense of wonder while you work toward a far horizon.",note:"Big goals feel more possible when curiosity stays alive.",scene:"Beyond the sea",mood:"blue"},
{character:"Roronoa Zoro",series:"One Piece",line:"Mastery is built by returning to the basics with patience.",note:"Repeat fundamentals and measure progress honestly.",scene:"The training deck",mood:"gold"},
{character:"Nami",series:"One Piece",line:"Know your resources and make a thoughtful plan for the journey.",note:"Budgeting time and money gives you more choices later.",scene:"The navigator's chart",mood:"dawn"},
{character:"Sanji",series:"One Piece",line:"Skill means more when it is used with care for others.",note:"Let competence and kindness strengthen each other.",scene:"The galley lights",mood:"gold"},
{character:"Nico Robin",series:"One Piece",line:"Learning history helps you understand the world you live in.",note:"Read widely, check sources and stay open to new evidence.",scene:"The old library",mood:"night"},
{character:"Tony Tony Chopper",series:"One Piece",line:"Asking questions is part of becoming better at helping.",note:"Curiosity and reliable knowledge matter more than pretending to know.",scene:"The little clinic",mood:"blue"},
{character:"Tanjiro Kamado",series:"Demon Slayer",line:"Gentleness and determination can exist in the same person.",note:"Be firm about your goals without being harsh to yourself or others.",scene:"The wisteria path",mood:"dawn"},
{character:"Nezuko Kamado",series:"Demon Slayer",line:"Your actions can show care even when words are difficult.",note:"Small thoughtful choices can make others feel supported.",scene:"Lanterns in the evening",mood:"gold"},
{character:"Zenitsu Agatsuma",series:"Demon Slayer",line:"You can take a useful step even while feeling uncertain.",note:"Courage is often action taken with nerves still present.",scene:"Thunder after rain",mood:"night"},
{character:"Inosuke Hashibira",series:"Demon Slayer",line:"Energy becomes progress when you pair it with learning.",note:"Pause, observe and adjust instead of relying only on force.",scene:"The mountain trail",mood:"blue"},
{character:"Satoru Gojo",series:"Jujutsu Kaisen",line:"Confidence works best when it keeps making room for growth.",note:"Stay capable of learning, even when you are good at something.",scene:"The bright city",mood:"blue"},
{character:"Yuji Itadori",series:"Jujutsu Kaisen",line:"How you treat people is part of the legacy you leave.",note:"Choose empathy and responsibility in everyday decisions.",scene:"The school courtyard",mood:"dawn"},
{character:"Megumi Fushiguro",series:"Jujutsu Kaisen",line:"Think carefully about what deserves your effort and loyalty.",note:"Spend energy according to your values, not outside pressure.",scene:"The shadow garden",mood:"night"},
{character:"Nobara Kugisaki",series:"Jujutsu Kaisen",line:"You can respect others without shrinking who you are.",note:"Healthy confidence includes self-respect and respect for others.",scene:"The city crossing",mood:"gold"},
{character:"Shoyo Hinata",series:"Haikyuu!!",line:"A small start can still lead to a remarkable skill.",note:"Practise the basics and let progress accumulate.",scene:"The gym at sunrise",mood:"dawn"},
{character:"Tobio Kageyama",series:"Haikyuu!!",line:"Talent improves when you learn to work with other people.",note:"Listen, adapt and make teamwork part of your skill.",scene:"The open court",mood:"blue"},
{character:"Kei Tsukishima",series:"Haikyuu!!",line:"You do not need to love every step to do it well.",note:"Consistency can carry you through tasks that feel difficult.",scene:"The late practice",mood:"night"},
{character:"Koshi Sugawara",series:"Haikyuu!!",line:"Support can be a strength, not a lesser role.",note:"Teams need encouragers, organisers and quiet problem-solvers too.",scene:"The team bench",mood:"gold"},
{character:"Son Goku",series:"Dragon Ball",line:"Stay willing to learn from people who challenge your limits.",note:"Treat feedback as a chance to improve, not a threat.",scene:"The mountain summit",mood:"dawn"},
{character:"Vegeta",series:"Dragon Ball",line:"Compete with yesterday's habits, not someone else's highlight reel.",note:"Track your own effort and choose realistic improvements.",scene:"The training chamber",mood:"night"},
{character:"Izuku Midoriya",series:"My Hero Academia",line:"Preparation turns good intentions into useful action.",note:"Study the problem, practise the skill and ask for feedback.",scene:"The notebook desk",mood:"blue"},
{character:"Shoto Todoroki",series:"My Hero Academia",line:"Your past can inform you without deciding your whole future.",note:"You can learn from where you came from and still choose your path.",scene:"The winter-to-spring sky",mood:"dawn"},
{character:"Killua Zoldyck",series:"Hunter × Hunter",line:"Choose friends and goals that let you grow with honesty.",note:"Trust, boundaries and good judgement all matter.",scene:"The starlit road",mood:"night"},
{character:"Gon Freecss",series:"Hunter × Hunter",line:"Let curiosity lead you to experiences that teach you something.",note:"Explore thoughtfully and stay aware of your limits.",scene:"The green horizon",mood:"blue"},
{character:"Frieren",series:"Frieren: Beyond Journey's End",line:"Time gives ordinary moments meaning; notice them while they are here.",note:"Make room for relationships and small experiences, not only milestones.",scene:"The long golden road",mood:"gold"},
{character:"Fern",series:"Frieren: Beyond Journey's End",line:"Quiet routines can make room for steady, dependable progress.",note:"Simple habits reduce the effort needed to begin.",scene:"The morning window",mood:"dawn"}
];



const animeSceneIds=[
 "bg-087","bg-308","bg-315","bg-328","bg-331","bg-332","bg-335","bg-338","bg-342","bg-344",
 "bg-346","bg-349","bg-353","bg-451","bg-452","bg-453","bg-454","bg-455","bg-457","bg-458",
 "bg-089","bg-080","bg-081","bg-082","bg-083","bg-084","bg-085","bg-086","bg-088","bg-147",
 "bg-198","bg-202","bg-211","bg-221","bg-227","bg-229","bg-236","bg-248","bg-256","bg-003",
 "bg-026","bg-027","bg-028","bg-029","bg-030","bg-031","bg-032","bg-033","bg-121","bg-133",
 "bg-145","bg-170","bg-193","bg-200","bg-201","bg-205","bg-207","bg-208","bg-468","bg-113",
 "bg-114","bg-115","bg-116","bg-117","bg-119","bg-167","bg-191","bg-247","bg-276","bg-288",
 "bg-289","bg-449","bg-006","bg-043","bg-044","bg-045","bg-046","bg-047","bg-048","bg-123",
 "bg-149","bg-165","bg-172","bg-182","bg-215","bg-232","bg-238","bg-245","bg-254","bg-270",
 "bg-401","bg-465","bg-009","bg-060","bg-160","bg-187","bg-064","bg-300","bg-062"
];
const animeSceneUrl=(index:number,cycle:number)=>{
 const scene=animeSceneIds[((index+cycle*17)%animeSceneIds.length+animeSceneIds.length)%animeSceneIds.length];
 const time=["sunset","night","day"][(cycle+Math.floor(index/7))%3];
 return `https://anibg.com/i/s/${scene}/${time}-1920.jpg`;
};
const wisdomArtIcon=(category:string)=>{
 const icons:Record<string,string>={"Future & Planning":"🧭","Psychology":"🧠","Money & Financial Literacy":"✦","Communication":"💬","Career & Skills":"🏔️","Technology":"⌘","Discover Neuroscience":"🧬","Decision Making":"🔀","Digital Safety":"🛡️","Learning & Habits":"📖"};
 return icons[category]||"✦";
};

const wisdomArtFile=(category:string)=>{
 const map:Record<string,string>={
 "Future & Planning":"career.svg","Psychology":"psychology.svg","Money & Financial Literacy":"money.svg",
 "Communication":"communication.svg","Career & Skills":"career.svg","Technology":"technology.svg",
 "Discover Neuroscience":"neuroscience.svg","Decision Making":"decisions.svg","Digital Safety":"safety.svg","Learning & Habits":"learning.svg"
 };
 return map[category]||"attention.svg";
};
function todayKey(){const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
function dayNumber(){const d=new Date();return Math.floor((d.getTime()-new Date(d.getFullYear(),0,0).getTime())/86400000);}
export default function DailyWisdom(){
 const key=todayKey(), day=(dayNumber()-1)%themes.length, theme=themes[day];
 const lessons=useMemo(()=>lenses.map((lens,i)=>{const brain=lens.category==="Discover Neuroscience";return ({ ...lens, title:brain?"Discover Neuroscience — "+lens.angle:theme.topic+" — "+lens.angle, hook:brain?"Your brain is a living network that keeps adapting.":theme.hook, idea:brain?"A small neuroscience insight: "+neuroscienceFacts[day]+ " Brain research is complex, so treat short facts as an introduction rather than a diagnosis or a complete explanation.":theme.principle+" "+lens.angle+" is one useful way to apply this idea.", example:brain?neuroscienceFacts[day]:lens.example+" "+theme.example, action:brain?"Reflect: where might this idea connect to learning, sleep or everyday behaviour?":lens.action+" "+theme.action});}),[day]);
 const [index,setIndex]=useState(0);
 const [view,setView]=useState<"lessons"|"anime">("lessons");
 const [quoteIndex,setQuoteIndex]=useState(0);
 const [savedQuotes,setSavedQuotes]=useState<string[]>(()=>{try{return JSON.parse(localStorage.getItem("jee-vault-anime-saved")||"[]");}catch{return[];}});
 const [saved,setSaved]=useState<string[]>(()=>{try{return JSON.parse(localStorage.getItem("jee-vault-wisdom-saved")||"[]");}catch{return[];}});
 const [done,setDone]=useState<string[]>(()=>{try{return JSON.parse(localStorage.getItem("jee-vault-wisdom-done-"+key)||"[]");}catch{return[];}});
 const toggle=(value:string,list:string[],setter:(v:string[])=>void,storage:string)=>{const next=list.includes(value)?list.filter(x=>x!==value):[...list,value];setter(next);localStorage.setItem(storage,JSON.stringify(next));};
 const animeInspirations=["One Piece · adventure","Naruto · perseverance","Demon Slayer · family and courage","Jujutsu Kaisen · responsibility","Haikyuu!! · teamwork","My Hero Academia · growth","Attack on Titan · freedom and choices","Dragon Ball · steady improvement","Fullmetal Alchemist · consequences","Death Note · ethics and choices","Spy x Family · trust","Frieren · time and memory","Hunter × Hunter · curiosity","Bleach · identity","Slam Dunk · practice","Your Name · connection","A Silent Voice · empathy","Mob Psycho 100 · self-control","Vinland Saga · peace","Dr. Stone · curiosity"];
 const dailyQuotes=useMemo(()=>{const shift=dayNumber();const total=characterQuotes.length;return Array.from({length:total},(_,i)=>characterQuotes[(shift*7+i)%total]);},[key]);
 const reelIndex=((quoteIndex%dailyQuotes.length)+dailyQuotes.length)%dailyQuotes.length;
 const reelCycle=Math.floor(Math.abs(quoteIndex)/dailyQuotes.length);
 const quote=dailyQuotes[reelIndex];
 const [characterImage,setCharacterImage]=useState("");
 useEffect(()=>{
  if(!quote.character){setCharacterImage("");return;}
  const controller=new AbortController();
  setCharacterImage("");
  const query="query ($search: String) { Character(search: $search) { name { full } image { large } } }";
  fetch("https://graphql.anilist.co",{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify({query,variables:{search:quote.character}}),signal:controller.signal})
   .then(response=>{if(!response.ok)throw new Error("Character image unavailable");return response.json();})
   .then(data=>{const result=data?.data?.Character;if(result?.image?.large)setCharacterImage(result.image.large);})
   .catch(()=>{});
  return ()=>controller.abort();
 },[quote.character]);
 const inspiration=quote.character?quote.series:animeInspirations[quoteIndex%animeInspirations.length];
 const toggleQuote=()=>{const next=savedQuotes.includes(quote.line)?savedQuotes.filter(x=>x!==quote.line):[...savedQuotes,quote.line];setSavedQuotes(next);localStorage.setItem("jee-vault-anime-saved",JSON.stringify(next));};
 const moveQuote=(delta:number)=>setQuoteIndex(current=>current+delta);
 const lesson=lessons[index];
 const move=(delta:number)=>setIndex(current=>Math.max(0,Math.min(lessons.length-1,current+delta)));
 return <section className="content wisdomPage">
  <div className="wisdomHeading"><span className="eyebrow">YOUR DAILY KNOWLEDGE DROP</span><h2>Daily Wisdom</h2><p>{key} · Day {day+1} of 30 · 10 short lessons</p><div className="wisdomCount"><b>{done.length}/10 learned</b><span>Lesson {index+1} of 10</span></div></div>
  <div className="wisdomModeSwitch" role="tablist" aria-label="Wisdom sections">
   <button role="tab" aria-selected={view==="lessons"} className={view==="lessons"?"active":""} onClick={()=>setView("lessons")}>Daily Lessons</button>
   <button role="tab" aria-selected={view==="anime"} className={view==="anime"?"active":""} onClick={()=>setView("anime")}>✦ Anime Wisdom</button>
  </div>
  {view==="anime" ? <section className="animeWisdom" onTouchStart={e=>{(e.currentTarget as HTMLElement).dataset.reelY=String(e.touches[0].clientY);}} onTouchEnd={e=>{const start=Number((e.currentTarget as HTMLElement).dataset.reelY||0),diff=e.changedTouches[0].clientY-start;if(Math.abs(diff)>55)moveQuote(diff<0?1:-1);}}>
   <div className="animeReelProgress" aria-label="Quote progress">{dailyQuotes.map((q,i)=><button key={i} aria-label={"Go to quote "+(i+1)} className={i===reelIndex?"current":i<reelIndex?"watched":""} onClick={()=>setQuoteIndex(i)} />)}</div>
   <div className={"animeQuoteScene scene-"+quote.mood+" series-"+quote.series.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")} style={{backgroundImage:`linear-gradient(180deg,rgba(7,15,30,.10) 0%,rgba(7,15,30,.18) 34%,rgba(7,15,30,.86) 100%),url("${animeSceneUrl(reelIndex,reelCycle)}")`,backgroundSize:"cover",backgroundPosition:"center"}}>
    
    
    <div className="animeQuoteTop"><span>✦ ANIME WISDOM</span><span>{String(reelIndex+1).padStart(2,"0")} / {dailyQuotes.length}</span></div>
    {characterImage&&<img className="animeCharacterPortrait" src={characterImage} alt={quote.character+" character artwork"} loading="lazy" referrerPolicy="no-referrer"/>}
    <div className="animeQuoteContent"><span className="animeSceneTag">{quote.scene}</span><span className="animeInspirationTag">{quote.series}</span>{quote.character&&<span className="animeCharacterTag">✦ {quote.character}</span>}<h3>“{quote.line}”</h3><p>{quote.note}</p></div>
    <div className="animeQuoteBottom"><span>AN ORIGINAL VAULT QUOTE</span><button onClick={toggleQuote} aria-label={savedQuotes.includes(quote.line)?"Remove saved quote":"Save quote"}>{savedQuotes.includes(quote.line)?<BookmarkCheck size={19}/>:<Bookmark size={19}/>}</button></div>
    <button className="animeReelPrev" aria-label="Previous quote" onClick={()=>moveQuote(-1)} /><button className="animeReelNext" aria-label="Next quote" onClick={()=>moveQuote(1)} />
   </div>
   <div className="animeQuoteControls"><button onClick={()=>moveQuote(-1)}><ChevronLeft size={17}/> Previous</button><span>{savedQuotes.length} saved · swipe up/down</span><button onClick={()=>moveQuote(1)}>Next <ChevronRight size={17}/></button></div>
   <p className="animeQuoteFoot">76 character spotlights with character portraits loaded on demand from AniList and cinematic 1920×1080 scenery from AniBG. Portrait images remain hosted by their source; an internet connection is required. Character quotes are original Vault writing.</p>
  </section> : <>
  <div className="wisdomProgress"><i><span style={{width:(done.length*10)+"%"}}/></i></div>
  <article className="wisdomVertical" onTouchStart={e=>{(e.currentTarget as HTMLElement).dataset.touchX=String(e.touches[0].clientX);}} onTouchEnd={e=>{const start=Number((e.currentTarget as HTMLElement).dataset.touchX||0),diff=e.changedTouches[0].clientX-start;if(Math.abs(diff)>45)move(diff<0?1:-1);}}>
   <div className="wisdomVisual" style={{backgroundImage:`linear-gradient(180deg,rgba(9,25,48,.08) 0%,rgba(9,25,48,.14) 35%,rgba(7,20,38,.84) 100%),url("${import.meta.env.BASE_URL}wisdom-art/${wisdomArtFile(lesson.category)}")`,backgroundSize:"cover",backgroundPosition:"center"}}><div className="wisdomVisualTop"><span><Sparkles size={14}/> DAILY WISDOM</span><span>{String(index+1).padStart(2,"0")} / 10</span></div><div className="wisdomVisualCore"><span className="wisdomPill">{lesson.category}</span><div className="wisdomTopicIcon" aria-hidden="true">{wisdomArtIcon(lesson.category)}</div><small>THE IDEA</small><h3>{lesson.hook}</h3><p>{theme.topic}</p></div><div className="wisdomVisualBottom"><span>30 DAYS · 300 LESSONS</span><button onClick={()=>toggle(lesson.title,saved,setSaved,"jee-vault-wisdom-saved")} aria-label={saved.includes(lesson.title)?"Unsave lesson":"Save lesson"}>{saved.includes(lesson.title)?<BookmarkCheck/>:<Bookmark/>}</button></div></div>
   <div className="wisdomText"><h3>{lesson.title}</h3><p>{lesson.idea}</p><div><b>Example</b><p>{lesson.example}</p></div><div className="wisdomTakeaway"><b>Try this today</b><p>{lesson.action}</p></div><button className={"wisdomLearn "+(done.includes(lesson.title)?"complete":"")} onClick={()=>toggle(lesson.title,done,setDone,"jee-vault-wisdom-done-"+key)}>{done.includes(lesson.title)?<><Check size={16}/> Learned</>:<>Mark as learned</>}</button></div>
  </article>
  <div className="wisdomNav"><button onClick={()=>move(-1)} disabled={index===0}><ChevronLeft size={17}/> Previous</button><div>{lessons.map((_,i)=><button key={i} className={index===i?"active":done.includes(lessons[i].title)?"learned":""} onClick={()=>setIndex(i)} aria-label={"Open lesson "+(i+1)}/>)}</div><button onClick={()=>move(1)} disabled={index===9}>Next <ChevronRight size={17}/></button></div>
  <p className="wisdomDisclaimer">Educational content, not personalised financial, medical or career advice. Important claims and decisions should be checked with reliable sources and trusted people. Lessons are stored locally on this device; the 30-day set repeats after day 30.</p>
  </>}
 </section>;
}
