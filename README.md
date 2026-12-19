# Symbiont: Bounce Back

A biology action game about symbiosis and resilience. A course of antibiotics has wiped out the gut microbiome. You are one helpful microbe: recruit partner species, take in symbionts (mitochondria, flagella, CRISPR, biofilm...), survive 5 days of opportunistic germs and an antibiotic wave, and beat the *C. difficile* bloom.

Built for the Games for Change Student Challenge 2027 prompt, **"Bounce Back"** (due Mar 29, 2027).

## Play
Open `index.html` in any modern browser. No build step, no dependencies, works offline.

| Input | Action |
|---|---|
| WASD / arrows (touch: drag left side) | Move |
| automatic | Fire enzymes at the nearest germ |
| Space | Dash |
| E / Shift | Bacteriocin pulse (costs ATP) |
| touch a glowing microbe | Recruit it |
| P / Esc | Pause |

## Science
Every upgrade card and new enemy shows a short, accurate fact (endosymbiosis, lysozyme, plasmids and resistance, quorum sensing, biofilms, spores, butyrate, the appendix reservoir idea, phages, *C. difficile* after antibiotics, fecal microbiota transplant). The end screen collects them as "field notes".

## Publishing to itch.io (G4C requirement)
Zip `index.html` → itch.io → New project → Kind: HTML → upload zip → "This file will be played in the browser" → viewport 1280×800, enable fullscreen button.

## AI disclosure
Code written with Claude (Anthropic). Disclose this in the G4C and any other submission.
2026-12-19, also with Claude: keyboard/screen-reader upgrade cards, reduced-motion support, headless Playwright playtests, CI and `ROADMAP.md`.

## Tests
```bash
npm install && npx playwright install chromium
npm test   # 3 headless playtests: unaided bot, strong bot beats the boss, keyboard cards
```
