"use strict";

const STORAGE_KEY = "tablebook_data_v1";
const AUTH_KEY = "tablebook_authenticated_v1";

const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

function today() {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function makeId(prefix) {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function escapeHTML(value = "") {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(Number(amount) || 0);
}

function formatDate(dateString) {
    if (!dateString) return "—";

    return new Date(`${dateString}T00:00:00`).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

function defaultData() {
    const date = today();

    return {
        tables: [
            { id: "T-01", number: "01", capacity: 2, type: "Standard", location: "Main Hall", status: "Available" },
            { id: "T-02", number: "02", capacity: 2, type: "Standard", location: "Main Hall", status: "Available" },
            { id: "T-03", number: "03", capacity: 4, type: "Standard", location: "Main Hall", status: "Available" },
            { id: "T-04", number: "04", capacity: 4, type: "Standard", location: "Window Side", status: "Available" },
            { id: "T-05", number: "05", capacity: 6, type: "VIP", location: "Private Area", status: "Available" },
            { id: "T-06", number: "06", capacity: 8, type: "Outdoor", location: "Garden", status: "Available" },
            { id: "T-07", number: "07", capacity: 4, type: "Outdoor", location: "Garden", status: "Out of Service" },
            { id: "T-08", number: "08", capacity: 6, type: "VIP", location: "Private Area", status: "Available" }
        ],

        customers: [
            { id: "C-01", name: "Ananya Sharma", phone: "9876543210", email: "ananya@example.com", preferences: "Window seating", notes: "Prefers quiet seating" },
            { id: "C-02", name: "Rahul Kumar", phone: "9876501234", email: "rahul@example.com", preferences: "Vegetarian", notes: "" },
            { id: "C-03", name: "Meera Raj", phone: "9876512345", email: "meera@example.com", preferences: "Outdoor seating", notes: "Birthday celebrations" },
            { id: "C-04", name: "Arjun Patel", phone: "9876523456", email: "arjun@example.com", preferences: "No preference", notes: "" }
        ],

        bookings: [
            {
                id: "B-1001",
                tableId: "T-03",
                customerId: "C-01",
                bookingDate: date,
                bookingTime: "18:00",
                duration: 90,
                partySize: 3,
                status: "Confirmed",
                amount: 1800,
                paymentStatus: "Paid",
                specialRequests: "Window seating"
            },
            {
                id: "B-1002",
                tableId: "T-05",
                customerId: "C-02",
                bookingDate: date,
                bookingTime: "19:00",
                duration: 120,
                partySize: 5,
                status: "Pending",
                amount: 2500,
                paymentStatus: "Unpaid",
                specialRequests: "Vegetarian menu"
            },
            {
                id: "B-1003",
                tableId: "T-06",
                customerId: "C-03",
                bookingDate: date,
                bookingTime: "20:00",
                duration: 90,
                partySize: 6,
                status: "Confirmed",
                amount: 3200,
                paymentStatus: "Paid",
                specialRequests: "Birthday arrangement"
            },
            {
                id: "B-1004",
                tableId: "T-02",
                customerId: "C-04",
                bookingDate: date,
                bookingTime: "12:00",
                duration: 90,
                partySize: 2,
                status: "Seated",
                amount: 900,
                paymentStatus: "Paid",
                specialRequests: ""
            }
        ],

        settings: {
            restaurantName: "TableBook Restaurant",
            phone: "+91 98765 43210",
            email: "hello@tablebook.demo",
            address: "Madurai, Tamil Nadu"
        },

        currentUser: null
    };
}

function loadData() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        const initial = defaultData();
        const parsed = saved ? JSON.parse(saved) : initial;

        const tables = Array.isArray(parsed.tables)
            ? parsed.tables.map(table => ({
                ...table,
                floor: table.floor || "Ground Floor"
            }))
            : initial.tables.map(table => ({
                ...table,
                floor: table.floor || "Ground Floor"
            }));

        const firstFloorTables = [
            {
                id: "T-09",
                number: "09",
                capacity: 2,
                type: "Standard",
                location: "First Floor - Balcony",
                status: "Available",
                floor: "First Floor"
            },
            {
                id: "T-10",
                number: "10",
                capacity: 4,
                type: "Standard",
                location: "First Floor - Family Area",
                status: "Available",
                floor: "First Floor"
            },
            {
                id: "T-11",
                number: "11",
                capacity: 6,
                type: "VIP",
                location: "First Floor - Private Area",
                status: "Available",
                floor: "First Floor"
            },
            {
                id: "T-12",
                number: "12",
                capacity: 8,
                type: "Outdoor",
                location: "First Floor - Terrace",
                status: "Available",
                floor: "First Floor"
            }
        ];

        firstFloorTables.forEach(sample => {
            const alreadyExists = tables.some(table =>
                table.id === sample.id ||
                table.number === sample.number
            );

            if (!alreadyExists) {
                tables.push(sample);
            }
        });

        return {
            ...parsed,
            tables,
            customers: Array.isArray(parsed.customers)
                ? parsed.customers
                : initial.customers,
            bookings: Array.isArray(parsed.bookings)
                ? parsed.bookings
                : initial.bookings,
            settings: parsed.settings || initial.settings,
            currentUser: localStorage.getItem(AUTH_KEY) === "true" && parsed.currentUser
                ? parsed.currentUser
                : null
        };

    } catch (error) {
        console.error("Could not load saved TableBook data:", error);
        return defaultData();
    }
}

let appData = loadData();
let calendarDate = new Date();
let selectedCalendarDate = today();

function saveData() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
    } catch (error) {
        console.error("Could not save TableBook data:", error);
        showToast("Unable to save data in this browser.", "error");
    }
}

