// ============================================================
// PAYMENT MANAGEMENT
// ============================================================

let payments = [];

let rentals = [];

let editingPaymentId = null;


let rentalPaymentSummary = {

    rentalTotal: 0,

    allocatedAmount: 0,

    remainingAmount: 0

};


// ============================================================
// DOM ELEMENTS
// ============================================================

const paymentModal =
    document.getElementById("paymentModal");

const paymentForm =
    document.getElementById("paymentForm");

const modalTitle =
    document.getElementById("modalTitle");

const closePaymentModal =
    document.getElementById("closePaymentModal");

const cancelPaymentBtn =
    document.getElementById("cancelPaymentBtn");

const addPaymentBtn =
    document.getElementById("addPaymentBtn");

const refreshPaymentsBtn =
    document.getElementById("refreshPaymentsBtn");

const rentalSelect =
    document.getElementById("rentalSelect");

const rentalTotalDisplay =
    document.getElementById("rentalTotalDisplay");

const paymentAmount =
    document.getElementById("paymentAmount");

const paymentDate =
    document.getElementById("paymentDate");

const paymentMethod =
    document.getElementById("paymentMethod");

const paymentStatus =
    document.getElementById("paymentStatus");

const splitPaymentDate =
    document.getElementById("splitPaymentDate");

const splitPaymentStatus =
    document.getElementById("splitPaymentStatus");

const paymentsTableBody =
    document.getElementById("paymentsTableBody");

const tableMessage =
    document.getElementById("tableMessage");

const paymentSearch =
    document.getElementById("payment-search");

const singlePaymentSection =
    document.getElementById("singlePaymentSection");

const splitPaymentSection =
    document.getElementById("splitPaymentSection");

const paymentModeSection =
    document.getElementById("paymentModeSection");

const splitRows =
    document.getElementById("splitRows");

const addSplitRowBtn =
    document.getElementById("addSplitRowBtn");

const splitRentalTotal =
    document.getElementById("splitRentalTotal");

const splitAlreadyPaid =
    document.getElementById("splitAlreadyPaid");

const splitRemainingAmount =
    document.getElementById("splitRemainingAmount");

const splitEnteredTotal =
    document.getElementById("splitEnteredTotal");

const splitBalanceAfter =
    document.getElementById("splitBalanceAfter");

const totalPayments =
    document.getElementById("totalPayments");

const paidPayments =
    document.getElementById("paidPayments");

const pendingPayments =
    document.getElementById("pendingPayments");

const totalCollected =
    document.getElementById("totalCollected");

const savePaymentText =
    document.getElementById("savePaymentText");

const singleRentalTotal =
    document.getElementById("singleRentalTotal");

const singleAlreadyPaid =
    document.getElementById("singleAlreadyPaid");

const singleRemainingAmount =
    document.getElementById("singleRemainingAmount");


// ============================================================
// INITIALIZE
// ============================================================

document.addEventListener(
    "DOMContentLoaded",
    async function () {

        setToday();

        setSplitToday();

        setupEvents();

        await loadPayments();

    }
);


// ============================================================
// EVENTS
// ============================================================

function setupEvents() {


    addPaymentBtn.addEventListener(
        "click",
        openAddPaymentModal
    );


    refreshPaymentsBtn.addEventListener(
        "click",
        loadPayments
    );


    closePaymentModal.addEventListener(
        "click",
        closeModal
    );


    cancelPaymentBtn.addEventListener(
        "click",
        closeModal
    );


    paymentModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target === paymentModal
            ) {

                closeModal();

            }

        }
    );


    paymentForm.addEventListener(
        "submit",
        savePayment
    );


    rentalSelect.addEventListener(
        "change",
        updateRentalBalance
    );


    paymentAmount.addEventListener(
        "input",
        validateSingleAmount
    );


    addSplitRowBtn.addEventListener(
        "click",
        addSplitRow
    );


    paymentSearch.addEventListener(
        "input",
        handleSearch
    );


    document
        .querySelectorAll(
            'input[name="paymentMode"]'
        )
        .forEach(
            function (radio) {

                radio.addEventListener(
                    "change",
                    changePaymentMode
                );

            }
        );

}


// ============================================================
// LOAD PAYMENTS
// ============================================================

