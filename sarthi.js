// ============================================
// CONFIG - Edit these for your own fork
// ============================================
const myLinks = {
    github: "https://github.com/SamriddhiAgnihotri16",
    linkedin: "https://linkedin.com/in/samriddhi-agnihotri-6168a3291",
    portfolio: "https://samriddhiagnihotri16.github.io/Portfolio/",
    leetcode: "https://leetcode.com/u/samriddhiagnihotri/",
};

const btn = document.querySelector('.talk');
const content = document.querySelector('.content');

// ============================================
// Speech Synthesis (Text-to-Speech)
// ============================================
function speak(sentence) {
    const text_speak = new SpeechSynthesisUtterance(sentence);
    text_speak.rate = 1;
    text_speak.pitch = 1;
    window.speechSynthesis.speak(text_speak);
}

function wishMe() {
    const hour = new Date().getHours();

    if (hour >= 0 && hour < 12) {
        speak("Good Morning");
    } else if (hour >= 12 && hour < 16) {
        speak("Good Afternoon");
    } else {
        speak("Good Evening");
    }
}

// ============================================
// Personalization: remember the user's name
// ============================================
function getUserName() {
    return localStorage.getItem("sarthi_username");
}

function setUserName(name) {
    localStorage.setItem("sarthi_username", name);
}

window.addEventListener('load', () => {
    speak("Sarthi");
    speak("Going online");
    wishMe();

    const savedName = getUserName();
    if (savedName) {
        speak(`Welcome back, ${savedName}. How can I help you?`);
    } else {
        speak("How can I help you? By the way, you can say, my name is, followed by your name, and I will remember it.");
    }

    setupWaveformCanvas();
    initReminders();
});

// ============================================
// Voice Waveform Visualizer (Web Audio API)
// Draws live amplitude bars while the mic is listening
// ============================================
let audioContext = null;
let analyser = null;
let waveformCanvas = null;
let waveformCtx = null;
let waveformAnimationId = null;

function setupWaveformCanvas() {
    waveformCanvas = document.createElement('canvas');
    waveformCanvas.id = 'waveform-canvas';
    waveformCanvas.width = 300;
    waveformCanvas.height = 60;
    waveformCanvas.style.display = 'block';
    waveformCanvas.style.margin = '10px auto 0';
    waveformCanvas.style.opacity = '0';
    waveformCanvas.style.transition = 'opacity 0.3s ease';
    document.querySelector('.main').appendChild(waveformCanvas);
    waveformCtx = waveformCanvas.getContext('2d');
}

function drawWaveform() {
    if (!analyser) return;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    function render() {
        waveformAnimationId = requestAnimationFrame(render);
        analyser.getByteFrequencyData(dataArray);

        waveformCtx.clearRect(0, 0, waveformCanvas.width, waveformCanvas.height);

        const barCount = 32;
        const barWidth = waveformCanvas.width / barCount;
        const step = Math.floor(bufferLength / barCount);

        for (let i = 0; i < barCount; i++) {
            const value = dataArray[i * step] || 0;
            const barHeight = (value / 255) * waveformCanvas.height;
            waveformCtx.fillStyle = `rgba(0, 188, 212, ${0.4 + (value / 255) * 0.6})`;
            waveformCtx.fillRect(
                i * barWidth,
                waveformCanvas.height - barHeight,
                barWidth - 2,
                barHeight
            );
        }
    }
    render();
}