function showToast(message, type = "success") {
    const container = $("#toastContainer");

    if (!container) {
        console.log(message);
        return;
    }

    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.textContent = message;

    container.appendChild(toast);

    window.setTimeout(() => toast.remove(), 3200);
}

function customerName(customerId) {
    return appData.customers.find(customer => customer.id === customerId)?.name || "Unknown customer";
}

function tableName(tableId) {
    const table = appData.tables.find(item => item.id === tableId);
    return table ? `Table ${table.number}` : "Deleted table";
}

function getBookingEndMinutes(booking) {
    const [hours, minutes] = booking.bookingTime.split(":").map(Number);
    return hours * 60 + minutes + Number(booking.duration || 90);
}

function hasTimeConflict(tableId, date, time, duration, excludeBookingId = null) {
    const [hours, minutes] = time.split(":").map(Number);
    const requestedStart = hours * 60 + minutes;
    const requestedEnd = requestedStart + Number(duration || 90);

    return appData.bookings.some(booking => {
        if (booking.id === excludeBookingId) return false;
        if (booking.tableId !== tableId || booking.bookingDate !== date) return false;
        if (["Cancelled", "No-Show"].includes(booking.status)) return false;

        const [existingHours, existingMinutes] = booking.bookingTime.split(":").map(Number);
        const existingStart = existingHours * 60 + existingMinutes;
        const existingEnd = getBookingEndMinutes(booking);

        return requestedStart < existingEnd && existingStart < requestedEnd;
    });
}

function getTableCurrentStatus(table) {
    if (table.status === "Out of Service") return "Out of Service";

    const now = new Date();
    const currentDate = today();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    const activeBooking = appData.bookings.find(booking => {
        if (booking.tableId !== table.id || booking.bookingDate !== currentDate) return false;
        if (["Cancelled", "No-Show"].includes(booking.status)) return false;

        const [hours, minutes] = booking.bookingTime.split(":").map(Number);
        const start = hours * 60 + minutes;
        const end = getBookingEndMinutes(booking);

        return currentMinutes >= start && currentMinutes < end;
    });

    if (!activeBooking) return "Available";

    return activeBooking.status === "Seated" ? "Occupied" : "Reserved";
}

function statusClass(status) {
    const classes = {
        "Available": "status-available",
        "Confirmed": "status-confirmed",
        "Reserved": "status-reserved",
        "Pending": "status-pending",
        "Occupied": "status-occupied",
        "Cancelled": "status-cancelled",
        "Out of Service": "status-service",
        "No-Show": "status-no-show",
        "Seated": "status-seated"
    };

    return classes[status] || "status-pending";
}

function statusBadge(status) {
    return `<span class="status-badge ${statusClass(status)}">${escapeHTML(status)}</span>`;
}

function openModal(title, content) {
    const titleElement = $("#modalTitle");
    const contentElement = $("#modalContent");
    const dialog = $("#appModal");

    if (!dialog || !titleElement || !contentElement) {
        showToast("The application modal could not be opened.", "error");
        return;
    }

    titleElement.textContent = title;
    contentElement.innerHTML = content;

    if (typeof dialog.showModal === "function") {
        dialog.showModal();
    } else {
        dialog.setAttribute("open", "");
    }
}

function closeModal() {
    const dialog = $("#appModal");

    if (dialog?.close) {
        dialog.close();
    } else {
        dialog?.removeAttribute("open");
    }
}

/* DASHBOARD */

function renderDashboard() {
    const bookings = appData.bookings;

    const activeBookings = bookings.filter(booking =>
        !["Cancelled", "No-Show"].includes(booking.status)
    );

    const availableTables = appData.tables.filter(table =>
        getTableCurrentStatus(table) === "Available"
    ).length;

    const occupiedTables = appData.tables.filter(table =>
        getTableCurrentStatus(table) === "Occupied"
    ).length;

    const reservedTables = appData.tables.filter(table =>
        getTableCurrentStatus(table) === "Reserved"
    ).length;

    const operationalTables = appData.tables.filter(table =>
        table.status !== "Out of Service"
    ).length;

    const occupancy = operationalTables
        ? Math.round(((occupiedTables + reservedTables) / operationalTables) * 100)
        : 0;

    const paidRevenue = bookings
        .filter(booking =>
            booking.paymentStatus === "Paid" &&
            !["Cancelled", "No-Show"].includes(booking.status)
        )
        .reduce((total, booking) => total + Number(booking.amount || 0), 0);

    const values = {
        totalBookings: bookings.length,
        confirmedBookings: activeBookings.filter(booking => booking.status === "Confirmed").length,
        availableTables,
        totalCustomers: appData.customers.length,
        occupancyRate: `${occupancy}%`,
        occupancyAvailable: availableTables,
        occupancyReserved: reservedTables,
        occupancyOccupied: occupiedTables,
        totalRevenue: formatCurrency(paidRevenue)
    };

    Object.entries(values).forEach(([id, value]) => {
        const element = document.getElementById(id);
        if (element) element.textContent = value;
    });

    const body = $("#recentBookingsBody");

    if (body) {
        const recent = [...bookings]
            .sort((a, b) =>
                `${b.bookingDate} ${b.bookingTime}`.localeCompare(`${a.bookingDate} ${a.bookingTime}`)
            )
            .slice(0, 6);

        body.innerHTML = recent.length
            ? recent.map(booking => `
                <tr>
                    <td>${escapeHTML(booking.id)}</td>
                    <td>${escapeHTML(customerName(booking.customerId))}</td>
                    <td>${escapeHTML(tableName(booking.tableId))}</td>
                    <td>${formatDate(booking.bookingDate)}</td>
                    <td>${escapeHTML(booking.bookingTime)}</td>
                    <td>${statusBadge(booking.status)}</td>
                </tr>
            `).join("")
            : `<tr><td colspan="6">No bookings available.</td></tr>`;
    }
}

