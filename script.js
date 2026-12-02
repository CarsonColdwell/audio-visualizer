const canvas = document.getElementById("visualizer");
const ctx = canvas.getContext("2d");

// Interface controls
const startButton = document.getElementById("startButton");
const stopButton = document.getElementById("stopButton");
const modeSelect = document.getElementById("visualMode");
const sensitivitySlider = document.getElementById("sensitivity");
const sensitivityValue = document.getElementById("sensitivityValue");
const micStatus = document.getElementById("micStatus");
const canvasMessage = document.getElementById("canvasMessage");
const colorPicker = document.getElementById("colorPicker");
const colorValue = document.getElementById("colorValue");

// Audio variables
let audioContext;
let analyser;
let microphone;
let audioStream;
let frequencyData;
let waveformData;

let isRunning = false;

let sensitivity = 1;
let selectedColor = "#A879FF";
let selectedHue = 265;

// Smoothed frequency levels
let bassLevel = 0;
let midLevel = 0;
let trebleLevel = 0;
let audioLevel = 0;

// Animation time
let time = 0;

// Particle system
const particles = [];
const particleCount = 120;

// --------------------------------------------------
// CANVAS SETUP
// --------------------------------------------------

function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const pixelRatio = window.devicePixelRatio || 1;

    canvas.width = rect.width * pixelRatio;
    canvas.height = rect.height * pixelRatio;

    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

// --------------------------------------------------
// WAITING MESSAGE POSITION
// --------------------------------------------------

function showWaitingMessage() {
    if (!canvasMessage) return;

    canvasMessage.style.display = "flex";
    canvasMessage.style.position = "absolute";
    canvasMessage.style.top = "50%";
    canvasMessage.style.left = "50%";
    canvasMessage.style.right = "auto";
    canvasMessage.style.bottom = "auto";
    canvasMessage.style.transform = "translate(-50%, -50%)";
    canvasMessage.style.textAlign = "center";
    canvasMessage.style.margin = "0";
    canvasMessage.style.width = "max-content";
    canvasMessage.style.maxWidth = "90%";
    canvasMessage.style.alignItems = "center";
    canvasMessage.style.justifyContent = "center";
}

function hideWaitingMessage() {
    if (!canvasMessage) return;

    canvasMessage.style.display = "none";
}

// --------------------------------------------------
// COLOR PICKER
// --------------------------------------------------

function hexToHSL(hex) {
    let r = parseInt(hex.substring(1, 3), 16) / 255;
    let g = parseInt(hex.substring(3, 5), 16) / 255;
    let b = parseInt(hex.substring(5, 7), 16) / 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);

    let h;
    let s;

    if (max === min) {
        h = 0;
        s = 0;
    } else {
        const d = max - min;

        s = (max + min) / 2 > 0.5
            ? d / (2 - max - min)
            : d / (max + min);

        switch (max) {
            case r:
                h = (g - b) / d + (g < b ? 6 : 0);
                break;
            case g:
                h = (b - r) / d + 2;
                break;
            default:
                h = (r - g) / d + 4;
                break;
        }

        h /= 6;
    }

    return h * 360;
}

function updateColor() {
    if (!colorPicker) return;

    selectedColor = colorPicker.value;
    selectedHue = hexToHSL(selectedColor);

    document.documentElement.style.setProperty(
        "--accent",
        selectedColor
    );

    if (colorValue) {
        colorValue.textContent = selectedColor.toUpperCase();
    }
}

if (colorPicker) {
    colorPicker.addEventListener("input", updateColor);
    updateColor();
}

// --------------------------------------------------
// AUDIO ANALYSIS
// --------------------------------------------------

function getFrequency(index) {
    return frequencyData ? frequencyData[index] || 0 : 0;
}