async function loadPayments() {

    try {

        tableMessage.textContent =
            "Loading payments...";


        const response =
            await fetch(
                "/api/payments/all"
            );


        if (!response.ok) {

            throw new Error(
                "Unable to load payments."
            );

        }


        payments =
            await response.json();


        renderPayments(
            payments
        );


        updateSummary(
            payments
        );


        await loadRentals();


    } catch (error) {

        console.error(
            "Error loading payments:",
            error
        );


        paymentsTableBody.innerHTML =
            "";


        tableMessage.textContent =
            "Unable to load payment records.";

    }

}


// ============================================================
// LOAD ONLY RENTALS WITH OUTSTANDING BALANCE
// ============================================================

async function loadRentals() {

    try {

        const response =
            await fetch(
                "/api/rentals/all"
            );


        if (!response.ok) {

            throw new Error(
                "Unable to load rentals."
            );

        }


        const allRentals =
            await response.json();


        /*
         * Check every rental's actual payment
         * balance from the backend.
         *
         * Only rentals with money still owed
         * are offered for a NEW payment.
         */

        const balanceChecks =
            await Promise.all(

                allRentals.map(
                    async function (rental) {

                        try {

                            const balanceResponse =
                                await fetch(
                                    `/api/payments/rental/${rental.rentalId}/remaining`
                                );


                            if (
                                !balanceResponse.ok
                            ) {

                                return null;

                            }


                            const balance =
                                await balanceResponse.json();


                            return {

                                rental:
                                    rental,

                                remaining:
                                    Number(
                                        balance.remainingAmount || 0
                                    )

                            };

                        } catch (error) {

                            console.error(
                                `Balance check failed for rental #${rental.rentalId}:`,
                                error
                            );


                            return null;

                        }

                    }
                )

            );


        rentals =
            balanceChecks
                .filter(
                    function (item) {

                        return (
                            item !== null &&
                            item.remaining > 0.01
                        );

                    }
                )
                .map(
                    function (item) {

                        return item.rental;

                    }
                );


        populateRentalDropdown();


    } catch (error) {

        console.error(
            "Error loading rentals:",
            error
        );

    }

}


// ============================================================
// POPULATE RENTAL DROPDOWN
// ============================================================

function populateRentalDropdown() {

    rentalSelect.innerHTML =
        `
            <option value="">
                Select rental
            </option>
        `;


    if (
        rentals.length === 0
    ) {

        const option =
            document.createElement(
                "option"
            );


        option.value =
            "";


        option.disabled =
            true;


        option.textContent =
            "No outstanding rental payments";


        rentalSelect.appendChild(
            option
        );


        return;

    }


    rentals.forEach(
        function (rental) {

            addRentalOption(
                rental
            );

        }
    );

}


// ============================================================
// ADD RENTAL OPTION
// ============================================================

function addRentalOption(
    rental
) {

    const option =
        document.createElement(
            "option"
        );


    option.value =
        rental.rentalId;


    option.textContent =
        `Rental #${rental.rentalId} — `
        + `${rental.customerName} — `
        + `${rental.vehicleName}`;


    rentalSelect.appendChild(
        option
    );

}


// ============================================================
// OPEN ADD MODAL
// ============================================================

async function openAddPaymentModal() {

    /*
     * Always refresh the rental list when opening
     * the modal so newly created rentals appear
     * immediately and fully paid rentals disappear.
     */

    await loadRentals();


    editingPaymentId =
        null;


    modalTitle.textContent =
        "Record Payment";


    savePaymentText.textContent =
        "Save Payment";


    paymentForm.reset();


    setToday();

    setSplitToday();


    paymentStatus.value =
        "Paid";


    splitPaymentStatus.value =
        "Paid";


    paymentModeSection.style.display =
        "block";


    document
        .querySelector(
            'input[name="paymentMode"][value="single"]'
        )
        .checked = true;


    singlePaymentSection.style.display =
        "block";


    splitPaymentSection.classList.remove(
        "active"
    );


    resetSplitRows();

    resetSingleBalance();


    paymentModal.classList.add(
        "active"
    );

}


// ============================================================
// OPEN EDIT MODAL
// ============================================================