/* TABLE MANAGEMENT */

function renderTables() {
    const body = $("#tablesBody");
    if (!body) return;

    const search = ($("#tableSearch")?.value || "").trim().toLowerCase();

    const selectedStatus = $("#tableStatusFilter")?.value || "";
    const selectedCapacity = $("#tableCapacityFilter")?.value || "";

    const status = selectedStatus.toLowerCase() === "all" ? "" : selectedStatus;
    const capacity = selectedCapacity.toLowerCase() === "all" ? "" : selectedCapacity;

    const filtered = appData.tables.filter(table => {
        const currentStatus = getTableCurrentStatus(table);

        const matchesSearch =
            `${table.number} ${table.type} ${table.location}`.toLowerCase().includes(search);

        const matchesStatus =
            !status || currentStatus === status || table.status === status;

        const matchesCapacity =
            !capacity ||
            (capacity === "8+" ? table.capacity >= 8 : table.capacity === Number(capacity));

        return matchesSearch && matchesStatus && matchesCapacity;
    });

    body.innerHTML = filtered.length
        ? filtered.map(table => {
            const currentStatus = getTableCurrentStatus(table);

            return `
                <tr>
                    <td>${escapeHTML(table.id)}</td>
                    <td>Table ${escapeHTML(table.number)}</td>
                    <td>${Number(table.capacity)} Seater</td>
                    <td>${escapeHTML(table.location)}</td>
                    <td>${escapeHTML(table.type)}</td>
                    <td>${statusBadge(currentStatus)}</td>
                    <td>
                        <button class="btn btn-small" data-action="edit-table" data-id="${escapeHTML(table.id)}">Edit</button>
                        <button class="btn btn-small btn-danger" data-action="delete-table" data-id="${escapeHTML(table.id)}">Delete</button>
                    </td>
                </tr>
            `;
        }).join("")
        : `<tr><td colspan="7">No tables found.</td></tr>`;
}

/* BOOKING MANAGEMENT */

function renderBookings() {
    const body = $("#bookingsBody");
    if (!body) return;

    const search = ($("#bookingSearch")?.value || "").toLowerCase();
    const selectedStatus = $("#bookingStatusFilter")?.value || "";
    const status = selectedStatus.toLowerCase() === "all" ? "" : selectedStatus;
    const date = $("#bookingDateFilter")?.value || "";

    const filtered = [...appData.bookings]
        .filter(booking => {
            const text =
                `${booking.id} ${customerName(booking.customerId)} ${tableName(booking.tableId)}`.toLowerCase();

            return text.includes(search) &&
                (!status || booking.status === status) &&
                (!date || booking.bookingDate === date);
        })
        .sort((a, b) =>
            `${b.bookingDate} ${b.bookingTime}`.localeCompare(`${a.bookingDate} ${a.bookingTime}`)
        );

    body.innerHTML = filtered.length
        ? filtered.map(booking => `
            <tr>
                <td>${escapeHTML(booking.id)}</td>
                <td>${escapeHTML(customerName(booking.customerId))}</td>
                <td>${escapeHTML(tableName(booking.tableId))}</td>
                <td>${formatDate(booking.bookingDate)}</td>
                <td>${escapeHTML(booking.bookingTime)}</td>
                <td>${Number(booking.partySize)}</td>
                <td>${statusBadge(booking.status)}</td>
                <td>${formatCurrency(booking.amount)}</td>
                <td>
                    <button class="btn btn-small" data-action="edit-booking" data-id="${escapeHTML(booking.id)}">Edit</button>
                    <button class="btn btn-small btn-danger" data-action="cancel-booking" data-id="${escapeHTML(booking.id)}">Cancel</button>
                </td>
            </tr>
        `).join("")
        : `<tr><td colspan="9">No bookings found.</td></tr>`;
}

/* CUSTOMER MANAGEMENT */

function renderCustomers() {
    const body = $("#customersBody");
    if (!body) return;

    const search = ($("#customerSearch")?.value || "").toLowerCase();

    const customers = appData.customers.filter(customer =>
        `${customer.name} ${customer.phone} ${customer.email}`.toLowerCase().includes(search)
    );

    body.innerHTML = customers.length
        ? customers.map(customer => {
            const visits = appData.bookings.filter(booking =>
                booking.customerId === customer.id &&
                !["Cancelled", "No-Show"].includes(booking.status)
            ).length;

            return `
                <tr>
                    <td>${escapeHTML(customer.name)}</td>
                    <td>${escapeHTML(customer.phone)}</td>
                    <td>${escapeHTML(customer.email)}</td>
                    <td>${escapeHTML(customer.preferences || "—")}</td>
                    <td>${visits}</td>
                    <td>
                        <button class="btn btn-small" data-action="edit-customer" data-id="${escapeHTML(customer.id)}">Edit</button>
                        <button class="btn btn-small btn-danger" data-action="delete-customer" data-id="${escapeHTML(customer.id)}">Delete</button>
                    </td>
                </tr>
            `;
        }).join("")
        : `<tr><td colspan="6">No customers found.</td></tr>`;
}
/* TABLE LAYOUT */

