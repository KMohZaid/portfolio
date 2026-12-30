export interface JourneyChapter {
  id: number;
  date: string;
  title: string;
  badge: string;
  compactSummary: string;
  description: string;
  highlights: string[];
}

export const journeyChapters: JourneyChapter[] = [
  {
    id: 1,
    date: "January 2026 – Present",
    title: "Semester 4 & CTF Champion",
    badge: "CTF #1 MVP",
    compactSummary:
      "4th semester Fullstack Development in Canada (Node.js, Express, React); competed solo as Chika Fujiwara in a Feb 2026 CTF, placing #1 in the college division, #3 open across Canada, and #1 individual MVP while returning to Arch Linux.",
    description:
      "Started 4th semester in Canada — taking a Fullstack Development course with Node.js, Express, and React. Learning the same tech from a different professor gives a totally new perspective.",
    highlights: [
      'During 20–22 February 2026, competed in a college CTF event as a solo team under alias "Chika Fujiwara"',
      "Scored rank 1 in the college division and rank 3 in the open division (all of Canada)",
      "Rank 1 & 2 in open division were multi-member teams (University of Toronto Club & Maple Fan Club) — as an individual player, scored #1 MVP",
      "Moved back to Arch Linux from NixOS due to disk space issues with generations and unstable packages",
    ],
  },
  {
    id: 2,
    date: "2025",
    title: "Moved to Canada for Studies",
    badge: "Canada · Diploma",
    compactSummary:
      "Moved abroad to Canada for a Computer Programming diploma, completing 3 semesters ahead of the curve while daily-driving NixOS throughout the year.",
    description:
      "Moved abroad to Canada for a diploma program. Many concepts overlap with what I learned in India, but new ones keep things interesting. Completed 3 semesters — was consistently ahead of the class.",
    highlights: [
      'Professors started saying "I know you know the answer, let someone else try" — so I just started answering without raising my hand',
      "Used NixOS on my laptop for the full year — it was smooth once I figured it out the second time around",
    ],
  },
  {
    id: 3,
    date: "April 2024",
    title: "Full Switch to Linux",
    badge: "Arch & NixOS",
    compactSummary:
      "Backed up ~100GB over USB tethering with rsync, wiped Windows for good, and went all-in on Arch Linux and declarative NixOS setups.",
    description:
      "Got the urge to fully commit to Linux. Used my Android phone with rsync over USB tethering to back up ~100GB of important files from Windows before wiping it.",
    highlights: [
      "Started with Arch Linux — loved it from day one",
      "Switched to NixOS in August for its declarative config, went back to Arch after a month, then returned to NixOS in December",
      "Had previously dual-booted openSUSE and tried Arch and Kali Linux (in VM) in 2022, so the transition was natural",
      "Made the final switch just a week before the flight to Canada in December",
    ],
  },
  {
    id: 4,
    date: "2023",
    title: "New Laptop, New Tools",
    badge: "Neovim & Tooling",
    compactSummary:
      "Got my own laptop and leveled up my daily workflow with Neovim alongside VS Code, Obsidian for notes, and deeper Linux tooling.",
    description:
      "Got my own laptop, explored better development tools and workflows.",
    highlights: [
      "Discovered Obsidian for note-taking (tried Logseq first but preferred Obsidian's paragraph-based approach)",
      "Picked up Neovim as primary editor alongside VS Code",
      "Explored more developer tooling and Linux configurations",
    ],
  },
  {
    id: 5,
    date: "2022",
    title: "Got a PC & Expanded Skills",
    badge: "Java & Security",
    compactSummary:
      "Moved to a home PC and VS Code, dove into Java and Network Security, collaborated on Telegram encoder bots, and automated lab exercises.",
    description:
      "Got my own PC at home, moved to VS Code, and started building more seriously. Semester 4–5 brought Java, Network Security, and more.",
    highlights: [
      "Helped friends on Telegram with encoder bots and various coding tasks — GitHub still has traces of those collaborations",
      "Network Security became my favorite course — professor was an experienced cybersecurity professional who knew I already had the concepts",
      'During a Caesar cipher lab, automated the entire thing with JavaScript instead of doing it manually — professor joked "I told you to do the lab and here you are trying to find vulnerabilities in the website!"',
      "Since semester 3, every professor knew me — always finished assignments first and helped classmates with theirs",
      "Used to explore the shared network in the lab — opening \\\\STAFF-PC via Run dialog to browse shared folders",
      "Evenings after college work were for Genshin Impact and GTA V",
    ],
  },
  {
    id: 6,
    date: "2021",
    title: "Rapid Learning & First Exams",
    badge: "C++ · SQL · Bash",
    compactSummary:
      "Picked up C++, SQL, Bash, and networking basics during diploma coursework, aced Semester 1 math, and built bots in Termux with Vim.",
    description:
      "Picked up multiple languages and tools while balancing diploma coursework. Started contributing to the Telegram community.",
    highlights: [
      "Learned C++, SQL, Bash scripting, and networking basics",
      "Semester 1 offline math exam — scored 100% on everything I wrote (still proud of that)",
      "Actively helping people on Telegram with bots and coding tasks",
      "Started using Vim in Termux after Pydroid packages stopped installing (brief love affair with Nano before that)",
      'In C advance concepts lab, professor asked if I did struct/class work manually or from online — said "good" when I confirmed it was manual',
      "Asked my database professor about a SQL command that wasn't even taught yet",
    ],
  },
  {
    id: 7,
    date: "May – December 2020",
    title: "The Beginning — Lockdown Era",
    badge: "Origin · C & Python",
    compactSummary:
      "Started coding in C during the 2020 lockdown, began my diploma, picked up Python fast, and shipped my first Telegram userbots straight from Android via Termux.",
    description:
      "Class 10 finished in February 2020. After a vacation in March–April, the lockdown gave me the time to finally dive into programming.",
    highlights: [
      "Started learning C language around May–June 2020",
      "Diploma college began in September 2020",
      "By December 2020, blasted through a full Python course in days — the C fundamentals made it click instantly",
      "Got deeply involved in the Telegram userbot community — writing custom features and hosting bots on Heroku's free tier (23–25 days on free dyno)",
      "Coded entirely on Android using Termux and Pydroid IDE throughout 2020–2021",
    ],
  },
];
