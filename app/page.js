import Notes from "./notes";

export default function Home() {
  return (
    <main className="page">
      <p className="eyebrow">Real-time pitch visualizer</p>
      <h1 className="title">Music Visualizer</h1>
      <p className="subtitle">
        Sing, hum or play an instrument. Every note you make blooms into a flower
        and slowly fades away.
      </p>
      <Notes />
      <p className="footer">
        Built with Next.js, React, p5.js and the Web Audio API by Anushka Singh.{" "}
        <a href="https://github.com/anushka02singh/music-visualizer" target="_blank" rel="noopener noreferrer">
          Source on GitHub
        </a>
      </p>
    </main>
  );
}
