
// ==========================================
// GLOBAL SERVICEHUB - SERVICES PAGE
// ==========================================

// Get HTML elements
const serviceGrid = document.getElementById("serviceGrid");
const serviceSearch = document.getElementById("serviceSearch");
const categoryFilter = document.getElementById("categoryFilter");
const slotFilter = document.getElementById("slotFilter");
const serviceCount = document.getElementById("serviceCount");
const serviceMessage = document.getElementById("serviceMessage");
const searchHint = document.getElementById("searchHint");
// Store all services from CSV
let allServices = [];

// Safely display text inside HTML
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}

// Convert CSV text into service objects
function parseCSV(csvText) {
    const rows = csvText.trim().split(/\r?\n/);

    const headers = rows[0].split(",").map(header => header.trim());

    const requiredHeaders = [
        "service_id",
        "name",
        "duration_min",
        "price",
        "available_slot"
    ];

    const headersAreValid = requiredHeaders.every(header =>
        headers.includes(header)
    );

    if (!headersAreValid) {
        throw new Error("CSV headers do not match the required format.");
    }

    return rows.slice(1).map((row, index) => {
        const values = row.split(",").map(value => value.trim());

        if (values.length !== headers.length) {
            throw new Error(`Invalid CSV row at line ${index + 2}.`);
        }

        const service = {};

        headers.forEach((header, columnIndex) => {
            service[header] = values[columnIndex];
        });

        return service;
    });
}

// Validate service records
function validateServices(services) {
    return services.filter(service => {
        return (
            service.service_id !== "" &&
            service.name !== "" &&
            Number.isInteger(Number(service.duration_min)) &&
            Number(service.duration_min) > 0 &&
            Number.isFinite(Number(service.price)) &&
            Number(service.price) >= 0 &&
            /^\d{2}:\d{2}$/.test(service.available_slot)
        );
    });
}

// Display service cards
 
const serviceDisplayInfo = {
    "Sample A": {
        title: "Home Services",
        description: "Explore home-related service options.",
        icon: "🏠"
    },
    "Sample B": {
        title: "Appliance Services",
        description: "Explore appliance-related service options.",
        icon: "🛠️"
    },
    "Sample C": {
        title: "Maintenance Services",
        description: "Explore general maintenance options.",
        icon: "🔧"
    }
};

const categoryExamples = {
    "Sample A": [
        "Home cleaning",
        "Plumbing",
        "Electrical repair",
        "Painting"
    ],
    "Sample B": [
        "AC repair",
        "Washing machine repair",
        "Refrigerator repair",
        "Microwave repair"
    ],
    "Sample C": [
        "General repair",
        "Furniture maintenance",
        "Routine maintenance",
        "Painting"
    ]
};

function updateSearchGuidance() {
    const selectedCategory = categoryFilter.value;
    const datalist = document.getElementById("serviceSuggestions");

    datalist.innerHTML = "";

    if (selectedCategory === "all") {
        serviceSearch.placeholder = "Search service ID or category...";
        searchHint.textContent =
            "Select a category to see example search terms.";
        return;
    }

    const categoryName = serviceDisplayInfo[selectedCategory].title;

    serviceSearch.placeholder = `Search ${categoryName}...`;

    searchHint.textContent =
        "Example terms are illustrative; the original CSV does not specify individual subservices.";

    categoryExamples[selectedCategory].forEach(term => {
        const option = document.createElement("option");
        option.value = term;
        datalist.appendChild(option);
    });
}


function displayServices(services) {
    serviceGrid.innerHTML = "";

    serviceCount.textContent =
        `${services.length} services found`;

    if (services.length === 0) {
        serviceGrid.innerHTML =
            "<p class='no-services'>No matching services found.</p>";
        serviceMessage.textContent = "Try another search.";
        return;
    }

    serviceMessage.textContent = "";

   
    services.forEach(service => {
        const card = document.createElement("article");
        card.className = "service-card";

        const info = serviceDisplayInfo[service.name] || {
            title: "Available Service",
            description: "Explore this service option.",
            icon: "🔧"
        };

        card.innerHTML = `
            <div class="service-icon">${info.icon}</div>

            <p class="service-id">
                ${escapeHTML(service.service_id)}
            </p>

            <h3>${info.title}</h3>

            <p class="service-description">
                ${info.description}
            </p>

            <p class="source-name">
                Original name: ${escapeHTML(service.name)}
            </p>

            <div class="service-details">
                <p><strong>Duration:</strong> ${escapeHTML(service.duration_min)} minutes</p>
                <p><strong>Price:</strong> ₹${escapeHTML(service.price)}</p>
                <p><strong>Available Slot:</strong> ${escapeHTML(service.available_slot)}</p>
            </div>

            <a
                href="booking.html?service_id=${encodeURIComponent(service.service_id)}"
                class="btn btn-primary service-book-button"
            >
                Book Now →
            </a>
        `;

        serviceGrid.appendChild(card);
    });
}

// Search and filter services
function filterServices() {
    const searchValue = serviceSearch.value.trim().toLowerCase();
const selectedSlot = slotFilter.value;
const selectedCategory = categoryFilter.value;

    const filteredServices = allServices.filter(service => {
        
const displayTitle =
    serviceDisplayInfo[service.name]?.title || "Available Service";

const matchesSearch =
    service.service_id.toLowerCase().includes(searchValue) ||
    service.name.toLowerCase().includes(searchValue) ||
    displayTitle.toLowerCase().includes(searchValue);


        const matchesSlot =
            selectedSlot === "all" ||
            service.available_slot === selectedSlot;

        const matchesCategory =
    selectedCategory === "all" ||
    service.name === selectedCategory;

return matchesSearch && matchesSlot && matchesCategory;
    });

    displayServices(filteredServices);
}

// Load CSV file

async function loadServices() {
    try {
        serviceCount.textContent = "Loading services...";
        serviceGrid.innerHTML = `
            <p class="no-services">Loading services...</p>
        `;

        const response = await fetch("http://localhost:3001/api/services");

        if (!response.ok) {
            throw new Error("Could not load services from the Mock API.");
        }

        const result = await response.json();

        if (result.status !== "success" || !Array.isArray(result.data)) {
            throw new Error("Invalid response received from the Mock API.");
        }

        const parsedServices = result.data;

        const validServices = validateServices(parsedServices);

        const rejectedCount = parsedServices.length - validServices.length;

        allServices = validServices;

        if (rejectedCount > 0) {
            serviceMessage.textContent =
                `${rejectedCount} invalid record(s) were excluded.`;
        } else {
            serviceMessage.textContent = "Services loaded successfully.";
        }

        displayServices(allServices);

        console.log("API records:", parsedServices.length);
        console.log("Valid services:", allServices.length);
        console.log("Rejected records:", rejectedCount);

    } catch (error) {
        console.error("Service loading error:", error);

        serviceGrid.innerHTML = `
            <p class="no-services">
                Unable to load services. Please make sure the Mock API
                server is running.
            </p>
        `;

        serviceCount.textContent = "Services unavailable";
        serviceMessage.textContent = error.message;
    }
}

// Listen for user actions

serviceSearch.addEventListener("input", filterServices);

categoryFilter.addEventListener("change", () => {
    updateSearchGuidance();
    filterServices();
});

slotFilter.addEventListener("change", filterServices);

updateSearchGuidance();

// Start loading services
loadServices();
