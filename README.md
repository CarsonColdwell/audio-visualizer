# Audio Visualizer
### An Interactive, Sound-Responsive Visual Experience

## Project Description

Audio Visualizer is an interactive website that transforms live microphone input into animated visual experiences. By analyzing different sound frequencies, the website creates organic shapes, flowing particles, and frequency-based patterns that respond to the surrounding environment.

Users can experiment with different visualization styles, customize colors, and adjust how strongly the animations react to sound.

## Concept and Intended Audience

The concept behind this project is to explore the relationship between sound and visual design by making audio visible through interactive animations.

The intended audience includes music listeners, creative individuals, digital art enthusiasts, and anyone interested in experimenting with sound and visuals. The website is designed to be approachable and easy to use, even for people without technical experience.

## Three Primary Interactions

### 1. Microphone Input
Users can start and stop their microphone to control when the website captures sound. Once activated, the visualizer analyzes incoming audio and responds in real time.

### 2. Visualization Selection
Users can switch between three visualization modes:
- **Orbit:** Organic, flowing shapes that expand and shift with sound.
- **Spectrum:** Animated bars that represent different audio frequencies.
- **Particles:** Floating particles that move and interact based on the incoming audio.

### 3. Color Customization
Users can select their own color using the color picker. The selected color changes the visual appearance of the animations and allows users to personalize their experience.

An additional sensitivity control lets users adjust how strongly the visualizer responds to sound.

## Technologies and Tools Used

- **HTML:** Structures the webpage and interactive controls.
- **CSS:** Handles the layout, styling, colors, and responsive design.
- **JavaScript:** Controls interactions, audio analysis, and animations.
- **Web Audio API:** Captures microphone input and separates sound into bass, midrange, and treble frequencies.
- **HTML Canvas:** Renders the real-time visualizations.

## Responsive Design Approach

The project is designed to work in modern desktop and mobile browsers. Its visualizer uses HTML Canvas, allowing animations to adapt to different screen dimensions.

The layout and controls are intended to remain usable on smaller screens, with consideration for touch-based interaction and different display sizes.

Microphone access requires browser permission and a secure connection, such as HTTPS or a local development server.

## Accessibility Considerations

Several design decisions help make the experience more accessible:

- **Simple Interface:** Clear labels and straightforward controls make the website easier to understand and navigate.
- **User Control:** Users decide when to activate or stop the microphone.
- **Adjustable Sensitivity:** Users can customize the intensity of the visual response.
- **Color Customization:** Users can select colors that are more comfortable or visually distinguishable for them.
- **Responsive Layout:** The interface is designed to accommodate different screen sizes and devices.

## Project Files

- `index.html` – Main webpage structure.
- `style.css` – Styling and responsive layout.
- `script.js` – Audio processing, interactions, and animations.
- `README.md` – Project documentation.

## Privacy

Microphone audio is processed locally in the browser. The project does not intentionally upload, record, or store microphone audio. Users can stop microphone access at any time.

## Project Goal

The goal of Audio Visualizer is to create an engaging experience that bridges sound with visuals. By giving users control over sound input, animation styles, and color, my project turns everyday audio into an interactive visual experience.

## Connection to Critical Web Design

This project connects to Critical Web Design by xtine burrough and Owen Mundy by using web technology as a creative tool rather than just a way to display information. The audio visualizer takes something normally experienced through hearing and transforms it into a visual experience, encouraging users to explore the relationship between sound and technology. It also gives users control over their experience through microphone permissions, visualization modes, color choices, and sensitivity settings. Processing microphone input locally rather than uploading or storing it also considers user privacy. These choices reflect the book's emphasis on combining creative experimentation with accessibility, usability, and thoughtful decisions about how technology affects people.