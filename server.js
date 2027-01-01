
const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Read the supplied synthetic service data
const csvPath = path.join(__dirname, "practice-data.csv");

function loadServices() {
    const csv = fs.readFileSync(csvPath, "utf8").trim();
    const lines = csv.split(/\r?\n/);
    const headers = lines[0].split(",").map(header => header.trim());

    return lines.slice(1).filter(line => line.trim() !== "").map(line => {
        const values = line.split(",");
        const record = {};

        headers.forEach((header, index) => {
            record[header] = (values[index] || "").trim();
        });

        return {
            service_id: record.service_id,
            name: record.name,
            duration_min: Number(record.duration_min),
            price: Number(record.price),
            available_slot: record.available_slot
        };
    });
}

// Temporary in-memory bookings for local practice
let bookings = [];

// Health check
app.get("/api/health", (req, res) => {
    res.json({
        status: "success",
        message: "Mock API server is running"
    });
});

// GET all services
app.get("/api/services", (req, res) => {
    try {
        const services = loadServices();

        res.json({
            status: "success",
            count: services.length,
            data: services
        });
    } catch (error) {
        res.status(500).json({
            status: "error",
            message: "Unable to load services"
        });
    }
});

// GET all bookings
app.get("/api/bookings", (req, res) => {
    res.json({
        status: "success",
        count: bookings.length,
        data: bookings
    });
});

// POST a new booking
app.post("/api/bookings", (req, res) => {
    const {
        serviceId,
        service_id,
        date,
        slot,
        customerName,
        email,
        phone
    } = req.body;

    const selectedServiceId = serviceId || service_id;

    if (!selectedServiceId || !date || !slot || !customerName || !email || !phone) {
        return res.status(400).json({
            status: "error",
            message: "All required booking fields must be provided"
        });
    }

    const services = loadServices();
    const service = services.find(item => item.service_id === selectedServiceId);

    if (!service) {
        return res.status(400).json({
            status: "error",
            message: "Invalid service ID"
        });
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        Number.isNaN(Date.parse(`${date}T00:00:00`))) {
        return res.status(400).json({
            status: "error",
            message: "Invalid booking date"
        });
    }

    if (slot !== service.available_slot) {
        return res.status(400).json({
            status: "error",
            message: "Selected slot is not available for this service"
        });
    }

    const alreadyBooked = bookings.some(booking =>
        booking.serviceId === selectedServiceId &&
        booking.date === date &&
        booking.slot === slot &&
        booking.status === "Confirmed"
    );

    if (alreadyBooked) {
        return res.status(409).json({
            status: "error",
            message: "This service slot is already booked for the selected date"
        });
    }

    const newBooking = {
        id: `MOCK-${Date.now()}`,
        serviceId: selectedServiceId,
        serviceName: service.name,
        duration: service.duration_min,
        price: service.price,
        customerName,
        email,
        phone,
        date,
        slot,
        status: "Confirmed",
        createdAt: new Date().toISOString()
    };

    bookings.push(newBooking);

    res.status(201).json({
        status: "success",
        message: "Booking created successfully",
        data: newBooking
    });
});

// Start the local mock API server
app.listen(PORT, () => {
    console.log(`Mock API server running at http://localhost:${PORT}`);
});
