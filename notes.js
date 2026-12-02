"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import pitchDetection from "./utils/pitchDetection";

const Canvas = dynamic(() => import("./canvas"), {
    ssr: false
});

const scale = ["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];

let audioContext;
let pitch;
let stream;

export default function Notes() {
    const [detectedNote, setDetectedNote] = useState(null);
    const [notes, setNotes] = useState([]);
    const [status, setStatus] = useState("idle"); // idle | listening | error

    // Start listening when the person clicks the button (browsers require a click to use the mic/audio)
    const setup = async () => {
        try {
            audioContext = new (window.AudioContext || window.webkitAudioContext)();
            stream = await navigator.mediaDevices.getUserMedia({
                audio: true,
                video: false
            });
            setStatus("listening");
            startPitch(stream, audioContext);
        } catch (err) {
            console.log(err);
            setStatus("error");
        }
    };

    useEffect(() => {
        if (status === "listening" && detectedNote) {
            const flowerObj = {
                id: Date.now(),
                note: detectedNote,
                opacity: 255,
                size: 80
            };
            setNotes(prevNotes => [...prevNotes, flowerObj]);
        }
    }, [detectedNote, status]);

    useEffect(() => {
        const interval = setInterval(() => {
            setNotes(prevNotes =>
                prevNotes
                    .map(n => ({ ...n, opacity: n.opacity - 3, size: n.size - 1 }))
                    .filter(n => n.opacity > 0)
            );
        }, 50);
        return () => clearInterval(interval);
    }, []);

    const startPitch = (stream, audioContext) => {
        startAudioContext();
        if (audioContext) {
            pitch = pitchDetection(
                "./model/",
                audioContext,
                stream,
                modelLoaded
            );
        } else {
            console.log("AudioContext or Mic not initialized");
        }
    }

    const modelLoaded = () => {
        getPitch();
    }

    const getPitch = () => {
        pitch.getPitch((err, frequency) => {
            if (frequency) {
                console.log(`frequency ${frequency}`);
                let midiNum = freqToMidi(frequency);
                const note = scale[midiNum % 12];
                console.log(`note ${note}`);
                setDetectedNote(note);
            }
            getPitch();
        })
    }

    const activeNotes = new Set(notes.map(n => n.note));
    const canvasWidth = 800;
    const spacing = canvasWidth / 13;

    return (
        <div>
            <div className="controls">
                {status === "listening" ? (
                    <div className="readout">
                        <span className="live-dot" />
                        <span className="readout-label">Detected note</span>
                        <span className="readout-note">{detectedNote || "–"}</span>
                    </div>
                ) : (
                    <button className="start-btn" onClick={setup}>
                        {status === "error" ? "Try again" : "Start listening"}
                    </button>
                )}
                {status === "idle" && <p className="status">Your browser will ask to use the microphone. Nothing is recorded or sent anywhere.</p>}
                {status === "error" && <p className="status error">Could not access the microphone. Check your browser permissions and try again.</p>}
            </div>

            <div className="stage-wrap">
                <div className="stage">
                    <Canvas notes={notes} />
                    <div className="keys">
                        {scale.map((note, i) => (
                            <span
                                key={note}
                                className={"key" + (note.includes("#") ? " sharp" : "") + (status === "listening" && activeNotes.has(note) ? " active" : "")}
                                style={{ left: ((i * spacing + 75) / canvasWidth) * 100 + "%" }}
                            >
                                {note}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
            <p className="hint">Tip: sing a steady note for a second or two. Quiet rooms work best.</p>
        </div>
    )
}

function startAudioContext() {
    if (audioContext) {
        audioContext.resume();
    } else {
        audioContext = new (window.AudioContext ||
            window.webkitAudioContext ||
            window.mozAudioContext ||
            window.oAudioContext ||
            window.msAudioContext)();
    }
}

function freqToMidi(f) {
    const mathlog2 = Math.log(f / 440) / Math.log(2);
    const m = Math.round(12 * mathlog2) + 69;
    return m;
}