async function openEditPaymentModal(
    paymentId
) {

    const payment =
        payments.find(
            function (item) {

                return Number(
                    item.paymentId
                ) === Number(
                    paymentId
                );

            }
        );


    if (!payment) {

        alert(
            "Payment record not found."
        );

        return;

    }


    editingPaymentId =
        payment.paymentId;


    modalTitle.textContent =
        "Edit Payment";


    savePaymentText.textContent =
        "Update Payment";


    paymentForm.reset();


    /*
     * Rebuild rental dropdown, then add the
     * current rental even if it is already fully paid.
     */

    await loadRentals();


    populateCurrentRentalForEdit(
        payment
    );


    paymentAmount.value =
        Number(
            payment.amount
        ).toFixed(2);


    paymentDate.value =
        payment.paymentDate || "";


    paymentMethod.value =
        payment.paymentMethod || "";


    paymentStatus.value =
        payment.paymentStatus || "Paid";


    paymentModeSection.style.display =
        "none";


    singlePaymentSection.style.display =
        "block";


    splitPaymentSection.classList.remove(
        "active"
    );


    paymentModal.classList.add(
        "active"
    );


    await updateRentalBalance();

}


// ============================================================
// CURRENT RENTAL FOR EDIT
// ============================================================

function populateCurrentRentalForEdit(
    payment
) {

    const currentExists =
        rentals.some(
            function (rental) {

                return Number(
                    rental.rentalId
                ) === Number(
                    payment.rentalId
                );

            }
        );


    if (
        !currentExists
    ) {

        const option =
            document.createElement(
                "option"
            );


        option.value =
            payment.rentalId;


        option.textContent =
            `Rental #${payment.rentalId} — `
            + `${payment.customerName} — `
            + `${payment.vehicleName}`;


        rentalSelect.appendChild(
            option
        );

    }


    rentalSelect.value =
        String(
            payment.rentalId
        );

}


// ============================================================
// CLOSE MODAL
// ============================================================

function closeModal() {

    paymentModal.classList.remove(
        "active"
    );


    editingPaymentId =
        null;


    paymentForm.reset();


    resetSplitRows();


    resetSingleBalance();

}


// ============================================================
// CHANGE PAYMENT MODE
// ============================================================

function changePaymentMode(
    event
) {

    const mode =
        event.target.value;


    if (
        mode === "split"
    ) {

        singlePaymentSection.style.display =
            "none";


        splitPaymentSection.classList.add(
            "active"
        );


        /*
         * Always create a completely fresh
         * split-payment form.
         */

        resetSplitRows();

        addSplitRow();


        setSplitToday();

        splitPaymentStatus.value =
            "Paid";


        updateSplitDisplay();

    } else {

        singlePaymentSection.style.display =
            "block";


        splitPaymentSection.classList.remove(
            "active"
        );


        /*
         * Keep current single payment balance
         * visible when switching back.
         */

        updateSingleBalanceUI();

    }

}


// ============================================================
// RENTAL BALANCE
// ============================================================

async function updateRentalBalance() {

    const rentalId =
        Number(
            rentalSelect.value
        );


    if (!rentalId) {

        rentalPaymentSummary = {

            rentalTotal: 0,

            allocatedAmount: 0,

            remainingAmount: 0

        };


        rentalTotalDisplay.value =
            "₹0.00";


        resetSingleBalance();


        updateSplitDisplay();


        return;

    }


    try {

        const response =
            await fetch(
                `/api/payments/rental/${rentalId}/remaining`
            );


        if (!response.ok) {

            throw new Error(
                "Unable to load rental balance."
            );

        }


        rentalPaymentSummary =
            await response.json();


        /*
         * During editing, add the current Paid
         * payment back to the available balance.
         *
         * Otherwise the user could not keep
         * the same amount while editing.
         */

        if (
            editingPaymentId !== null
        ) {

            const currentPayment =
                payments.find(
                    function (payment) {

                        return Number(
                            payment.paymentId
                        ) === Number(
                            editingPaymentId
                        );

                    }
                );


            if (
                currentPayment &&
                currentPayment.paymentStatus ===
                    "Paid"
            ) {

                rentalPaymentSummary.remainingAmount +=
                    Number(
                        currentPayment.amount || 0
                    );

            }

        }


        rentalTotalDisplay.value =
            formatCurrency(
                rentalPaymentSummary.rentalTotal
            );


        updateSingleBalanceUI();


        updateSplitDisplay();


        validateSingleAmount();


    } catch (error) {

        console.error(
            "Error loading rental balance:",
            error
        );


        rentalTotalDisplay.value =
            "₹0.00";


        resetSingleBalance();


        alert(
            "Unable to load rental payment balance."
        );

    }

}