function renderFloorLayout() {
    const groundFloor = $("#floorLayout");
    const firstFloor = $("#firstFloorLayout");

    function createTableCard(table) {
        const status = getTableCurrentStatus(table);

        return `
            <div class="floor-table ${statusClass(status)}"
                 data-table-id="${escapeHTML(table.id)}">

                <strong>Table ${escapeHTML(table.number)}</strong>

                <span>
                    ${Number(table.capacity)} seats ·
                    ${escapeHTML(table.type)}
                </span>

                <small>${escapeHTML(status)}</small>

                <small>${escapeHTML(table.location)}</small>
            </div>
        `;
    }

    const groundTables = appData.tables.filter(table =>
        (table.floor || "Ground Floor") === "Ground Floor"
    );

    const firstTables = appData.tables.filter(table =>
        table.floor === "First Floor"
    );

    if (groundFloor) {
        groundFloor.innerHTML = groundTables.length
            ? groundTables.map(createTableCard).join("")
            : `<p class="empty-state">No tables assigned to the Ground Floor.</p>`;
    }

    if (firstFloor) {
        firstFloor.innerHTML = firstTables.length
            ? firstTables.map(createTableCard).join("")
            : `<p class="empty-state">No tables assigned to the First Floor.</p>`;
    }
}

/* AVAILABILITY */

function renderAvailability() {
    const results = $("#availabilityResults");
    if (!results) return;

    const date = $("#availabilityDate")?.value;
    const time = $("#availabilityTime")?.value;
    const guests = Number($("#availabilityGuests")?.value || 0);

    if (!date || !time || guests < 1) {
        results.innerHTML = `<p>Choose a date, time, and guest count to check available tables.</p>`;
        return;
    }

    const available = appData.tables.filter(table =>
        table.status !== "Out of Service" &&
        table.capacity >= guests &&
        !hasTimeConflict(table.id, date, time, 90)
    );

    results.innerHTML = available.length
        ? `
            <h3>${available.length} table(s) available</h3>
            <div class="availability-list">
                ${available.map(table => `
                    <div class="availability-card">
                        <strong>Table ${escapeHTML(table.number)}</strong>
                        <span>${Number(table.capacity)} seats · ${escapeHTML(table.type)}</span>
                        <button class="btn btn-primary btn-small" data-action="book-available-table" data-id="${escapeHTML(table.id)}">Book this table</button>
                    </div>
                `).join("")}
            </div>
        `
        : `<p>No suitable tables are available for the selected date and time.</p>`;
}

/* BOOKING CALENDAR */

function renderCalendar() {
    const grid = $("#calendarGrid");
    const monthLabel = $("#calendarMonth");

    if (!grid || !monthLabel) return;

    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();

    monthLabel.textContent = calendarDate.toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric"
    });

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    let html = weekdays.map(day =>
        `<div class="calendar-weekday">${day}</div>`
    ).join("");

    for (let i = 0; i < firstDay; i++) {
        html += `<div class="calendar-day empty"></div>`;
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const date =
            `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

        const count = appData.bookings.filter(booking =>
            booking.bookingDate === date &&
            !["Cancelled", "No-Show"].includes(booking.status)
        ).length;

        html += `
            <button class="calendar-day ${date === selectedCalendarDate ? "selected" : ""}"
                data-action="select-calendar-date"
                data-date="${date}">
                <span>${day}</span>
                ${count ? `<small>${count} booking(s)</small>` : ""}
            </button>
        `;
    }

    grid.innerHTML = html;
    renderSelectedDateBookings();
}

function renderSelectedDateBookings() {
    const container = $("#selectedDateBookings");
    if (!container) return;

    const bookings = appData.bookings.filter(booking =>
        booking.bookingDate === selectedCalendarDate
    );

    container.innerHTML = `
        <h3>Bookings for ${formatDate(selectedCalendarDate)}</h3>
        ${bookings.length
            ? bookings.map(booking => `
                <div class="calendar-booking">
                    <strong>${escapeHTML(booking.bookingTime)} – ${escapeHTML(customerName(booking.customerId))}</strong>
                    <span>${escapeHTML(tableName(booking.tableId))} · ${Number(booking.partySize)} guests</span>
                    ${statusBadge(booking.status)}
                </div>
            `).join("")
            : `<p>No bookings for this date.</p>`
        }
    `;
}

/* REPORTS */

function renderReports() {
    const body = $("#reportsBody");

    const start = $("#reportStartDate")?.value || "0000-01-01";
    const end = $("#reportEndDate")?.value || "9999-12-31";

    const bookings = appData.bookings.filter(booking =>
        booking.bookingDate >= start && booking.bookingDate <= end
    );

    const active = bookings.filter(booking =>
        !["Cancelled", "No-Show"].includes(booking.status)
    );

    const paidRevenue = bookings
        .filter(booking =>
            booking.paymentStatus === "Paid" &&
            !["Cancelled", "No-Show"].includes(booking.status)
        )
        .reduce((sum, booking) => sum + Number(booking.amount || 0), 0);

    const bookedTableIds = new Set(active.map(booking => booking.tableId));

    const operationalTableCount = appData.tables.filter(table =>
        table.status !== "Out of Service"
    ).length;

    const occupancy = operationalTableCount
        ? Math.round((bookedTableIds.size / operationalTableCount) * 100)
        : 0;

    if ($("#reportBookings")) {
        $("#reportBookings").textContent = bookings.length;
    }

    if ($("#reportOccupancy")) {
        $("#reportOccupancy").textContent = `${Math.min(100, occupancy)}%`;
    }

    if ($("#reportRevenue")) {
        $("#reportRevenue").textContent = formatCurrency(paidRevenue);
    }

    if (body) {
        body.innerHTML = bookings.length
            ? bookings.map(booking => `
                <tr>
                    <td>${escapeHTML(booking.id)}</td>
                    <td>${formatDate(booking.bookingDate)}</td>
                    <td>${escapeHTML(customerName(booking.customerId))}</td>
                    <td>${escapeHTML(tableName(booking.tableId))}</td>
                    <td>${statusBadge(booking.status)}</td>
                    <td>${formatCurrency(booking.amount)}</td>
                    <td>${escapeHTML(booking.paymentStatus || "Unpaid")}</td>
                </tr>
            `).join("")
            : `<tr><td colspan="7">No report data for this period.</td></tr>`;
    }
}

/* SETTINGS */

function renderSettings() {
    const settings = appData.settings;

    if ($("#restaurantName")) $("#restaurantName").value = settings.restaurantName || "";
    if ($("#restaurantPhone")) $("#restaurantPhone").value = settings.phone || "";
    if ($("#restaurantEmail")) $("#restaurantEmail").value = settings.email || "";
    if ($("#restaurantAddress")) $("#restaurantAddress").value = settings.address || "";
    if ($("#settingsUserRole")) {
        $("#settingsUserRole").textContent = appData.currentUser?.role || "Not signed in";
    }
}

/* RENDER ALL SECTIONS */

function renderAll() {
    renderDashboard();
    renderTables();
    renderBookings();
    renderCustomers();
    renderFloorLayout();
    renderAvailability();
    renderCalendar();
    renderReports();
    renderSettings();
    saveData();
}

/* NAVIGATION */

function switchPage(pageId) {
    const page = document.getElementById(pageId);

    if (!page || !page.classList.contains("page-section")) return;

    $$(".page-section").forEach(section => section.classList.remove("active"));
    page.classList.add("active");

    $$(".nav-link").forEach(link => {
        link.classList.toggle("active", link.getAttribute("href") === `#${pageId}`);
    });

    const title =
        page.dataset.title ||
        $(".nav-link.active")?.textContent.trim() ||
        pageId.charAt(0).toUpperCase() + pageId.slice(1);

    if ($("#pageTitle")) $("#pageTitle").textContent = title;

    if ($("#pageSubtitle")) {
        $("#pageSubtitle").textContent = `Manage your restaurant ${title.toLowerCase()}.`;
    }

    document.body.classList.remove("sidebar-open");
}