function getFrequencyBand(minFrequency, maxFrequency) {
    const nyquist = audioContext.sampleRate / 2;

    const minIndex = Math.floor(
        (minFrequency / nyquist) * frequencyData.length
    );

    const maxIndex = Math.ceil(
        (maxFrequency / nyquist) * frequencyData.length
    );

    let total = 0;
    let count = 0;

    for (
        let i = minIndex;
        i <= maxIndex && i < frequencyData.length;
        i++
    ) {
        total += frequencyData[i];
        count++;
    }

    return count > 0 ? total / count / 255 : 0;
}

function analyzeAudio() {
    if (!analyser || !frequencyData) return;

    analyser.getByteFrequencyData(frequencyData);
    analyser.getByteTimeDomainData(waveformData);

    // Separate frequencies into three ranges.
    const rawBass = getFrequencyBand(20, 250);
    const rawMids = getFrequencyBand(250, 2000);
    const rawTreble = getFrequencyBand(2000, 12000);

    // Apply sensitivity.
    const bassTarget = Math.min(rawBass * sensitivity * 2.2, 1);
    const midTarget = Math.min(rawMids * sensitivity * 2.5, 1);
    const trebleTarget = Math.min(rawTreble * sensitivity * 3, 1);

    // Smooth frequency changes.
    bassLevel += (bassTarget - bassLevel) * 0.12;
    midLevel += (midTarget - midLevel) * 0.10;
    trebleLevel += (trebleTarget - trebleLevel) * 0.16;

    const overallTarget =
        (bassLevel + midLevel + trebleLevel) / 3;

    audioLevel += (overallTarget - audioLevel) * 0.1;
}

// --------------------------------------------------
// ORGANIC ORBIT VISUALIZATION
// --------------------------------------------------

function drawOrganic() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    const centerX = width / 2;
    const centerY = height / 2;

    const baseRadius = Math.min(width, height) * 0.19;

    const bassExpansion = bassLevel * 95;
    const midMovement = midLevel * 38;
    const trebleRipple = trebleLevel * 18;

    const rotation = time * 0.12;

    for (let layer = 3; layer >= 0; layer--) {
        const layerProgress = layer / 3;

        const radius =
            baseRadius +
            bassExpansion * (0.55 + layerProgress * 0.45);

        const points = 180;

        ctx.beginPath();

        for (let i = 0; i <= points; i++) {
            const angle = (i / points) * Math.PI * 2;

            const slowWave =
                Math.sin(angle * 3 + time * 0.7 + layer) *
                midMovement;

            const mediumWave =
                Math.sin(angle * 5 - time * 1.1) *
                midMovement * 0.45;

            const fastWave =
                Math.sin(angle * 9 + time * 2.2 + layer) *
                trebleRipple;

            const tinyWave =
                Math.sin(angle * 15 - time * 3.5) *
                trebleRipple * 0.3;

            const organicRadius =
                radius +
                slowWave +
                mediumWave +
                fastWave +
                tinyWave;

            const x =
                centerX +
                Math.cos(angle + rotation) * organicRadius;

            const y =
                centerY +
                Math.sin(angle + rotation) * organicRadius;

            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }

        ctx.closePath();

        const hue = selectedHue + layer * 12;
        const alpha = 0.12 + (1 - layerProgress) * 0.2;

        ctx.strokeStyle =
            `hsla(${hue}, 90%, 70%, ${alpha + 0.25})`;

        ctx.lineWidth = 1.5 + bassLevel * 2;

        ctx.shadowBlur = 15 + trebleLevel * 20;
        ctx.shadowColor = selectedColor;

        ctx.stroke();

        ctx.fillStyle =
            `hsla(${hue}, 80%, 55%, ${alpha * 0.12})`;

        ctx.fill();
    }

    ctx.shadowBlur = 0;

    // Central glowing core.
    const coreRadius = 12 + bassLevel * 28;

    const glow = ctx.createRadialGradient(
        centerX,
        centerY,
        0,
        centerX,
        centerY,
        coreRadius * 2.5
    );

    glow.addColorStop(0, selectedColor);
    glow.addColorStop(
        0.35,
        `hsla(${selectedHue}, 90%, 65%, 0.45)`
    );
    glow.addColorStop(
        1,
        `hsla(${selectedHue}, 90%, 65%, 0)`
    );

    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(centerX, centerY, coreRadius * 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(centerX, centerY, coreRadius * 0.25, 0, Math.PI * 2);
    ctx.fill();
}

