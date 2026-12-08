# The Briyan Archive

> My personal website, styled as a BIOS setup utility: ArchiveBIOS. Live at [briyan.xyz](https://briyan.xyz/).

## Stack

- **Frontend:** hand-written HTML, CSS, and vanilla JavaScript (no framework, no build step)
- **Data:** [Open-Meteo](https://open-meteo.com/) (Dubai weather), [GitHub REST API](https://docs.github.com/en/rest) (projects), Spotify embed
- **Map:** a dot-matrix world map drawn on a canvas from a land mask in `worldmap.js` (rasterised from [Natural Earth](https://www.naturalearthdata.com/) 1:110m land, public domain). No map tiles, no Leaflet.
- **Font:** IBM VGA 9x16 from VileR's [Ultimate Oldschool PC Font Pack](https://int10h.org/oldschool-pc-fonts/), bundled as `fonts/vga-9x16.woff` (CC BY-SA 4.0, licence in `fonts/LICENSE-vga-font.txt`). It is pixel-exact at 16px.
- **Hosting:** GitHub Pages with a custom domain (`CNAME` → briyan.xyz)

## Description

The site is a BIOS setup screen. Six tabs (Main, Projects, Logs, Travel, Audio, Exit) hold
selectable rows; the right-hand **Item Specific Help** panel explains whatever is selected.
It works with the keyboard like a real BIOS, with a mouse, and with touch.

| File | What it is |
| --- | --- |
| `index.html` | The page shell: header, tabs, frame, key bar, POST and shutdown screens |
| `bios.css` | All styling, including the four palettes and the phone layout |
| `bios.js` | The engine: tabs, selection, help panel, keyboard, routing, POST, dialogs, map, visualiser |
| `data.js` | Content: profile, boot priority, featured repos, project notes, places, links |
| `blogs.js` | Blog posts ("System Logs") |
| `radio.js` | The lo-fi radio engine (Web Audio, no UI of its own) |
| `worldmap.js` | Land mask for the travel map |
| `404.html` | "Boot device not found" page |

## Features

- **Main** — profile fields, boot priority, "Recently Flashed" projects and the latest logs. "Currently" shows the track name while the radio plays.
- **Projects** — every public repo, live from GitHub (newest push first), cached in `localStorage` for 20 minutes to stay under the API rate limit, with a built-in offline copy if GitHub can't be reached.
- **Logs** — blog list and a reader with a photo viewer (buttons, `[` `]` keys, or swipe). Single- and multi-day posts. Each post has its own URL (`#logs/post-002`).
- **Travel** — places on the dot-matrix map, a blinking marker and a dotted flight path from home for the selected place, distance from Dubai, and a link to OpenStreetMap.
- **Audio** — the lo-fi radio (power, volume, skip, now playing, a block-bar spectrum visualiser) and the Spotify playlist in a dialog.
- **Exit** — Save & Exit (shutdown screen), Load Setup Defaults, Reboot (replays the POST), and setup options: colour palette (Phoenix Grey by default, Award Blue, Amber Mono, Green Phosphor), CRT scanlines (on by default), and when to show the boot screen. Saved in `localStorage`.
- **POST boot screen** — a short power-on self test, once per visit by default. Any key or tap skips it. Skipped when the OS asks for reduced motion.
- **Header** — Dubai time and live temperature.
- **Sound is opt-in** — the lo-fi radio stays muted until the visitor turns it on (F9, or Audio → Radio Power). That choice is remembered: someone who turned it on gets it back on their first key press or tap next visit (browsers block sound before one), and turning it off sticks too.
- **Phones** — below 760px wide (or on short landscape screens) the page scrolls, the help panel moves under the list, the tab bar sticks to the top and the key bar becomes a dock with Prev / F9 Radio / F10 Exit / Next. On touch screens, travel places select on the first tap and open on the second.

### Keys

| Key | Does |
| --- | --- |
| ↑ ↓ | Select an item (scroll in a log) |
| Enter | Open the selected item |
| ← → | Switch tab |
| 1 – 6 | Jump to a tab |
| + / - | Change a setting or the volume |
| [ ] | Flip photos in a log |
| Esc | Back / close a dialog |
| F1 | Key help |
| F9 | Lo-fi radio on / off |
| F10 | Save & exit |

URLs: `#projects`, `#logs`, `#logs/<post-id>`, `#travel`, `#audio`, `#exit`.

## How to Build / Run

No build step — it's a static site.

```bash
# Serve locally (any static server works)
python -m http.server 8000
# then open http://localhost:8000
```

Pushing to `main` deploys automatically via GitHub Pages to the domain in `CNAME`.

### Editing content

- **Profile, boot priority, places, links:** `data.js`.
- **Blog posts:** `blogs.js` (`BLOG_POSTS`), newest first.
- **Projects:** nothing to edit; they come from `GITHUB_USERNAME`'s public repos. Hide a repo with `PROJECTS_EXCLUDE`, give it a shorter one-line description or a custom tag in `PROJECT_NOTES`, and choose the five on the Main tab with `FEATURED_REPOS`.
- **Palettes:** the CSS variables at the top of `bios.css`, one block per palette. To add one, add a block and an entry in `PALETTES` in `bios.js`. The default palette and scanlines are set in `DEFAULTS` in `bios.js` and in the small inline script in `index.html` (which applies them before first paint); change both together.
- **Share card:** `og.png` (1200 x 630) is a screenshot of the Main tab.

### Vision Board Studio (`/vision`)

An interactive digital scrapbook at [briyan.xyz/vision](https://briyan.xyz/vision/). Pin photos, polaroids, notes, stickers, tape and pins on textured paper, connect goals with red string, attach goals and milestones to objects, and export the board as PNG, JPEG, PDF or a wallpaper.

- **Look:** the editor uses the Gumdrop design language (same as `/plan`: cream cards, ink outlines, hard shadows, lime action colour), which was the main site's previous look. The board itself is the scrapbook: paper grain, torn edges, washi tape, pushpins, red thread. It shares no CSS with the main site.
- **Stack:** static files in `vision/` (`index.html`, `css/`, `js/`, `fonts/`), plain scripts, no build step. The board is rendered as SVG, and the same markup is used for the canvas, thumbnails and export.
- **Saving:** boards and pictures are stored in the browser (IndexedDB), on that device only. Back up a board to a `.json` file from the `...` menu and restore it anywhere. Nothing is uploaded.
- **Pictures:** upload, drop, paste, add by URL, or search Wikimedia Commons (open licences, credit saved on the photo). The built-in sample art is generated in the browser.
- **Edit content:** starter boards live in `vision/js/templates.js`, stickers in `vision/js/stickers.js`, mood presets in `vision/js/state.js`.
- **Shortcuts:** `v` select, `h` hand, `t` red thread, space to pan, ctrl+wheel to zoom, ctrl+z / ctrl+y, ctrl+d, ctrl+g, arrows to nudge, `[` `]` to rotate, delete.
