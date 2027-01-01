
const bookingForm = document.getElementById("bookingForm");
const serviceIdInput = document.getElementById("serviceId");
const serviceNameInput = document.getElementById("serviceName");
const bookingSlot = document.getElementById("bookingSlot");
const bookingDate = document.getElementById("bookingDate");
const bookingMessage = document.getElementById("bookingMessage");
const durationInput = document.getElementById("duration");
const priceInput = document.getElementById("price");
const STORAGE_KEY = "globalServiceHubBookings";

// Display category names
const categoryNames = {
    "Sample A": "Home Services",
    "Sample B": "Appliance Services",
    "Sample C": "Maintenance Services"
};

// Get today's local date
const today = new Date();

const localToday = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
).toISOString().split("T")[0];

bookingDate.min = localToday;

// Read selected service from URL
const params = new URLSearchParams(window.location.search);
const selectedServiceId = params.get("service_id");

// Generate unique booking ID
function generateBookingId() {
    return "GSH-" + Date.now().toString(36).toUpperCase()
        + "-" + Math.random().toString(36).slice(2, 6).toUpperCase();
}

// Read saved bookings
function getBookings() {
    try {
        const bookings = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || "[]"
        );

        return Array.isArray(bookings) ? bookings : [];
    } catch (error) {
        console.error("Booking storage error:", error);
        return [];
    }
}

// Save bookings
function saveBookings(bookings) {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(bookings)
        );

        return true;
    } catch (error) {
        console.error("Unable to save bookings:", error);
        bookingMessage.textContent =
            "Unable to save booking. Browser storage may be unavailable.";
        return false;
    }
}

// Load original service data

async function loadBookingService() {
    try {
        bookingMessage.textContent = "Loading service details...";

        const response = await fetch(
            "http://localhost:3001/api/services"
        );

        if (!response.ok) {
            throw new Error("Could not load service data from Mock API.");
        }

        const result = await response.json();

        if (result.status !== "success" || !Array.isArray(result.data)) {
            throw new Error("Invalid response received from Mock API.");
        }

        const services = result.data;

        const selectedService = services.find(
            service => service.service_id === selectedServiceId
        );

        if (!selectedService) {
            bookingMessage.textContent =
                "Please select a valid service from the Services page.";

            bookingForm.querySelectorAll(
                "input, select, textarea, button"
            ).forEach(element => element.disabled = true);

            return;
        }

        serviceIdInput.value = selectedService.service_id;

        durationInput.value =
            selectedService.duration_min + " minutes";

        priceInput.value = selectedService.price;

        const category =
            categoryNames[selectedService.name] || selectedService.name;

        serviceNameInput.value =
            `${category} (${selectedService.name})`;

        // Preserve the original available time slot
        bookingSlot.innerHTML = "";

        const option = document.createElement("option");
        option.value = selectedService.available_slot;
        option.textContent = selectedService.available_slot;

        bookingSlot.appendChild(option);

        bookingMessage.textContent =
            "Selected service loaded successfully.";

        console.log("Booking service loaded from Mock API:", selectedService);

    } catch (error) {
        console.error("Service loading error:", error);

        bookingMessage.textContent =
            "Unable to load service details. Please make sure the Mock API server is running.";
    }
}
// Check whether this service slot is already booked
function isSlotBooked(serviceId, date, slot) {
    return getBookings().some(booking =>
        booking.serviceId === serviceId &&
        booking.date === date &&
        booking.slot === slot &&
        booking.status === "Confirmed"
    );
}

// Create My Bookings section
function createBookingHistorySection() {
    if (document.getElementById("myBookingsSection")) return;

    const section = document.createElement("section");
    section.id = "myBookingsSection";
    section.className = "my-bookings-section";

    const heading = document.createElement("h2");
    heading.textContent = "My Bookings";

    const description = document.createElement("p");
    description.textContent =
        "View and manage your saved booking requests.";

    const list = document.createElement("div");
    list.id = "myBookingsList";

    section.append(heading, description, list);

    bookingForm.parentElement.insertAdjacentElement(
        "afterend",
        section
    );
}

// Display saved bookings

