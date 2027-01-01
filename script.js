
// ============================================
// GLOBAL SERVICEHUB - JAVASCRIPT
// ============================================


// ============================================
// 1. DYNAMIC LANGUAGE CATALOGUE
// ============================================

// ISO 639-1 language codes.
// Language names are generated using Intl.DisplayNames.

const languageCodes = [
    "aa", "ab", "ae", "af", "ak", "am", "an", "ar",
    "as", "av", "ay", "az", "ba", "be", "bg", "bh",
    "bi", "bm", "bn", "bo", "br", "bs", "ca", "ce",
    "ch", "co", "cr", "cs", "cu", "cv", "cy", "da",
    "de", "dv", "dz", "ee", "el", "en", "eo", "es",
    "et", "eu", "fa", "ff", "fi", "fj", "fo", "fr",
    "fy", "ga", "gd", "gl", "gn", "gu", "gv", "ha",
    "he", "hi", "ho", "hr", "ht", "hu", "hy", "hz",
    "ia", "id", "ie", "ig", "ii", "ik", "io", "is",
    "it", "iu", "ja", "jv", "ka", "kg", "ki", "kj",
    "kk", "kl", "km", "kn", "ko", "kr", "ks", "ku",
    "kv", "kw", "ky", "la", "lb", "lg", "li", "ln",
    "lo", "lt", "lu", "lv", "mg", "mh", "mi", "mk",
    "ml", "mn", "mr", "ms", "mt", "my", "na", "nb",
    "nd", "ne", "ng", "nl", "nn", "no", "nr", "nv",
    "ny", "oc", "oj", "om", "or", "os", "pa", "pi",
    "pl", "ps", "pt", "qu", "rm", "rn", "ro", "ru",
    "rw", "sa", "sc", "sd", "se", "sg", "si", "sk",
    "sl", "sm", "sn", "so", "sq", "sr", "ss", "st",
    "su", "sv", "sw", "ta", "te", "tg", "th", "ti",
    "tk", "tl", "tn", "to", "tr", "ts", "tt", "tw",
    "ty", "ug", "uk", "ur", "uz", "ve", "vi", "vo",
    "wa", "wo", "xh", "yi", "yo", "za", "zh", "zu"
];

const languageNames = new Intl.DisplayNames(
    ["en"],
    { type: "language" }
);


// ============================================
// 2. LANGUAGE SELECTOR ELEMENTS
// ============================================

const languageSearch =
    document.getElementById("languageSearch");

const languageSelect =
    document.getElementById("languageSelect");

const languageSearchMain =
    document.getElementById("languageSearchMain");

const languageSelectMain =
    document.getElementById("languageSelectMain");

const languageStatus =
    document.getElementById("languageStatus");


// Get a readable language name.

function getLanguageName(code) {

    try {
        return languageNames.of(code) || code;
    } catch {
        return code;
    }

}


// Sort languages alphabetically.

const allLanguages = languageCodes
    .map(code => ({
        code: code,
        name: getLanguageName(code)
    }))
    .sort((a, b) => a.name.localeCompare(b.name));


// Detect browser language.

const browserLanguage =
    navigator.language.split("-")[0].toLowerCase();


// Restore saved preference if available.

let selectedLanguage =
    localStorage.getItem("globalServiceHubLanguage") ||
    browserLanguage;

if (!languageCodes.includes(selectedLanguage)) {
    selectedLanguage = "en";
}


// ============================================
// 3. POPULATE LANGUAGE DROPDOWNS
// ============================================

function populateLanguages(selectElement, searchText = "") {

    if (!selectElement) return;

    const search = searchText.trim().toLowerCase();

    const filteredLanguages = allLanguages.filter(language => {

        return (
            language.name.toLowerCase().includes(search) ||
            language.code.toLowerCase().includes(search)
        );

    });

    selectElement.innerHTML = "";

    if (filteredLanguages.length === 0) {

        const option = document.createElement("option");

        option.value = "";
        option.textContent = "No matching languages found";

        selectElement.appendChild(option);

        return;
    }

    filteredLanguages.forEach(language => {

        const option = document.createElement("option");

        option.value = language.code;

        option.textContent =
            `${language.name} (${language.code})`;

        selectElement.appendChild(option);

    });

    const selectedOptionExists =
        filteredLanguages.some(
            language => language.code === selectedLanguage
        );

    if (selectedOptionExists) {
        selectElement.value = selectedLanguage;
    }

}


// ============================================
// 4. LANGUAGE SEARCH
// ============================================

function updateLanguageSearch() {

    const headerSearch = languageSearch?.value || "";

    const mainSearch = languageSearchMain?.value || "";

    populateLanguages(languageSelect, headerSearch);

    populateLanguages(languageSelectMain, mainSearch);

}


// Search from header.

languageSearch?.addEventListener("input", () => {

    if (languageSearchMain) {
        languageSearchMain.value = languageSearch.value;
    }

    updateLanguageSearch();

});


// Search from language section.

languageSearchMain?.addEventListener("input", () => {

    if (languageSearch) {
        languageSearch.value = languageSearchMain.value;
    }

    updateLanguageSearch();

});


// ============================================
// 5. SELECT A LANGUAGE
// ============================================

