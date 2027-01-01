
const STORAGE_KEY = "globalServiceHubBookings";

const categoryNames = {
    "Sample A": "Home Services",
    "Sample B": "Appliance Services",
    "Sample C": "Maintenance Services"
};

function getBookings() {
    try {
        const data = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || "[]"
        );
        return Array.isArray(data) ? data : [];
    } catch (error) {
        console.error("Booking storage error:", error);
        return [];
    }
}

function getCategory(serviceName) {
    const match = Object.keys(categoryNames).find(key =>
        String(serviceName || "").includes(key)
    );

    return match ? categoryNames[match] : "Other";
}

function loadAdminDashboard() {
    const bookings = getBookings();

    const total = bookings.length;
    const confirmed = bookings.filter(
        b => b.status === "Confirmed"
    ).length;
    const cancelled = bookings.filter(
        b => b.status === "Cancelled"
    ).length;

    document.getElementById("totalBookings").textContent = total;
    document.getElementById("confirmedBookings").textContent = confirmed;
    document.getElementById("cancelledBookings").textContent = cancelled;

    const tableBody = document.getElementById("bookingTableBody");
    const emptyMessage = document.getElementById("emptyMessage");

    tableBody.innerHTML = "";

    if (total === 0) {
        emptyMessage.textContent = "No bookings found yet.";
    } else {
        emptyMessage.textContent = "";

        bookings.slice().reverse().forEach(booking => {
            const row = document.createElement("tr");

            const values = [
                booking.id,
                booking.serviceName,
                booking.customerName,
                booking.date,
                booking.slot,
                booking.status
            ];

            values.forEach((value, index) => {
                const cell = document.createElement("td");

                if (index === 5) {
                    const badge = document.createElement("span");
                    badge.className =
                        booking.status === "Confirmed"
                            ? "status-badge confirmed-badge"
                            : "status-badge cancelled-badge";

                    badge.textContent = value || "Unknown";
                    cell.appendChild(badge);
                } else {
                    cell.textContent = value || "-";
                }

                row.appendChild(cell);
            });

            tableBody.appendChild(row);
        });
    }

    loadAnalytics(bookings, confirmed, cancelled, total);
}

function loadAnalytics(bookings, confirmed, cancelled, total) {
    const mostBookedElement =
        document.getElementById("mostBookedCategory");

    const statusElement =
        document.getElementById("bookingAnalytics");

    const categoryElement =
        document.getElementById("categoryAnalytics");

    const donut = document.getElementById("statusDonut");
    const chartTotal = document.getElementById("chartTotal");

    chartTotal.textContent = total;

    if (total === 0) {
        mostBookedElement.textContent = "No bookings yet";
        statusElement.innerHTML = "<p>No data available</p>";
        categoryElement.innerHTML = "<p>No category data available</p>";
        donut.style.background =
            "conic-gradient(#e2e8f0 0% 100%)";
        return;
    }

    const categoryCounts = {};

    bookings.forEach(booking => {
        const category = getCategory(booking.serviceName);
        categoryCounts[category] =
            (categoryCounts[category] || 0) + 1;
    });

    const sortedCategories = Object.entries(categoryCounts)
        .sort((a, b) => b[1] - a[1]);

    mostBookedElement.textContent =
        `${sortedCategories[0][0]} (${sortedCategories[0][1]} bookings)`;

    const confirmedPercent = (confirmed / total) * 100;
    const cancelledPercent = (cancelled / total) * 100;

    donut.style.background =
        `conic-gradient(
            #2563eb 0% ${confirmedPercent}%,
            #ef4444 ${confirmedPercent}% 100%
        )`;

    statusElement.innerHTML = "";

    [
        {
            name: "Confirmed",
            count: confirmed,
            color: "#2563eb"
        },
        {
            name: "Cancelled",
            count: cancelled,
            color: "#ef4444"
        }
    ].forEach(status => {
        const percentage = (status.count / total) * 100;

        const item = document.createElement("div");
        item.className = "legend-item";

        const dot = document.createElement("span");
        dot.className = "legend-dot";
        dot.style.backgroundColor = status.color;

        const label = document.createElement("span");
        label.textContent =
            `${status.name}: ${status.count} (${percentage.toFixed(1)}%)`;

        item.append(dot, label);
        statusElement.appendChild(item);
    });

    categoryElement.innerHTML = "";

    sortedCategories.forEach(([name, count]) => {
        const percentage = (count / total) * 100;

        const item = document.createElement("div");
        item.className = "category-analytics-item";

        const label = document.createElement("div");
        label.className = "category-label";

        const categoryName = document.createElement("span");
        categoryName.textContent = name;

        const categoryCount = document.createElement("strong");
        categoryCount.textContent = `${count} (${percentage.toFixed(1)}%)`;

        label.append(categoryName, categoryCount);

        const bar = document.createElement("div");
        bar.className = "analytics-bar";

        const fill = document.createElement("div");
        fill.className = "analytics-bar-fill";
        fill.style.width = `${percentage}%`;

        bar.appendChild(fill);
        item.append(label, bar);
        categoryElement.appendChild(item);
    });
}

loadAdminDashboard();