// --------------------------------------------------
// SPECTRUM VISUALIZATION
// --------------------------------------------------

function drawSpectrum() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    if (!frequencyData) return;

    const bars = 100;
    const barWidth = width / bars;

    for (let i = 0; i < bars; i++) {
        const frequencyIndex = Math.floor(
            Math.pow(i / bars, 1.7) * frequencyData.length
        );

        const value = getFrequency(frequencyIndex) / 255;

        const barHeight =
            value * height * 0.8 * sensitivity;

        const hue = selectedHue + (i / bars) * 45;

        ctx.fillStyle =
            `hsla(${hue}, 85%, 65%, 0.85)`;

        ctx.shadowBlur = 12;
        ctx.shadowColor = selectedColor;

        ctx.beginPath();

        ctx.roundRect(
            i * barWidth,
            height - barHeight,
            Math.max(barWidth - 2, 1),
            barHeight,
            4
        );

        ctx.fill();
    }

    ctx.shadowBlur = 0;
}

// --------------------------------------------------
// PARTICLE VISUALIZATION
// --------------------------------------------------

class Particle {
    constructor() {
        this.reset();
    }

    reset() {
        const width = canvas.clientWidth;
        const height = canvas.clientHeight;

        this.x = Math.random() * width;
        this.y = Math.random() * height;

        this.size = Math.random() * 3 + 1;

        this.speedX = (Math.random() - 0.5) * 0.5;
        this.speedY = (Math.random() - 0.5) * 0.5;

        this.phase = Math.random() * Math.PI * 2;
    }

    update() {
        const width = canvas.clientWidth;
        const height = canvas.clientHeight;

        const centerX = width / 2;
        const centerY = height / 2;

        const dx = this.x - centerX;
        const dy = this.y - centerY;

        const distance = Math.sqrt(dx * dx + dy * dy) || 1;

        // Bass pushes particles outward.
        const bassPush = bassLevel * 0.7;

        this.speedX += (dx / distance) * bassPush * 0.025;
        this.speedY += (dy / distance) * bassPush * 0.025;

        // Mids create swirling movement.
        const swirl = midLevel * 0.035;

        this.speedX += -dy * swirl * 0.001;
        this.speedY += dx * swirl * 0.001;

        // Treble creates smaller, quicker movements.
        this.speedX +=
            Math.sin(time * 4 + this.phase) *
            trebleLevel * 0.025;

        this.speedY +=
            Math.cos(time * 4 + this.phase) *
            trebleLevel * 0.025;

        // Smooth particle movement.
        this.speedX *= 0.97;
        this.speedY *= 0.97;

        this.x += this.speedX;
        this.y += this.speedY;

        // Wrap around canvas edges.
        if (this.x < 0) this.x = width;
        if (this.x > width) this.x = 0;

        if (this.y < 0) this.y = height;
        if (this.y > height) this.y = 0;
    }

    draw() {
        const pulse =
            Math.sin(time * 3 + this.phase) * 0.5 + 0.5;

        const size =
            this.size +
            pulse * midLevel * 3 +
            trebleLevel * 2;

        ctx.fillStyle =
            `hsla(${selectedHue + pulse * 30}, 85%, 70%, 0.8)`;

        ctx.shadowBlur = 8 + bassLevel * 10;
        ctx.shadowColor = selectedColor;

        ctx.beginPath();
        ctx.arc(this.x, this.y, size, 0, Math.PI * 2);
        ctx.fill();
    }
}