/* TABLE FORM */

function openTableForm(tableId = null) {
    const table = appData.tables.find(item => item.id === tableId);

    openModal(
        table ? "Edit Table" : "Add New Table",
        `
        <form id="tableForm" data-form="table">

            <label>Table Number</label>
            <input
                name="number"
                required
                maxlength="10"
                value="${escapeHTML(table?.number || "")}"
                placeholder="e.g. 09"
            >

            <label>Seating Capacity</label>
            <select name="capacity" required>
                ${[2, 4, 6, 8].map(number => `
                    <option
                        value="${number}"
                        ${Number(table?.capacity || 2) === number ? "selected" : ""}
                    >
                        ${number} Seater
                    </option>
                `).join("")}
            </select>

            <label>Table Type</label>
            <select name="type">
                ${["Standard", "VIP", "Outdoor"].map(type => `
                    <option
                        value="${type}"
                        ${table?.type === type ? "selected" : ""}
                    >
                        ${type}
                    </option>
                `).join("")}
            </select>

            <label>Location</label>
            <input
                name="location"
                required
                value="${escapeHTML(table?.location || "Main Hall")}"
            >

            <label>Floor</label>
            <select name="floor" required>
                <option
                    value="Ground Floor"
                    ${(table?.floor || "Ground Floor") === "Ground Floor" ? "selected" : ""}
                >
                    Ground Floor
                </option>

                <option
                    value="First Floor"
                    ${table?.floor === "First Floor" ? "selected" : ""}
                >
                    First Floor
                </option>
            </select>

            <label>Operational Status</label>
            <select name="status">
                <option
                    value="Available"
                    ${!table || table.status === "Available" ? "selected" : ""}
                >
                    Available
                </option>

                <option
                    value="Out of Service"
                    ${table?.status === "Out of Service" ? "selected" : ""}
                >
                    Out of Service
                </option>
            </select>

            <button class="btn btn-primary" type="submit">
                ${table ? "Save Changes" : "Add Table"}
            </button>

        </form>
        `
    );

    $("#tableForm").dataset.id = tableId || "";
}

/* CUSTOMER FORM */

function openCustomerForm(customerId = null) {
    const customer = appData.customers.find(item => item.id === customerId);

    openModal(customer ? "Edit Customer" : "Add Customer", `
        <form id="customerForm" data-form="customer">
            <label>Customer Name</label>
            <input name="name" required value="${escapeHTML(customer?.name || "")}">

            <label>Phone Number</label>
            <input name="phone" required pattern="[0-9+ -]{8,16}"
                value="${escapeHTML(customer?.phone || "")}">

            <label>Email Address</label>
            <input name="email" type="email" value="${escapeHTML(customer?.email || "")}">

            <label>Preferences</label>
            <input name="preferences" value="${escapeHTML(customer?.preferences || "")}"
                placeholder="e.g. Vegetarian, window seating">

            <label>Notes</label>
            <textarea name="notes">${escapeHTML(customer?.notes || "")}</textarea>

            <button class="btn btn-primary" type="submit">
                ${customer ? "Save Changes" : "Add Customer"}
            </button>
        </form>
    `);

    $("#customerForm").dataset.id = customerId || "";
}

