// Edit this file to change the content of the site.
const GH = 'https://github.com/ch-yousufali'

export const profile = {
  name: 'Yousuf Ali',
  tagline: 'Building the pieces of learning together',
  role: 'Software engineer',
  location: 'Remote', // shown in the footer area; edit freely
  timeZone: undefined,
  intro:
    'I’m a software engineer and computational physics student. I build web apps, games and real-time 3D, ship them in public, and open-source the work so you can build it with me.',
  email: 'ch.yousufalii@gmail.com',
  links: {
    github: GH,
    linkedin: 'https://www.linkedin.com/in/ch-yousufali',
    x: 'https://x.com/ch_yousufali',
    instagramDev: 'https://www.instagram.com/yousufali.dev',
    instagramGames: 'https://www.instagram.com/by.yousufali',
  },
  // Usernames that have no direct profile link. Shown on the Contact page with a copy button.
  handles: {
    discord: 'ch-yousufali',
    slack: 'ch-yousufali',
  },
}

// Shown in the footer and on the Contact page.
export const socials = [
  { label: 'GitHub', href: profile.links.github },
  { label: 'LinkedIn', href: profile.links.linkedin },
  { label: 'X', href: profile.links.x },
  { label: 'Instagram (Dev)', href: profile.links.instagramDev },
  { label: 'Instagram (Games)', href: profile.links.instagramGames },
]

// Roles that cycle in the hero heading.
export const roles = ['Full-stack engineer', 'Backend engineer', 'Game developer', 'WebGL developer']