// ============================================================
// SINGLE PAYMENT BALANCE
// ============================================================

function updateSingleBalanceUI() {

    const rentalTotal =
        Number(
            rentalPaymentSummary.rentalTotal || 0
        );


    const alreadyPaid =
        Number(
            rentalPaymentSummary.allocatedAmount || 0
        );


    const remaining =
        Number(
            rentalPaymentSummary.remainingAmount || 0
        );


    singleRentalTotal.textContent =
        formatCurrency(
            rentalTotal
        );


    singleAlreadyPaid.textContent =
        formatCurrency(
            alreadyPaid
        );


    singleRemainingAmount.textContent =
        formatCurrency(
            remaining
        );


    singleRemainingAmount.classList.remove(
        "single-balance-positive",
        "single-balance-complete"
    );


    if (
        remaining <= 0.01
    ) {

        singleRemainingAmount.classList.add(
            "single-balance-complete"
        );

    } else {

        singleRemainingAmount.classList.add(
            "single-balance-positive"
        );

    }

}


// ============================================================
// RESET SINGLE BALANCE
// ============================================================

function resetSingleBalance() {

    singleRentalTotal.textContent =
        "₹0.00";


    singleAlreadyPaid.textContent =
        "₹0.00";


    singleRemainingAmount.textContent =
        "₹0.00";


    singleRemainingAmount.className =
        "single-balance-positive";

}


// ============================================================
// SINGLE AMOUNT VALIDATION
// ============================================================

function validateSingleAmount() {

    const amount =
        Number(
            paymentAmount.value || 0
        );


    const remaining =
        Number(
            rentalPaymentSummary.remainingAmount || 0
        );


    if (
        amount >
        remaining + 0.01
    ) {

        paymentAmount.setCustomValidity(
            `Maximum allowed amount is ₹${remaining.toFixed(2)}`
        );

    } else {

        paymentAmount.setCustomValidity(
            ""
        );

    }

}


// ============================================================
// RESET SPLIT ROWS
// ============================================================

function resetSplitRows() {

    splitRows.innerHTML =
        "";

}


// ============================================================
// ADD SPLIT ROW
// ============================================================

function addSplitRow() {

    if (
        splitRows.children.length >= 3
    ) {

        alert(
            "A maximum of 3 payment methods can be used: Cash, Card and UPI."
        );

        return;

    }


    const row =
        document.createElement(
            "div"
        );


    row.className =
        "split-payment-row";


    row.innerHTML =
        `
            <select
                class="split-method"
                autocomplete="off"
            >

                <option value="Cash">
                    Cash
                </option>

                <option value="Card">
                    Card
                </option>

                <option value="UPI">
                    UPI
                </option>

            </select>


            <input
                type="number"
                class="split-amount"
                min="0.01"
                step="0.01"
                placeholder="Amount"
                value=""
                autocomplete="off"
            >


            <button
                type="button"
                class="remove-split-payment"
                title="Remove payment"
            >
                ×
            </button>
        `;


    row.querySelector(
        ".split-amount"
    ).addEventListener(
        "input",
        updateSplitDisplay
    );


    row.querySelector(
        ".split-method"
    ).addEventListener(
        "change",
        function () {

            updateSplitMethodOptions();

        }
    );


    row.querySelector(
        ".remove-split-payment"
    ).addEventListener(
        "click",
        function () {

            if (
                splitRows.children.length <= 1
            ) {

                alert(
                    "At least one payment method is required."
                );

                return;

            }


            row.remove();


            updateSplitMethodOptions();


            updateSplitDisplay();

        }
    );


    splitRows.appendChild(
        row
    );


    updateSplitMethodOptions();

}


// ============================================================
// UNIQUE METHODS
// ============================================================

function updateSplitMethodOptions() {

    const selects =
        Array.from(
            document.querySelectorAll(
                ".split-method"
            )
        );


    const selectedMethods =
        selects.map(
            function (select) {

                return select.value;

            }
        );


    selects.forEach(
        function (select) {

            const current =
                select.value;


            Array.from(
                select.options
            ).forEach(
                function (option) {

                    option.disabled =
                        selectedMethods.includes(
                            option.value
                        )
                        &&
                        option.value !==
                        current;

                }
            );

        }
    );

}


// ============================================================
// GET SPLIT TOTAL
// ============================================================

