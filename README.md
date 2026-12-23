# Symbiont: Life Bounces Back

You start 3.5 billion years ago as one archaeon in an oxygen-free ocean. To evolve, you merge with other microbes: you borrow a gene, take in the bacterium that becomes your mitochondrion, then a cyanobacterium that becomes your chloroplast, and finally your daughter cells stay stuck to you and you become multicellular.

**The twist: a merge only works if you understand it.** Touching a merge partner asks a question about that exact step. Get it right and you evolve on the spot. Get it wrong and you see the explanation, the partner swims off, and it comes back with a new question. You can't leave an era until you've made its merge, so how far you get depends on what you've learned.

Each era is a real turning point that life bounced back from:

| Era | When | Hazard | Merge |
|---|---|---|---|
| Archean ocean | 3.5 billion years ago | rival bacteria, viruses | catalase gene (gene transfer) |
| Great Oxidation | 2.4 billion years ago | oxygen waves: hide in the mud, or ride them once you have a mitochondrion | mitochondrion |
| First algae | 1.5 billion years ago | predatory protists | chloroplast (heal in sunlight) |
| Snowball Earth | 700 million years ago | ice closing in, warm vents | multicellularity |
| Cambrian explosion | 540 million years ago | boss: Anomalocaris | none |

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
There are 34 questions, each with an explanation. The topics are gene transfer, the Great Oxidation Event, mitochondria, chloroplasts, Snowball Earth, multicellularity, the Cambrian, and the trait cards (flagellum, CRISPR, endospores, biofilms, lysozyme, eyespots, bacteriocins). The game squeezes the timescales and simplifies some steps. For example, the catalase gene stands in for the oxygen defenses that early microbes gained through gene transfer.

## itch.io (the G4C submission format)
Zip `index.html`, then on itch.io: New project, Kind: HTML, upload the zip, tick "This file will be played in the browser", set the viewport to 1280×800, and turn on the fullscreen button.

## AI disclosure
<<<<<<< HEAD
The code was written with Claude (Anthropic). Disclose this in your G4C submission.
=======
Code written with Claude (Anthropic). Disclose this in the G4C and any other submission.
2026-12-19, also with Claude: keyboard/screen-reader upgrade cards, reduced-motion support, headless Playwright playtests, CI and `ROADMAP.md`.

## Tests
```bash
npm install && npx playwright install chromium
npm test   # 3 headless playtests: unaided bot, strong bot beats the boss, keyboard cards
```
>>>>>>> b5420bd7b430f0a95ceadfb839f8a034eab4a393
