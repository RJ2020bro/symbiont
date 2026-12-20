# Symbiont roadmap: 100 steps to a festival-ready game

Target: Games for Change Student Challenge 2027 ("Bounce Back"), due Mar 29 2027 11:59 PM PT, web build on itch.io with an AI disclosure. Checked items are done.

## A. Core game
- [x] 1. Five days × 60 s structure with an antibiotic wave, phages, and a C. difficile boss
- [x] 2. Allies (Lactobacillus, Bacteroides, Bifidobacterium, Akkermansia)
- [x] 3. Upgrade cards, each with a real microbiology fact
- [x] 4. Spores as extra lives ("bounce back")
- [x] 5. Pause, mute, touch controls
- [ ] 6. Difficulty tuning from 10 playtests (target: ~40% first-run win)
- [ ] 7. Tutorial day 0 with no enemies
- [ ] 8. End screen that teaches: what helped the gut recover
- [ ] 9. Second biome (small intestine) or endless mode
- [ ] 10. Daily challenge seed

## B. Learning design (G4C judging)
- [ ] 11. Learning goals written up (resilience, microbiome diversity, antibiotic stewardship)
- [ ] 12. Fact accuracy review with a citation for every card
- [ ] 13. Pre/post quiz (3 questions) to measure learning
- [ ] 14. Run the quiz with 20 classmates and report the change
- [ ] 15. Teacher guide (one page)
- [ ] 16. Glossary screen
- [ ] 17. "Real science" codex unlocked by cards
- [ ] 18. Diversity meter explained in game
- [ ] 19. Avoid medical advice; add a disclaimer
- [ ] 20. Consult a microbiology teacher or researcher

## C. Accessibility
- [x] 21. Upgrade cards are buttons with names, Enter/Space work
- [x] 22. Honours "reduce motion" (no screen shake)
- [x] 23. Colour-blind check in CI (protan/deutan/tritan ΔE ≥ 12; phage recoloured)
- [ ] 24. Shapes as well as colours for enemies vs allies
- [ ] 25. Remappable keys
- [ ] 26. One-handed control scheme
- [x] 27. Game speed slider (50–100%, saved)
- [ ] 28. Subtitles/captions for audio cues
- [ ] 29. Screen-reader friendly menus throughout
- [ ] 30. Font size option

## D. Polish
- [ ] 31. Music track (royalty-free or original)
- [ ] 32. Better hit feedback (particles, flash)
- [ ] 33. Boss intro animation
- [ ] 34. Juice for spore revival
- [ ] 35. Title screen art
- [ ] 36. Credits screen (with AI disclosure)
- [ ] 37. Loading under 2 s on a school Chromebook
- [ ] 38. 60 fps on low-end devices (profile and fix)
- [ ] 39. Gamepad support
- [ ] 40. Save settings between sessions

## E. Engineering
- [x] 41. Headless playtests (unaided bot, strong bot beats boss, keyboard cards)
- [x] 42. CI on every push
- [x] 43. package.json scripts
- [ ] 44. Split into modules (no build step)
- [ ] 45. Deterministic seeded RNG for replays
- [ ] 46. Balance simulation: 1,000 bot runs, win-rate by day
- [ ] 47. Lint (ESLint) in CI
- [ ] 48. Visual regression screenshots per day
- [ ] 49. Performance budget test (frame time)
- [ ] 50. Error reporting to the console overlay in dev mode

## F. Release
- [ ] 51. itch.io page with screenshots and GIFs
- [ ] 52. itch.io build upload script (butler) in CI
- [ ] 53. Version tags and changelog
- [x] 54. LICENSE (MIT)
- [ ] 55. Privacy note (localStorage only)
- [ ] 56. Mobile layout check (phones, tablets)
- [ ] 57. Offline PWA
- [ ] 58. Open Graph image for sharing
- [ ] 59. Short trailer (30 s)
- [ ] 60. Press kit

## G. G4C submission
- [ ] 61. Read the 2027 rules and checklist again
- [ ] 62. Write the design statement (ry's own words)
- [ ] 63. AI disclosure form filled accurately
- [ ] 64. Gameplay video (per rules)
- [ ] 65. Playtest feedback summary
- [ ] 66. Submit by Mar 29 11:59 PM PT
- [ ] 67. Backup submission a week early
- [ ] 68. Share with the school for votes/feedback
- [ ] 69. Enter itch.io jams that fit
- [ ] 70. Scholastic Art & Writing video game category next cycle

## H. Playtesting
- [ ] 71. 10 playtests with think-aloud notes
- [ ] 72. Heatmap of deaths
- [ ] 73. Time-to-first-win metric
- [ ] 74. Accessibility playtest with a colour-blind player
- [ ] 75. Teacher playtest
- [ ] 76. Younger audience playtest (age 12–14)
- [ ] 77. Iterate card balance
- [ ] 78. Iterate boss difficulty
- [ ] 79. Bug bash day
- [ ] 80. Final balance freeze

## I. Story for applications
- [ ] 81. Link to iGEM Renata and Genes in Space (gut microbes in spaceflight)
- [ ] 82. Portfolio entry with metrics (plays, ratings)
- [ ] 83. Blog post: designing for resilience
- [ ] 84. Show at a NeuroTendrils/Science Club event
- [ ] 85. Collect player quotes
- [ ] 86. Track plays on itch.io
- [ ] 87. Submit to a games-for-health showcase
- [ ] 88. Talk to a game studio mentor
- [ ] 89. Post-mortem write-up
- [ ] 90. Translate to Spanish

## J. Responsible build
- [x] 91. README documents test hooks
- [ ] 92. AI_DISCLOSURE.md kept current (code, art, text)
- [ ] 93. Sources list for every fact
- [ ] 94. Asset licenses list
- [ ] 95. Content warning (illness themes)
- [ ] 96. Inclusive language review
- [ ] 97. Age rating self-assessment
- [ ] 98. Data collection: none
- [ ] 99. Final QA checklist
- [ ] 100. v2.0: playtested, accessible, submitted to G4C
