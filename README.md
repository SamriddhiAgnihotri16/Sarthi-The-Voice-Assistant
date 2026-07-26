# 🎙️ Sarthi - The Voice Assistant

Sarthi is an AI-powered voice assistant built using HTML, CSS, and JavaScript. It provides an interactive voice-controlled experience that allows users to perform web searches, open popular websites, receive spoken responses, perform calculations, set reminders, and execute a variety of voice commands — all directly in the browser.

🔗 **Live Demo:** [samriddhiagnihotri16.github.io/Sarthi-The-Voice-Assistant](https://samriddhiagnihotri16.github.io/Sarthi-The-Voice-Assistant/)

> ⚠️ Works best in **Chrome** or **Edge** — the Web Speech API isn't supported in Firefox or Safari.

## 🚀 Features

* 🎤 Voice Recognition using the Web Speech API
* 🔊 Text-to-Speech Responses
* 🌐 Open Websites through Voice Commands (Google, YouTube, Instagram, WhatsApp)
* 🔗 Personalized quick links (GitHub, LinkedIn, Portfolio, LeetCode)
* 🔍 Google Search Integration
* 📚 Wikipedia Search Support
* 🎵 Play Music on YouTube by voice command
* 🧮 Safe Mathematical Calculations (no `eval`, supports `+ - * /` and parentheses)
* ⏰ Reminders with real time/date parsing, persistence across sessions, and browser notifications
* 😂 Joke Generator
* 📅 Date and Time Assistance
* 🙋 Personalization — remembers your name across sessions
* 🎨 Live voice waveform visualizer while listening
* 🖥️ Interactive animated background (Vanta.js + Three.js)
* 📱 Responsive Design
* 🛡️ Graceful fallback for browsers without Speech Recognition support

## 🛠️ Technologies Used

* HTML5
* CSS3
* JavaScript (ES6)
* Web Speech API (Recognition + Synthesis)
* Web Audio API (waveform visualizer)
* Vanta.js Animation
* Three.js

## 📁 Project Structure

```
Sarthi-The-Voice-Assistant/
│
├── index.html
├── sarthi.css
├── sarthi.js
└── README.md
```

## ▶️ Running Locally

Just open `index.html` in Chrome or Edge — no build step or server required.

## 🗣️ Example Voice Commands

* "Hello" / "What's your name?"
* "Open Google" / "Open YouTube" / "Open my GitHub"
* "What is the time" / "What is the date"
* "Calculate 12 times 4 plus 8"
* "Play [song name]"
* "Wikipedia [topic]"
* "Remind me to call mom at 5pm"
* "My name is [your name]"
* "Tell me a joke"

## 🚧 Roadmap

Planned upgrades include wake-word ("Hey Sarthi") activation, AI-backed conversational answers, and multi-language support.
