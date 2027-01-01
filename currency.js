
const fromCurrency = document.getElementById("fromCurrency");
const toCurrency = document.getElementById("toCurrency");

const amountInput = document.getElementById("amount");
const convertButton = document.getElementById("convertButton");
const swapButton = document.getElementById("swapButton");

const resultBox = document.getElementById("conversionResult");
const rateNote = document.getElementById("exchangeRateNote");

const historyList = document.getElementById("historyList");
const clearHistoryButton = document.getElementById("clearHistory");

const API_URL = "https://api.frankfurter.dev/v2";
const HISTORY_KEY = "globalServiceHubCurrencyHistory";

// Load supported currencies
async function loadCurrencies() {
    try {
        resultBox.textContent = "Loading currencies...";

        const response = await fetch(`${API_URL}/currencies`);

        if (!response.ok) {
            throw new Error("Unable to load currencies.");
        }

        const currencies = await response.json();

        currencies.sort((a, b) =>
            a.iso_code.localeCompare(b.iso_code)
        );

        fromCurrency.innerHTML = "";
        toCurrency.innerHTML = "";

        currencies.forEach(currency => {
            const option1 = document.createElement("option");

            option1.value = currency.iso_code;
            option1.textContent =
                `${currency.iso_code} - ${currency.name}`;

            const option2 = option1.cloneNode(true);

            fromCurrency.appendChild(option1);
            toCurrency.appendChild(option2);
        });

        fromCurrency.value = "INR";
        toCurrency.value = "USD";

        resultBox.textContent =
            "Currencies loaded successfully. Enter an amount.";

        rateNote.textContent =
            "Exchange rates provided by Frankfurter API.";

    } catch (error) {
        console.error("Currency loading error:", error);

        resultBox.textContent =
            "Unable to load currencies. Please refresh.";
    }
}

// Read conversion history
function getHistory() {
    try {
        const history = JSON.parse(
            localStorage.getItem(HISTORY_KEY) || "[]"
        );

        return Array.isArray(history) ? history : [];
    } catch (error) {
        console.error("History reading error:", error);
        return [];
    }
}

// Save conversion history
function saveHistory(entry) {
    const history = getHistory();

    history.unshift(entry);

    // Keep only the latest 10 conversions
    localStorage.setItem(
        HISTORY_KEY,
        JSON.stringify(history.slice(0, 10))
    );

    displayHistory();
}

// Display conversion history
function displayHistory() {
    if (!historyList) return;

    const history = getHistory();

    historyList.innerHTML = "";

    if (history.length === 0) {
        historyList.textContent =
            "No conversion history available yet.";
        return;
    }

    history.forEach(item => {
        const card = document.createElement("div");
        card.className = "history-item";

        const conversion = document.createElement("p");
        conversion.textContent =
            `${item.amount} ${item.from} = ${item.result} ${item.to}`;

        const date = document.createElement("small");
        date.textContent = item.date;

        card.appendChild(conversion);
        card.appendChild(date);

        historyList.appendChild(card);
    });
}

// Clear conversion history
if (clearHistoryButton) {
    clearHistoryButton.addEventListener("click", () => {
        localStorage.removeItem(HISTORY_KEY);
        displayHistory();
    });
}

// Swap currencies
swapButton.addEventListener("click", () => {
    const temp = fromCurrency.value;

    fromCurrency.value = toCurrency.value;
    toCurrency.value = temp;

    convertCurrency();
});

// Convert currency
async function convertCurrency() {

    const amount = Number(amountInput.value);
    const from = fromCurrency.value;
    const to = toCurrency.value;

    if (
        amountInput.value.trim() === "" ||
        !Number.isFinite(amount) ||
        amount <= 0
    ) {
        resultBox.textContent =
            "Please enter an amount greater than zero.";
        return;
    }

    if (!from || !to) {
        resultBox.textContent =
            "Please select both currencies.";
        return;
    }

    try {
        resultBox.textContent = "Converting...";
        rateNote.textContent = "";

        if (from === to) {
            const formatted = amount.toLocaleString("en-IN", {
                maximumFractionDigits: 4
            });

            resultBox.textContent =
                `${formatted} ${from} = ${formatted} ${to}`;

            rateNote.textContent =
                "Same currency selected. No conversion needed.";

            saveHistory({
                amount: formatted,
                from,
                result: formatted,
                to,
                date: new Date().toLocaleString()
            });

            return;
        }

        const response = await fetch(
            `${API_URL}/rate/${encodeURIComponent(from)}/${encodeURIComponent(to)}`
        );

        if (!response.ok) {
            throw new Error("Exchange rate unavailable.");
        }

        const data = await response.json();

        const convertedAmount = amount * data.rate;

        const formattedAmount = new Intl.NumberFormat("en-IN", {
            maximumFractionDigits: 4
        }).format(convertedAmount);

        const formattedInput = new Intl.NumberFormat("en-IN", {
            maximumFractionDigits: 4
        }).format(amount);

        resultBox.textContent =
            `${formattedInput} ${from} = ${formattedAmount} ${to}`;

        rateNote.textContent =
            `Reference date: ${data.date} | ` +
            `Rate: 1 ${from} = ${data.rate} ${to}`;

        saveHistory({
            amount: formattedInput,
            from,
            result: formattedAmount,
            to,
            date: new Date().toLocaleString()
        });

    } catch (error) {
        console.error("Conversion error:", error);

        resultBox.textContent =
            "Conversion unavailable. Please try another currency pair.";

        rateNote.textContent = "";
    }
}

// Connect Convert button
convertButton.addEventListener("click", convertCurrency);

// Initialize page
displayHistory();
loadCurrencies();