async function startWaveform() {
    try {
        if (!audioContext) {
            audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const source = audioContext.createMediaStreamSource(stream);
        analyser = audioContext.createAnalyser();
        analyser.fftSize = 128;
        source.connect(analyser);

        if (waveformCanvas) {
            waveformCanvas.style.opacity = '1';
        }
        drawWaveform();
    } catch (err) {
        // Mic access for visualizer failed silently - recognition itself may still work
        console.warn("Waveform visualizer unavailable:", err);
    }
}

function stopWaveform() {
    if (waveformAnimationId) {
        cancelAnimationFrame(waveformAnimationId);
        waveformAnimationId = null;
    }
    if (waveformCanvas) {
        waveformCanvas.style.opacity = '0';
    }
    if (waveformCtx) {
        waveformCtx.clearRect(0, 0, waveformCanvas.width, waveformCanvas.height);
    }
}

// ============================================
// Speech Recognition (with browser support guard)
// ============================================
const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;

if (!SpeechRecognitionAPI) {
    // Browser doesn't support Speech Recognition (e.g. Firefox, some mobile browsers)
    content.textContent = "Sorry, your browser doesn't support Speech Recognition. Try Chrome or Edge.";
    btn.disabled = true;
    btn.style.opacity = "0.5";
    btn.style.cursor = "not-allowed";
} else {
    recognition = new SpeechRecognitionAPI();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";

    recognition.onstart = () => {
        btn.classList.add('listening');
        content.textContent = "Listening...";
        startWaveform();
    };

    recognition.onend = () => {
        btn.classList.remove('listening');
        stopWaveform();
    };

    recognition.onerror = (event) => {
        btn.classList.remove('listening');
        if (event.error === "no-speech") {
            content.textContent = "I didn't hear anything. Try again.";
        } else if (event.error === "not-allowed" || event.error === "permission-denied") {
            content.textContent = "Microphone access denied. Please allow mic permissions.";
        } else {
            content.textContent = "Something went wrong. Try again.";
        }
    };

    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        content.textContent = transcript;
        speakThis(transcript.toLowerCase());
    };

    btn.addEventListener('click', () => {
        try {
            recognition.start();
        } catch (err) {
            // Fires if recognition is already running
            console.warn("Recognition already active:", err);
        }
    });
}

// ============================================
// Reminder System (localStorage + Notifications API)
// ============================================
function getReminders() {
    const stored = localStorage.getItem("sarthi_reminders");
    return stored ? JSON.parse(stored) : [];
}

function saveReminders(reminders) {
    localStorage.setItem("sarthi_reminders", JSON.stringify(reminders));
}

function requestNotificationPermission() {
    if ("Notification" in window && Notification.permission === "default") {
        Notification.requestPermission();
    }
}

// Parses phrases like "remind me to call mom at 5pm" or "remind me to call mom in 10 minutes"
function parseReminder(message) {
    let task = message.replace("remind me to", "").trim();
    let fireAt = null;

    // Pattern: "in X minutes" / "in X hours"
    const inMatch = task.match(/in (\d+)\s*(minute|minutes|hour|hours)/);
    if (inMatch) {
        const amount = parseInt(inMatch[1], 10);
        const unit = inMatch[2];
        const ms = unit.startsWith("hour") ? amount * 60 * 60 * 1000 : amount * 60 * 1000;
        fireAt = Date.now() + ms;
        task = task.replace(inMatch[0], "").trim();
        return { task, fireAt };
    }

    // Pattern: "at Xpm" / "at X:XXam"
    const atMatch = task.match(/at (\d{1,2})(:(\d{2}))?\s*(am|pm)?/);
    if (atMatch) {
        let hour = parseInt(atMatch[1], 10);
        const minute = atMatch[3] ? parseInt(atMatch[3], 10) : 0;
        const meridiem = atMatch[4];

        if (meridiem === "pm" && hour < 12) hour += 12;
        if (meridiem === "am" && hour === 12) hour = 0;

        const fireDate = new Date();
        fireDate.setHours(hour, minute, 0, 0);

        // If that time already passed today, schedule for tomorrow
        if (fireDate.getTime() < Date.now()) {
            fireDate.setDate(fireDate.getDate() + 1);
        }

        fireAt = fireDate.getTime();
        task = task.replace(atMatch[0], "").trim();
        return { task, fireAt };
    }

    return { task, fireAt: null };
}

function scheduleReminder(reminder) {
    const delay = reminder.fireAt - Date.now();
    if (delay <= 0) return;

    setTimeout(() => {
        speak(`Reminder: ${reminder.task}`);
        if ("Notification" in window && Notification.permission === "granted") {
            new Notification("Sarthi Reminder", { body: reminder.task });
        }
        // Remove fired reminder from storage
        const remaining = getReminders().filter(r => r.id !== reminder.id);
        saveReminders(remaining);
    }, delay);
}

function addReminder(message) {
    const { task, fireAt } = parseReminder(message);

    if (!task || !fireAt) {
        return null; // couldn't parse a task or a time
    }

    const reminder = { id: Date.now(), task, fireAt };
    const reminders = getReminders();
    reminders.push(reminder);
    saveReminders(reminders);
    scheduleReminder(reminder);
    return reminder;
}