function getSplitTotal() {

    let total =
        0;


    document
        .querySelectorAll(
            ".split-amount"
        )
        .forEach(
            function (input) {

                total +=
                    Number(
                        input.value || 0
                    );

            }
        );


    return total;

}


// ============================================================
// UPDATE SPLIT DISPLAY
// ============================================================

function updateSplitDisplay() {

    if (
        !splitPaymentSection.classList.contains(
            "active"
        )
    ) {

        return;

    }


    const rentalTotal =
        Number(
            rentalPaymentSummary.rentalTotal || 0
        );


    const alreadyPaid =
        Number(
            rentalPaymentSummary.allocatedAmount || 0
        );


    const remaining =
        Number(
            rentalPaymentSummary.remainingAmount || 0
        );


    const entered =
        getSplitTotal();


    const balanceAfter =
        remaining -
        entered;


    splitRentalTotal.textContent =
        formatCurrency(
            rentalTotal
        );


    splitAlreadyPaid.textContent =
        formatCurrency(
            alreadyPaid
        );


    splitRemainingAmount.textContent =
        formatCurrency(
            remaining
        );


    splitEnteredTotal.textContent =
        formatCurrency(
            entered
        );


    splitBalanceAfter.classList.remove(
        "split-positive",
        "split-complete",
        "split-over"
    );


    if (
        entered >
        remaining + 0.01
    ) {

        splitBalanceAfter.textContent =
            `Over by ${formatCurrency(
                entered -
                remaining
            )}`;


        splitBalanceAfter.classList.add(
            "split-over"
        );

    } else if (
        entered === 0
    ) {

        splitBalanceAfter.textContent =
            formatCurrency(
                remaining
            );


        splitBalanceAfter.classList.add(
            "split-positive"
        );

    } else if (
        Math.abs(
            balanceAfter
        ) <= 0.01
    ) {

        splitBalanceAfter.textContent =
            "₹0.00";


        splitBalanceAfter.classList.add(
            "split-complete"
        );

    } else {

        splitBalanceAfter.textContent =
            formatCurrency(
                balanceAfter
            );


        splitBalanceAfter.classList.add(
            "split-positive"
        );

    }

}


// ============================================================
// SAVE PAYMENT
// ============================================================

async function savePayment(
    event
) {

    event.preventDefault();


    const mode =
        document.querySelector(
            'input[name="paymentMode"]:checked'
        )?.value ||
        "single";


    if (
        mode === "split" &&
        editingPaymentId === null
    ) {

        await saveSplitPayment();

        return;

    }


    await saveSinglePayment();

}


// ============================================================
// SAVE SINGLE PAYMENT
// ============================================================

async function saveSinglePayment() {

    const rentalId =
        Number(
            rentalSelect.value
        );


    const amount =
        Number(
            paymentAmount.value
        );


    const remaining =
        Number(
            rentalPaymentSummary.remainingAmount || 0
        );


    if (!rentalId) {

        alert(
            "Please select a rental."
        );

        return;

    }


    if (!paymentDate.value) {

        alert(
            "Please select a payment date."
        );

        return;

    }


    if (
        amount <= 0
    ) {

        alert(
            "Payment amount must be greater than zero."
        );

        return;

    }


    if (
        amount >
        remaining + 0.01
    ) {

        alert(
            `Payment cannot exceed the remaining balance of ${formatCurrency(remaining)}.`
        );

        return;

    }


    if (
        !["Cash", "Card", "UPI"].includes(
            paymentMethod.value
        )
    ) {

        alert(
            "Please select a valid payment method."
        );

        return;

    }


    if (
        !["Paid", "Pending"].includes(
            paymentStatus.value
        )
    ) {

        alert(
            "Please select a valid payment status."
        );

        return;

    }


    const payload = {

        rentalId:
            rentalId,

        paymentDate:
            paymentDate.value,

        amount:
            amount,

        paymentMethod:
            paymentMethod.value,

        paymentStatus:
            paymentStatus.value

    };


    const isEdit =
        editingPaymentId !== null;


    const url =
        isEdit
            ? `/api/payments/${editingPaymentId}`
            : "/api/payments";


    const method =
        isEdit
            ? "PUT"
            : "POST";


    try {

        savePaymentText.textContent =
            isEdit
                ? "Updating..."
                : "Saving...";


        const response =
            await fetch(
                url,
                {
                    method:
                        method,

                    headers: {

                        "Content-Type":
                            "application/json"

                    },

                    body:
                        JSON.stringify(
                            payload
                        )

                }
            );


        const message =
            await response.text();


        if (!response.ok) {

            throw new Error(
                message
            );

        }


        alert(
            message ||
            "Payment saved successfully."
        );


        closeModal();


        await loadPayments();


    } catch (error) {

        console.error(
            "Error saving payment:",
            error
        );


        alert(
            error.message ||
            "Unable to save payment."
        );

    } finally {

        savePaymentText.textContent =
            "Save Payment";

    }

}


