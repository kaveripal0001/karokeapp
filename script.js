// 1. App Data
const tracks = {
    song1: {
        audio: "audio/SoundHelix-Song-1.mp3", // Make sure this file is in your /audio folder!
        lyrics: [
            { time: 0, text: "🎵 Instrumental Intro 🎵" },
            { time: 5, text: "Welcome to Karaoke Pro" },
            { time: 10, text: "Get ready to sing your heart out" },
            { time: 15, text: "Everything is synced and ready!" },
            { time: 20, text: "Let's go!" }
        ]
    }
};

// 2. DOM Elements
const select = document.getElementById('track-select');
const player = document.getElementById('audio-player');
const lyricsList = document.getElementById('lyrics-list');
const lyricsContainer = document.getElementById('lyrics-container');
const canvas = document.getElementById('visualizer');
const ctx = canvas.getContext('2d');

let audioCtx, analyser, dataArray, bufferLength;

// 3. Initialization - Change Song
select.addEventListener('change', (e) => {
    const track = tracks[e.target.value];
    if (!track) {
        lyricsList.innerHTML = '<p class="placeholder">Choose a song to see lyrics...</p>';
        player.src = "";
        return;
    }

    player.src = track.audio;
    renderLyrics(track.lyrics);
    player.play().catch(e => console.log("Click the play button to start!"));
});

function renderLyrics(lyrics) {
    lyricsList.innerHTML = lyrics.map((l, i) => 
        `<div class="lyric-line" id="line-${i}">${l.text}</div>`
    ).join('');
}

// 4. Synchronization Logic
player.addEventListener('timeupdate', () => {
    const trackKey = select.value;
    if (!trackKey || !tracks[trackKey]) return;

    const currentTime = player.currentTime;
    const lyrics = tracks[trackKey].lyrics;

    lyrics.forEach((line, index) => {
        const nextLine = lyrics[index + 1];
        // Check if current time falls within this lyric's timestamp
        if (currentTime >= line.time && (!nextLine || currentTime < nextLine.time)) {
            updateActiveLyric(index);
        }
    });
});

function updateActiveLyric(index) {
    const activeEl = document.getElementById(`line-${index}`);
    if (!activeEl || activeEl.classList.contains('active')) return;

    // Remove active class from all, add to current
    document.querySelectorAll('.lyric-line').forEach(el => el.classList.remove('active'));
    activeEl.classList.add('active');

    // Smooth Scroll to Center
    const offset = activeEl.offsetTop - (lyricsContainer.offsetHeight / 2) + (activeEl.offsetHeight / 2);
    lyricsList.style.top = `-${offset}px`; 
}

// 5. Visualizer Logic
player.onplay = () => {
    // Browsers block AudioContext until a user clicks something
    if (!audioCtx) {
        setupVisualizer();
    }
};

function setupVisualizer() {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    analyser = audioCtx.createAnalyser();
    const source = audioCtx.createMediaElementSource(player);
    source.connect(analyser);
    analyser.connect(audioCtx.destination);
    
    analyser.fftSize = 128;
    bufferLength = analyser.frequencyBinCount;
    dataArray = new Uint8Array(bufferLength);
    draw();
}

function draw() {
    requestAnimationFrame(draw);
    analyser.getByteFrequencyData(dataArray);
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const barWidth = (canvas.width / bufferLength) * 2.5;
    let x = 0;

    dataArray.forEach(val => {
        const barHeight = val / 2;
        ctx.fillStyle = `rgb(0, 242, 255)`; // Cyan color
        ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
        x += barWidth + 2;
    });
}