// All projects. The first 3 show on the home page; the Projects page lists everything.
// `cat` is the filter on the Projects page. `live` is optional. The row opens `live` if present, otherwise `href`.
export const projects = [
  {
    title: 'Vaeryx',
    kind: 'Startup · Founder',
    cat: 'AI',
    blurb: 'An AI that phones you for 10 minutes a day to practise speaking, in any language, on any topic, even your own code. Early access is free.',
    stack: ['AI agents', 'Voice', 'Web'],
    live: 'https://vaeryx.com',
  },
  {
    title: 'Rendering Arcade',
    kind: 'Game portal',
    cat: 'Games',
    blurb: 'A browser game portal for Unity WebGL and HTML5 games, and the shop window for a 3D art studio.',
    stack: ['Next.js', 'Supabase', 'Vercel'],
    href: `${GH}/Rendering-Aracde`,
    live: 'https://renderingarcade.games',
  },
  {
    title: 'MovieFlix',
    kind: 'Streaming platform',
    cat: 'Web',
    blurb: 'A Netflix-style site over the full TMDB catalogue (movies, TV, trailers, cast) with an owner dashboard to upload and publish titles.',
    stack: ['TypeScript', 'TMDB'],
    href: `${GH}/movieflix`,
    live: 'https://movieflix.xyz',
  },
  {
    title: 'iLoveAssignments',
    cat: 'Web',
    kind: 'Web app',
    blurb: 'Turns typed text into realistic handwritten A4 pages, ready to print or save as PDF. Runs entirely in the browser.',
    stack: ['Next.js', 'TypeScript', 'FastAPI'],
    href: `${GH}/iLoveAssignments`,
    live: 'https://iloveassignments.com',
  },
  {
    title: 'Polymart',
    cat: 'Web',
    kind: 'Marketplace',
    blurb: 'A marketplace for 3D models, HDRIs and digital assets with payments, auth and cloud storage.',
    stack: ['Next.js', 'FastAPI', 'Stripe'],
    href: `${GH}/polyMart`,
  },
  {
    title: 'Table Tower',
    cat: 'Games',
    kind: 'Game dev',
    blurb: 'A game built in Unity and playable right in the browser on Rendering Arcade.',
    stack: ['Unity', 'C#', 'WebGL'],
    href: `${GH}/TableTowerGame`,
    live: 'https://renderingarcade.games/games/table-tower',
  },
  {
    title: 'Lockring',
    cat: 'WebGL',
    kind: 'WebGL',
    blurb: 'A WebGL password puzzle where every rule is a lock ring spinning around a 3D vault door.',
    stack: ['three.js', 'WebGL', 'ES modules'],
    href: `${GH}/The-Password-Game`,
  },
  {
    title: 'ITQAN',
    cat: 'AI',
    kind: 'AI research tool',
    blurb: 'Turns a traditional polyherbal formulation into a ranked research brief: compounds from different plants that hit the same protein target, each finding traced to its source data.',
    stack: ['Next.js', 'FastAPI', 'PostgreSQL'],
    href: `${GH}/EthnoSynergy`,
    live: 'https://itqan-flame.vercel.app/',
  },
  {
    title: 'Afterburn: Sunset Run',
    cat: 'WebGL',
    kind: 'WebGL',
    blurb: 'A 3D endless-runner driving game: launch ramp, traffic, lift jets, flips and stunt streaks.',
    stack: ['Three.js', 'JavaScript'],
    href: `${GH}/Tesla-Roadster-Game`,
  },
  {
    title: 'Arrow Escape',
    cat: 'Games',
    kind: 'Game dev',
    blurb: 'A logic puzzle with 100 levels: remove every arrow in the right order. Unity 6 for WebGL.',
    stack: ['Unity 6', 'C#', 'Python tools'],
    href: `${GH}/Arrow-Escape-Game`,
  },
  {
    title: 'Mountain Extreme',
    cat: 'Games',
    kind: 'Game dev',
    blurb: 'A 2D physics-based endless downhill bike game in Unity 6, with all art and audio generated from code.',
    stack: ['Unity 6', 'C#', 'WebGL'],
    href: `${GH}/Mountain-Extreme-Game`,
  },
  {
    title: 'Rendering Arcade: 5 Games',
    cat: 'Games',
    kind: 'Game dev',
    blurb: 'Five original HTML5 canvas games on one shared mini engine: Letter Lagoon, Fox Market, Block Garden, Neon Swarm and Park Out.',
    stack: ['JavaScript', 'Canvas', 'Vite'],
    href: `${GH}/rendering-arcade-5-games`,
  },
  {
    title: 'SceneForge',
    cat: 'WebGL',
    kind: 'WebGL',
    blurb: 'Text to 3D blockout for indie game developers, rendered live in the browser with Three.js and the Claude API.',
    stack: ['Next.js', 'Three.js', 'Claude API'],
    href: `${GH}/SceneForge-Hackathon`,
  },
  {
    title: 'Context-Collapse',
    cat: 'AI',
    kind: 'AI dashboard',
    blurb: 'A self-hosted dashboard that scrapes tech news, clusters related stories with Gemini and scores them by developer impact.',
    stack: ['React', 'Flask', 'Gemini'],
    href: `${GH}/Context-Collapse`,
  },
  {
    title: 'DropOff',
    cat: 'Web',
    kind: 'Hackathon build',
    blurb: 'Choose when your parcel arrives. A society desk, a runner and a confirmation code. Built solo in a weekend.',
    stack: ['Next.js', 'Postgres'],
    href: `${GH}/DropOff-hackathon`,
    live: 'https://app-psi-nine-49.vercel.app',
  },
  {
    title: 'Fitsme',
    cat: 'Web',
    kind: 'Hackathon build',
    blurb: 'One measurement profile turned into the right size for every brand, with a confidence tag and a one-line reason.',
    stack: ['Next.js', 'TypeScript'],
    href: `${GH}/Fitsme-Hackathon`,
    live: 'https://fitsme-iota.vercel.app',
  },
  {
    title: 'VoltWatch',
    cat: 'Web',
    kind: 'Civic tech',
    blurb: 'A crowdsourced, AI-assisted power outage tracker for DHA Lahore with a live outage map.',
    stack: ['Python', 'JavaScript'],
    href: `${GH}/VoultWatch-AI`,
  },
  {
    title: 'LoanShark AI',
    cat: 'AI',
    kind: 'ML',
    blurb: 'Reads loan text, extracts the key facts and flags predatory terms with a score, a label and short reasons.',
    stack: ['Python', 'scikit-learn', 'XGBoost'],
    href: `${GH}/loan-shark-ai`,
  },
  {
    title: 'MoodFilms AI',
    cat: 'AI',
    kind: 'AI app',
    blurb: 'A movie recommender that understands your mood, built on FastAPI, Gemini and the TMDB API.',
    stack: ['FastAPI', 'Gemini', 'TMDB'],
    href: `${GH}/moodfilms-ai`,
    live: 'https://moodfilms-ai.vercel.app',
  },
]

