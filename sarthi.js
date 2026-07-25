const btn = document.querySelector('.talk');
const content = document.querySelector('.content');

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
    } 
    else if (hour >= 12 && hour < 16) {
        speak("Good Afternoon");
    } 
    else {
        speak("Good Evening");
    }
}


// Personal Links
const myLinks = {
    github: "https://github.com/SamriddhiAgnihotri16",
    linkedin: "https://linkedin.com/in/samriddhi-agnihotri-6168a3291",
    portfolio: "https://samriddhiagnihotri16.github.io/Portfolio/",
    leetcode: "https://leetcode.com/u/samriddhiagnihotri/",
};


window.addEventListener('load', () => {

    speak("Sarthi");
    speak("Going online");
    wishMe();
    speak("How can I help you?");

});


// Speech Recognition

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

const recognition = new SpeechRecognition();


recognition.onstart = () => {
    btn.classList.add('listening');
};


recognition.onend = () => {
    btn.classList.remove('listening');
};


recognition.onresult = (event) => {

    const transcript = event.results[0][0].transcript;

    content.textContent = transcript;

    speakThis(transcript.toLowerCase());

};


btn.addEventListener('click', () => {

    recognition.start();

});



// Open Website Function

function openInNewTab(url) {

    const newTab = window.open(url, "_blank");

    if (!newTab) {

        alert("Please allow popups for this website.");

    }

}



// Main Assistant Function

function speakThis(message) {


    const speech = new SpeechSynthesisUtterance();


    speech.text = "I did not understand what you said, please try again";


    // Greetings

    if(message.includes("hello") || message.includes("hey")) {

        speech.text = "Hello, I am Sarthi. How can I help you?";

    }


    else if(message.includes("how are you")) {

        speech.text = "I am fine. Tell me how can I help you.";

    }


    else if(message.includes("your name")) {

        speech.text = "My name is Sarthi.";

    }



    // Personal Pages


    else if(message.includes("open my github")) {

        openInNewTab(myLinks.github);

        speech.text = "Opening your GitHub profile.";

    }


    else if(message.includes("open my linkedin")) {

        openInNewTab(myLinks.linkedin);

        speech.text = "Opening your LinkedIn profile.";

    }


    else if(message.includes("open my portfolio")) {

        openInNewTab(myLinks.portfolio);

        speech.text = "Opening your portfolio.";

    }


    else if(message.includes("open my leetcode")) {

        openInNewTab(myLinks.leetcode);

        speech.text = "Opening your LeetCode profile.";

    }



    // Normal Websites


    else if(message.includes("open google")) {

        openInNewTab("https://google.com");

        speech.text = "Opening Google.";

    }


    else if(message.includes("open youtube")) {

        openInNewTab("https://youtube.com");

        speech.text = "Opening YouTube.";

    }


    else if(message.includes("open instagram")) {

        openInNewTab("https://instagram.com");

        speech.text = "Opening Instagram.";

    }


    else if(message.includes("open whatsapp")) {

        openInNewTab("https://web.whatsapp.com");

        speech.text = "Opening WhatsApp.";

    }



    // Search Questions


    else if(
        message.includes("what is") ||
        message.includes("who is") ||
        message.includes("what are")
    ){

        openInNewTab(
            `https://www.google.com/search?q=${encodeURIComponent(message)}`
        );

        speech.text = "Here is what I found.";

    }



    // Wikipedia


    else if(message.includes("wikipedia")) {


        let query = message.replace("wikipedia","").trim();


        openInNewTab(
            `https://en.wikipedia.org/wiki/${encodeURIComponent(query)}`
        );


        speech.text = "Opening Wikipedia.";

    }



    // Play Music


    else if(message.includes("play")) {


        let song = message.replace("play","").trim();


        openInNewTab(
            `https://www.youtube.com/results?search_query=${encodeURIComponent(song)}`
        );


        speech.text = `Playing ${song}.`;

    }



    // Calculator


    else if(message.includes("calculate")) {


        try {

            let expression = message.replace("calculate","").trim();

            let result = eval(expression);

            speech.text = `The answer is ${result}.`;

        }

        catch {

            speech.text = "Sorry, I cannot calculate that.";

        }

    }



    // Time


    else if(message.includes("time")) {

        speech.text = 
        `The current time is ${new Date().toLocaleTimeString()}`;

    }



    // Date


    else if(message.includes("date")) {

        speech.text =
        `Today's date is ${new Date().toLocaleDateString()}`;

    }



    // Joke


    else if(message.includes("joke")) {


        const jokes = [

            "Why don't scientists trust atoms? Because they make up everything.",

            "Why did the computer go to the doctor? Because it had a virus.",

            "Why was the JavaScript developer sad? Because he didn't know how to null his feelings."

        ];


        speech.text =
        jokes[Math.floor(Math.random()*jokes.length)];

    }



    // Default Search


    else {


        openInNewTab(
            `https://www.google.com/search?q=${encodeURIComponent(message)}`
        );


        speech.text = 
        "I searched the internet for " + message;

    }



    speech.volume = 1;
    speech.rate = 1;
    speech.pitch = 1;


    window.speechSynthesis.speak(speech);

}