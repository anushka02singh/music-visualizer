"use client";

import { useRef, useEffect } from "react";
import p5 from "p5";

export default function Canvas({ notes }) {
    let canvasRef = useRef(null);
    // keep the latest notes in a ref so the p5 sketch is created once, not every 50ms
    const notesRef = useRef(notes);
    notesRef.current = notes;
    const canvasWidth = 800;
    const canvasHeight = 400;

    useEffect(() => {
        const sketch = (p) => {
            p.setup = () => {
                p.createCanvas(canvasWidth, canvasHeight);
                p.colorMode(p.HSB, 360, 100, 100, 255);
                p.noStroke();
                p.clear();
            };
            p.draw = () => {
                p.clear();
                notesRef.current.forEach(n => {
                    const xPos = mapNote(n.note);
                    drawFlower(p, xPos + 75, canvasHeight / 2, n.size, n.opacity, n.note);
                });
            };
        };

        const noteIndex = (note) =>
            ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"].indexOf(note);

        const mapNote = (note) => {
            const spacing = canvasWidth / 13;
            const notePositions = {
                C: 0 * spacing,
                "C#": 1 * spacing,
                D: 2 * spacing,
                "D#": 3 * spacing,
                E: 4 * spacing,
                F: 5 * spacing,
                "F#": 6 * spacing,
                G: 7 * spacing,
                "G#": 8 * spacing,
                A: 9 * spacing,
                "A#": 10 * spacing,
                B: 11 * spacing,
            };
            return notePositions[note] || 0;
        }

        const drawFlower = (p, x, y, size, opacity, note) => {
            // each note gets its own hue around the colour wheel
            const hue = (noteIndex(note) * 30) % 360;
            p.drawingContext.shadowBlur = 24;
            p.drawingContext.shadowColor = `hsla(${hue}, 90%, 70%, ${opacity / 255})`;
            const petalCount = 6;
            const petalW = size * 0.45;
            const petalH = size * 1.1;
            const petalOffset = size * 0.55;
            p.push();
            p.translate(x, y);
            for (let i = 0; i < petalCount; i++) {
                const angle = (p.TWO_PI / petalCount) * i;
                p.push();
                p.rotate(angle);
                p.translate(0, -petalOffset);
                p.fill(hue, 45, 100, opacity);
                p.ellipse(0, 0, petalW, petalH);
                p.pop();
            }
            p.fill(45, 70, 100, opacity);
            p.ellipse(0, 0, size * 0.5, size * 0.5);
            p.pop();
        }

        const canvas = new p5(sketch, canvasRef.current);
        return () => {
            canvas.remove();
        };
    }, []);

    return (
        <div ref={canvasRef}></div>
    )
}