// Hackathons (newest first). `event` is the hackathon name; `solo` shows a "Solo" badge; `note` is a small extra line.
export const hackathons = [
  {
    title: 'Fitsme',
    event: 'LaunchPad Hacks',
    date: 'Nov 2026',
    solo: true,
    blurb: 'One measurement profile turned into exactly one size for every brand, with a confidence tag and a one-line reason.',
    stack: ['Next.js', 'TypeScript'],
    href: `${GH}/Fitsme-Hackathon`,
    live: 'https://fitsme-iota.vercel.app',
  },
  {
    title: 'ITQAN',
    event: 'Ethnohackathon',
    date: 'Nov 2026',
    blurb: 'Turns a traditional polyherbal formulation into a ranked research brief: compounds from different plants that hit the same protein target, each finding traced to its source data.',
    stack: ['Next.js', 'FastAPI', 'PostgreSQL'],
    href: `${GH}/EthnoSynergy`,
    live: 'https://itqan-flame.vercel.app/',
  },
  {
    title: 'DropOff',
    event: 'Next Byte Hacks V5',
    date: 'Nov 2026',
    solo: true,
    blurb: 'Choose when your parcel arrives. Society desk, runner and a confirmation code, built for Lahore first.',
    stack: ['Next.js', 'Postgres', 'Supabase'],
    href: `${GH}/DropOff-hackathon`,
    live: 'https://app-psi-nine-49.vercel.app',
  },
  {
    title: 'SceneForge',
    event: 'Hackathon entry',
    date: 'Nov 2026',
    blurb: 'Type a scene, get a 3D blockout plus a style direction, rendered live in the browser. Built for indie game developers.',
    stack: ['Next.js', 'Three.js', 'Claude API'],
    href: `${GH}/SceneForge-Hackathon`,
  },
  {
    title: 'EVE-Med',
    event: 'NASA Space hackathon',
    date: 'Oct 2026',
    note: 'Concept and product spec',
    blurb: 'A fully simulated onboard medical companion robot for astronauts that notices problems, asks the right questions and guides a protocol.',
    stack: ['Simulation', '3D', 'Decision support'],
    href: `${GH}/nasaSpaceHackathon`,
  },
  {
    title: 'VoltWatch',
    event: 'ImpactForge Hackathon',
    date: 'Jul 2026',
    blurb: 'Crowdsourced, AI-assisted power outage tracker for DHA Lahore: one-tap reports, a live map and predicted outages.',
    stack: ['Python', 'JavaScript'],
    href: `${GH}/VoultWatch-AI`,
  },
  {
    title: 'CricketIQ',
    event: 'AQX Sports Analytics Hackathon',
    date: 'Jun 2026',
    blurb: 'A live cricket win-probability engine: at any point in a match, each team\u2019s chance of winning and the moments that changed it.',
    stack: ['Python', 'Vercel', 'Railway'],
    href: `${GH}/AQX-Sports-Analytics-Hackathon`,
    live: 'https://aqx-sports-analytics-hackathon.vercel.app',
  },
]

