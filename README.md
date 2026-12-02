
# Audio Visualizer

An interactive, browser-based audio visualizer that transforms live microphone input into animated visuals. The website analyzes different sound frequencies and uses them to create fluid, organic animations that respond to the surrounding environment.

## Features

- **Live Audio Input:** Uses the microphone to capture surrounding sounds in real time.
- **Bass, Mids, and Treble:** Separates audio into three frequency ranges to create different visual reactions.
  - Bass controls expansion, size, and pulsing.
  - Mids control flowing movement and larger curves.
  - Treble controls smaller details, ripples, and faster movements.
- **Multiple Visualization Modes:**
  - Orbit: Organic, flowing shapes that react to sound.
  - Spectrum: Animated bars representing audio frequencies.
  - Particles: Floating particles that move in response to sound.
- **Custom Colors:** Allows users to choose their own visual color theme.
- **Sensitivity Control:** Adjusts how strongly the visuals respond to audio.

## How to Use

1. Open the website in a modern browser.
2. Select the Start Microphone button.
3. Allow microphone access when prompted.
4. Play music, speak, or make sounds near your microphone.
5. Experiment with the different visualization modes.
6. Adjust the sensitivity and color to customize the experience.
7. Select Stop Microphone when finished.

## Running the Project

The website uses the browser's Web Audio API, which requires a secure connection to access the microphone.

You can run the project using:

- A local development server, such as the VS Code Live Server extension.
- A hosted website using HTTPS.

Opening the HTML file directly may prevent microphone access.

## Technologies Used

- **HTML:** Structures the website and its controls.
- **CSS:** Handles the layout, styling, colors, and visual appearance.
- **JavaScript:** Processes microphone input, analyzes audio frequencies, and generates animations.
- **Web Audio API:** Captures and analyzes live audio using the microphone.
- **HTML Canvas:** Draws the animated visualizations.

## Privacy

Microphone audio is processed locally in the browser. The website does not intentionally upload, record, or store microphone audio.

Microphone access can be stopped at any time using the Stop Microphone button.

## Project Files

- `index.html` – Main webpage structure.
- `style.css` – Website styling and layout.
- `script.js` – Audio processing and visualization logic.
- `README.md` – Project information and instructions.

## Project Goal

The goal of this project is to explore the relationship between sound and visual design by making audio visible through interactive, real-time animations. It aims to create an immersive experience where users can experiment with sound, color, and movement.
