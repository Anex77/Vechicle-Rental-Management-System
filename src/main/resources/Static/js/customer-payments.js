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

    const totalPaid = document.getElementById("totalPaid");
    const pendingAmount = document.getElementById("pendingAmount");
    const outstandingAmount = document.getElementById("outstandingAmount");
    const outstandingCard = outstandingAmount
        ? outstandingAmount.closest(".payment-summary-card")
        : null;

    const paymentCards = document.getElementById("paymentCards");
    const paymentError = document.getElementById("paymentError");
    const filterChips = Array.from(document.querySelectorAll(".filter-chip"));

    const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    let rentals = [];
    let activeFilter = "all";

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
            : "₹0.00";
    }

    function toDate(value) {
        if (!value) {
            return null;
        }

        const date = new Date(`${value}T00:00:00`);

        return Number.isNaN(date.getTime()) ? null : date;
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

    function badgeClass(status) {
        return String(status || "Pending")
            .trim()
            .toLowerCase()
            .replace(/\s+/g, "-");
    }

    function showError(message) {
        paymentError.textContent = message || "";
    }

    /* =====================================================
       SUMMARY
       ===================================================== */

    function renderSummary(summary) {
        const paid = Number(summary.totalSpent || 0);
        const pending = Number(summary.pendingAmount || 0);

        const outstanding = rentals.reduce(function (total, rental) {
            if (String(rental.status || "").toLowerCase() === "cancelled") {
                return total;
            }

            const remaining = Number(rental.remainingAmount || 0);

            return total + (remaining > 0 ? remaining : 0);
        }, 0);

        totalPaid.textContent = formatCurrency(paid);
        pendingAmount.textContent = formatCurrency(pending);
        outstandingAmount.textContent = formatCurrency(outstanding);

        if (outstandingCard) {
            outstandingCard.classList.toggle("has-balance", outstanding > 0.009);
        }
    }

    function renderLocalSummary() {
        const paid = rentals.reduce(function (total, rental) {
            return total + Number(rental.paidAmount || 0);
        }, 0);

        const pending = rentals.reduce(function (total, rental) {
            return total + Number(rental.pendingAmount || 0);
        }, 0);

        renderSummary({
            totalSpent: paid,
            pendingAmount: pending
        });
    }

    /* =====================================================
       CARDS
       ===================================================== */

    function imageMarkup(rental) {
        const imagePath = normalizeImagePath(rental.imagePath);

        if (!imagePath) {
            return '<div class="payment-media-fallback">Photo unavailable</div>';
        }

        return `<img src="${escapeHtml(imagePath)}"`
            + ` alt="${escapeHtml(rental.vehicleName || "Vehicle")}"`
            + ' loading="lazy">';
    }

    function actionMarkup(rental) {
        const remaining = Number(rental.remainingAmount || 0);
        const paid = Number(rental.paidAmount || 0);
        const pendingCount = Number(rental.pendingCount || 0);
        const rejectedCount = Number(rental.rejectedCount || 0);
        const cancelled = String(rental.status || "").toLowerCase() === "cancelled";
        const payLink =
            `customer-payment.html?rentalId=${encodeURIComponent(rental.rentalId)}`;

        if (cancelled) {
            return `
                <div class="payment-actions">
                    <p class="payment-balance">Booking closed<strong>—</strong></p>
                    <span class="pay-button settled">Cancelled</span>
                    <p class="pay-hint">This rental was cancelled.</p>
                </div>
            `;
        }

        if (remaining <= 0.009) {
            return `
                <div class="payment-actions">
                    <p class="payment-balance">Balance<strong>₹0.00</strong></p>
                    <span class="pay-button settled">Fully Paid</span>
                    <p class="pay-hint">Nothing left to pay for this rental.</p>
                </div>
            `;
        }

        if (pendingCount > 0) {
            return `
                <div class="payment-actions">
                    <p class="payment-balance">Amount due<strong>${formatCurrency(remaining)}</strong></p>
                    <span class="pay-button waiting" aria-disabled="true">Waiting for Approval</span>
                    <p class="pay-hint waiting">Your payment has been submitted and is awaiting admin verification.</p>
                </div>
            `;
        }

        const label = paid > 0
            ? "Pay Remaining"
            : rejectedCount > 0
                ? "Retry Payment"
                : "Pay Now";

        const hint = paid > 0
            ? "Split the remaining balance between Card, UPI and Cash."
            : rejectedCount > 0
                ? "Your earlier payment was rejected. Submit a new payment."
                : "Split between Card, UPI and Cash.";

        return `
            <div class="payment-actions">
                <p class="payment-balance">Amount due<strong>${formatCurrency(remaining)}</strong></p>
                <a class="pay-button" href="${payLink}">${label}</a>
                <p class="pay-hint">${hint}</p>
            </div>
        `;
    }

    function renderCard(rental) {
        const card = document.createElement("article");
        card.className = "payment-rental-card";

        const paymentStatus = rental.paymentStatus || "Pending";
        const breakdown = rental.paymentBreakdown || "No payments recorded";

        card.innerHTML = `
            <div class="payment-media">
                ${imageMarkup(rental)}
            </div>

            <div class="payment-info">
                <div class="payment-headline">
                    <h3 class="payment-title">${escapeHtml(rental.vehicleName || "Vehicle")}</h3>
                    <span class="badge ${escapeHtml(badgeClass(paymentStatus))}">${escapeHtml(paymentStatus)}</span>
                </div>

                <p class="payment-ref">
                    Booking #MTR-${escapeHtml(String(rental.rentalId).padStart(4, "0"))}
                    <span class="dot">•</span>
                    ${escapeHtml(formatDateRange(rental.rentalDate, rental.returnDate))}
                    <span class="dot">•</span>
                    ${escapeHtml(durationOf(rental))}
                </p>

                <dl class="payment-figures">
                    <div class="figure">
                        <dt>Rental Total</dt>
                        <dd>${formatCurrency(rental.totalAmount)}</dd>
                    </div>
                    <div class="figure">
                        <dt>Paid</dt>
                        <dd>${formatCurrency(rental.paidAmount)}</dd>
                    </div>
                    <div class="figure">
                        <dt>Pending</dt>
                        <dd>${formatCurrency(rental.pendingAmount)}</dd>
                    </div>
                </dl>

                <p class="payment-breakdown">${escapeHtml(breakdown)}</p>
            </div>

            ${actionMarkup(rental)}
        `;

        const image = card.querySelector(".payment-media img");

        if (image) {
            image.addEventListener("error", function () {
                image.outerHTML =
                    '<div class="payment-media-fallback">Photo unavailable</div>';
            }, { once: true });
        }

        return card;
    }

    function renderCards() {
        const filtered = rentals.filter(function (rental) {
            return activeFilter === "all"
                || badgeClass(rental.paymentStatus) === activeFilter;
        });

        if (filtered.length === 0) {
            const empty = document.createElement("div");
            empty.className = "payment-empty";

            if (rentals.length === 0) {
                empty.innerHTML = `
                    <strong>No rentals yet</strong>
                    <span>Book a vehicle to see payment records here.</span>
                    <a class="pay-button" href="browse-vehicles.html">Browse Vehicles</a>
                `;
            } else {
                empty.innerHTML = `
                    <strong>No ${escapeHtml(activeFilter)} payments</strong>
                    <span>Try another filter to see your other rentals.</span>
                `;
            }

            paymentCards.replaceChildren(empty);
            return;
        }

        paymentCards.replaceChildren(...filtered.map(renderCard));
    }

    /* =====================================================
       DATA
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

    async function loadData() {
        const [rentalsResponse, summaryResponse] = await Promise.all([
            fetch("/api/customer/rentals", {
                credentials: "include",
                cache: "no-store",
                headers: { "Accept": "application/json" }
            }),
            fetch("/api/customer/payments/summary", {
                credentials: "include",
                cache: "no-store",
                headers: { "Accept": "application/json" }
            })
        ]);

        if (!rentalsResponse.ok) {
            throw new Error(
                await rentalsResponse.text() || "Unable to load your rentals."
            );
        }

        const rentalData = await rentalsResponse.json();

        if (!Array.isArray(rentalData)) {
            throw new Error("The rental service returned an invalid response.");
        }

        rentals = rentalData;

        if (summaryResponse.ok) {
            renderSummary(await summaryResponse.json());
        } else {
            renderLocalSummary();
        }
    }

    /* =====================================================
       FILTERS
       ===================================================== */

    filterChips.forEach(function (chip) {
        chip.addEventListener("click", function () {
            activeFilter = chip.dataset.filter;

            filterChips.forEach(function (item) {
                const isActive = item === chip;
                item.classList.toggle("active", isActive);
                item.setAttribute("aria-pressed", String(isActive));
            });

            renderCards();
        });
    });

    /* =====================================================
       NAVIGATION
       ===================================================== */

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
            await loadData();
            renderCards();
        } catch (error) {
            console.error("Customer payments error:", error);
            showError(
                error.message || "Unable to load your payments. Please try again."
            );
            paymentCards.innerHTML =
                '<div class="payment-empty"><strong>Payments unavailable</strong>'
                + '<span>Please refresh and try again.</span></div>';
        }
    }

    initialize();
});