// Re-schedule any reminders still pending from a previous session
function initReminders() {
    requestNotificationPermission();
    const reminders = getReminders();
    const stillPending = reminders.filter(r => r.fireAt > Date.now());
    stillPending.forEach(scheduleReminder);
    saveReminders(stillPending); // drop any that already expired while page was closed
}

// ============================================
// Helper: Open link in new tab
// ============================================
function openInNewTab(url) {
    const newTab = window.open(url, "_blank");
    if (!newTab) {
        alert("Please allow popups for this website.");
    }
}

// ============================================
// Helper: Safe calculator (no eval!)
// Supports + - * / ( ) and decimals only.
// ============================================
function safeCalculate(expression) {
    // Strip anything that isn't a number, operator, parenthesis, or decimal point
    const sanitized = expression.replace(/[^0-9+\-*/().\s]/g, "");

    if (!sanitized.trim()) {
        throw new Error("No valid expression found");
    }

    // Reject anything with two operators in a row or other malformed patterns
    if (/[+\-*/]{2,}/.test(sanitized.replace(/\s/g, ""))) {
        throw new Error("Malformed expression");
    }

    // Tokenize and evaluate using the shunting-yard algorithm (safe, no eval/Function)
    const tokens = sanitized.match(/(\d+\.?\d*|\.\d+|[+\-*/()])/g);
    if (!tokens) throw new Error("No tokens found");

    const outputQueue = [];
    const operatorStack = [];
    const precedence = { '+': 1, '-': 1, '*': 2, '/': 2 };

    tokens.forEach(token => {
        if (!isNaN(parseFloat(token)) && isFinite(token)) {
            outputQueue.push(parseFloat(token));
        } else if ("+-*/".includes(token)) {
            while (
                operatorStack.length &&
                "+-*/".includes(operatorStack[operatorStack.length - 1]) &&
                precedence[operatorStack[operatorStack.length - 1]] >= precedence[token]
            ) {
                outputQueue.push(operatorStack.pop());
            }
            operatorStack.push(token);
        } else if (token === "(") {
            operatorStack.push(token);
        } else if (token === ")") {
            while (operatorStack.length && operatorStack[operatorStack.length - 1] !== "(") {
                outputQueue.push(operatorStack.pop());
            }
            operatorStack.pop(); // remove the "("
        }
    });

    while (operatorStack.length) {
        outputQueue.push(operatorStack.pop());
    }

    // Evaluate RPN (Reverse Polish Notation)
    const stack = [];
    outputQueue.forEach(token => {
        if (typeof token === "number") {
            stack.push(token);
        } else {
            const b = stack.pop();
            const a = stack.pop();
            switch (token) {
                case '+': stack.push(a + b); break;
                case '-': stack.push(a - b); break;
                case '*': stack.push(a * b); break;
                case '/':
                    if (b === 0) throw new Error("Division by zero");
                    stack.push(a / b);
                    break;
            }
        }
    });

    if (stack.length !== 1 || isNaN(stack[0])) {
        throw new Error("Invalid expression");
    }

    return stack[0];
}

