// Browser pitch detector (autocorrelation) using the Web Audio API.
// Drop-in replacement for the course starter file: same call signature,
//   pitchDetection(modelPath, audioContext, stream, onReady)
// and the returned object exposes getPitch(callback), where callback(err, frequency)
// receives a frequency in Hz, or null when no clear pitch is heard.
// No model files are needed, so it works on any static host (e.g. GitHub Pages).

export default function pitchDetection(modelPath, audioContext, stream, onReady) {
  const source = audioContext.createMediaStreamSource(stream);
  const analyser = audioContext.createAnalyser();
  analyser.fftSize = 2048;
  source.connect(analyser);

  const buffer = new Float32Array(analyser.fftSize);
  const MIN_FREQ = 60;    // about B1
  const MAX_FREQ = 1200;  // about D6
  const RMS_GATE = 0.01;  // ignore silence / background noise

  function detect() {
    analyser.getFloatTimeDomainData(buffer);

    let rms = 0;
    for (let i = 0; i < buffer.length; i++) rms += buffer[i] * buffer[i];
    rms = Math.sqrt(rms / buffer.length);
    if (rms < RMS_GATE) return null;

    const sampleRate = audioContext.sampleRate;
    const minLag = Math.floor(sampleRate / MAX_FREQ);
    const maxLag = Math.min(Math.floor(sampleRate / MIN_FREQ), buffer.length >> 1);

    // Normalized autocorrelation over the allowed lag range
    const corr = new Float32Array(maxLag + 1);
    for (let lag = minLag; lag <= maxLag; lag++) {
      let sum = 0, e1 = 0, e2 = 0;
      for (let i = 0; i < buffer.length - lag; i++) {
        sum += buffer[i] * buffer[i + lag];
        e1 += buffer[i] * buffer[i];
        e2 += buffer[i + lag] * buffer[i + lag];
      }
      corr[lag] = sum / (Math.sqrt(e1 * e2) || 1);
    }

    // Pick the first strong peak (avoids octave errors from later, higher lags)
    let globalMax = 0;
    for (let lag = minLag; lag <= maxLag; lag++) globalMax = Math.max(globalMax, corr[lag]);
    if (globalMax < 0.8) return null;

    let bestLag = -1;
    for (let lag = minLag + 1; lag < maxLag; lag++) {
      if (corr[lag] > corr[lag - 1] && corr[lag] >= corr[lag + 1] && corr[lag] >= globalMax * 0.9) {
        bestLag = lag;
        break;
      }
    }
    if (bestLag < 0) return null;

    // Parabolic interpolation for sub-sample accuracy
    const a = corr[bestLag - 1], b = corr[bestLag], c = corr[bestLag + 1];
    const denom = a - 2 * b + c;
    const shift = denom ? (0.5 * (a - c)) / denom : 0;
    return sampleRate / (bestLag + shift);
  }

  const api = {
    getPitch(callback) {
      // Always asynchronous so callers can safely call getPitch again inside the callback
      setTimeout(() => callback(null, detect()), 50);
    },
  };

  if (typeof onReady === "function") setTimeout(onReady, 0);
  return api;
}
