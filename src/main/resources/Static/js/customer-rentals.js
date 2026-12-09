document.addEventListener("DOMContentLoaded", function () {
    "use strict";

    /* =====================================================
       ELEMENTS
       ===================================================== */

    const sidebar = document.getElementById("sidebar");
    const mobileMenuButton = document.getElementById("mobileMenuButton");
    const logoutButton = document.getElementById("logoutButton");
    const customerAvatar = document.getElementById("customerAvatar");
    const topbarCustomerName = document.getElementById("topbarCustomerName");
    const rentalsGrid = document.getElementById("rentalsGrid");
    const rentalsAlert = document.getElementById("rentalsAlert");
    const filterChips = Array.from(document.querySelectorAll(".filter-chip"));

    const totalRentals = document.getElementById("totalRentals");
    const upcomingRentals = document.getElementById("upcomingRentals");
    const activeRentals = document.getElementById("activeRentals");
    const completedRentals = document.getElementById("completedRentals");

    const detailsModal = document.getElementById("detailsModal");
    const closeDetails = document.getElementById("closeDetails");
    const modalImage = document.getElementById("modalImage");
    const detailsTitle = document.getElementById("detailsTitle");
    const modalStatus = document.getElementById("modalStatus");
    const modalGrid = document.getElementById("modalGrid");
    const modalPayments = document.getElementById("modalPayments");
    const modalRequestSection = document.getElementById("modalRequestSection");
    const modalRequest = document.getElementById("modalRequest");
    const modalVehicleLink = document.getElementById("modalVehicleLink");
    const modalPayLink = document.getElementById("modalPayLink");

    const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    let customerRentals = [];
    let paymentsByRentalId = new Map();
    let returnRequestsByRentalId = new Map();
    let cancellationRequestsByRentalId = new Map();
    let activeFilter = "all";
    let lastFocusedElement = null;

    /* =====================================================
       HELPERS
       ===================================================== */

    function escapeHtml(value) {
        return String(value ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    function formatCurrency(value) {
        const amount = Number(value);
        return Number.isFinite(amount)
            ? new Intl.NumberFormat("en-IN", {
                style: "currency",
                currency: "INR",
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }).format(amount)
            : "—";
    }

    function toDate(value) {
        if (!value) {
            return null;
        }

        const date = new Date(`${value}T00:00:00`);

        return Number.isNaN(date.getTime()) ? null : date;
    }

    function formatDate(value) {
        const date = toDate(value);

        return date
            ? `${MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`
            : "—";
    }

    function formatDateRange(startValue, endValue) {
        const start = toDate(startValue);
        const end = toDate(endValue);

        if (!start || !end) {
            return "—";
        }

        return `${MONTHS[start.getMonth()]} ${start.getDate()}`
            + ` – ${MONTHS[end.getMonth()]} ${end.getDate()}, `
            + `${end.getFullYear()}`;
    }

    function durationOf(rental) {
        const start = toDate(rental.rentalDate);
        const end = toDate(rental.returnDate);

        if (!start || !end) {
            return "—";
        }

        const days = Math.round((end - start) / 86400000);

        return days > 0 ? `${days} ${days === 1 ? "day" : "days"}` : "—";
    }

    function normalizeImagePath(path) {
        if (typeof path !== "string") {
            return "";
        }

        const trimmed = path.trim();

        if (!(trimmed.startsWith("/images/")
                || trimmed.startsWith("/vehicle-images/"))) {
            return "";
        }

        return trimmed.replace(/ /g, "%20");
    }

    function imageMarkup(rental, className) {
        const imagePath = normalizeImagePath(rental.imagePath);

        if (!imagePath) {
            return '<div class="rental-image-fallback">Photo unavailable</div>';
        }

        return `<img class="${escapeHtml(className || "")}"`
            + ` src="${escapeHtml(imagePath)}"`
            + ` alt="${escapeHtml(rental.vehicleName || "Vehicle")}"`
            + ` loading="lazy">`;
    }

    const ICONS = {
        calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>',
        wallet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M16 14h2"/></svg>',
        check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="15" rx="2"/><path d="M8 12l3 3 5-6"/></svg>',
        eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="2.6"/></svg>',
        close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
        return: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14l-4-4 4-4"/><path d="M5 10h9a5 5 0 010 10h-2"/></svg>'
    };

    /* =====================================================
       STATUS
       ===================================================== */

    function rentalStatus(rental) {
        const status = String(rental.status || "Unknown");
        const normalized = status.toLowerCase();
        const start = toDate(rental.rentalDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (normalized === "active" && start && start > today) {
            return "Upcoming";
        }

        return status;
    }

    function statusClass(status) {
        return `status ${String(status).toLowerCase()}`;
    }

    function paymentClass(status) {
        return String(status || "Pending")
            .trim()
            .toLowerCase()
            .replace(/\s+/g, "-");
    }

    function requestFor(rentalId) {
        const returnRequest = returnRequestsByRentalId.get(Number(rentalId));
        const cancellationRequest = cancellationRequestsByRentalId.get(Number(rentalId));

        const requests = [
            returnRequest ? { ...returnRequest, type: "return" } : null,
            cancellationRequest ? { ...cancellationRequest, type: "cancellation" } : null
        ].filter(Boolean);

        if (requests.length === 0) {
            return null;
        }

        const pending = requests.find(function (request) {
            return String(request.status || "").toLowerCase() === "pending";
        });

        return pending || requests[0];
    }

    function requestLabel(request) {
        if (!request) {
            return "";
        }

        const status = String(request.status || "");
        const noun = request.type === "return" ? "Return" : "Cancellation";

        if (status.toLowerCase() === "pending") {
            return `${noun} Request Pending`;
        }

        return `${noun} ${status}`;
    }

    function requestBadgeClass(request) {
        const status = String(request.status || "").toLowerCase();

        if (status === "pending") {
            return "pending";
        }

        if (status === "accepted") {
            return "paid";
        }

        return "rejected";
    }

    /* =====================================================
       RENDER CARDS
       ===================================================== */

    function actionMarkup(rental, status) {
        const request = requestFor(rental.rentalId);
        const pendingRequest = request
            && String(request.status || "").toLowerCase() === "pending";

        let primary = "";

        if (status === "Upcoming") {
            primary = pendingRequest
                ? `<button class="btn primary" type="button" disabled>${ICONS.close}${escapeHtml(requestLabel(request))}</button>`
                : `<button class="btn primary" type="button" data-action="cancel" data-rental-id="${escapeHtml(rental.rentalId)}">${ICONS.close}Cancel Rental</button>`;
        } else if (status === "Active") {
            primary = pendingRequest
                ? `<button class="btn primary" type="button" disabled>${ICONS.return}${escapeHtml(requestLabel(request))}</button>`
                : `<button class="btn primary" type="button" data-action="return" data-rental-id="${escapeHtml(rental.rentalId)}">${ICONS.return}Request Return</button>`;
        }

        return `
            <div class="rental-actions">
                <button class="btn outline" type="button" data-action="details" data-rental-id="${escapeHtml(rental.rentalId)}">${ICONS.eye}View Details</button>
                ${primary}
            </div>
        `;
    }

    function renderRental(rental) {
        const card = document.createElement("article");
        card.className = "rental-card";

        const status = rentalStatus(rental);
        const paymentStatus = rental.paymentStatus || "Pending";
        const request = requestFor(rental.rentalId);
        const duration = durationOf(rental);

        card.innerHTML = `
            <div class="rental-media">
                ${imageMarkup(rental)}
            </div>

            <div class="rental-info">
                <div class="rental-headline">
                    <h2 class="rental-title">${escapeHtml(rental.vehicleName || "Vehicle")}</h2>
                    <span class="status-badge ${escapeHtml(statusClass(status))}">${escapeHtml(status)}</span>
                    ${request ? `
                    <span class="pay-badge ${escapeHtml(requestBadgeClass(request))}">
                        ${escapeHtml(requestLabel(request))}
                    </span>` : ""}
                </div>

                <p class="rental-sub">
                    Booking #MTR-${escapeHtml(String(rental.rentalId).padStart(4, "0"))}
                    <span class="dot">•</span>
                    ${escapeHtml(rental.registrationNumber || "Registration unavailable")}
                </p>

                <div class="rental-facts">
                    <div class="fact">
                        <span class="fact-icon">${ICONS.calendar}</span>
                        <div class="fact-text">
                            <span class="fact-label">Rental Period</span>
                            <span class="fact-value">${escapeHtml(formatDateRange(rental.rentalDate, rental.returnDate))}${duration !== "—" ? ` (${escapeHtml(duration)})` : ""}</span>
                        </div>
                    </div>
                    <div class="fact">
                        <span class="fact-icon">${ICONS.wallet}</span>
                        <div class="fact-text">
                            <span class="fact-label">Total Amount</span>
                            <span class="fact-value">${formatCurrency(rental.totalAmount)}</span>
                        </div>
                    </div>
                    <div class="fact">
                        <span class="fact-icon">${ICONS.check}</span>
                        <div class="fact-text">
                            <span class="fact-label">Payment Status</span>
                            <span class="fact-value">
                                <span class="pay-badge ${escapeHtml(paymentClass(paymentStatus))}">
                                    ${escapeHtml(paymentStatus)}
                                </span>
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            ${actionMarkup(rental, status)}
        `;

        const image = card.querySelector(".rental-media img");

        if (image) {
            image.addEventListener("error", function () {
                image.outerHTML = '<div class="rental-image-fallback">Photo unavailable</div>';
            }, { once: true });
        }

        card.querySelectorAll("[data-action]").forEach(function (button) {
            button.addEventListener("click", function () {
                const action = button.dataset.action;
                const rentalId = Number(button.dataset.rentalId);

                if (action === "details") {
                    openDetails(rentalId);
                } else {
                    submitRequest(rentalId, action, button);
                }
            });
        });

        return card;
    }

    function renderSummaryCards() {
        let upcoming = 0;
        let active = 0;
        let completed = 0;

        customerRentals.forEach(function (rental) {
            const status = rentalStatus(rental);

            if (status === "Upcoming") {
                upcoming++;
            } else if (status === "Active") {
                active++;
            } else if (status === "Completed") {
                completed++;
            }
        });

        if (totalRentals) {
            totalRentals.textContent = String(customerRentals.length);
        }
        if (upcomingRentals) {
            upcomingRentals.textContent = String(upcoming);
        }
        if (activeRentals) {
            activeRentals.textContent = String(active);
        }
        if (completedRentals) {
            completedRentals.textContent = String(completed);
        }
    }

    function renderRentals() {
        renderSummaryCards();

        const filtered = customerRentals.filter(function (rental) {
            return activeFilter === "all"
                || rentalStatus(rental).toLowerCase() === activeFilter;
        });

        if (filtered.length === 0) {
            const empty = document.createElement("div");
            empty.className = "rentals-empty";

            if (customerRentals.length === 0) {
                empty.innerHTML = `
                    <strong>No rentals yet</strong>
                    <span>Browse our collection and book your first MOTORA vehicle.</span>
                    <a class="btn primary" href="browse-vehicles.html">Browse Vehicles</a>
                `;
            } else {
                empty.innerHTML = `
                    <strong>No ${escapeHtml(activeFilter)} rentals</strong>
                    <span>Try another filter to see your other bookings.</span>
                `;
            }

            rentalsGrid.replaceChildren(empty);
            return;
        }

        rentalsGrid.replaceChildren(...filtered.map(renderRental));
    }

    /* =====================================================
       DETAILS MODAL
       ===================================================== */

    function openDetails(rentalId) {
        const rental = customerRentals.find(function (item) {
            return Number(item.rentalId) === Number(rentalId);
        });

        if (!rental) {
            return;
        }

        lastFocusedElement = document.activeElement;
        const status = rentalStatus(rental);
        const request = requestFor(rental.rentalId);

        modalImage.innerHTML = imageMarkup(rental);

        const modalImageElement = modalImage.querySelector("img");
        if (modalImageElement) {
            modalImageElement.addEventListener("error", function () {
                modalImageElement.outerHTML =
                    '<div class="rental-image-fallback">Photo unavailable</div>';
            }, { once: true });
        }

        detailsTitle.textContent = rental.vehicleName || "Vehicle";
        modalStatus.className = `status-badge ${statusClass(status)}`;
        modalStatus.textContent = status;

        modalGrid.innerHTML = `
            <div class="fact"><dt>Booking reference</dt><dd>#MTR-${escapeHtml(String(rental.rentalId).padStart(4, "0"))}</dd></div>
            <div class="fact"><dt>Registration</dt><dd>${escapeHtml(rental.registrationNumber || "—")}</dd></div>
            <div class="fact"><dt>Rental status</dt><dd>${escapeHtml(status)}</dd></div>
            <div class="fact"><dt>Pickup date</dt><dd>${escapeHtml(formatDate(rental.rentalDate))}</dd></div>
            <div class="fact"><dt>Return date</dt><dd>${escapeHtml(formatDate(rental.returnDate))}</dd></div>
            <div class="fact"><dt>Duration</dt><dd>${escapeHtml(durationOf(rental))}</dd></div>
            <div class="fact"><dt>Total amount</dt><dd>${formatCurrency(rental.totalAmount)}</dd></div>
            <div class="fact"><dt>Paid</dt><dd>${formatCurrency(rental.paidAmount)}</dd></div>
            <div class="fact"><dt>Remaining</dt><dd>${formatCurrency(rental.remainingAmount)}</dd></div>
            <div class="fact"><dt>Payment status</dt><dd>
                <span class="pay-badge ${escapeHtml(paymentClass(rental.paymentStatus))}">${escapeHtml(rental.paymentStatus || "Pending")}</span>
            </dd></div>
            ${rental.actualReturnDate ? `<div class="fact"><dt>Returned on</dt><dd>${escapeHtml(formatDate(rental.actualReturnDate))}</dd></div>` : ""}
        `;

        const payments = Array.isArray(rental.payments) ? rental.payments : [];

        modalPayments.innerHTML = payments.length === 0
            ? '<p class="tx-row"><span class="tx-empty">No payment transactions recorded yet.</span></p>'
            : payments.map(function (payment) {
                return `
                    <div class="tx-row">
                        <span>
                            <strong>${escapeHtml(payment.method || "Payment")}</strong>
                            <span class="tx-empty"> · ${escapeHtml(payment.paymentDate || "—")}</span>
                        </span>
                        <span>
                            ${formatCurrency(payment.amount)}
                            <span class="pay-badge ${escapeHtml(paymentClass(payment.status))}">${escapeHtml(payment.status || "Pending")}</span>
                        </span>
                    </div>
                `;
            }).join("");

        if (request) {
            modalRequestSection.hidden = false;
            modalRequest.textContent = requestLabel(request)
                + (request.rejectionReason ? ` — ${request.rejectionReason}` : "");
        } else {
            modalRequestSection.hidden = true;
            modalRequest.textContent = "";
        }

        modalVehicleLink.href =
            `vehicle-details.html?vehicleId=${encodeURIComponent(rental.vehicleId)}`;

        if (rental.canPay
                && Number(rental.remainingAmount) > 0
                && Number(rental.pendingCount || 0) === 0) {
            modalPayLink.hidden = false;
            modalPayLink.href =
                `customer-payment.html?rentalId=${encodeURIComponent(rental.rentalId)}`;
            modalPayLink.textContent =
                `Pay ${formatCurrency(rental.remainingAmount)}`;
        } else {
            modalPayLink.hidden = true;
        }

        detailsModal.hidden = false;
        document.body.style.overflow = "hidden";
        closeDetails.focus();
    }

    function closeModal() {
        detailsModal.hidden = true;
        document.body.style.overflow = "";

        if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
            lastFocusedElement.focus();
        }
    }

    closeDetails.addEventListener("click", closeModal);

    detailsModal.addEventListener("click", function (event) {
        if (event.target === detailsModal) {
            closeModal();
        }
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && !detailsModal.hidden) {
            closeModal();
        }
    });

    /* =====================================================
       RETURN / CANCELLATION REQUESTS
       ===================================================== */

    async function submitRequest(rentalId, action, button) {
        const isReturn = action === "return";
        const message = isReturn
            ? "Submit a vehicle return request for this rental?"
            : "Submit a cancellation request for this booking?";

        if (!window.confirm(message)) {
            return;
        }

        button.disabled = true;

        try {
            const endpoint = isReturn
                ? `/api/rentals/${encodeURIComponent(rentalId)}/return-request`
                : `/api/rentals/${encodeURIComponent(rentalId)}/cancellation-request`;

            const response = await fetch(endpoint, {
                method: "POST",
                credentials: "include",
                headers: { "Accept": "application/json" }
            });

            const responseText = await response.text();

            if (!response.ok) {
                throw new Error(responseText || "Unable to submit request.");
            }

            window.alert(responseText || "Request submitted successfully.");

            await Promise.all([loadRentals(), loadRequestState()]);
            renderRentals();

        } catch (error) {
            console.error("Request submission error:", error);
            window.alert(error.message || "Request submission failed.");
            button.disabled = false;
        }
    }

    /* =====================================================
       LOAD DATA
       ===================================================== */

    async function loadSession() {
        const response = await fetch("/api/auth/me", {
            credentials: "include",
            cache: "no-store"
        });

        if (!response.ok) {
            window.location.replace("customer-login.html");
            return false;
        }

        const session = await response.json();

        if (session.role !== "CUSTOMER") {
            window.location.replace("customer-login.html");
            return false;
        }

        const name = session.customerName || "Customer";
        topbarCustomerName.textContent = name;
        customerAvatar.textContent = name.trim().charAt(0).toUpperCase() || "C";

        return true;
    }

    async function loadRentals() {
        const response = await fetch("/api/customer/rentals", {
            credentials: "include",
            cache: "no-store",
            headers: { "Accept": "application/json" }
        });

        if (!response.ok) {
            throw new Error(await response.text() || "Unable to load your rentals.");
        }

        const rentals = await response.json();

        if (!Array.isArray(rentals)) {
            throw new Error("The rental service returned an invalid response.");
        }

        customerRentals = rentals;
        paymentsByRentalId = new Map();

        rentals.forEach(function (rental) {
            paymentsByRentalId.set(
                Number(rental.rentalId),
                Array.isArray(rental.payments) ? rental.payments : []
            );
        });
    }

    async function loadRequestState() {
        const [returnResponse, cancellationResponse] = await Promise.all([
            fetch("/api/rentals/return-requests/mine", {
                credentials: "include",
                cache: "no-store",
                headers: { "Accept": "application/json" }
            }),
            fetch("/api/rentals/cancellation-requests/mine", {
                credentials: "include",
                cache: "no-store",
                headers: { "Accept": "application/json" }
            })
        ]);

        returnRequestsByRentalId = new Map();
        cancellationRequestsByRentalId = new Map();

        if (returnResponse.ok) {
            const requests = await returnResponse.json();

            if (Array.isArray(requests)) {
                requests.forEach(function (request) {
                    const rentalId = Number(request.rentalId);

                    if (Number.isFinite(rentalId)) {
                        returnRequestsByRentalId.set(rentalId, request);
                    }
                });
            }
        }

        if (cancellationResponse.ok) {
            const requests = await cancellationResponse.json();

            if (Array.isArray(requests)) {
                requests.forEach(function (request) {
                    const rentalId = Number(request.rentalId);

                    if (Number.isFinite(rentalId)) {
                        cancellationRequestsByRentalId.set(rentalId, request);
                    }
                });
            }
        }
    }

    /* =====================================================
       FILTERS + NAVIGATION
       ===================================================== */

    filterChips.forEach(function (chip) {
        chip.addEventListener("click", function () {
            activeFilter = chip.dataset.filter;

            filterChips.forEach(function (item) {
                const isActive = item === chip;
                item.classList.toggle("active", isActive);
                item.setAttribute("aria-pressed", String(isActive));
            });

            renderRentals();
        });
    });

    mobileMenuButton.addEventListener("click", function () {
        sidebar.classList.toggle("open");
    });

    logoutButton.addEventListener("click", async function () {
        try {
            await fetch("/api/auth/logout", {
                method: "POST",
                credentials: "include"
            });
        } catch (error) {
            console.error("Logout error:", error);
        } finally {
            sessionStorage.clear();
            window.location.replace("index.html");
        }
    });

    /* =====================================================
       INITIALIZE
       ===================================================== */

    async function initialize() {
        if (!(await loadSession())) {
            return;
        }

        try {
            await Promise.all([loadRentals(), loadRequestState()]);
            renderRentals();
        } catch (error) {
            console.error("Rental page error:", error);
            rentalsAlert.hidden = false;
            rentalsAlert.textContent =
                error.message || "Unable to load your rentals. Please refresh and try again.";
            rentalsGrid.innerHTML =
                '<div class="rentals-empty"><strong>Rentals unavailable</strong>'
                + '<span>Please try again in a moment.</span></div>';
        }
    }

    initialize();
});
