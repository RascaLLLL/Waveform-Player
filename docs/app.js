const wavesurfer = WaveSurfer.create({
  container: "#waveform",
  waveColor: "#60a5fa",
  progressColor: "#2563eb",
  cursorColor: "#f87171",
  height: 160,
  responsive: true,
  scrollParent: true,
  plugins: [
    WaveSurfer.timeline.create({ container: "#timeline" })
  ]
});

/* Elements */
const fileInput = document.getElementById("fileInput");
const playBtn = document.getElementById("playBtn");
const zoomSlider = document.getElementById("zoomSlider");
const volumeSlider = document.getElementById("volumeSlider");

const timeInfo = document.getElementById("timeInfo");
const sampleRateEl = document.getElementById("sampleRate");
const channelsEl = document.getElementById("channels");

const fileNameEl = document.getElementById("fileName");
const durationEl = document.getElementById("durationInfo");
const sampleRateBottom = document.getElementById("sampleRateBottom");
const channelsBottom = document.getElementById("channelsBottom");

const rmsEl = document.getElementById("rms");
const loudnessEl = document.getElementById("loudness");
const silenceEl = document.getElementById("silence");

const markerList = document.getElementById("markerList");
const selectedTimeEl = document.getElementById("selectedTime");
const addMarkerBtn = document.getElementById("addMarkerBtn");

const panel = document.getElementById("bottomPanel");
const togglePanel = document.getElementById("togglePanel");
const panelArrow = document.getElementById("panelArrow");

let selectedTime = null;
let markers = [];

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

/* Upload */
fileInput.onchange = async e => {
  const file = e.target.files[0];
  if (!file) return;

  wavesurfer.loadBlob(file);

  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch("http://127.0.0.1:8000/upload", {
    method: "POST",
    body: formData
  });

  const data = await res.json();

  fileNameEl.innerText = file.name;
  durationEl.innerText = formatTime(data.duration);
  sampleRateEl.innerText = `${data.sample_rate} Hz`;
  sampleRateBottom.innerText = `${data.sample_rate} Hz`;
  channelsEl.innerText = data.channels === 1 ? "Mono" : "Stereo";
  channelsBottom.innerText = channelsEl.innerText;

  rmsEl.innerText = data.rms ?? "-";
  loudnessEl.innerText = data.loudness ?? "-";
  silenceEl.innerText = data.silence ?? "-";
};

/* Waveform click → set selected time */
wavesurfer.on("interaction", () => {
  selectedTime = wavesurfer.getCurrentTime();
  selectedTimeEl.innerText = formatTime(selectedTime);
});

/* Add marker manually */
addMarkerBtn.onclick = () => {
  if (selectedTime === null) return;

  markers.push(selectedTime);

  const li = document.createElement("li");
  li.innerText = `📍 ${formatTime(selectedTime)}`;
  li.onclick = () =>
    wavesurfer.seekTo(selectedTime / wavesurfer.getDuration());

  markerList.appendChild(li);
};

/* Controls */
playBtn.onclick = () => wavesurfer.playPause();
zoomSlider.oninput = e => wavesurfer.zoom(e.target.value);
volumeSlider.oninput = e => wavesurfer.setVolume(e.target.value);

wavesurfer.on("play", () => playBtn.innerText = "⏸");
wavesurfer.on("pause", () => playBtn.innerText = "▶");

wavesurfer.on("audioprocess", () => {
  timeInfo.innerText =
    `${formatTime(wavesurfer.getCurrentTime())} / ${formatTime(wavesurfer.getDuration())}`;
});

/* Panel toggle */
togglePanel.onclick = () => {
  panel.classList.toggle("collapsed");
  panelArrow.innerText = panel.classList.contains("collapsed") ? "▲" : "▼";
};
