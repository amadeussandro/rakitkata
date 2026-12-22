# Rakit Kata — Kompas Play

Word puzzle game I built from scratch during my internship at **Kompas.com**. Players build as many words as they can from a set of letters.

🎮 **Play it live:** https://play.kompas.com/games/rakitkata

## Features
- Dynamic letter sets and gameplay
- Server-side answer validation using a per-attempt token from the API
- Scoring, timer and leaderboards
- Guest and member access control (Kompas account login)

## Structure
```
index.html
styles/          # game UI styles
assets/          # images & icons
src/js/
  api.js         # REST client for the game backend
  auth.js        # login / session handling
  membership.js  # guest vs member access rules
  timer.js       # round timer
  ui.js          # rendering helpers
  config.js      # environment config
  main.js        # game state machine
```

This repo holds the **vanilla JavaScript frontend**. The backend (CodeIgniter 3 + MySQL + REST API) is Kompas.com internal code and isn't published here.

**Stack:** `Vanilla JavaScript` `HTML` `CSS` `REST API` · backend: `CodeIgniter 3` `MySQL`

---
More projects on my [GitHub profile](https://github.com/amadeussandro)
