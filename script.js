const colorPicker = document.getElementById("themeColor");

colorPicker.addEventListener("input", () => {
  document.documentElement.style.setProperty("--accent", colorPicker.value);
    localStorage.setItem("savedAccent", colorPicker.value);
});

const savedColor = localStorage.getItem("savedAccent");
if (savedColor) {
  document.documentElement.style.setProperty("--accent", savedColor);
  colorPicker.value = savedColor;
}

const buttons = document.querySelectorAll("nav button");
const heading = document.querySelector("main h2");
const cards = document.querySelectorAll("section article");

buttons.forEach((button) => {
  button.addEventListener("click", () => {
    buttons.forEach((btn) => btn.classList.remove("active"));
    button.classList.add("active");
    heading.textContent = button.textContent;
        const selected = button.textContent;
    cards.forEach((card) => {
      const cardTitle = card.querySelector("h3").textContent;
      if (selected === "Home" || cardTitle === selected) {
        card.style.display = "block";
      } else {
        card.style.display = "none";
      }
    });
  });
});

const searchInput = document.getElementById("searchInput");

searchInput.addEventListener("input", () => {
  const query = searchInput.value.toLowerCase();
  cards.forEach((card) => {
    const text = card.textContent.toLowerCase();
    if (text.includes(query)) {
      card.style.display = "block";
    } else {
      card.style.display = "none";
    }
  });
});

const themeButtons = document.querySelectorAll(".theme-presets button");

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("savedTheme", theme);
  themeButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.theme === theme);
  });
}

themeButtons.forEach((btn) => {
  btn.addEventListener("click", () => applyTheme(btn.dataset.theme));
});

applyTheme(localStorage.getItem("savedTheme") || "dark");

const tvPlayer = document.getElementById("tvPlayer");
const streamUrlInput = document.getElementById("streamUrl");
const playStreamBtn = document.getElementById("playStreamBtn");
const demoStreamBtn = document.getElementById("demoStreamBtn");
const streamStatus = document.getElementById("streamStatus");

const DEMO_STREAM = "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8";
let hlsInstance = null;

function playChannel(url) {
  const cleanUrl = url.trim();
  if (!cleanUrl) {
    streamStatus.textContent = "Please paste a valid .m3u8 link first.";
    return;
  }

  if (hlsInstance) {
    hlsInstance.destroy();
    hlsInstance = null;
  }

  streamStatus.textContent = "Loading stream...";

  if (Hls.isSupported()) {
    hlsInstance = new Hls();
    hlsInstance.loadSource(cleanUrl);
    hlsInstance.attachMedia(tvPlayer);
    hlsInstance.on(Hls.Events.MANIFEST_PARSED, () => {
      tvPlayer.play().catch(() => {});
      streamStatus.textContent = "Playing stream!";
    });
      hlsInstance.on(Hls.Events.ERROR, (event, data) => {
      if (data.fatal) {
        streamStatus.textContent = "Stream could not load. Check the link.";
      }
    });  
  } else if (tvPlayer.canPlayType("application/vnd.apple.mpegurl")) {
    tvPlayer.src = cleanUrl;
    tvPlayer.play().catch(() => {});
    streamStatus.textContent = "Playing stream!";
  } else {
    streamStatus.textContent = "Your browser does not support HLS (.m3u8).";
  }
}

playStreamBtn.addEventListener("click", () => {
  playChannel(streamUrlInput.value);
});

demoStreamBtn.addEventListener("click", () => {
  streamUrlInput.value = DEMO_STREAM;
  playChannel(DEMO_STREAM);
});

const saveStreamBtn = document.getElementById("saveStreamBtn");
const channelList = document.getElementById("channelList");
const historyList = document.getElementById("historyList");

let favorites = JSON.parse(localStorage.getItem("iptvFavorites")) || [];
let history = JSON.parse(localStorage.getItem("iptvHistory")) || [];

function renderChips(list, container) {
  container.innerHTML = "";
  list.forEach((item) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.textContent = item.name;
    chip.addEventListener("click", () => {
      streamUrlInput.value = item.url;
      playChannel(item.url);
    });
    container.appendChild(chip);
  });
}

saveStreamBtn.addEventListener("click", () => {
  const url = streamUrlInput.value.trim();
  if (!url) {
    streamStatus.textContent = "Paste a stream link first to save.";
    return;
  }
  const name = prompt("Channel name:");
  if (!name) return;

  favorites.push({ name: name.trim(), url: url });
  localStorage.setItem("iptvFavorites", JSON.stringify(favorites));
  renderChips(favorites, channelList);
  streamStatus.textContent = "Saved to Favorites!";
});

tvPlayer.addEventListener("playing", () => {
  const url = streamUrlInput.value.trim();
  if (!url) return;

  history = history.filter((item) => item.url !== url);
  history.unshift({ name: url.split("/").pop() || "Live Stream", url: url });
  history = history.slice(0, 6);
  localStorage.setItem("iptvHistory", JSON.stringify(history));
  renderChips(history, historyList);
});

renderChips(favorites, channelList);
renderChips(history, historyList);

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js");
}

const audioPlayer = document.getElementById("audioPlayer");
const trackTitle = document.getElementById("trackTitle");
const prevBtn = document.getElementById("prevBtn");
const playPauseBtn = document.getElementById("playPauseBtn");
const nextBtn = document.getElementById("nextBtn");
const seekBar = document.getElementById("seekBar");
const timeText = document.getElementById("timeText");
const volumeBar = document.getElementById("volumeBar");
const audioFiles = document.getElementById("audioFiles");
const playlist = document.getElementById("playlist");

let tracks = [];
let currentTrack = 0;

function loadTrack(index) {
  if (!tracks.length) return;
  currentTrack = (index + tracks.length) % tracks.length;
  audioPlayer.src = tracks[currentTrack].url;
  trackTitle.textContent = tracks[currentTrack].name;
  audioPlayer.play();
  playPauseBtn.textContent = "Pause";
}

audioFiles.addEventListener("change", () => {
  Array.from(audioFiles.files).forEach((file) => {
    tracks.push({ name: file.name, url: URL.createObjectURL(file) });
  });
  playlist.innerHTML = "";
  tracks.forEach((track, idx) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.textContent = track.name;
    chip.addEventListener("click", () => loadTrack(idx));
    playlist.appendChild(chip);
  });
  if (tracks.length && audioPlayer.paused) loadTrack(0);
});

playPauseBtn.addEventListener("click", () => {
  if (!tracks.length) return;
  if (audioPlayer.paused) {
    audioPlayer.play();
    playPauseBtn.textContent = "Pause";
  } else {
    audioPlayer.pause();
    playPauseBtn.textContent = "Play";
  }
});

prevBtn.addEventListener("click", () => loadTrack(currentTrack - 1));
nextBtn.addEventListener("click", () => loadTrack(currentTrack + 1));
audioPlayer.addEventListener("ended", () => loadTrack(currentTrack + 1));

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

audioPlayer.addEventListener("timeupdate", () => {
  if (!audioPlayer.duration) return;
  seekBar.value = (audioPlayer.currentTime / audioPlayer.duration) * 100;
  timeText.textContent = `${formatTime(audioPlayer.currentTime)} / ${formatTime(audioPlayer.duration)}`;
});

seekBar.addEventListener("input", () => {
  if (!audioPlayer.duration) return;
  audioPlayer.currentTime = (seekBar.value / 100) * audioPlayer.duration;
});

audioPlayer.volume = volumeBar.value;
volumeBar.addEventListener("input", () => {
  audioPlayer.volume = volumeBar.value;
});