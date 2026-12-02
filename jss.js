
const canvas = document.getElementById("visualizer");
const ctx = canvas.getContext("2d");

const startButton = document.getElementById("startButton");
const stopButton = document.getElementById("stopButton");
const modeSelect = document.getElementById("visualMode");
const sensitivitySlider = document.getElementById("sensitivity");

const statusDot = document.getElementById("statusDot");
const statusText = document.getElementById("statusText");
const canvasMessage = document.getElementById("canvasMessage");
const sensitivityValue = document.getElementById("sensitivityValue");

let audioContext;
let analyser;
let microphone;
let stream;
let frequencyData;
let waveformData;

let sensitivity = 1;
let audioLevel = 0;
let animationFrame;

let particles = [];

// Set up canvas dimensions
function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();


// Create background particles
function createParticles() {
    particles = [];

    for (let i = 0; i < 100; i++) {
        particles.push({
            x: Math.random() * canvas.clientWidth,
            y: Math.random() * canvas.clientHeight,
            size: Math.random() * 2 + 1,
            speed: Math.random() * 1 + 0.2,
            angle: Math.random() * Math.PI * 2
        });
    }
}

createParticles();


// Start microphone
async function startAudio() {
    try {
        startButton.disabled = true;
        statusText.textContent = "REQUESTING ACCESS";

        stream = await navigator.mediaDevices.getUserMedia({
            audio: true
        });

        audioContext = new (
            window.AudioContext || window.webkitAudioContext
        )();

        await audioContext.resume();

        microphone = audioContext.createMediaStreamSource(stream);

        analyser = audioContext.createAnalyser();
        analyser.fftSize = 2048;
        analyser.smoothingTimeConstant = 0.82;

        microphone.connect(analyser);

        frequencyData = new Uint8Array(analyser.frequencyBinCount);
        waveformData = new Uint8Array(analyser.fftSize);

        statusDot.classList.add("active");
        statusText.textContent = "MICROPHONE ACTIVE";

        canvasMessage.classList.add("hidden");

        startButton.disabled = true;
        stopButton.disabled = false;

    } catch (error) {
        console.error("Microphone error:", error);

        statusText.textContent = "MICROPHONE UNAVAILABLE";
        startButton.disabled = false;

        alert(
            "Unable to access your microphone. " +
            "Please check your browser permissions and try again."
        );
    }
}


// Stop microphone
async function stopAudio() {
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
        stream = null;
    }

    if (audioContext) {
        await audioContext.close();
        audioContext = null;
    }

    analyser = null;
    microphone = null;

    audioLevel = 0;

    statusDot.classList.remove("active");
    statusText.textContent = "MICROPHONE OFF";

    canvasMessage.classList.remove("hidden");

    startButton.disabled = false;
    stopButton.disabled = true;
}


// Update audio information
function analyzeAudio() {
    if (!analyser) return;

    analyser.getByteFrequencyData(frequencyData);
    analyser.getByteTimeDomainData(waveformData);

    let total = 0;

    for (let i = 0; i < frequencyData.length; i++) {
        total += frequencyData[i];
    }

    const average = total / frequencyData.length;

    const target = Math.min(
        average / 100 * sensitivity,
        1
    );

    // Smooth the audio response
    audioLevel += (target - audioLevel) * 0.2;
}


// Get a frequency value
function getFrequency(index) {
    if (!frequencyData) return 0;

    return (frequencyData[index] / 255) * sensitivity;
}


// Draw circular visualization
function drawOrbit(width, height) {
    const centerX = width / 2;
    const centerY = height / 2;

    const baseRadius = Math.min(width, height) * 0.19;

    const bass = getFrequency(5);
    const mid = getFrequency(30);
    const treble = getFrequency(100);

    const time = performance.now() * 0.0003;

    // Background glow
    const glow = ctx.createRadialGradient(
        centerX, centerY, 10,
        centerX, centerY, baseRadius * 3
    );

    glow.addColorStop(0, "rgba(150, 90, 255, 0.12)");
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");

    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    // Multiple circular layers
    for (let layer = 0; layer < 4; layer++) {
        ctx.beginPath();

        for (let i = 0; i <= 360; i++) {
            const angle = (i / 360) * Math.PI * 2;

            const frequency = getFrequency(
                Math.floor(i / 3.6)
            );

            const wave =
                Math.sin(angle * 8 + time * 3 + layer) *
                mid * 15;

            const radius =
                baseRadius +
                layer * 22 +
                bass * 35 +
                frequency * 45 +
                wave;

            const x = centerX + Math.cos(angle) * radius;
            const y = centerY + Math.sin(angle) * radius;

            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }

        ctx.closePath();

        ctx.strokeStyle =
            `hsla(${265 + layer * 25 + treble * 50},
            100%, 70%, ${0.8 - layer * 0.13})`;

        ctx.lineWidth = 2;
        ctx.shadowBlur = 15;
        ctx.shadowColor = "#a879ff";
        ctx.stroke();
    }

    ctx.shadowBlur = 0;

    // Central glowing circle
    ctx.beginPath();
    ctx.arc(
        centerX,
        centerY,
        5 + bass * 20,
        0,
        Math.PI * 2
    );

    ctx.fillStyle = "#d5baff";
    ctx.shadowBlur = 25;
    ctx.shadowColor = "#a879ff";
    ctx.fill();
    ctx.shadowBlur = 0;
}