// ============================================
// Main Assistant Function
// Order matters: specific commands are checked BEFORE generic ones
// (e.g. "what is the time" before generic "what is")
// ============================================
function speakThis(message) {

    const speech = new SpeechSynthesisUtterance();
    speech.text = "I did not understand what you said, please try again";

    // ---- Set user's name (specific, check first) ----
    if (message.includes("my name is")) {
        const name = message.split("my name is")[1].trim();
        if (name) {
            const capitalized = name.charAt(0).toUpperCase() + name.slice(1);
            setUserName(capitalized);
            speech.text = `Nice to meet you, ${capitalized}. I'll remember that.`;
        } else {
            speech.text = "Sorry, I didn't catch your name.";
        }
    }

    // ---- Reminders (specific, check before generic search) ----
    else if (message.includes("remind me")) {
        const reminder = addReminder(message);
        if (reminder) {
            const timeStr = new Date(reminder.fireAt).toLocaleTimeString();
            speech.text = `Okay, I'll remind you to ${reminder.task} at ${timeStr}.`;
        } else {
            speech.text = "Sorry, I couldn't understand the reminder. Try saying, remind me to call mom at 5 p.m., or, remind me to stretch in 10 minutes.";
        }
    }

    // ---- Personal Pages ----
    else if (message.includes("open my github")) {
        openInNewTab(myLinks.github);
        speech.text = "Opening your GitHub profile.";
    }

    else if (message.includes("open my linkedin")) {
        openInNewTab(myLinks.linkedin);
        speech.text = "Opening your LinkedIn profile.";
    }

    else if (message.includes("open my portfolio")) {
        openInNewTab(myLinks.portfolio);
        speech.text = "Opening your portfolio.";
    }

    else if (message.includes("open my leetcode")) {
        openInNewTab(myLinks.leetcode);
        speech.text = "Opening your LeetCode profile.";
    }

    // ---- Normal Websites ----
    else if (message.includes("open google")) {
        openInNewTab("https://google.com");
        speech.text = "Opening Google.";
    }

    else if (message.includes("open youtube")) {
        openInNewTab("https://youtube.com");
        speech.text = "Opening YouTube.";
    }

    else if (message.includes("open instagram")) {
        openInNewTab("https://instagram.com");
        speech.text = "Opening Instagram.";
    }

    else if (message.includes("open whatsapp")) {
        openInNewTab("https://web.whatsapp.com");
        speech.text = "Opening WhatsApp.";
    }

    // ---- Time / Date (checked BEFORE "what is" so they don't get swallowed) ----
    else if (message.includes("time")) {
        speech.text = `The current time is ${new Date().toLocaleTimeString()}`;
    }

    else if (message.includes("date")) {
        speech.text = `Today's date is ${new Date().toLocaleDateString()}`;
    }

    // ---- Wikipedia (checked before generic search) ----
    else if (message.includes("wikipedia")) {
        let query = message.replace("wikipedia", "").trim();
        openInNewTab(`https://en.wikipedia.org/wiki/${encodeURIComponent(query)}`);
        speech.text = "Opening Wikipedia.";
    }

    // ---- Calculator (checked before generic search) ----
    else if (message.includes("calculate")) {
        try {
            let expression = message.replace("calculate", "").trim();
            let result = safeCalculate(expression);
            speech.text = `The answer is ${result}.`;
        } catch (err) {
            speech.text = "Sorry, I cannot calculate that.";
        }
    }

    // ---- Joke ----
    else if (message.includes("joke")) {
        const jokes = [
            "Why don't scientists trust atoms? Because they make up everything.",
            "Why did the computer go to the doctor? Because it had a virus.",
            "Why was the JavaScript developer sad? Because he didn't know how to null his feelings."
        ];
        speech.text = jokes[Math.floor(Math.random() * jokes.length)];
    }

    // ---- Play Music ----
    else if (message.includes("play")) {
        let song = message.replace("play", "").trim();
        openInNewTab(`https://www.youtube.com/results?search_query=${encodeURIComponent(song)}`);
        speech.text = `Playing ${song}.`;
    }

    // ---- Greetings ----
    else if (message.includes("hello") || message.includes("hey")) {
        speech.text = "Hello, I am Sarthi. How can I help you?";
    }

    else if (message.includes("how are you")) {
        speech.text = "I am fine. Tell me how can I help you.";
    }

    else if (message.includes("your name")) {
        speech.text = "My name is Sarthi.";
    }

    // ---- Search Questions (generic, checked LAST among matchable intents) ----
    else if (
        message.includes("what is") ||
        message.includes("who is") ||
        message.includes("what are")
    ) {
        openInNewTab(`https://www.google.com/search?q=${encodeURIComponent(message)}`);
        speech.text = "Here is what I found.";
    }

    // ---- Default Search (fallback, with a did-you-mean hint) ----
    else {
        openInNewTab(`https://www.google.com/search?q=${encodeURIComponent(message)}`);
        speech.text = "I searched the internet for " + message +
            ". Next time, try commands like, open YouTube, play a song, calculate an expression, or remind me to do something.";
    }

    speech.volume = 1;
    speech.rate = 1;
    speech.pitch = 1;

    window.speechSynthesis.speak(speech);
}
