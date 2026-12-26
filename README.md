# Symbiont: Life Bounces Back

A short prologue runs from the Big Bang to the first cells. Then you are one archaeon in an oxygen-free ocean, 3.5 billion years ago, and the run ends in the present day. To evolve, you merge with other microbes: you borrow a gene, take in the bacterium that becomes your mitochondrion, then a cyanobacterium that becomes your chloroplast, your daughter cells stay stuck to you and you become multicellular, you follow plants and fungi onto land, outlast Tyrannosaurus and the asteroid, and finally take on the bacteria in your own gut. One run takes about five minutes.

**The twist: a merge only works if you understand it.** Touching a merge partner asks a question about that exact step. Get it right and you evolve on the spot. Get it wrong and you see the explanation, the partner swims off, and it comes back with a new question. You can't leave an era until you've made its merge, so how far you get depends on what you've learned.

Each era is a real turning point that life bounced back from:

| Era | When | Hazard | Merge |
|---|---|---|---|
| From the Big Bang | 13.8 billion years ago | none (16 s prologue, one question) | none |
| Archean ocean | 3.5 billion years ago | rival bacteria, viruses | catalase gene (gene transfer) |
| Great Oxidation | 2.4 billion years ago | oxygen waves: hide in the mud, or ride them once you have a mitochondrion | mitochondrion |
| First algae | 1.5 billion years ago | predatory protists | chloroplast (heal in sunlight) |
| Snowball Earth | 700 million years ago | ice closing in, warm vents | multicellularity |
| Cambrian explosion | 540 million years ago | boss: Anomalocaris | none |
| Life moves onto land | 375 million years ago | rival animals | root fungus (land) |
| Age of dinosaurs | 68 million years ago | raptors, boss: Tyrannosaurus | none |
| The impact | 66 million years ago | falling debris (24 s, one question) | none |
| Today | now | everything | gut bacteria (microbiome) |

Missed questions come back later as memory checks. The end screen shows what you got right and what to review.

Made for the Games for Change Student Challenge 2027, whose prompt is **"Bounce Back"**. Entries are due Mar 29, 2027.

## Play
Open `index.html` in a browser. There is no build step, and it works offline.

| Input | Action |
|---|---|
| WASD / arrows (touch: drag on the left side) | Move |
| automatic | Fire enzymes at the nearest threat |
| Space | Dash |
| E / Shift | Pulse (once you have a mitochondrion) |
| touch a glowing microbe | Try a merge |
| 1 / 2 / 3, Enter | Answer, continue |
| P / Esc | Pause |

## Science
There are 80 questions, each with an explanation. The topics are the early universe, gene transfer, the Great Oxidation Event, mitochondria, chloroplasts, Snowball Earth, multicellularity, the Cambrian, life on land, dinosaurs, the asteroid impact, the human microbiome, and the trait cards (flagellum, CRISPR, endospores, biofilms, lysozyme, eyespots, bacteriocins). The game squeezes the timescales and simplifies some steps. For example, the catalase gene stands in for the oxygen defenses that early microbes gained through gene transfer.

## Languages
English and Spanish (Settings → Language; Spanish is picked automatically when the device language is Spanish). All 80 questions, eras, menus and the HUD are translated. Strings live in `js/i18n.js`; `tests/i18n.test.js` checks every question has a translation in the same order.

## Classroom mode
"Classroom mode" on the title screen gives a 5-question quiz (gene transfer, oxygen, mitochondria, chloroplasts, multicellularity) before play, with no feedback, and the same questions shuffled after. The score change is saved on the device and can be copied as CSV for a teacher or a playtest log.

## Code layout
No build step and no dependencies; the scripts load in order and also work from `file://`.

| File | Job |
|---|---|
| `js/core.js` | canvas, resize, adaptive resolution, helpers |
| `js/data.js` | questions, eras, merges, enemies, upgrades |
| `js/game.js` | simulation only (no drawing) |
| `js/render.js` | drawing, off-screen culling, cached gradients, phone HUD |
| `js/ui.js` | input, quiz/cards/pause, frame loop, test hooks |
| `js/classroom.js` | pre/post quiz and CSV |
| `js/post.js` | WebGL finishing pass: caustics, gloss from a height field, bloom, fog banks (Snowball Earth, Great Oxidation), ACES filmic, vignette, grain. Falls back to the plain canvas if WebGL is missing or frames stay slow |
| `js/view3d.js` | the 3D view (three.js): cells, sea floor, instanced sea bed and plankton, quality tiers and the frame-time governor |
| `js/gfx.js` | 3D finishing toolkit: runtime PBR surface texture, planar floor mirror, half-res bloom, tone shoulder and colour grading, and the frame-time governor (unit-tested in Node) |
| `js/audio.js` | sound effects |

Performance: about 4-5 ms per frame in a 50-enemy stress test (headless Chromium, software rendering), under a third of the 16.7 ms budget. If the median frame goes over 22 ms on a high-DPI phone, it lowers render resolution automatically.

Graphics tiers (3D view): **high** on desktops (PBR membranes and organelles, instanced sea bed and plankton, floor reflections at half resolution, wide bloom, colour grading, 4x MSAA), **medium** on phones, tablets and modest laptops (the same with reflections at a third of the resolution and a single bloom layer, pixel ratio capped at 1.25 on phones), **low** on weak devices and software rendering (the plain pipeline). A governor first measures the screen's own frame rate, so a phone held at 30 fps in Low Power Mode or a 90/120/144 Hz screen counts as normal. Only when smoothed frame time stays 25% over that for 2 seconds does it shed one step: reflections, the wide bloom layer, bloom, the PBR look (sea bed and plankton hidden, plain cell shader and Lambert materials, compiled at load), the finishing pass, then resolution down to 0.75. Steady frames bring steps back one at a time; a step that has to be shed twice stays off for the session. Bloom is kept in half-float targets where the GPU can render to them (otherwise gamma-encoded and dithered), and the environment map is skipped without half-float support. Add `?quality=low`, `?quality=medium` or `?quality=high` to the address to pin a tier (`&auto` keeps the governor running).

## itch.io (the G4C submission format)
Zip `index.html` together with the `js/` folder, then on itch.io: New project, Kind: HTML, upload the zip, tick "This file will be played in the browser", set the viewport to 1280×800, and turn on the fullscreen button.

## AI disclosure
The code was written with Claude (Anthropic). Disclose this in the G4C and any other submission.
2026-12-19, also with Claude: keyboard/screen-reader upgrade cards, reduced-motion support, headless Playwright playtests, CI and `ROADMAP.md`.
2026-12-23, also with Claude: evolution rework, module split, culling and adaptive resolution, phone HUD, classroom mode.

## Tests
```bash
npm install && npx playwright install chromium
npm test   # colour-vision check + 6 headless playtests (unaided merge, wrong answers never merge, full win, keyboard cards, keyboard quiz, classroom mode)
```

## Third-party

- Bagel Fat One (fonts/bagel.woff2), by Kyungwon Kim and JAMO, SIL Open Font License 1.1.
- Andika (fonts/andika-*.woff2), by SIL International, SIL Open Font License 1.1.
- Music: see CREDITS.md (all CC0 / public domain).
