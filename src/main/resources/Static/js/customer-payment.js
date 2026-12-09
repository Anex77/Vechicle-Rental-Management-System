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

    const summaryImageWrap = document.getElementById("summaryImageWrap");
    const summaryVehicleName = document.getElementById("summaryVehicleName");
    const summaryRentalPeriod = document.getElementById("summaryRentalPeriod");
    const summaryRentalRef = document.getElementById("summaryRentalRef");
    const summaryRegistration = document.getElementById("summaryRegistration");
    const summaryDuration = document.getElementById("summaryDuration");
    const summaryTotalAmount = document.getElementById("summaryTotalAmount");
    const summaryRemaining = document.getElementById("summaryRemaining");

    const existingPayments = document.getElementById("existingPayments");
    const existingPaymentList = document.getElementById("existingPaymentList");
    const existingPaymentNote = document.getElementById("existingPaymentNote");

    const methodRows = Array.from(document.querySelectorAll(".method-row"));
    const cardInput = document.getElementById("cardAmount");
    const upiInput = document.getElementById("upiAmount");
    const cashInput = document.getElementById("cashAmount");

    const totalStrip = document.getElementById("totalStrip");
    const allocatedGrade = document.getElementById("allocatedGrade");
    const remainingGrade = document.getElementById("remainingGrade");
    const allocationStatus = document.getElementById("allocationStatus");
    const statusIcon = document.getElementById("statusIcon");
    const statusText = document.getElementById("statusText");

    const proceedButton = document.getElementById("proceedButton");
    const proceedButtonText = document.getElementById("proceedButtonText");
    const pageAlert = document.getElementById("pageAlert");

    const toast = document.getElementById("toast");
    const toastMessage = document.getElementById("toastMessage");

    const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    let rental = null;
    let submitting = false;
    let toastTimer = null;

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

    function round2(value) {
        return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
    }

    function showToast(message) {
        toastMessage.textContent = message;
        toast.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () {
            toast.classList.remove("show");
        }, 3000);
    }

    function showAlert(message) {
        pageAlert.textContent = message;
        pageAlert.hidden = !message;
    }

    function toDate(value) {
        return value ? new Date(`${value}T00:00:00`) : null;
    }

    function formatPeriod(start, end) {
        const startDate = toDate(start);
        const endDate = toDate(end);

        if (!startDate || !endDate
                || Number.isNaN(startDate.getTime())
                || Number.isNaN(endDate.getTime())) {
            return "Rental period unavailable";
        }

        const days = Math.round((endDate - startDate) / 86400000);

        return `${MONTHS[startDate.getMonth()]} ${startDate.getDate()}`
            + ` – ${MONTHS[endDate.getMonth()]} ${endDate.getDate()}, `
            + `${endDate.getFullYear()}`
            + ` (${days} ${days === 1 ? "day" : "days"})`;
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

    function amountOf(input) {
        const raw = String(input.value ?? "").trim();

        if (raw === "") {
            return 0;
        }

        const value = Number(raw);

        return Number.isFinite(value) ? value : NaN;
    }

    /* =====================================================
       SESSION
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

    /* =====================================================
       LOAD RENTAL
       ===================================================== */

    function getRentalId() {
        const params = new URLSearchParams(window.location.search);
        const id = Number(params.get("rentalId"));

        return Number.isInteger(id) && id > 0 ? id : null;
    }

    async function loadRental(rentalId) {
        const response = await fetch(
            `/api/customer/rentals/${encodeURIComponent(rentalId)}/payment`,
            {
                credentials: "include",
                cache: "no-store",
                headers: { "Accept": "application/json" }
            }
        );

        if (!response.ok) {
            const text = await response.text();
            throw new Error(text || "Unable to load this rental.");
        }

        rental = await response.json();
    }

    /* =====================================================
       RENDER SUMMARY
       ===================================================== */

    function renderSummary() {
        const imagePath = normalizeImagePath(rental.imagePath);

        summaryImageWrap.innerHTML = imagePath
            ? `<img src="${escapeHtml(imagePath)}" alt="${escapeHtml(rental.vehicleName || "Vehicle")}">`
            : '<div class="summary-image-placeholder">Photo unavailable</div>';

        if (imagePath) {
            const image = summaryImageWrap.querySelector("img");
            image.addEventListener("error", function () {
                summaryImageWrap.innerHTML =
                    '<div class="summary-image-placeholder">Photo unavailable</div>';
            }, { once: true });
        }

        summaryVehicleName.textContent = rental.vehicleName || "Vehicle";
        summaryRentalPeriod.textContent = formatPeriod(rental.rentalDate, rental.returnDate);
        summaryRentalRef.textContent = `Booking #MTR-${String(rental.rentalId).padStart(4, "0")}`;
        summaryRegistration.textContent = rental.registrationNumber || "Registration unavailable";

        const start = toDate(rental.rentalDate);
        const end = toDate(rental.returnDate);
        const days = start && end && !Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime())
            ? Math.round((end - start) / 86400000)
            : null;

        summaryDuration.textContent = days === null
            ? "Duration: —"
            : `Duration: ${days} ${days === 1 ? "day" : "days"}`;

        summaryTotalAmount.textContent = formatCurrency(rental.totalAmount);
        summaryRemaining.textContent =
            `Remaining ${formatCurrency(rental.remainingAmount)}`;

        renderExistingPayments();

        const awaitingApproval = Number(rental.pendingCount || 0) > 0;

        [cardInput, upiInput, cashInput].forEach(function (input) {
            if (input) {
                input.disabled = awaitingApproval;
            }
        });
    }

    function renderExistingPayments() {
        const payments = Array.isArray(rental.payments) ? rental.payments : [];

        if (payments.length === 0) {
            existingPayments.hidden = true;
            return;
        }

        existingPayments.hidden = false;

        existingPaymentList.innerHTML = payments.map(function (payment) {
            const status = String(payment.status || "Pending");
            const statusClass = status.trim().toLowerCase().replace(/\s+/g, "-");

            return `
                <li>
                    <span class="tx-method">
                        ${escapeHtml(payment.method || "Payment")}
                        · ${formatCurrency(payment.amount)}
                    </span>
                    <span class="tx-status ${escapeHtml(statusClass)}">
                        ${escapeHtml(status)}
                    </span>
                </li>
            `;
        }).join("");

        if (rental.pendingCount > 0) {
            existingPaymentNote.textContent =
                "Your payment has been submitted and is awaiting admin verification.";
        } else if (rental.paidCount > 0 && Number(rental.remainingAmount) > 0) {
            existingPaymentNote.textContent =
                "Approved payments reduce the amount due. Allocate the remaining balance below.";
        } else {
            existingPaymentNote.textContent = "";
        }
    }

    /* =====================================================
       VALIDATION
       ===================================================== */

    function selectedMethod() {
        const checked = document.querySelector(".method-radio-input:checked");
        return checked ? checked.value : null;
    }

    function recalculate() {
        if (!rental) {
            return;
        }

        const target = round2(Number(rental.remainingAmount) || 0);
        const awaitingApproval = Number(rental.pendingCount || 0) > 0;

        const card = amountOf(cardInput);
        const upi = amountOf(upiInput);
        const cash = amountOf(cashInput);

        const values = [card, upi, cash];
        const hasInvalid = values.some(function (value) {
            return Number.isNaN(value);
        });
        const hasNegative = values.some(function (value) {
            return !Number.isNaN(value) && value < 0;
        });

        const safeValues = values.map(function (value) {
            return Number.isNaN(value) ? 0 : value;
        });

        const allocated = round2(safeValues.reduce(function (sum, value) {
            return sum + value;
        }, 0));

        const remaining = round2(target - allocated);

        allocatedGrade.textContent = formatCurrency(allocated);

        totalStrip.classList.remove("valid", "invalid");
        statusIcon.textContent = "!";

        let valid = false;

        if (awaitingApproval) {

            remainingGrade.textContent = `Remaining ${formatCurrency(target)}`;
            statusText.textContent =
                "Your payment has been submitted and is awaiting admin verification.";
            statusIcon.textContent = "⏳";

        } else if (target <= 0) {

            remainingGrade.textContent = "Remaining ₹0.00";
            statusText.textContent = "This rental is already fully paid.";
            totalStrip.classList.add("valid");
            statusIcon.textContent = "✓";

        } else if (hasInvalid) {

            remainingGrade.textContent = `Remaining ${formatCurrency(target)}`;
            statusText.textContent = "Enter a valid amount for each payment method.";
            totalStrip.classList.add("invalid");
            statusIcon.textContent = "✕";

        } else if (hasNegative) {

            remainingGrade.textContent = `Remaining ${formatCurrency(target)}`;
            statusText.textContent = "Payment amounts cannot be negative.";
            totalStrip.classList.add("invalid");
            statusIcon.textContent = "✕";

        } else if (allocated <= 0) {

            remainingGrade.textContent = `Remaining ${formatCurrency(target)}`;
            statusText.textContent = "Allocate an amount to continue.";
            statusIcon.textContent = "!";

        } else if (remaining < -0.004) {

            remainingGrade.textContent = `Over by ${formatCurrency(Math.abs(remaining))}`;
            statusText.textContent = "Allocated amount exceeds the remaining balance.";
            totalStrip.classList.add("invalid");
            statusIcon.textContent = "✕";

        } else {

            remainingGrade.textContent = remaining > 0.004
                ? `Remaining ${formatCurrency(remaining)}`
                : "Remaining ₹0.00";
            statusText.textContent = remaining > 0.004
                ? `Payment split successfully! ${formatCurrency(remaining)} stays outstanding after approval.`
                : "Payment split successfully!";
            totalStrip.classList.add("valid");
            statusIcon.textContent = "✓";
            valid = true;

        }

        const rentalPayable = rental.canPay !== false && !awaitingApproval;

        proceedButton.disabled = !valid || submitting || !rentalPayable;

        if (submitting) {
            proceedButtonText.textContent = "Submitting payment…";
        } else if (awaitingApproval) {
            proceedButtonText.textContent = "Waiting for Approval";
        } else if (!rentalPayable) {
            proceedButtonText.textContent = "Payment not available";
        } else {
            proceedButtonText.textContent = "Proceed to Pay";
        }

        return valid;
    }

    /* =====================================================
       METHOD SELECTION
       ===================================================== */

    function markSelected(row) {
        methodRows.forEach(function (item) {
            item.classList.toggle("selected", item === row);
        });
    }

    methodRows.forEach(function (row) {
        const input = row.querySelector(".method-radio-input");
        const amountInput = row.querySelector("input[type='number']");

        input.addEventListener("change", function () {
            markSelected(row);
            amountInput.focus();
        });

        amountInput.addEventListener("focus", function () {
            input.checked = true;
            markSelected(row);
        });

        amountInput.addEventListener("input", function () {
            input.checked = true;
            markSelected(row);
            recalculate();
        });
    });

    [cardInput, upiInput, cashInput].forEach(function (input) {
        input.addEventListener("input", recalculate);
        input.addEventListener("blur", recalculate);
    });

    /* =====================================================
       SUBMIT
       ===================================================== */

    async function submitPayment() {
        if (submitting || !rental) {
            return;
        }

        if (!recalculate()) {
            return;
        }

        submitting = true;
        showAlert("");
        proceedButton.disabled = true;
        proceedButtonText.textContent = "Submitting payment…";

        try {
            const response = await fetch(
                `/api/customer/rentals/${encodeURIComponent(rental.rentalId)}/payment`,
                {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                        "Accept": "application/json"
                    },
                    body: JSON.stringify({
                        cardAmount: amountOf(cardInput) || 0,
                        upiAmount: amountOf(upiInput) || 0,
                        cashAmount: amountOf(cashInput) || 0
                    })
                }
            );

            const responseText = await response.text();

            if (!response.ok) {
                throw new Error(responseText || "Unable to submit your payment.");
            }

            [cardInput, upiInput, cashInput].forEach(function (input) {
                input.disabled = true;
            });

            methodRows.forEach(function (row) {
                row.querySelector(".method-radio-input").disabled = true;
            });

            proceedButtonText.textContent = "Waiting for administrator approval…";

            showToast(responseText || "Payment submitted successfully.");
            showAlert("");

            statusText.textContent = "Payment submitted — awaiting administrator approval.";
            totalStrip.classList.add("valid");
            statusIcon.textContent = "✓";

            setTimeout(function () {
                window.location.href = "customer-payments.html";
            }, 2200);

        } catch (error) {

            console.error("Payment submission error:", error);
            submitting = false;
            showAlert(error.message || "Unable to submit your payment.");
            recalculate();

        }
    }

    proceedButton.addEventListener("click", submitPayment);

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

        const rentalId = getRentalId();

        if (!rentalId) {
            showAlert("No rental was selected. Open the payments page and choose a rental to pay.");
            proceedButton.disabled = true;
            proceedButtonText.textContent = "No rental selected";
            return;
        }

        try {
            await loadRental(rentalId);
        } catch (error) {
            console.error("Payment page error:", error);
            showAlert(error.message || "Unable to load this rental.");
            proceedButton.disabled = true;
            proceedButtonText.textContent = "Payment unavailable";
            return;
        }

        document.title = `Pay for ${rental.vehicleName || "Rental"} | MOTORA Vehicles`;

        renderSummary();
        recalculate();
    }

    initialize();
});
