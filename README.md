# pushtishah11.github.io

Personal portfolio, live at **[pushtishah11.github.io](https://pushtishah11.github.io)**

![screenshot](photos/screenshot.png)
<!-- take a screenshot of the homepage and save it as photos/screenshot.png -->

## What it is

A zero-dependency, single-page portfolio built in vanilla HTML/CSS/JS. No framework, no build step, no `node_modules`, by choice. The whole thing ships as three files and loads instantly.

## Features

- **The whole site is one dive**: scrolling descends from the surface (0 m) to the seafloor (18 m, the Open Water limit). The water darkens, light rays fade, temperature drops and marine snow shows up as you go deeper
- **Dive computer HUD**: live depth, zone, temperature, an air gauge that drains while you're underwater (and refills at the surface), torch and ascend buttons
- **Depth rail**: a side gauge with a tick per zone; click to jump
- **Specimens**: projects are bioluminescent "specimens" that get discovered as you look at them, counted on the dive computer
- **Your dive log**: the contact section ends with a log of *your* visit: bottom time, max depth, specimens found, shots made
- **Dive torch**: below 12 m, turn on the torch and your cursor becomes the light
- **Hoops easter egg**: take a shot from the basketball card (or type `shoot`). FG% persists
- **Interactive terminal hero** + **Quake-style drop-down console** (press <code>`</code>): `help`, `projects`, `torch`, `ascend`, `shoot`, …
- Zero dependencies, no build step. `prefers-reduced-motion` respected, keyboard focus visible, the HUD collapses to a bottom bar on mobile

## Structure

```
├── index.html        # markup for all six pages
├── css/styles.css    # design tokens + all styling
├── js/main.js        # hash-to-depth router, dive engine, terminal, console
└── photos/           # images for the beyond-work page
```

## Running locally

No build step. Either open `index.html` directly, or:

```bash
python3 -m http.server 8000
# → http://localhost:8000
```

## Stack

Vanilla JS · CSS custom properties · IBM Plex Mono/Sans · GitHub Pages

---

Built by [Pushti Shah](https://www.linkedin.com/in/pushti11), Math–CS @ UC San Diego '27, former AI Engineering Intern @ Paramount/CBS News.