/* BOOKING FORM */

function openBookingForm(bookingId = null, selectedTableId = null) {
    const booking = appData.bookings.find(item => item.id === bookingId);

    if (!appData.tables.length || !appData.customers.length) {
        showToast("Add at least one table and one customer before creating a booking.", "error");
        return;
    }

    const tableOptions = appData.tables.map(table => `
        <option value="${escapeHTML(table.id)}"
            ${booking?.tableId === table.id || (!booking && selectedTableId === table.id) ? "selected" : ""}
            ${table.status === "Out of Service" ? "disabled" : ""}>
            Table ${escapeHTML(table.number)} – ${table.capacity} seats (${escapeHTML(table.type)})
        </option>
    `).join("");

    const customerOptions = appData.customers.map(customer => `
        <option value="${escapeHTML(customer.id)}"
            ${booking?.customerId === customer.id ? "selected" : ""}>
            ${escapeHTML(customer.name)}
        </option>
    `).join("");

    openModal(booking ? "Edit Booking" : "Create Booking", `
        <form id="bookingForm" data-form="booking">
            <label>Customer</label>
            <select name="customerId" required>${customerOptions}</select>

            <label>Table</label>
            <select name="tableId" required>${tableOptions}</select>

            <label>Booking Date</label>
            <input name="bookingDate" type="date" required
                value="${escapeHTML(booking?.bookingDate || today())}">

            <label>Booking Time</label>
            <input name="bookingTime" type="time" required
                value="${escapeHTML(booking?.bookingTime || "18:00")}">

            <label>Duration</label>
            <select name="duration">
                ${[60, 90, 120, 150, 180].map(duration => `
                    <option value="${duration}"
                        ${Number(booking?.duration || 90) === duration ? "selected" : ""}>
                        ${duration} minutes
                    </option>
                `).join("")}
            </select>

            <label>Number of Guests</label>
            <input name="partySize" type="number" min="1" max="20" required
                value="${Number(booking?.partySize || 2)}">

            <label>Booking Status</label>
            <select name="status">
                ${["Pending", "Confirmed", "Seated", "No-Show"].map(status => `
                    <option ${booking?.status === status ? "selected" : ""}>${status}</option>
                `).join("")}
            </select>

            <label>Estimated Bill (₹)</label>
            <input name="amount" type="number" min="0" step="1"
                value="${Number(booking?.amount || 0)}">

            <label>Payment Status</label>
            <select name="paymentStatus">
                ${["Unpaid", "Paid"].map(status => `
                    <option ${booking?.paymentStatus === status ? "selected" : ""}>${status}</option>
                `).join("")}
            </select>

            <label>Special Requests</label>
            <textarea name="specialRequests">${escapeHTML(booking?.specialRequests || "")}</textarea>

            <button class="btn btn-primary" type="submit">
                ${booking ? "Save Booking" : "Create Booking"}
            </button>
        </form>
    `);

    $("#bookingForm").dataset.id = bookingId || "";
}
/* FORM SUBMISSIONS */

function handleTableSubmit(form) {
    const values = Object.fromEntries(
        new FormData(form).entries()
    );

    const id = form.dataset.id;

    values.number = values.number.trim();
    values.location = values.location.trim();

    const duplicate = appData.tables.some(table =>
        table.number.toLowerCase() === values.number.toLowerCase() &&
        table.id !== id
    );

    if (duplicate) {
        showToast("That table number already exists.", "error");
        return;
    }

    if (id) {
        const table = appData.tables.find(item => item.id === id);

        if (table) {
            Object.assign(table, values, {
                capacity: Number(values.capacity),
                floor: values.floor || table.floor || "Ground Floor"
            });
        }
    } else {
        appData.tables.push({
            id: makeId("T"),
            ...values,
            capacity: Number(values.capacity),
            floor: values.floor || "Ground Floor"
        });
    }

    saveData();
    closeModal();
    renderAll();

    showToast(id ? "Table updated." : "Table added.");
}

function handleCustomerSubmit(form) {
    const values = Object.fromEntries(new FormData(form).entries());
    const id = form.dataset.id;

    values.name = values.name.trim();
    values.phone = values.phone.trim();
    values.email = values.email.trim();

    const duplicatePhone = appData.customers.some(customer =>
        customer.phone.replace(/\D/g, "") === values.phone.replace(/\D/g, "") &&
        customer.id !== id
    );

    if (duplicatePhone) {
        showToast("A customer with this phone number already exists.", "error");
        return;
    }

    if (id) {
        const customer = appData.customers.find(item => item.id === id);
        if (customer) Object.assign(customer, values);
    } else {
        appData.customers.push({
            id: makeId("C"),
            ...values
        });
    }

    closeModal();
    renderAll();
    showToast(id ? "Customer updated." : "Customer added.");
}

