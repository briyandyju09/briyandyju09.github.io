/* ================================================================
   data.js: the site's content (blog posts live in blogs.js).
   Edit freely; bios.js reads everything from here.
================================================================ */

/* ── Main tab ─────────────────────────────────────────────────── */
const PROFILE = {
  name:       'Briyan Dyju',
  occupation: 'Student · Developer · HCB staff',
  location:   'Dubai, AE',
  motto:      'Stay curious',
  currently:  'Listening to whatever my mood is',   // swapped for the track name while the lo-fi radio plays
  bio:        'Hey! I’m Briyan, a student and teen developer who loves making random projects. I make things I don’t fully understand yet, but that’s the point.',
};

const BOOT_PRIORITY = ['Coding', 'App dev', 'Music', 'Photography', 'Travel'];

/* "Recently Flashed" on the Main tab: repo names, in this order.
   Stars, language and links still come live from GitHub. */
const FEATURED_REPOS = ['NanoKernel', 'claudeworkflows', 'paperboy', 'archive', 'Gascend'];


/* ── Projects tab (live from GitHub) ──────────────────────────── */
const GITHUB_USERNAME = 'briyandyju09';
const PROJECTS_EXCLUDE = ['briyandyju09.github.io', 'briyandyju09'];   // this site, profile README

/* Optional per-repo overrides. `short` is the one-line description in
   the list (GitHub's description is used if missing), `tag` replaces
   the language tag, `name` replaces how the repo name is shown. */
const PROJECT_NOTES = {
  NanoKernel:      { short: 'Tiny two-stage x86 OS, boots in 512 bytes' },
  claudeworkflows: { short: 'Skills + prompts for maximum output', tag: 'SKILLS' },
  paperboy:        { short: 'Your XTEINK X4 from any browser' },
  archive:         { name: 'Archive', short: 'Collect virtual retro digital cameras' },
  Gascend:         { short: 'LPG booking system + management DB' },
  'personal-history-anomaly-detection': { name: 'history-anomaly', short: 'How much personal history is enough? (IEEE paper)', tag: 'PAPER' },
  lexveritas:      { short: 'How Christian traditions read the Bible' },
  comica:          { short: 'Material 3 comic reader for Android' },
  'caesar-salad':  { short: 'A Caesar cipher that fits in a QR code' },
  remind:          { name: 'ReMind', short: 'Inventory tracker to curb duplicate buys' },
  percept:         { name: 'Percept', short: 'Notice more, understand better, react less' },
  PulseAI:         { short: 'Dietary-aware food product search' },
  outlawheists:    { name: 'Outlaw Heists', short: '2D cops-and-robbers heist game (WIP)' },
};

/* Shown if GitHub can't be reached and nothing is cached yet. */
const PROJECTS_FALLBACK = [
  { name: 'NanoKernel',      language: 'Assembly',   stars: 1, description: 'A tiny two-stage x86 OS in NASM: boots from a 512-byte boot sector into a shell with sysinfo tools and built-in games (snake, guess).' },
  { name: 'claudeworkflows', language: null,         stars: 0, description: 'The Ultimate Claude Workflow (skills + other prompts) for Maximum Output :D' },
  { name: 'paperboy',        language: 'JavaScript', stars: 0, description: 'Your XTEINK X4 from any browser: a web take on Hojo for CrossPoint firmware', homepage: 'https://briyan.xyz/paperboy/' },
  { name: 'archive',         language: 'Dart',       stars: 1, description: 'Archive: collect virtual retro digital cameras and shoot photos through simulated capture pipelines (Flutter).' },
  { name: 'Gascend',         language: 'Python',     stars: 0, description: 'A LPG booking system and management database project for CBSE final project' },
  { name: 'personal-history-anomaly-detection', language: 'HTML', stars: 0, description: 'How Much Personal History Is Enough? Measuring the data requirement for individualised financial behavioural anomaly detection: study code, results, IEEE paper, poster and talk.' },
  { name: 'lexveritas',      language: 'Dart',       stars: 2, description: 'A structured reference app documenting how Christian traditions have understood the Bible, built with Flutter' },
  { name: 'comica',          language: 'Dart',       stars: 1, description: 'A beautiful Material 3 comic reader for Android, built with Flutter' },
  { name: 'caesar-salad',    language: 'HTML',       stars: 0, description: 'A single-page Caesar cipher tool designed to be embedded in a QR code.' },
  { name: 'remind',          language: 'Dart',       stars: 0, description: 'ReMind: a Flutter app that tracks your inventory to curb over-consumption and duplicate buys.' },
  { name: 'percept',         language: 'Dart',       stars: 1, description: 'Percept: notice more, understand better, react less. A Flutter app for observation & self-development.' },
  { name: 'PulseAI',         language: 'Python',     stars: 0, description: 'Tkinter desktop app for dietary-aware food-product search and ingredient analysis (Spoonacular API).' },
  { name: 'outlawheists',    language: 'GDScript',   stars: 0, description: 'A WIP 2D multiplayer cops-and-robbers heist game built in Godot (GDScript).' },
];


/* ── Travel tab ───────────────────────────────────────────────── */
/* The first place marked `home` is where distances are measured from. */
const PLACES = [
  { name: 'Dubai, UAE',       lat: 25.2048,   lng:  55.2708,   note: 'Home base', home: true },
  { name: 'Shanghai, China',  lat: 31.230391, lng: 121.473701, note: 'Game jam in Shanghai (Juice)' },
  { name: 'Vermont, USA',     lat: 44.558804, lng: -72.577843, note: 'Hack Club intern 2026' },
  { name: 'Yerevan, Armenia', lat: 40.069099, lng:  45.038189,   note: 'City of lights' },
  { name: 'Delhi, India',     lat: 28.704060, lng:  77.102493, note: 'First ever hackathon' },
  { name: 'Kerala, India',    lat:  9.318328, lng:  76.611084, note: 'Pure peace' },
];


/* ── Audio tab ────────────────────────────────────────────────── */
const SPOTIFY_PLAYLIST = '0jeoT6G9TZygckjrnYDD3g';


/* ── Exit tab: I/O ports ──────────────────────────────────────── */
const LINKS = [
  { label: 'GitHub',      value: '@briyandyju09',          url: 'https://github.com/briyandyju09', help: 'Everything I build ends up here, finished or not.' },
  { label: 'Hack Club',   value: 'hackclub.com',           url: 'https://hackclub.com',            help: 'The nonprofit community of teenage hackers I’m part of. HCB is its fiscal sponsorship platform.' },
  { label: 'Source Code', value: 'briyandyju09.github.io', url: 'https://github.com/briyandyju09/briyandyju09.github.io', help: 'This site: hand-written HTML, CSS and JavaScript, hosted on GitHub Pages. No build step.' },
];