function chooseLanguage(code) {

    if (!languageCodes.includes(code)) return;

    selectedLanguage = code;

    // Save visitor's language preference.

    localStorage.setItem(
        "globalServiceHubLanguage",
        selectedLanguage
    );

    // Synchronize both dropdowns.

    if (languageSelect) {
        languageSelect.value = code;
    }

    if (languageSelectMain) {
        languageSelectMain.value = code;
    }

    // Update page language metadata.

    document.documentElement.lang = code;

    const selectedName = getLanguageName(code);

    if (languageStatus) {

        languageStatus.textContent =
            `Selected language: ${selectedName}. ` +
            "Full website translation will be connected in the next step.";

    }

}


// Header language selection.

languageSelect?.addEventListener("change", () => {

    chooseLanguage(languageSelect.value);

});


// Main language selection.

languageSelectMain?.addEventListener("change", () => {

    chooseLanguage(languageSelectMain.value);

});


// Initial language setup.

populateLanguages(languageSelect);

populateLanguages(languageSelectMain);

chooseLanguage(selectedLanguage);


// ============================================
// 6. MOBILE NAVIGATION MENU
// ============================================

const menuToggle =
    document.getElementById("menuToggle");

const navLinks =
    document.getElementById("navLinks");


menuToggle?.addEventListener("click", () => {

    const isOpen = navLinks.classList.toggle("open");

    menuToggle.setAttribute(
        "aria-expanded",
        String(isOpen)
    );

    menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Close navigation menu" : "Open navigation menu"
    );

    menuToggle.textContent = isOpen ? "✕" : "☰";

});


// Close mobile menu after selecting a link.

navLinks?.querySelectorAll("a").forEach(link => {

    link.addEventListener("click", () => {

        navLinks.classList.remove("open");

        menuToggle?.setAttribute("aria-expanded", "false");

        if (menuToggle) {
            menuToggle.textContent = "☰";
        }

    });

});


// ============================================
// 7. VOICE ASSISTANT - BASIC VOICE COMMANDS
// ============================================

const voiceButton =
    document.getElementById("voiceButton");

const voiceStatus =
    document.getElementById("voiceStatus");


// Browser speech recognition support.

const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;


let recognition = null;


// Text-to-speech response.

function speakResponse(message) {

    if (!("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(message);

    speech.lang = "en-US";

    window.speechSynthesis.speak(speech);

}


// Update voice status.

function updateVoiceStatus(message) {

    if (voiceStatus) {
        voiceStatus.textContent = message;
    }

}


// Process recognized voice commands.

function processVoiceCommand(command) {

    const text = command.toLowerCase().trim();

    updateVoiceStatus(`You said: ${command}`);


    // Home command.

    if (
        text.includes("home") ||
        text.includes("homepage")
    ) {

        speakResponse("Opening home page.");

        window.location.href = "index.html";

        return;
    }


    // Services command.

    if (
        text.includes("service") ||
        text.includes("services")
    ) {

        speakResponse("Opening services.");

        window.location.href = "services.html";

        return;
    }


    // Booking command.

    if (
        text.includes("book") ||
        text.includes("booking")
    ) {

        speakResponse("Opening booking page.");

        window.location.href = "booking.html";

        return;
    }


    // Currency command.

    if (
        text.includes("currency") ||
        text.includes("convert")
    ) {

        speakResponse("Opening currency converter.");

        window.location.href = "index.html#currency";

        return;
    }


    // About command.

    if (text.includes("about")) {

        speakResponse("Opening about section.");

        window.location.href = "index.html#about";

        return;
    }


    // Unknown command.

    speakResponse(
        "Sorry, I did not understand. " +
        "You can say home, services, booking, currency or about."
    );

    updateVoiceStatus(
        "Command not recognized. Try saying: services, booking or home."
    );

}


// Start voice recognition.

function startVoiceAssistant() {

    if (!SpeechRecognition) {

        updateVoiceStatus(
            "Voice recognition is not supported in this browser. " +
            "Try a compatible browser using localhost or HTTPS."
        );

        return;
    }


    recognition = new SpeechRecognition();

    recognition.continuous = false;

    recognition.interimResults = false;

    recognition.lang = "en-US";


    recognition.onstart = () => {

        updateVoiceStatus(
            "Listening... Please say a command."
        );

        voiceButton.textContent = "🎙 Listening...";

        voiceButton.disabled = true;

    };


    recognition.onresult = event => {

        const command =
            event.results[0][0].transcript;

        processVoiceCommand(command);

    };


    recognition.onerror = event => {

        updateVoiceStatus(
            `Voice recognition error: ${event.error}.`
        );

    };


    recognition.onend = () => {

        voiceButton.textContent =
            "🎤 Start Voice Assistant";

        voiceButton.disabled = false;

    };


    try {

        recognition.start();

    } catch (error) {

        updateVoiceStatus(
            "Could not start voice recognition. Please try again."
        );

        voiceButton.disabled = false;

    }

}


// Voice button click.

voiceButton?.addEventListener(
    "click",
    startVoiceAssistant
);


// ============================================
// 8. INITIALIZATION MESSAGE
// ============================================

console.log(
    "Global ServiceHub homepage initialized successfully."
);

console.log(
    "Available language options:",
    allLanguages.length
);