// ============================================================
// SAVE SPLIT PAYMENT
// ============================================================

async function saveSplitPayment() {

    const rentalId =
        Number(
            rentalSelect.value
        );


    const date =
        splitPaymentDate.value;


    const status =
        splitPaymentStatus.value;


    const remaining =
        Number(
            rentalPaymentSummary.remainingAmount || 0
        );


    if (!rentalId) {

        alert(
            "Please select a rental."
        );

        return;

    }


    if (!date) {

        alert(
            "Please select a payment date."
        );

        return;

    }


    if (
        !["Paid", "Pending"].includes(
            status
        )
    ) {

        alert(
            "Please select a valid payment status."
        );

        return;

    }


    const rows =
        Array.from(
            document.querySelectorAll(
                ".split-payment-row"
            )
        );


    if (
        rows.length === 0
    ) {

        alert(
            "Add at least one payment method."
        );

        return;

    }


    const splitPayments =
        [];


    const usedMethods =
        new Set();


    let enteredTotal =
        0;


    for (
        const row of rows
    ) {

        const method =
            row.querySelector(
                ".split-method"
            ).value;


        const amount =
            Number(
                row.querySelector(
                    ".split-amount"
                ).value || 0
            );


        if (
            amount <= 0
        ) {

            alert(
                "Every split payment must have a valid amount."
            );

            return;

        }


        if (
            usedMethods.has(
                method
            )
        ) {

            alert(
                "Each payment method can only be used once."
            );

            return;

        }


        usedMethods.add(
            method
        );


        enteredTotal +=
            amount;


        splitPayments.push({

            rentalId:
                rentalId,

            paymentDate:
                date,

            amount:
                amount,

            paymentMethod:
                method,

            paymentStatus:
                status

        });

    }


    /*
     * A split payment may be partial.
     *
     * Example:
     *
     * Rental remaining = ₹4,200
     *
     * Cash = ₹500
     * Card = ₹500
     *
     * Entered = ₹1,000
     * Remaining = ₹3,200
     */

    if (
        enteredTotal >
        remaining + 0.01
    ) {

        alert(
            `The split payment exceeds the remaining balance of ${formatCurrency(remaining)}.`
        );

        return;

    }


    try {

        savePaymentText.textContent =
            "Saving...";


        const response =
            await fetch(
                "/api/payments/split",
                {
                    method:
                        "POST",

                    headers: {

                        "Content-Type":
                            "application/json"

                    },

                    body:
                        JSON.stringify(
                            splitPayments
                        )

                }
            );


        const message =
            await response.text();


        if (!response.ok) {

            throw new Error(
                message
            );

        }


        alert(
            message ||
            "Split payment added successfully."
        );


        closeModal();


        await loadPayments();


    } catch (error) {

        console.error(
            "Error saving split payment:",
            error
        );


        alert(
            error.message ||
            "Unable to save split payment."
        );

    } finally {

        savePaymentText.textContent =
            "Save Payment";

    }

}


// ============================================================
// DELETE PAYMENT
// ============================================================

async function deletePayment(
    paymentId
) {

    const payment =
        payments.find(
            function (item) {

                return Number(
                    item.paymentId
                ) === Number(
                    paymentId
                );

            }
        );


    if (!payment) {

        alert(
            "Payment record not found."
        );

        return;

    }


    const confirmed =
        confirm(
            `Delete payment #${payment.paymentId} of ${formatCurrency(payment.amount)}?`
        );


    if (!confirmed) {

        return;

    }


    try {

        const response =
            await fetch(
                `/api/payments/${paymentId}`,
                {
                    method:
                        "DELETE"

                }
            );


        const message =
            await response.text();


        if (!response.ok) {

            throw new Error(
                message
            );

        }


        alert(
            message ||
            "Payment deleted successfully."
        );


        await loadPayments();


    } catch (error) {

        console.error(
            "Error deleting payment:",
            error
        );


        alert(
            error.message ||
            "Unable to delete payment."
        );

    }

}


