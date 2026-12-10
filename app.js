'use strict';

const tempo = document.getElementById('example-tempo');
const tempoOutput = document.getElementById('tempo-output');
const intervalOutput = document.getElementById('interval-value');
const hitWindow = document.getElementById('hit-window');

function updateTimingExample() {
  if (!tempo || !tempoOutput || !intervalOutput || !hitWindow) return;
  const bpm = Number(tempo.value);
  const interval = Math.floor(60000 / bpm);
  tempoOutput.value = `${bpm} BPM`;
  intervalOutput.textContent = `${interval} ms`;
  hitWindow.style.width = `${100 * 100 / interval}%`;
}

if (tempo) tempo.addEventListener('input', updateTimingExample);
updateTimingExample();
const printButton = document.getElementById('print-page');
if (printButton) printButton.addEventListener('click', () => window.print());

const video = document.getElementById('demo-video');
if (video) video.addEventListener('loadedmetadata', () => {
  if (!Number.isFinite(video.duration)) return;
  const seconds = Math.round(video.duration);
  const videoLength = document.getElementById('video-length');
  if (videoLength) videoLength.textContent = `${Math.floor(seconds / 60)} min ${seconds % 60} sec`;
});
