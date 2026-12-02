import "./globals.css";

export const metadata = {
  title: "Music Visualizer",
  description: "Sing or play a note and watch it bloom. Real-time pitch-reactive art built with Next.js, React and p5.js.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
