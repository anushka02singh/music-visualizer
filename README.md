# Music Visualizer

A real-time, pitch-reactive visualizer built with Next.js, React and p5.js. It listens to your microphone, detects the note you sing or play, and draws an animated six-petal flower for each note. A note's horizontal position comes from its place on the 12-note chromatic scale, and each flower fades and shrinks over time.

**Live demo:** https://anushka02singh.github.io/music-visualizer/ (allow microphone access when asked)

Built for Exercise 4 in Web Programming (Rutgers, Prof. Anselm Spoerri).

## My work
- Next.js/React structure (`app/page.js`, `app/notes.js`)
- Pitch-to-note mapping and the real-time flower state (opacity/size decay) with `useState`, `useEffect`
- p5.js flower rendering (`app/canvas.js`)
- `app/utils/pitchDetection.js`: an autocorrelation pitch detector on the Web Audio API. The course version used a starter file with a model; this repo replaces it with my own implementation so it runs on any static host, with no model files.

## Run locally
```bash
npm install
npm run dev
```

The microphone needs HTTPS, which GitHub Pages provides.