for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
}

function drawParticles() {
    particles.forEach(particle => {
        particle.update();
        particle.draw();
    });

    ctx.shadowBlur = 0;
}

// --------------------------------------------------
// ANIMATION LOOP
// --------------------------------------------------

function animate() {
    requestAnimationFrame(animate);

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    // Create subtle animation trails.
    ctx.fillStyle = "rgba(8, 8, 16, 0.22)";
    ctx.fillRect(0, 0, width, height);

    if (isRunning) {
        analyzeAudio();
    } else {
        bassLevel *= 0.97;
        midLevel *= 0.97;
        trebleLevel *= 0.97;
    }

    time +=
        0.012 +
        midLevel * 0.018 +
        trebleLevel * 0.025;

    const mode = modeSelect
        ? modeSelect.value
        : "orbit";

    if (mode === "spectrum") {
        drawSpectrum();
    } else if (mode === "particles") {
        drawParticles();
    } else {
        drawOrganic();
    }
}

// --------------------------------------------------
// MICROPHONE CONTROLS
// --------------------------------------------------

async function startMicrophone() {
    try {
        audioStream = await navigator.mediaDevices.getUserMedia({
            audio: true
        });

        audioContext = new (
            window.AudioContext || window.webkitAudioContext
        )();

        analyser = audioContext.createAnalyser();

        analyser.fftSize = 2048;
        analyser.smoothingTimeConstant = 0.82;

        microphone =
            audioContext.createMediaStreamSource(audioStream);

        microphone.connect(analyser);

        frequencyData =
            new Uint8Array(analyser.frequencyBinCount);

        waveformData =
            new Uint8Array(analyser.fftSize);

        isRunning = true;

        if (micStatus) {
            micStatus.textContent = "MICROPHONE ACTIVE";
        }

        hideWaitingMessage();

        if (startButton) {
            startButton.disabled = true;
        }

        if (stopButton) {
            stopButton.disabled = false;
        }

    } catch (error) {
        console.error("Microphone access error:", error);

        if (micStatus) {
            micStatus.textContent = "MICROPHONE ACCESS DENIED";
        }

        alert(
            "Unable to access your microphone. Please allow microphone access and try again."
        );
    }
}

function stopMicrophone() {
    isRunning = false;

    if (audioStream) {
        audioStream.getTracks().forEach(track => track.stop());
        audioStream = null;
    }

    if (audioContext) {
        audioContext.close();
        audioContext = null;
    }

    analyser = null;
    microphone = null;

    frequencyData = null;
    waveformData = null;

    bassLevel = 0;
    midLevel = 0;
    trebleLevel = 0;
    audioLevel = 0;

    if (micStatus) {
        micStatus.textContent = "MICROPHONE OFF";
    }

    // Restore the waiting message to the center.
    showWaitingMessage();

    if (startButton) {
        startButton.disabled = false;
    }

    if (stopButton) {
        stopButton.disabled = true;
    }
}

// --------------------------------------------------
// EVENT LISTENERS
// --------------------------------------------------

if (startButton) {
    startButton.addEventListener("click", startMicrophone);
}

if (stopButton) {
    stopButton.addEventListener("click", stopMicrophone);
}

if (sensitivitySlider) {
    sensitivitySlider.addEventListener("input", () => {
        sensitivity = parseFloat(sensitivitySlider.value);

        if (sensitivityValue) {
            sensitivityValue.textContent =
                sensitivity.toFixed(1);
        }
    });

    sensitivity = parseFloat(sensitivitySlider.value);
}

if (modeSelect) {
    modeSelect.addEventListener("change", () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    });
}

// --------------------------------------------------
// INITIALIZE
// --------------------------------------------------

if (stopButton) {
    stopButton.disabled = true;
}

// Show the waiting message in its original centered position.
showWaitingMessage();

// Start animation.
animate();