// ============================================================
// APPROVE / REJECT PENDING PAYMENT
// ============================================================

async function changePaymentApproval(
    paymentId,
    action
) {

    const payment =
        payments.find(
            function (item) {

                return Number(
                    item.paymentId
                ) === Number(
                    paymentId
                );

            }
        );


    const verb =
        action === "approve"
            ? "approve"
            : "reject";


    const confirmed =
        confirm(
            `Are you sure you want to ${verb} payment #${paymentId}`
            + (
                payment
                    ? ` of ${formatCurrency(payment.amount)} (${payment.paymentMethod})`
                    : ""
            )
            + "?"
        );


    if (!confirmed) {

        return;

    }


    try {

        const response =
            await fetch(
                `/api/payments/${paymentId}/${action}`,
                {
                    method:
                        "POST",

                    credentials:
                        "include"
                }
            );


        const message =
            await response.text();


        if (!response.ok) {

            throw new Error(
                message ||
                `Unable to ${verb} this payment.`
            );

        }


        alert(
            message ||
            `Payment ${action === "approve" ? "approved" : "rejected"} successfully.`
        );


        await loadPayments();


    } catch (error) {

        console.error(
            `Error trying to ${verb} payment:`,
            error
        );


        alert(
            error.message ||
            `Unable to ${verb} this payment.`
        );

    }

}


function approvePayment(
    paymentId
) {

    return changePaymentApproval(
        paymentId,
        "approve"
    );

}


function rejectPayment(
    paymentId
) {

    return changePaymentApproval(
        paymentId,
        "reject"
    );

}


// ============================================================
// SEARCH
// ============================================================

function handleSearch(
    event
) {

    const keyword =
        event.target.value
            .trim()
            .toLowerCase();


    if (
        keyword === ""
    ) {

        renderPayments(
            payments
        );

        return;

    }


    const filtered =
        payments.filter(
            function (payment) {

                const searchable =
                    [

                        payment.paymentId,

                        payment.rentalId,

                        payment.customerName,

                        payment.vehicleName,

                        payment.paymentDate,

                        payment.amount,

                        payment.paymentMethod,

                        payment.paymentStatus

                    ]
                    .join(" ")
                    .toLowerCase();


                return searchable.includes(
                    keyword
                );

            }
        );


    renderPayments(
        filtered
    );

}


// ============================================================
// RENDER TABLE
// ============================================================

function renderPayments(
    paymentList
) {

    paymentsTableBody.innerHTML =
        "";


    if (
        !paymentList ||
        paymentList.length === 0
    ) {

        tableMessage.textContent =
            "No payment records found.";

        return;

    }


    tableMessage.textContent =
        `${paymentList.length} payment record`
        +
        (
            paymentList.length === 1
                ? ""
                : "s"
        )
        +
        " found.";


    paymentList.forEach(
        function (payment) {

            const row =
                document.createElement(
                    "tr"
                );


            const customerName =
                payment.customerName ||
                "Unknown Customer";


            const customerInitial =
                customerName
                    .charAt(0)
                    .toUpperCase();


            row.innerHTML =
                `
                    <td>

                        ${escapeHtml(
                            payment.paymentId
                        )}

                    </td>


                    <td>

                        <div class="payment-rental-cell">

                            <strong>
                                #${escapeHtml(
                                    payment.rentalId
                                )}
                            </strong>

                            <span>
                                ${formatCurrency(
                                    payment.rentalTotal,
                                    false
                                )}
                            </span>

                        </div>

                    </td>


                    <td>

                        <div class="payment-customer-cell">


                            <div class="payment-customer-avatar">

                                ${escapeHtml(
                                    customerInitial
                                )}

                            </div>


                            <span class="payment-customer-name">

                                ${escapeHtml(
                                    customerName
                                )}

                            </span>


                        </div>

                    </td>


                    <td>

                        <div class="payment-vehicle-cell">

                            <strong>

                                ${escapeHtml(
                                    payment.vehicleName ||
                                    "Unknown Vehicle"
                                )}

                            </strong>

                        </div>

                    </td>


                    <td>

                        ${formatDate(
                            payment.paymentDate
                        )}

                    </td>


                    <td>

                        <span class="payment-amount-cell">

                            ${formatCurrency(
                                payment.amount
                            )}

                        </span>

                    </td>


                    <td>

                        <span class="payment-method-badge">

                            ${escapeHtml(
                                payment.paymentMethod
                            )}

                        </span>

                    </td>


                    <td>

                        <span class="payment-status ${getStatusClass(
                            payment.paymentStatus
                        )}">

                            ${escapeHtml(
                                payment.paymentStatus
                            )}

                        </span>

                    </td>


                    <td>

                        <div class="payment-actions">


                            ${payment.paymentStatus === "Pending"
                                ? `
                            <button
                                type="button"
                                class="payment-action-btn payment-approve-btn"
                                onclick="approvePayment(${payment.paymentId})"
                            >
                                Approve
                            </button>


                            <button
                                type="button"
                                class="payment-action-btn payment-reject-btn"
                                onclick="rejectPayment(${payment.paymentId})"
                            >
                                Reject
                            </button>
                            `
                                : ""}


                            <button
                                type="button"
                                class="payment-action-btn payment-edit-btn"
                                onclick="openEditPaymentModal(${payment.paymentId})"
                            >
                                Edit
                            </button>


                            <button
                                type="button"
                                class="payment-action-btn payment-delete-btn"
                                onclick="deletePayment(${payment.paymentId})"
                            >
                                Delete
                            </button>


                        </div>

                    </td>
                `;


            paymentsTableBody.appendChild(
                row
            );

        }
    );

}


