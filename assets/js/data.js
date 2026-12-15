/* ==========================================================================
   THE DEZ ARCHIVE — editable content
   --------------------------------------------------------------------------
   Everything you will want to change lives in this one file.
   The page itself (index.html + main.js) never needs to be touched to:
     - add a project           -> push an object into `projects`
     - add a lab experiment    -> push an object into `lab`
     - add a journal entry     -> push an object into `log`
     - change a contact link   -> edit `contact.links`

   Rules this site follows (keep them when you edit):
     - Only publish things that are true. Use the status fields to say
       whether something is an idea, being learned, or actually finished.
     - Dates use YYYY-MM-DD.
   ========================================================================== */

window.ARCHIVE = {

  site: {
    url: "https://dezpeler.github.io/",
    repo: "https://github.com/dezpeler/dezpeler.github.io"
  },

  profile: {
    alias: "Dezpeler",
    realName: "Thanakorn Nakju",
    tagline: "An observer of time. A creator of possibilities.",
    intro:
      "First-year Digital Technology Innovation student at Kasem Bundit University. " +
      "I build PCs, fix what breaks, and keep exploring where software, hardware and AI are heading.",
    // Shown in the side rail. Edit or delete.
    timezone: "Asia/Bangkok",
    timezoneLabel: "BKK UTC+7",
    coordinates: "13.75°N 100.50°E"
  },

  /* ---- ABOUT: shown as a list of records -------------------------------- */
  records: [
    { key: "identity",
      value: "Dezpeler. Real name Thanakorn Nakju." },
    { key: "background",
      value: "First-year Digital Technology Innovation student at Kasem Bundit University, with hands-on experience as an IT Maintenance & Support Technician." },
    { key: "personality",
      value: "Independent, curious and a conceptual learner. Leans on analytical and creative thinking, self-learning, problem solving and adaptability." },
    { key: "current direction",
      value: "Digital Technology Innovation. Exploring programming, mainly Python and C++, and following AI and its role in the future." },
    { key: "philosophy",
      value: "“Time is the scariest thing.” One of the core ideas behind this archive." },
    { key: "exploring",
      value: "How things work, across software, hardware and AI, by learning, experimenting and building." }
  ],

  /* ---- ABOUT: things done in practice (from IT support work) ------------ */
  handsOn: [
    { title: "Custom PC assembly",       text: "Building PCs from parts, matched to the job and the budget." },
    { title: "Hardware troubleshooting", text: "Tracing faults down to the component and getting machines running again." },
    { title: "OS configuration",         text: "Setting up and tuning operating systems so they are ready to work." },
    { title: "Office PC spec planning",  text: "Choosing the right specs for office needs without overspending." },
    { title: "T568B network cabling",    text: "Clean, standards-based cabling that keeps networks stable." },
    { title: "File recovery",            text: "Getting important data back when a drive or system goes wrong." }
  ],

  /* ---- INTERESTS: the five worlds. `id` selects the artwork. ------------ */
  interests: [
    { id: "technology",   name: "Technology",
      keys: "ai / programming / pc hardware",
      text: "Artificial intelligence, programming, computers, PC hardware and whatever comes next. The part of me that wants to know how things work." },
    { id: "gaming",       name: "Gaming",
      keys: "games / culture / discoveries",
      text: "Video games and gaming culture: how they are played, what makes them tick, and what is worth discovering in them." },
    { id: "fishing",      name: "Fishing",
      keys: "lures / technique / patience",
      text: "Artificial lures and fishing techniques. Part patience, part experiment." },
    { id: "basketball",   name: "Basketball",
      keys: "play / improve / enjoy",
      text: "Playing it, getting better at it, and enjoying it." },
    { id: "worldbuilding", name: "Worldbuilding",
      keys: "d&d / lore / storytelling",
      text: "Dungeons & Dragons, fantasy lore, character creation and storytelling." }
  ],

  /* ---- PROJECTS ---------------------------------------------------------
     status: "idea" | "building" | "coursework" | "live" | "done"
     visual: "archive" | "softui" | "blank"   (artwork drawn in main.js)
     links:  [{ label, href }]  (only http(s) links are rendered)
     tech:   only list what you have actually used.

     Example of an entry to add later (delete the comment marks to use it):
     { name: "DezForge", category: "Brand", status: "idea",
       summary: "What it is, in one or two honest sentences.",
       tech: [], visual: "blank", links: [] },
     ---------------------------------------------------------------------- */
  projects: [
    {
      name: "The Dez Archive",
      category: "Web",
      status: "live",
      summary: "This website. A personal archive of identity, interests, experiments and a running log.",
      tech: ["HTML", "CSS", "JavaScript"],
      visual: "archive",
      links: [{ label: "Source on GitHub", href: "https://github.com/dezpeler/dezpeler.github.io" }]
    },
    {
      name: "Soft UI smart-home",
      category: "Web",
      status: "coursework",
      summary: "Coursework: a smart-home control interface in a Soft UI style, written in HTML, with a tester report on how it behaves.",
      tech: ["HTML"],
      visual: "softui",
      links: []
    }
  ],

  /* ---- LAB: things being learned, tested, explored ----------------------
     status: "interested" | "learning" | "hands-on" | "done"            */
  lab: [
    { name: "Python", status: "learning",
      note: "One of the two languages I am exploring right now." },
    { name: "C++", status: "learning",
      note: "The other one." },
    { name: "AI and emerging technology", status: "interested",
      note: "Following it closely and thinking about its role in the future." },
    { name: "PC hardware", status: "hands-on",
      note: "Building, troubleshooting, watching temperatures and tuning systems for gaming and everyday work." }
  ],

  /* ---- LOG: newest entries sort to the top automatically ----------------
     tag: any word. Filter buttons are created from the tags you use.
     link: optional.                                                       */
  log: [
    { date: "2026-12-05", tag: "web", title: "Built this portfolio",
      text: "Single-file site with scroll animations, a searchable log and a hidden terminal. Live on GitHub Pages.",
      link: "https://github.com/dezpeler" },
    { date: "2026-11-20", tag: "web", title: "Soft UI smart-home web app",
      text: "Coursework: a Soft UI smart-home interface written in HTML, plus a tester report on it." },
    { date: "2026-11-01", tag: "hardware", title: "PC Building & Hardware Enthusiast",
      text: "Passionate about custom PC building, computer hardware, and system optimization. Experienced in assembling and troubleshooting PC components, monitoring hardware temperatures, diagnosing performance issues, and optimizing systems for gaming and everyday workloads. Interested in learning about CPU and GPU architecture, computer engineering, and emerging technologies." },
    { date: "2026-10-15", tag: "learning", title: "Something new I explored",
      text: "Independent, Curiosity-Driven, Conceptual Learner." }
  ],

  /* ---- CONTACT ----------------------------------------------------------- */
  contact: {
    headline: "Every connection starts somewhere.",
    note: "Open to internships, projects and collaboration. Reach out through any channel below.",
    email: "Dezpeler@gmail.com",
    links: [
      { label: "Email",     value: "Dezpeler@gmail.com",  href: "mailto:Dezpeler@gmail.com" },
      { label: "GitHub",    value: "github.com/dezpeler", href: "https://github.com/dezpeler" },
      { label: "Instagram", value: "@mxnality_",          href: "https://www.instagram.com/mxnality_/" }
    ]
  }
};