function handleBookingSubmit(form) {
    const values = Object.fromEntries(new FormData(form).entries());
    const id = form.dataset.id;

    const table = appData.tables.find(item => item.id === values.tableId);

    if (!table) {
        showToast("Please select a valid table.", "error");
        return;
    }

    if (table.status === "Out of Service") {
        showToast("This table is out of service.", "error");
        return;
    }

    const partySize = Number(values.partySize);
    const duration = Number(values.duration);
    const amount = Number(values.amount || 0);

    if (!Number.isInteger(partySize) || partySize < 1 || partySize > table.capacity) {
        showToast(`This table can seat up to ${table.capacity} guests.`, "error");
        return;
    }

    if (!Number.isFinite(amount) || amount < 0) {
        showToast("Enter a valid booking amount.", "error");
        return;
    }

    if (hasTimeConflict(
        values.tableId,
        values.bookingDate,
        values.bookingTime,
        duration,
        id || null
    )) {
        showToast("This table already has a booking during that time.", "error");
        return;
    }

    const booking = {
        id: id || makeId("B"),
        ...values,
        partySize,
        duration,
        amount
    };

    if (id) {
        const index = appData.bookings.findIndex(item => item.id === id);
        if (index !== -1) appData.bookings[index] = booking;
    } else {
        appData.bookings.push(booking);
    }

    closeModal();
    renderAll();
    showToast(id ? "Booking updated." : "Booking created. Confirmation simulated.");
}

/* DELETE AND CANCEL ACTIONS */

function deleteTable(id) {
    const hasBookings = appData.bookings.some(booking =>
        booking.tableId === id &&
        !["Cancelled", "No-Show"].includes(booking.status)
    );

    if (hasBookings) {
        showToast("This table has active bookings. Cancel or move them first.", "error");
        return;
    }

    if (!confirm("Delete this table?")) return;

    appData.tables = appData.tables.filter(table => table.id !== id);

    renderAll();
    showToast("Table deleted.");
}

function deleteCustomer(id) {
    const hasBookings = appData.bookings.some(booking =>
        booking.customerId === id &&
        !["Cancelled", "No-Show"].includes(booking.status)
    );

    if (hasBookings) {
        showToast("This customer has active bookings. Cancel them first.", "error");
        return;
    }

    if (!confirm("Delete this customer?")) return;

    appData.customers = appData.customers.filter(customer => customer.id !== id);

    renderAll();
    showToast("Customer deleted.");
}

function cancelBooking(id) {
    const booking = appData.bookings.find(item => item.id === id);
    if (!booking) return;

    if (booking.status === "Cancelled") {
        showToast("This booking is already cancelled.", "error");
        return;
    }

    if (!confirm("Cancel this booking?")) return;

    booking.status = "Cancelled";

    renderAll();
    showToast("Booking cancelled. Its time slot is now available.");
}

/* CSV AND PRINT EXPORT */

function exportCSV() {
    const rows = [
        ["Booking ID", "Date", "Time", "Customer", "Table", "Guests", "Status", "Amount", "Payment"],
        ...appData.bookings.map(booking => [
            booking.id,
            booking.bookingDate,
            booking.bookingTime,
            customerName(booking.customerId),
            tableName(booking.tableId),
            booking.partySize,
            booking.status,
            booking.amount,
            booking.paymentStatus
        ])
    ];

    const csv = rows.map(row =>
        row.map(value =>
            `"${String(value ?? "").replace(/"/g, '""')}"`
        ).join(",")
    ).join("\r\n");

    const blob = new Blob(["\uFEFF" + csv], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `tablebook-report-${today()}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);

    showToast("CSV report exported.");
}

function printReport() {
    window.print();
}

/* DEMO LOGIN */

function openLoginDialog() {
    const dialog = $("#loginDialog");

    if (!dialog) {
        showToast("Login dialog is not available.", "error");
        return;
    }

    appData.currentUser = null;
    localStorage.removeItem(AUTH_KEY);
    saveData();

    if ($("#loginError")) {
        $("#loginError").textContent = "";
    }

    if ($("#loginPassword")) {
        $("#loginPassword").value = "";
    }

    if (dialog.showModal && !dialog.open) {
        dialog.showModal();
    } else {
        dialog.setAttribute("open", "");
    }
}

function closeLoginDialog() {
    const dialog = $("#loginDialog");

    if (dialog?.close) dialog.close();
    else dialog?.removeAttribute("open");
}

function setupLogin() {
    const form = $("#loginForm");
    if (!form) return;

    form.addEventListener("submit", event => {
        event.preventDefault();

        const email = $("#loginEmail")?.value.trim().toLowerCase();
        const password = $("#loginPassword")?.value;

        const demoUsers = {
            "admin@tablebook.demo": {
                name: "Demo Administrator",
                role: "Admin"
            },
            "manager@tablebook.demo": {
                name: "Demo Manager",
                role: "Manager"
            },
            "staff@tablebook.demo": {
                name: "Demo Staff",
                role: "Staff"
            }
        };

        if (!demoUsers[email] || password !== "demo123") {
            if ($("#loginError")) {
                $("#loginError").textContent =
                    "Demo login failed. Use a listed demo email and password demo123.";
            }
            return;
        }

        appData.currentUser = {
            ...demoUsers[email],
            email
        };

        localStorage.setItem(AUTH_KEY, "true");
        saveData();
        closeLoginDialog();
        renderSettings();

        showToast(`Signed in as ${appData.currentUser.role}.`);
    });
}

/* SETTINGS EVENTS */

function setupSettings() {
    const form = $("#restaurantSettingsForm");
    const toggle = $("#darkModeToggle");

    function applyTheme(enabled) {
        document.body.classList.toggle("dark-mode", enabled);

        if (toggle) {
            toggle.checked = enabled;
        }
    }

    const savedDarkMode = appData.settings?.darkMode === true;
    applyTheme(savedDarkMode);

    form?.addEventListener("submit", event => {
        event.preventDefault();

        appData.settings = {
            ...appData.settings,
            restaurantName: $("#restaurantName")?.value.trim() || "",
            phone: $("#restaurantPhone")?.value.trim() || "",
            email: $("#restaurantEmail")?.value.trim() || "",
            address: $("#restaurantAddress")?.value.trim() || "",
            darkMode: toggle?.checked === true
        };

        applyTheme(appData.settings.darkMode);

        localStorage.setItem(
            "tablebook_dark_mode",
            appData.settings.darkMode ? "true" : "false"
        );

        saveData();
        showToast("Settings and theme saved successfully.");
    });

    toggle?.addEventListener("change", event => {
        applyTheme(event.target.checked);
    });

    $("#logoutButton")?.addEventListener("click", openLoginDialog);
}

/* NAVIGATION EVENTS */

function setupNavigation() {
    $$(".nav-link").forEach(link => {
        link.addEventListener("click", event => {
            const pageId = link.getAttribute("href")?.slice(1);
            if (!pageId) return;

            event.preventDefault();

            history.replaceState(null, "", `#${pageId}`);
            switchPage(pageId);
        });
    });

    const initialPage = location.hash.slice(1) || "dashboard";
    switchPage(initialPage);
}