// ============================================================
// SUMMARY
// ============================================================

function updateSummary(
    paymentList
) {

    const total =
        paymentList.length;


    const paid =
        paymentList.filter(
            function (payment) {

                return payment.paymentStatus ===
                    "Paid";

            }
        ).length;


    const pending =
        paymentList.filter(
            function (payment) {

                return payment.paymentStatus ===
                    "Pending";

            }
        ).length;


    const collected =
        paymentList
            .filter(
                function (payment) {

                    return payment.paymentStatus ===
                        "Paid";

                }
            )
            .reduce(
                function (
                    sum,
                    payment
                ) {

                    return sum +
                        Number(
                            payment.amount || 0
                        );

                },
                0
            );


    totalPayments.textContent =
        total;


    paidPayments.textContent =
        paid;


    pendingPayments.textContent =
        pending;


    totalCollected.textContent =
        formatCurrency(
            collected,
            false
        );

}


// ============================================================
// STATUS CLASS
// ============================================================

function getStatusClass(
    status
) {

    if (status === "Paid") {
        return "paid";
    }

    if (status === "Rejected") {
        return "rejected";
    }

    return "pending";

}


// ============================================================
// CURRENCY
// ============================================================

function formatCurrency(
    amount,
    decimals = true
) {

    return (
        "₹" +
        Number(
            amount || 0
        ).toLocaleString(
            "en-IN",
            decimals
                ? {
                    minimumFractionDigits:
                        2,

                    maximumFractionDigits:
                        2
                }
                : {
                    minimumFractionDigits:
                        0,

                    maximumFractionDigits:
                        0
                }
        )
    );

}


// ============================================================
// DATE
// ============================================================

function formatDate(
    dateString
) {

    if (!dateString) {

        return "—";

    }


    const parts =
        dateString.split("-");


    if (
        parts.length !== 3
    ) {

        return dateString;

    }


    return (
        parts[2] +
        "-" +
        parts[1] +
        "-" +
        parts[0]
    );

}


// ============================================================
// SET TODAY
// ============================================================

function setToday() {

    paymentDate.value =
        getToday();

}


function setSplitToday() {

    splitPaymentDate.value =
        getToday();

}


function getToday() {

    const today =
        new Date();


    return (
        today.getFullYear() +
        "-" +
        String(
            today.getMonth() + 1
        ).padStart(
            2,
            "0"
        ) +
        "-" +
        String(
            today.getDate()
        ).padStart(
            2,
            "0"
        )
    );

}


// ============================================================
// ESCAPE HTML
// ============================================================

function escapeHtml(
    value
) {

    if (
        value === null ||
        value === undefined
    ) {

        return "";

    }


    return String(
        value
    )
        .replace(
            /&/g,
            "&amp;"
        )
        .replace(
            /</g,
            "&lt;"
        )
        .replace(
            />/g,
            "&gt;"
        )
        .replace(
            /"/g,
            "&quot;"
        )
        .replace(
            /'/g,
            "&#039;"
        );

}