// Open source work. Add more entries here as you open-source them; they appear in the same list format.
// `status` is an optional small line (e.g. while the repo is not public yet). `live` is optional.
export const openSource = [
  {
    title: 'iLoveAssignments',
    year: '2026',
    status: 'Going public soon',
    blurb:
      'Turns typed or pasted text into realistic handwritten A4 and US Letter pages, ready to print or save as PDF. 17 handwriting fonts, ruled, squared and dotted paper, no account and no uploads. Everything runs in your browser.',
    tags: ['Next.js', 'TypeScript', 'FastAPI'],
    href: `${GH}/iLoveAssignments`,
    live: 'https://iloveassignments.com',
  },
  {
    title: 'CHEP Department Portal',
    year: '2026',
    blurb:
      'A web app for the Centre for High Energy Physics, Punjab University. It replaces WhatsApp for department announcements, events and the faculty directory.',
    tags: ['React', 'FastAPI', 'PostgreSQL'],
    href: `${GH}/department-portal`,
  },
  {
    title: 'ITQAN',
    year: '2026',
    blurb:
      'An AI research tool for traditional polyherbal medicine, built for the Ethnohackathon. It finds compounds from different plants that act on the same protein target, shows the measured evidence behind each finding and suggests lab experiments to test it. A research tool, not medical advice.',
    tags: ['Next.js', 'FastAPI', 'PostgreSQL'],
    href: `${GH}/EthnoSynergy`,
    live: 'https://itqan-flame.vercel.app/',
  },
]

// About section text. `mark` is the gradient-coloured ending of the big sentence.
export const about = {
  lead: 'I’m a software engineer and computational physics student who learns by building, and I build in the open',
  mark: 'so we can all learn together.',
  para:
    'I study Computational Physics at the University of the Punjab, where my thesis compares classical and quantum machine learning for particle physics. Alongside that I build web apps, games and real-time 3D, take part in hackathons, and open-source what I can so you can build it with me. I care about readable code, simple architecture and good docs.',
}