async function displayBookings() {
    const list = document.getElementById("myBookingsList");
    if (!list) return;

    list.innerHTML = "<p>Loading bookings...</p>";

    try {
        const response = await fetch(
            "http://localhost:3001/api/bookings"
        );

        if (!response.ok) {
            throw new Error("Unable to load booking history.");
        }

        const result = await response.json();

        if (result.status !== "success" || !Array.isArray(result.data)) {
            throw new Error("Invalid booking API response.");
        }

        const bookings = result.data;

        list.innerHTML = "";

        if (bookings.length === 0) {
            const emptyMessage = document.createElement("p");
            emptyMessage.textContent = "No bookings available yet.";
            list.appendChild(emptyMessage);
            return;
        }

        bookings.slice().reverse().forEach(booking => {
            const card = document.createElement("article");
            card.className = "booking-history-card";

            const title = document.createElement("h3");
            title.textContent = booking.serviceName;

            const details = document.createElement("p");
            details.textContent =
                `Booking ID: ${booking.id} | Date: ${booking.date} | Slot: ${booking.slot} | Duration: ${booking.duration} minutes | Price: ${booking.price}`;

            const customer = document.createElement("p");
            customer.textContent =
                `Customer: ${booking.customerName}`;

            const status = document.createElement("p");
            status.textContent = `Status: ${booking.status}`;
            status.className =
                booking.status === "Confirmed"
                    ? "booking-confirmed"
                    : "booking-cancelled";

            card.append(title, details, customer, status);

            list.appendChild(card);
        });

    } catch (error) {
        console.error("Booking history error:", error);

        list.innerHTML =
            "<p>Unable to load bookings. Please check the Mock API server.</p>";
    }
}

// Cancel booking
function cancelBooking(bookingId) {
    const bookings = getBookings();

    const booking = bookings.find(item => item.id === bookingId);

    if (!booking || booking.status !== "Confirmed") return;

    const confirmed = window.confirm(
        "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) return;

    booking.status = "Cancelled";

    if (saveBookings(bookings)) {
        displayBookings();

        bookingMessage.textContent =
            `Booking ${bookingId} has been cancelled.`;
    }
}

// Handle booking submission

bookingForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    if (!bookingForm.reportValidity()) return;

    const submitButton = bookingForm.querySelector(
        'button[type="submit"]'
    );

    const customerName =
        document.getElementById("customerName").value.trim();

    const customerEmail =
        document.getElementById("customerEmail").value.trim();

    const customerPhone =
        document.getElementById("customerPhone").value.trim();

    const selectedDate = bookingDate.value;
    const serviceId = serviceIdInput.value;
    const serviceName = serviceNameInput.value;
    const slot = bookingSlot.value;

    if (
        !customerName ||
        !customerEmail ||
        !/^[0-9]{10}$/.test(customerPhone)
    ) {
        bookingMessage.textContent =
            "Please enter valid customer details.";
        return;
    }

    if (!serviceId || !slot) {
        bookingMessage.textContent =
            "Please select a valid service and time slot.";
        return;
    }

    if (selectedDate < localToday) {
        bookingMessage.textContent =
            "Please select today or a future date.";
        return;
    }

    if (isSlotBooked(serviceId, selectedDate, slot)) {
        bookingMessage.textContent =
            "This service slot is already booked for the selected date.";
        return;
    }

    try {
        // Show loading state
        bookingMessage.textContent = "Submitting your booking...";

        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = "Submitting...";
        }

        // Send booking to Mock API
        const response = await fetch(
            "http://localhost:3001/api/bookings",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    serviceId,
                    date: selectedDate,
                    slot,
                    customerName,
                    email: customerEmail,
                    phone: customerPhone
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.message || "Booking submission failed."
            );
        }

        const newBooking = result.data;

        bookingMessage.textContent =
            `Booking confirmed! Your Booking ID is ${newBooking.id}.`;

        console.log("Booking created through Mock API:", newBooking);

        bookingForm.reset();

        // Restore selected service details
        serviceIdInput.value = serviceId;
        serviceNameInput.value = serviceName;
        durationInput.value = newBooking.duration + " minutes";
        priceInput.value = newBooking.price;

        const option = document.createElement("option");
        option.value = slot;
        option.textContent = slot;

        bookingSlot.innerHTML = "";
        bookingSlot.appendChild(option);

    } catch (error) {
        console.error("Booking submission error:", error);

        bookingMessage.textContent = error.message;

    } finally {
        if (submitButton) {
            submitButton.disabled = false;
            submitButton.textContent = "Confirm Booking";
        }
    }
});


// Initialize booking page
createBookingHistorySection();
displayBookings();
loadBookingService();