// Draw frequency spectrum
function drawSpectrum(width, height) {
    if (!frequencyData) return;

    const bars = 100;
    const gap = 3;
    const barWidth = (width - 40) / bars - gap;

    for (let i = 0; i < bars; i++) {
        const index = Math.floor(
            Math.pow(i / bars, 1.5) * frequencyData.length
        );

        const value = getFrequency(index);

        const barHeight = Math.min(
            value * height * 0.75,
            height * 0.8
        );

        const x = 20 + i * (barWidth + gap);
        const y = height / 2 - barHeight / 2;

        const hue = 260 + (i / bars) * 100;

        const gradient = ctx.createLinearGradient(
            0, y, 0, y + barHeight
        );

        gradient.addColorStop(0, `hsl(${hue}, 100%, 75%)`);
        gradient.addColorStop(1, `hsl(${hue}, 90%, 45%)`);

        ctx.fillStyle = gradient;
        ctx.shadowBlur = 12;
        ctx.shadowColor = `hsl(${hue}, 100%, 65%)`;

        ctx.beginPath();
        ctx.roundRect(
            x,
            y,
            barWidth,
            Math.max(barHeight, 2),
            5
        );

        ctx.fill();
    }

    ctx.shadowBlur = 0;
}


// Draw particle visualization
function drawParticles(width, height) {
    const centerX = width / 2;
    const centerY = height / 2;

    const bass = getFrequency(5);

    particles.forEach(particle => {
        const dx = particle.x - centerX;
        const dy = particle.y - centerY;

        const distance = Math.sqrt(dx * dx + dy * dy);

        const angle = Math.atan2(dy, dx);

        const movement = 0.5 + audioLevel * 5;

        particle.angle +=
            0.002 + audioLevel * 0.015;

        particle.x +=
            Math.cos(particle.angle) * particle.speed * movement;

        particle.y +=
            Math.sin(particle.angle) * particle.speed * movement;

        // Sound pushes particles away from the center
        if (distance < 200 + bass * 150) {
            particle.x +=
                Math.cos(angle) * bass * 3;

            particle.y +=
                Math.sin(angle) * bass * 3;
        }

        // Wrap particles around the screen
        if (particle.x < 0) particle.x = width;
        if (particle.x > width) particle.x = 0;
        if (particle.y < 0) particle.y = height;
        if (particle.y > height) particle.y = 0;

        const size = particle.size + audioLevel * 4;

        ctx.beginPath();
        ctx.arc(particle.x, particle.y, size, 0, Math.PI * 2);

        ctx.fillStyle =
            `hsla(${260 + audioLevel * 100}, 100%, 75%, 0.8)`;

        ctx.shadowBlur = 12;
        ctx.shadowColor = "#a879ff";
        ctx.fill();
    });

    ctx.shadowBlur = 0;
}


// Main animation loop
function animate() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    ctx.clearRect(0, 0, width, height);

    if (analyser) {
        analyzeAudio();
    } else {
        // Gentle ambient movement while idle
        audioLevel *= 0.96;
    }

    const mode = modeSelect.value;

    if (mode === "orbit") {
        drawOrbit(width, height);
    }

    if (mode === "spectrum") {
        drawSpectrum(width, height);
    }

    if (mode === "particles") {
        drawParticles(width, height);
    }

    animationFrame = requestAnimationFrame(animate);
}


// Controls
startButton.addEventListener("click", startAudio);

stopButton.addEventListener("click", stopAudio);

sensitivitySlider.addEventListener("input", () => {
    sensitivity = Number(sensitivitySlider.value);

    sensitivityValue.textContent =
        sensitivity.toFixed(1) + "x";
});

modeSelect.addEventListener("change", () => {
    if (modeSelect.value === "particles") {
        createParticles();
    }
});


// Begin animation
animate();