/* APPLICATION EVENTS */

function setupEvents() {
    document.addEventListener("click", event => {
        const button = event.target.closest("[data-action]");
        if (!button) return;

        const { action, id, date } = button.dataset;

        switch (action) {
            case "new-booking":
                openBookingForm();
                break;

            case "add-table":
                openTableForm();
                break;

            case "add-customer":
                openCustomerForm();
                break;

            case "edit-table":
                openTableForm(id);
                break;

            case "delete-table":
                deleteTable(id);
                break;

            case "edit-booking":
                openBookingForm(id);
                break;

            case "cancel-booking":
                cancelBooking(id);
                break;

            case "edit-customer":
                openCustomerForm(id);
                break;

            case "delete-customer":
                deleteCustomer(id);
                break;

            case "book-available-table":
                openBookingForm(null, id);
                break;

            case "select-calendar-date":
                selectedCalendarDate = date;
                renderCalendar();
                break;
        }
    });

    $("#closeModal")?.addEventListener("click", closeModal);

    $("#appModal")?.addEventListener("click", event => {
        if (event.target === $("#appModal")) closeModal();
    });

    $("#modalContent")?.addEventListener("submit", event => {
        const form = event.target.closest("form[data-form]");
        if (!form) return;

        event.preventDefault();

        if (form.dataset.form === "table") handleTableSubmit(form);
        if (form.dataset.form === "customer") handleCustomerSubmit(form);
        if (form.dataset.form === "booking") handleBookingSubmit(form);
    });

    ["tableSearch", "tableStatusFilter", "tableCapacityFilter"].forEach(id => {
        $(`#${id}`)?.addEventListener("input", renderTables);
        $(`#${id}`)?.addEventListener("change", renderTables);
    });

    ["bookingSearch", "bookingStatusFilter", "bookingDateFilter"].forEach(id => {
        $(`#${id}`)?.addEventListener("input", renderBookings);
        $(`#${id}`)?.addEventListener("change", renderBookings);
    });

    $("#customerSearch")?.addEventListener("input", renderCustomers);

    $("#availabilityForm")?.addEventListener("submit", event => {
        event.preventDefault();
        renderAvailability();
    });

    $("#previousMonth")?.addEventListener("click", () => {
        calendarDate.setMonth(calendarDate.getMonth() - 1);
        renderCalendar();
    });

    $("#nextMonth")?.addEventListener("click", () => {
        calendarDate.setMonth(calendarDate.getMonth() + 1);
        renderCalendar();
    });

    $("#reportFilterForm")?.addEventListener("submit", event => {
        event.preventDefault();

        const start = $("#reportStartDate")?.value;
        const end = $("#reportEndDate")?.value;

        if (start && end && start > end) {
            showToast("The start date must be before the end date.", "error");
            return;
        }

        renderReports();
    });

    $("#exportCSV")?.addEventListener("click", exportCSV);
    $("#exportPDF")?.addEventListener("click", printReport);

    $("#notificationButton")?.addEventListener("click", () => {
        showToast("You are all caught up. Notifications are simulated in this demo.");
    });

    $("#profileButton")?.addEventListener("click", openLoginDialog);

    $("#loginDialog")?.addEventListener("click", event => {
        if (event.target === $("#loginDialog") && appData.currentUser) {
            closeLoginDialog();
        }
    });

    $("#loginDialog")?.addEventListener("cancel", event => {
        if (!appData.currentUser) event.preventDefault();
    });
}

/* DEFAULT DATES */

function setupDateDefaults() {
    if ($("#availabilityDate")) {
        $("#availabilityDate").min = today();

        if (!$("#availabilityDate").value) {
            $("#availabilityDate").value = today();
        }
    }

    if ($("#reportStartDate") && !$("#reportStartDate").value) {
        const start = new Date();
        start.setDate(1);

        $("#reportStartDate").value =
            `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, "0")}-01`;
    }

    if ($("#reportEndDate") && !$("#reportEndDate").value) {
        $("#reportEndDate").value = today();
    }
}

/* APPLICATION START */

document.addEventListener("DOMContentLoaded", () => {
    setupNavigation();
    setupEvents();
    setupLogin();
    setupSettings();
    setupDateDefaults();

    renderAll();

    if (!appData.currentUser) {
        openLoginDialog();
    }

    if ($("#currentDate")) {
        $("#currentDate").textContent = new Date().toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    }

    console.log("TableBook initialized successfully.");
});