// Thesis. `body` is a tiny article format: "## Heading", "- bullet", "| table | rows |", blank line between paragraphs, `code`.
export const theses = [
  {
    title: 'Classical and Quantum Machine Learning for Top-Quark Jet Tagging',
    slug: 'top-quark-jet-tagging',
    status: 'Ongoing',
    date: 'Nov 2026',
    degree: 'BS Computational Physics, University of the Punjab, Lahore',
    summary:
      'Eight models, four classical and their four quantum counterparts, trained on the same 300,000 jets and tested on the same 404,000. The best is a CNN with an AUC of 0.9807, and the quantum-kernel SVM matches its classical partner.',
    tags: ['Quantum ML', 'Particle physics', 'Python'],
    note: 'The source code for this thesis is private for now.',
    body: `## In short
This thesis asks a simple question: can a quantum machine-learning model recognise a top quark as well as its classical twin? I built eight models, four classical and their four quantum counterparts, trained them on the same data and tested them on the same jets.

- The best model is a convolutional network on jet images, with an AUC of 0.9807.
- The quantum-kernel SVM matched its classical partner almost exactly (0.9786 against 0.9785).
- The other quantum networks came close but did not beat their classical partners, even though they use 28 to 5000 times fewer parameters.
- Everything ran on an ordinary laptop CPU, with the quantum circuits simulated exactly.

## The problem: finding top quarks in a spray of particles
At the Large Hadron Collider, a top quark produced with high momentum decays into a narrow spray of particles called a jet. Most jets in the detector come from lighter quarks and gluons, the so-called QCD background. Telling the rare top-quark jets apart from this flood of ordinary ones is a standard task in particle physics called top tagging.

## Why compare classical and quantum models
Machine learning is already very good at top tagging. Quantum machine learning is a young field that promises new ways to process data, but most published quantum studies train on only a few thousand jets, because simulating quantum circuits is expensive. That makes it hard to tell whether quantum models are really competitive. This work asks the question fairly: the same kind of input, the same amount of training data and the same test set.

## Four pairs, one fair test
Each classical model is paired with a quantum counterpart that reads the same kind of input, so a difference in performance comes from the model and not from the data.
| Classical | Quantum | Both read |
| ANN, a multi-layer perceptron | QNN, a variational quantum classifier | 800 particle features |
| CNN, a convolutional network | QCNN, a quantum convolutional network | a jet image (the QCNN uses a coarser 16 x 16 version) |
| LSTM, a recurrent network | QLSTM, an LSTM with quantum gates | the sequence of the 40 hardest particles |
| SVM, a support vector machine | QSVM, a quantum-kernel SVM | 8 physics observables |

## The data and the setup
The models use the public Top Quark Tagging Reference Dataset (about 1.7 GB), simulated with Pythia 8 and Delphes. Jets have a transverse momentum between 550 and 650 GeV, and each jet is stored as up to 200 particles.
- Training: the first 300,000 jets, a quarter of the full training set.
- Validation: 50,000 jets.
- Test: the full official test set of 404,000 jets, the same for every model.
- Hardware: a 2-core laptop CPU, with breaks and temperature checks built into the training script so it never overheats.
Training and testing all eight models takes about 12 hours.

## Results
The main score is the AUC (area under the ROC curve), where 1.0 is perfect and 0.5 is a coin flip.
| Model | Type | AUC | Accuracy |
| CNN | Classical | 0.9807 | 93.1% |
| SVM | Classical | 0.9785 | 92.6% |
| QSVM | Quantum | 0.9786 | 92.7% |
| ANN | Classical | 0.9742 | 91.7% |
| LSTM | Classical | 0.9675 | 91.3% |
| QLSTM | Quantum | 0.9544 | 90.3% |
| QNN | Quantum | 0.9539 | 89.2% |
| QCNN | Quantum | 0.9166 | 86.8% |

## What the results show
- The way a jet is described matters as much as the model. Eight hand-made physics observables with an SVM beat a network with 1.48 million parameters that reads 800 raw particle features.
- Quantum models are competitive but not better. In every pair the quantum model is equal to, or below, its classical partner.
- The quantum networks get there with 28 to 5000 times fewer parameters.
- More data helps quantum models. Trained on 300,000 jets, they score above published quantum taggers that used 1,000 to 50,000 jets.
- There is still room above. The best published classical models, which are graph or transformer based and trained on 1.2 million jets, reach an AUC of about 0.985.

## What is new here
To my knowledge, this is the first study to train a quantum-kernel SVM and a quantum LSTM for top tagging, and the first to train quantum taggers on 300,000 jets, which is 6 to 300 times more than earlier quantum studies on this task.

## Limitations
- The quantum circuits are simulated and noise-free. Real quantum hardware adds noise, so these numbers are an upper limit of what today's machines would give.
- Each model was trained once, so there are no error bars yet.
- Training time was limited by laptop CPU hours, and some models were still improving slowly at the end.
- Training used 300,000 jets instead of the full 1.2 million, so the comparison with published classical results is conservative.

## What comes next
- Write out and analyse the circuit equations of each quantum model.
- Re-run the quantum models with realistic noise, and the smallest ones on real quantum hardware.
- Train several seeds per model to get error bars.
- Try better quantum inputs, such as data re-uploading for the QSVM and a finer image for the QCNN.
- Compare a graph-based classical model with a quantum graph network.`,
  },
]

// Skill groups shown as rounded boxes in the About section.
export const skills = [
  { group: 'Front-end', items: ['JavaScript', 'TypeScript', 'React', 'Next.js', 'Tailwind'] },
  { group: 'Back-end', items: ['Python', 'FastAPI', 'Flask', 'Node', 'PostgreSQL'] },
  { group: 'Game development', items: ['Unity 6', 'C#', 'HTML5 canvas', 'Vite'] },
  { group: 'WebGL & 3D', items: ['WebGL', 'Three.js', 'Unity WebGL', 'Blender'] },
  { group: 'AI & tooling', items: ['OpenAI', 'Claude API', 'Gemini', 'MCP', 'Docker'] },
  { group: 'Tools', items: ['Git', 'Linux', 'Vercel', 'Supabase', 'Cloudflare'] },
  { group: 'Practices', items: ['Testing', 'Code review', 'Docs', 'Open source'] },
]
