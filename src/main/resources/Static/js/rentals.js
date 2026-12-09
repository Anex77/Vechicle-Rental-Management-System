/* =========================================================
   VEHICLE RENTAL MANAGEMENT SYSTEM
   RENTALS MANAGEMENT
========================================================= */

(function () {

    "use strict";


    /* =====================================================
       ELEMENTS
    ====================================================== */

    const rentalTableBody =
        document.getElementById(
            "rental-table-body"
        );


    const totalRentals =
        document.getElementById(
            "total-rentals"
        );


    const activeRentals =
        document.getElementById(
            "active-rentals"
        );


    const completedRentals =
        document.getElementById(
            "completed-rentals"
        );


    const pendingReturnRequests =
        document.getElementById(
            "pending-return-requests"
        );


    const pendingCancellationRequests =
        document.getElementById(
            "pending-cancellation-requests"
        );


    const searchInput =
        document.getElementById(
            "rental-search"
        );


    const addRentalButton =
        document.getElementById(
            "add-rental-btn"
        );


    const refreshButton =
        document.getElementById(
            "refresh-rentals-btn"
        );


    /* =====================================================
       RENTAL MODAL
    ====================================================== */

    const rentalModal =
        document.getElementById(
            "rental-modal"
        );


    const rentalModalTitle =
        document.getElementById(
            "rental-modal-title"
        );


    const closeRentalModalButton =
        document.getElementById(
            "close-rental-modal"
        );


    const cancelRentalButton =
        document.getElementById(
            "cancel-rental-btn"
        );


    const rentalForm =
        document.getElementById(
            "rental-form"
        );


    /* =====================================================
       RETURN MODAL
    ====================================================== */

    const returnModal =
        document.getElementById(
            "return-modal"
        );


    const closeReturnModalButton =
        document.getElementById(
            "close-return-modal"
        );


    const cancelReturnButton =
        document.getElementById(
            "cancel-return-btn"
        );


    const completeRentalButton =
        document.getElementById(
            "complete-rental-btn"
        );


    const returnRentalIdInput =
        document.getElementById(
            "return-rental-id"
        );


    const actualReturnDateInput =
        document.getElementById(
            "actual-return-date"
        );


    /* =====================================================
       FORM FIELDS
    ====================================================== */

    const rentalIdInput =
        document.getElementById(
            "rental-id"
        );


    const customerSelect =
        document.getElementById(
            "rental-customer"
        );


    const vehicleSelect =
        document.getElementById(
            "rental-vehicle"
        );


    const rentalDateInput =
        document.getElementById(
            "rental-date"
        );


    const returnDateInput =
        document.getElementById(
            "rental-return-date"
        );


    const dailyRateDisplay =
        document.getElementById(
            "rental-daily-rate"
        );


    const totalDisplay =
        document.getElementById(
            "rental-total"
        );


    const vehicleRateHelp =
        document.getElementById(
            "vehicle-rate-help"
        );


    /* =====================================================
       DATA
    ====================================================== */

    let rentals = [];

    let customers = [];

    let availableVehicles = [];

    let editingRental = false;


    /* =====================================================
       ESCAPE HTML
    ====================================================== */

    function escapeHtml(value) {

        if (
            value === null ||
            value === undefined
        ) {

            return "";

        }


        return String(value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");

    }


    /* =====================================================
       FORMAT MONEY
    ====================================================== */

    function formatMoney(value) {

        const number =
            Number(value);


        if (
            Number.isNaN(number)
        ) {

            return "₹0";

        }


        return "₹" +
            number.toLocaleString(
                "en-IN",
                {
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 2
                }
            );

    }


    /* =====================================================
       FORMAT DATE
    ====================================================== */

    function formatDate(value) {

        if (!value) {

            return "-";

        }


        const parts =
            String(value).split("-");


        if (
            parts.length !== 3
        ) {

            return value;

        }


        return (
            parts[2] +
            "-" +
            parts[1] +
            "-" +
            parts[0]
        );

    }


    /* =====================================================
       TODAY
    ====================================================== */

    function getToday() {

        const date =
            new Date();


        const year =
            date.getFullYear();


        const month =
            String(
                date.getMonth() + 1
            ).padStart(
                2,
                "0"
            );


        const day =
            String(
                date.getDate()
            ).padStart(
                2,
                "0"
            );


        return (
            year +
            "-" +
            month +
            "-" +
            day
        );

    }


    /* =====================================================
       TOMORROW
    ====================================================== */

    function getTomorrow() {

        const date =
            new Date();


        date.setDate(
            date.getDate() + 1
        );


        const year =
            date.getFullYear();


        const month =
            String(
                date.getMonth() + 1
            ).padStart(
                2,
                "0"
            );


        const day =
            String(
                date.getDate()
            ).padStart(
                2,
                "0"
            );


        return (
            year +
            "-" +
            month +
            "-" +
            day
        );

    }


    /* =====================================================
       CUSTOMER NAME
    ====================================================== */

    function getCustomerName(
        customer
    ) {

        return (

            (
                customer.firstName ||
                ""
            ) +
            " " +
            (
                customer.lastName ||
                ""
            )

        ).trim();

    }


    /* =====================================================
       LOAD CUSTOMERS
    ====================================================== */

    function loadCustomers() {


        return fetch(
            "/api/customers",
            {
                method: "GET",

                headers: {
                    "Accept":
                        "application/json"
                }
            }
        )

            .then(function (response) {

                if (!response.ok) {

                    throw new Error(
                        "Failed to load customers."
                    );

                }


                return response.json();

            })

            .then(function (data) {

                customers =
                    Array.isArray(data)
                        ? data
                        : [];


                populateCustomerSelect();

            })

            .catch(function (error) {

                console.error(
                    "Customer loading error:",
                    error
                );


                customers = [];

            });

    }


    /* =====================================================
       POPULATE CUSTOMER SELECT
    ====================================================== */

    function populateCustomerSelect() {


        if (!customerSelect) {

            return;

        }


        const previousValue =
            customerSelect.value;


        customerSelect.innerHTML = `

            <option value="">
                Select customer
            </option>

        `;


        customers.forEach(
            function (customer) {


                const option =
                    document.createElement(
                        "option"
                    );


                option.value =
                    customer.customerId;


                option.textContent =
                    getCustomerName(
                        customer
                    );


                customerSelect.appendChild(
                    option
                );

            }
        );


        if (previousValue) {

            customerSelect.value =
                previousValue;

        }

    }


    /* =====================================================
       LOAD VEHICLES
    ====================================================== */

    function loadVehicles() {


        return fetch(
            "/api/vehicles",
            {
                method: "GET",

                headers: {
                    "Accept":
                        "application/json"
                }
            }
        )

            .then(function (response) {

                if (!response.ok) {

                    throw new Error(
                        "Failed to load vehicles."
                    );

                }


                return response.json();

            })

            .then(function (data) {


                const vehicles =
                    Array.isArray(data)
                        ? data
                        : [];


                availableVehicles =
                    vehicles.filter(
                        function (vehicle) {

                            return (
                                vehicle.status ===
                                "Available"
                            );

                        }
                    );


                populateVehicleSelect(
                    availableVehicles
                );

            })

            .catch(function (error) {

                console.error(
                    "Vehicle loading error:",
                    error
                );


                availableVehicles =
                    [];

            });

    }


    /* =====================================================
       POPULATE VEHICLE SELECT
    ====================================================== */

    function populateVehicleSelect(
        vehicles
    ) {


        if (!vehicleSelect) {

            return;

        }


        const currentValue =
            vehicleSelect.value;


        vehicleSelect.innerHTML = `

            <option value="">
                Select available vehicle
            </option>

        `;


        vehicles.forEach(
            function (vehicle) {


                const option =
                    document.createElement(
                        "option"
                    );


                option.value =
                    vehicle.vehicleId;


                option.textContent =
                    (
                        vehicle.brand +
                        " " +
                        vehicle.model +
                        " — " +
                        vehicle.registrationNumber +
                        " — " +
                        formatMoney(
                            vehicle.dailyRate
                        ) +
                        "/day"
                    );


                option.dataset.dailyRate =
                    vehicle.dailyRate;


                vehicleSelect.appendChild(
                    option
                );

            }
        );


        /*
            During edit, the currently rented vehicle
            needs to be selectable too.
        */

        if (
            currentValue &&
            !vehicleSelect.querySelector(
                'option[value="' +
                currentValue +
                '"]'
            )
        ) {


            const selectedVehicle =
                rentals.find(
                    function (rental) {

                        return (
                            Number(
                                rental.vehicleId
                            ) ===
                            Number(
                                currentValue
                            )
                        );

                    }
                );


            if (
                selectedVehicle
            ) {


                const option =
                    document.createElement(
                        "option"
                    );


                option.value =
                    selectedVehicle.vehicleId;


                option.textContent =
                    selectedVehicle.vehicleName;


                option.dataset.dailyRate =
                    selectedVehicle.dailyRate;


                vehicleSelect.appendChild(
                    option
                );

            }

        }

    }


    /* =====================================================
       LOAD RENTALS
    ====================================================== */

    function loadRentals() {


        if (!rentalTableBody) {

            return;

        }


        rentalTableBody.innerHTML = `

            <tr>

                <td
                    colspan="8"
                    class="rental-loading-row"
                >
                    Loading rentals...
                </td>

            </tr>

        `;


        fetch(
            "/api/rentals/all",
            {
                method: "GET",

                headers: {
                    "Accept":
                        "application/json"
                }
            }
        )

            .then(function (response) {

                if (!response.ok) {

                    throw new Error(
                        "Failed to load rentals."
                    );

                }


                return response.json();

            })

            .then(function (data) {

                rentals =
                    Array.isArray(data)
                        ? data
                        : [];


                updateSummary(
                    rentals
                );


                renderRentals(
                    rentals
                );

            })

            .catch(function (error) {

                console.error(
                    "Rental loading error:",
                    error
                );


                rentals = [];


                updateSummary(
                    []
                );


                rentalTableBody.innerHTML = `

                    <tr>

                        <td
                            colspan="8"
                            class="rental-loading-row"
                        >
                            Unable to load rentals.
                        </td>

                    </tr>

                `;

            });

    }


    /* =====================================================
       SUMMARY
    ====================================================== */

    function updateSummary(
        rentalList
    ) {


        const active =
            rentalList.filter(
                function (rental) {

                    return (
                        rental.status ===
                        "Active"
                    );

                }
            );


        const completed =
            rentalList.filter(
                function (rental) {

                    return (
                        rental.status ===
                        "Completed"
                    );

                }
            );


        totalRentals.textContent =
            rentalList.length;


        activeRentals.textContent =
            active.length;


        completedRentals.textContent =
            completed.length;

    }


    function renderRequestList(container, requests, requestType) {

        if (!container) {
            return;
        }

        if (!Array.isArray(requests) || requests.length === 0) {
            container.innerHTML = `
                <div class="pending-request-empty">
                    No ${requestType === "return" ? "return" : "cancellation"} requests pending.
                </div>
            `;
            return;
        }

        const items = requests
            .filter(function (request) {
                return request && request.requestId;
            })
            .map(function (request) {
                const requestStatus = request.status || "Pending";
                const statusClass = String(requestStatus).toLowerCase();
                const customerName = (
                    request.customerName ||
                    [request.firstName, request.lastName].filter(Boolean).join(" ") ||
                    "Customer"
                );
                const vehicleName = [request.vehicleBrand, request.vehicleModel].filter(Boolean).join(" ") || "Vehicle";
                const requestDate = request.requestDate || "—";
                const rentalDate = request.rentalDate || "—";
                const returnDate = request.returnDate || "—";
                const requestId = request.requestId;
                const vehicleReg = request.registrationNumber || "—";
                const decisionButtons = requestStatus && String(requestStatus).toLowerCase() === "pending"
                    ? `
                        <div class="pending-request-actions">
                            <button type="button" class="request-decision-btn accept" data-request-type="${requestType}" data-request-id="${requestId}" data-decision="accept">
                                Approve
                            </button>
                            <button type="button" class="request-decision-btn reject" data-request-type="${requestType}" data-request-id="${requestId}" data-decision="reject">
                                Reject
                            </button>
                        </div>
                    `
                    : "";

                return `
                    <div class="pending-request-item">
                        <div class="pending-request-header">
                            <strong>${escapeHtml(customerName)}</strong>
                            <span class="pending-request-status ${statusClass}">${escapeHtml(requestStatus)}</span>
                        </div>
                        <div class="pending-request-meta">
                            <div><strong>Vehicle:</strong> ${escapeHtml(vehicleName)}</div>
                            <div><strong>Reg:</strong> ${escapeHtml(vehicleReg)}</div>
                            <div><strong>Rental:</strong> ${escapeHtml(rentalDate)}</div>
                            <div><strong>Return:</strong> ${escapeHtml(returnDate)}</div>
                            <div><strong>Requested:</strong> ${escapeHtml(requestDate)}</div>
                            <div><strong>ID:</strong> ${escapeHtml(requestId)}</div>
                        </div>
                        ${decisionButtons}
                    </div>
                `;
            })
            .join("");

        container.innerHTML = items;

        container.querySelectorAll(".request-decision-btn").forEach(function (button) {
            button.addEventListener("click", function () {
                const decision = this.dataset.decision;
                const requestId = this.dataset.requestId;
                const requestType = this.dataset.requestType;
                const label = decision === "accept" ? "approve" : "reject";
                const confirmationText = decision === "accept"
                    ? `Approve this ${requestType === "return" ? "return" : "cancellation"} request?`
                    : `Reject this ${requestType === "return" ? "return" : "cancellation"} request?`;

                if (!window.confirm(confirmationText)) {
                    return;
                }

                const endpoint = requestType === "return"
                    ? `/api/rentals/return-requests/${encodeURIComponent(requestId)}/${decision}`
                    : `/api/rentals/cancellation-requests/${encodeURIComponent(requestId)}/${decision}`;

                fetch(endpoint, {
                    method: "PUT",
                    credentials: "include",
                    headers: {
                        "Accept": "application/json"
                    }
                })
                    .then(function (response) {
                        return response.text().then(function (text) {
                            return {
                                ok: response.ok,
                                text: text || "Request processed successfully."
                            };
                        });
                    })
                    .then(function (result) {
                        if (!result.ok) {
                            throw new Error(result.text);
                        }
                        window.alert(result.text);
                        loadPendingRequests();
                        loadRentals();
                    })
                    .catch(function (error) {
                        console.error("Request decision error:", error);
                        window.alert(error.message || `Unable to ${label} this request.`);
                    });
            });
        });
    }


    async function loadPendingRequests() {

        if (!pendingReturnRequests || !pendingCancellationRequests) {
            return;
        }

        pendingReturnRequests.innerHTML = '<div class="pending-request-empty">Loading return requests...</div>';
        pendingCancellationRequests.innerHTML = '<div class="pending-request-empty">Loading cancellation requests...</div>';

        try {
            const [returnResponse, cancellationResponse] = await Promise.all([
                fetch("/api/rentals/return-requests", {
                    method: "GET",
                    credentials: "include",
                    headers: {
                        "Accept": "application/json"
                    }
                }),
                fetch("/api/rentals/cancellation-requests", {
                    method: "GET",
                    credentials: "include",
                    headers: {
                        "Accept": "application/json"
                    }
                })
            ]);

            const returnData = returnResponse.ok ? await returnResponse.json() : [];
            const cancellationData = cancellationResponse.ok ? await cancellationResponse.json() : [];

            renderRequestList(
                pendingReturnRequests,
                Array.isArray(returnData) ? returnData.filter(function (request) {
                    return request && (String(request.status || "").toLowerCase() === "pending");
                }) : [],
                "return"
            );

            renderRequestList(
                pendingCancellationRequests,
                Array.isArray(cancellationData) ? cancellationData.filter(function (request) {
                    return request && (String(request.status || "").toLowerCase() === "pending");
                }) : [],
                "cancellation"
            );

        } catch (error) {
            console.error("Pending request load error:", error);
            pendingReturnRequests.innerHTML = '<div class="pending-request-empty">Unable to load return requests.</div>';
            pendingCancellationRequests.innerHTML = '<div class="pending-request-empty">Unable to load cancellation requests.</div>';
        }
    }


    /* =====================================================
       RENDER RENTALS
    ====================================================== */

    function renderRentals(
        rentalList
    ) {


        rentalTableBody.innerHTML =
            "";


        if (
            rentalList.length === 0
        ) {


            rentalTableBody.innerHTML = `

                <tr>

                    <td
                        colspan="8"
                        class="rental-loading-row"
                    >
                        No rentals found.
                    </td>

                </tr>

            `;


            return;

        }


        rentalList.forEach(
            function (rental) {


                const row =
                    document.createElement(
                        "tr"
                    );


                const customerName =
                    rental.customerName ||
                    "Customer";


                const customerInitial =
                    customerName
                        .charAt(0)
                        .toUpperCase();


                const statusClass =
                    rental.status ===
                    "Completed"
                        ? "completed"
                        : "active";


                let actions = `

                    <button
                        type="button"
                        class="rental-delete-btn"
                        data-id="${escapeHtml(
                            rental.rentalId
                        )}"
                    >
                        Delete
                    </button>

                `;


                if (
                    rental.status ===
                    "Active"
                ) {

                    actions = `

                        <button
                            type="button"
                            class="rental-edit-btn"
                            data-id="${escapeHtml(
                                rental.rentalId
                            )}"
                        >
                            Edit
                        </button>


                        <button
                            type="button"
                            class="rental-return-btn"
                            data-id="${escapeHtml(
                                rental.rentalId
                            )}"
                        >
                            Return
                        </button>


                        <button
                            type="button"
                            class="rental-delete-btn"
                            data-id="${escapeHtml(
                                rental.rentalId
                            )}"
                        >
                            Delete
                        </button>

                    `;

                }


                row.innerHTML = `

                    <!-- ID -->

                    <td>

                        ${escapeHtml(
                            rental.rentalId
                        )}

                    </td>


                    <!-- CUSTOMER -->

                    <td>

                        <div
                            class="rental-customer-cell"
                        >

                            <div
                                class="rental-customer-avatar"
                            >

                                ${escapeHtml(
                                    customerInitial
                                )}

                            </div>


                            <span
                                class="rental-customer-name"
                            >

                                ${escapeHtml(
                                    customerName
                                )}

                            </span>

                        </div>

                    </td>


                    <!-- VEHICLE -->

                    <td>

                        <div
                            class="rental-vehicle-cell"
                        >

                            <strong>

                                ${escapeHtml(
                                    rental.vehicleName
                                )}

                            </strong>


                            <span>

                                ${escapeHtml(
                                    rental.vehicleId
                                        ? "Vehicle #" +
                                          rental.vehicleId
                                        : ""
                                )}

                            </span>

                        </div>

                    </td>


                    <!-- RENTAL DATE -->

                    <td>

                        ${escapeHtml(
                            formatDate(
                                rental.rentalDate
                            )
                        )}

                    </td>


                    <!-- RETURN DATE -->

                    <td>

                        ${escapeHtml(
                            formatDate(
                                rental.returnDate
                            )
                        )}

                    </td>


                    <!-- TOTAL -->

                    <td>

                        <span
                            class="rental-total"
                        >

                            ${formatMoney(
                                rental.totalAmount
                            )}

                        </span>

                    </td>


                    <!-- STATUS -->

                    <td>

                        <span
                            class="
                                rental-status
                                ${statusClass}
                            "
                        >

                            ${escapeHtml(
                                rental.status
                            )}

                        </span>

                    </td>


                    <!-- ACTIONS -->

                    <td>

                        <div
                            class="rental-actions"
                        >

                            ${actions}

                        </div>

                    </td>

                `;


                rentalTableBody.appendChild(
                    row
                );

            }
        );


        attachActionButtons();

    }


    /* =====================================================
       ACTION BUTTONS
    ====================================================== */

    function attachActionButtons() {


        const editButtons =
            document.querySelectorAll(
                ".rental-edit-btn"
            );


        const returnButtons =
            document.querySelectorAll(
                ".rental-return-btn"
            );


        const deleteButtons =
            document.querySelectorAll(
                ".rental-delete-btn"
            );


        editButtons.forEach(
            function (button) {

                button.addEventListener(
                    "click",
                    function () {

                        editRental(
                            this.getAttribute(
                                "data-id"
                            )
                        );

                    }
                );

            }
        );


        returnButtons.forEach(
            function (button) {

                button.addEventListener(
                    "click",
                    function () {

                        openReturnModal(
                            this.getAttribute(
                                "data-id"
                            )
                        );

                    }
                );

            }
        );


        deleteButtons.forEach(
            function (button) {

                button.addEventListener(
                    "click",
                    function () {

                        deleteRental(
                            this.getAttribute(
                                "data-id"
                            )
                        );

                    }
                );

            }
        );

    }


    /* =====================================================
       SEARCH
    ====================================================== */

    function filterRentals(
        keyword
    ) {


        const value =
            keyword
                .trim()
                .toLowerCase();


        if (
            value === ""
        ) {

            renderRentals(
                rentals
            );


            updateSummary(
                rentals
            );


            return;

        }


        const filtered =
            rentals.filter(
                function (rental) {


                    const searchable = [

                        rental.rentalId,

                        rental.customerName,

                        rental.vehicleName,

                        rental.rentalDate,

                        rental.returnDate,

                        rental.totalAmount,

                        rental.status

                    ]
                        .filter(
                            function (item) {

                                return (
                                    item !==
                                    null &&
                                    item !==
                                    undefined
                                );

                            }
                        )
                        .join(" ")
                        .toLowerCase();


                    return searchable.includes(
                        value
                    );

                }
            );


        renderRentals(
            filtered
        );


        updateSummary(
            filtered
        );

    }


    /* =====================================================
       DATE / TOTAL CALCULATION
    ====================================================== */

    function calculateTotal() {


        const vehicleId =
            Number(
                vehicleSelect.value
            );


        const rentalDate =
            rentalDateInput.value;


        const returnDate =
            returnDateInput.value;


        let dailyRate =
            0;


        const selectedOption =
            vehicleSelect.options[
                vehicleSelect.selectedIndex
            ];


        if (selectedOption) {

            dailyRate =
                Number(
                    selectedOption.dataset
                        .dailyRate || 0
                );

        }


        /*
            During edit, use the rental's stored rate
            when the selected option came from the
            current rental.
        */

        if (
            dailyRate <= 0 &&
            vehicleId > 0
        ) {


            const rental =
                rentals.find(
                    function (item) {

                        return (
                            Number(
                                item.vehicleId
                            ) ===
                            vehicleId
                        );

                    }
                );


            if (rental) {

                dailyRate =
                    Number(
                        rental.dailyRate
                    );

            }

        }


        dailyRateDisplay.textContent =
            formatMoney(
                dailyRate
            ) +
            " / day";


        if (vehicleRateHelp) {

            if (dailyRate > 0) {

                vehicleRateHelp.textContent =
                    "Current daily rate: " +
                    formatMoney(
                        dailyRate
                    ) +
                    " per day.";

            } else {

                vehicleRateHelp.textContent =
                    "Select a vehicle to see its daily rate.";

            }

        }


        if (
            !rentalDate ||
            !returnDate ||
            dailyRate <= 0
        ) {


            totalDisplay.textContent =
                "₹0";


            return;

        }


        const start =
            new Date(
                rentalDate +
                "T00:00:00"
            );


        const end =
            new Date(
                returnDate +
                "T00:00:00"
            );


        const milliseconds =
            end.getTime() -
            start.getTime();


        const days =
            Math.floor(
                milliseconds /
                (
                    1000 *
                    60 *
                    60 *
                    24
                )
            );


        if (
            days <= 0
        ) {

            totalDisplay.textContent =
                "₹0";


            return;

        }


        const total =
            dailyRate *
            days;


        totalDisplay.textContent =
            formatMoney(
                total
            );

    }


    /* =====================================================
       DATE RULES
    ====================================================== */

    function updateReturnMinimum() {


        if (
            !rentalDateInput.value
        ) {

            return;

        }


        const rentalDate =
            new Date(
                rentalDateInput.value +
                "T00:00:00"
            );


        rentalDate.setDate(
            rentalDate.getDate() + 1
        );


        const year =
            rentalDate.getFullYear();


        const month =
            String(
                rentalDate.getMonth() + 1
            ).padStart(
                2,
                "0"
            );


        const day =
            String(
                rentalDate.getDate()
            ).padStart(
                2,
                "0"
            );


        returnDateInput.min =
            year +
            "-" +
            month +
            "-" +
            day;


        if (
            returnDateInput.value &&
            returnDateInput.value <
                returnDateInput.min
        ) {

            returnDateInput.value =
                returnDateInput.min;

        }

    }


    /* =====================================================
       LOAD FORM DATA
    ====================================================== */

    function loadFormData() {


        return Promise.all([

            loadCustomers(),

            loadVehicles()

        ]);

    }


    /* =====================================================
       OPEN ADD MODAL
    ====================================================== */

    function openAddModal() {


        editingRental =
            false;


        rentalForm.reset();


        rentalIdInput.value =
            "";


        rentalModalTitle.textContent =
            "Create Rental";


        rentalDateInput.value =
            getToday();


        returnDateInput.value =
            getTomorrow();


        returnDateInput.min =
            getTomorrow();


        dailyRateDisplay.textContent =
            "₹0 / day";


        totalDisplay.textContent =
            "₹0";


        vehicleRateHelp.textContent =
            "Select a vehicle to see its daily rate.";


        rentalModal.classList.add(
            "active"
        );

    }


    /* =====================================================
       EDIT RENTAL
    ====================================================== */

    function editRental(
        id
    ) {


        const rental =
            rentals.find(
                function (item) {

                    return (
                        Number(
                            item.rentalId
                        ) ===
                        Number(id)
                    );

                }
            );


        if (!rental) {

            alert(
                "Rental not found."
            );


            return;

        }


        if (
            rental.status !==
            "Active"
        ) {

            alert(
                "Completed rentals cannot be edited."
            );


            return;

        }


        editingRental =
            true;


        loadFormData()
            .then(
                function () {


                    rentalIdInput.value =
                        rental.rentalId;


                    rentalModalTitle.textContent =
                        "Edit Rental";


                    /*
                        Add the current vehicle temporarily
                        if it isn't available because it is
                        already rented by this rental.
                    */

                    let currentVehicle =
                        availableVehicles.find(
                            function (vehicle) {

                                return (
                                    Number(
                                        vehicle.vehicleId
                                    ) ===
                                    Number(
                                        rental.vehicleId
                                    )
                                );

                            }
                        );


                    if (!currentVehicle) {


                        currentVehicle = {

                            vehicleId:
                                rental.vehicleId,

                            brand:
                                rental.vehicleName,

                            model:
                                "",

                            registrationNumber:
                                "",

                            dailyRate:
                                rental.dailyRate,

                            status:
                                "Rented"

                        };


                        availableVehicles.push(
                            currentVehicle
                        );


                        populateVehicleSelect(
                            availableVehicles
                        );

                    }


                    customerSelect.value =
                        rental.customerId;


                    vehicleSelect.value =
                        rental.vehicleId;


                    rentalDateInput.value =
                        rental.rentalDate;


                    returnDateInput.value =
                        rental.returnDate;


                    updateReturnMinimum();


                    calculateTotal();


                    rentalModal.classList.add(
                        "active"
                    );

                }
            )

            .catch(function (error) {

                console.error(
                    "Edit rental error:",
                    error
                );


                alert(
                    "Unable to load rental details."
                );

            });

    }


    /* =====================================================
       SAVE RENTAL
    ====================================================== */

    function saveRental(
        event
    ) {


        event.preventDefault();


        const customerId =
            Number(
                customerSelect.value
            );


        const vehicleId =
            Number(
                vehicleSelect.value
            );


        const rentalDate =
            rentalDateInput.value;


        const returnDate =
            returnDateInput.value;


        if (
            customerId <= 0
        ) {

            alert(
                "Please select a customer."
            );


            customerSelect.focus();


            return;

        }


        if (
            vehicleId <= 0
        ) {

            alert(
                "Please select an available vehicle."
            );


            vehicleSelect.focus();


            return;

        }


        if (
            !rentalDate ||
            !returnDate
        ) {

            alert(
                "Please select both rental dates."
            );


            return;

        }


        if (
            returnDate <=
            rentalDate
        ) {

            alert(
                "Expected return date must be after the rental date."
            );


            return;

        }


        const rental = {

            customerId:
                customerId,

            vehicleId:
                vehicleId,

            rentalDate:
                rentalDate,

            returnDate:
                returnDate

        };


        const rentalId =
            rentalIdInput.value.trim();


        const editing =
            rentalId !== "";


        const url =
            editing
                ? "/api/rentals/" +
                  rentalId
                : "/api/rentals";


        const method =
            editing
                ? "PUT"
                : "POST";


        fetch(
            url,
            {

                method:
                    method,

                headers: {

                    "Content-Type":
                        "application/json",

                    "Accept":
                        "text/plain"

                },

                body:
                    JSON.stringify(
                        rental
                    )

            }
        )

            .then(function (response) {

                return response
                    .text()
                    .then(function (message) {


                        if (!response.ok) {

                            throw new Error(
                                message ||
                                "Unable to save rental."
                            );

                        }


                        return message;

                    });

            })

            .then(function () {


                closeRentalModal();


                loadRentals();


                alert(
                    editing
                        ? "Rental updated successfully."
                        : "Rental created successfully."
                );

            })

            .catch(function (error) {

                console.error(
                    "Save rental error:",
                    error
                );


                alert(
                    error.message ||
                    "Unable to save rental."
                );

            });

    }


    /* =====================================================
       OPEN RETURN MODAL
    ====================================================== */

    function openReturnModal(
        id
    ) {


        const rental =
            rentals.find(
                function (item) {

                    return (
                        Number(
                            item.rentalId
                        ) ===
                        Number(id)
                    );

                }
            );


        if (!rental) {

            alert(
                "Rental not found."
            );


            return;

        }


        if (
            rental.status !==
            "Active"
        ) {

            alert(
                "This rental is already completed."
            );


            return;

        }


        returnRentalIdInput.value =
            rental.rentalId;


        /*
            IMPORTANT:
            Default the actual return date to the
            rental's expected return date.

            This prevents the form from automatically
            using today's date and accidentally
            implying a much longer rental period.
        */

        actualReturnDateInput.value =
            rental.returnDate ||
            getToday();


        /*
            The actual return date cannot be before
            the original rental date.
        */

        actualReturnDateInput.min =
            rental.rentalDate ||
            "";


        returnModal.classList.add(
            "active"
        );

    }


    /* =====================================================
       COMPLETE RENTAL
    ====================================================== */

    function completeRental() {


        const rentalId =
            returnRentalIdInput.value;


        const actualReturnDate =
            actualReturnDateInput.value;


        if (
            !rentalId
        ) {

            return;

        }


        if (
            !actualReturnDate
        ) {

            alert(
                "Please select the actual return date."
            );


            return;

        }


        const rental =
            rentals.find(
                function (item) {

                    return (
                        Number(
                            item.rentalId
                        ) ===
                        Number(rentalId)
                    );

                }
            );


        if (!rental) {

            alert(
                "Rental not found."
            );


            return;

        }


        if (
            rental.rentalDate &&
            actualReturnDate <
                rental.rentalDate
        ) {

            alert(
                "Actual return date cannot be before the rental date."
            );


            return;

        }


        fetch(
            "/api/rentals/" +
            rentalId +
            "/complete?actualReturnDate=" +
            encodeURIComponent(
                actualReturnDate
            ),
            {

                method:
                    "PUT",

                headers: {
                    "Accept":
                        "text/plain"
                }

            }
        )

            .then(function (response) {

                return response
                    .text()
                    .then(function (message) {


                        if (!response.ok) {

                            throw new Error(
                                message ||
                                "Unable to complete rental."
                            );

                        }


                        return message;

                    });

            })

            .then(function () {


                closeReturnModal();


                loadRentals();


                alert(
                    "Rental completed successfully."
                );

            })

            .catch(function (error) {

                console.error(
                    "Complete rental error:",
                    error
                );


                alert(
                    error.message ||
                    "Unable to complete rental."
                );

            });

    }


    /* =====================================================
       DELETE RENTAL
    ====================================================== */

    function deleteRental(
        id
    ) {


        const rental =
            rentals.find(
                function (item) {

                    return (
                        Number(
                            item.rentalId
                        ) ===
                        Number(id)
                    );

                }
            );


        const message =
            rental &&
            rental.status ===
                "Active"

                ? "This will delete the active rental and make the vehicle available again. Continue?"

                : "Are you sure you want to delete this rental?";


        if (
            !window.confirm(
                message
            )
        ) {

            return;

        }


        fetch(
            "/api/rentals/" +
            id,
            {

                method:
                    "DELETE",

                headers: {
                    "Accept":
                        "text/plain"
                }

            }
        )

            .then(function (response) {

                return response
                    .text()
                    .then(function (message) {


                        if (!response.ok) {

                            throw new Error(
                                message ||
                                "Unable to delete rental."
                            );

                        }


                        return message;

                    });

            })

            .then(function () {


                loadRentals();


                alert(
                    "Rental deleted successfully."
                );

            })

            .catch(function (error) {

                console.error(
                    "Delete rental error:",
                    error
                );


                alert(
                    error.message ||
                    "Unable to delete rental."
                );

            });

    }


    /* =====================================================
       CLOSE RENTAL MODAL
    ====================================================== */

    function closeRentalModal() {


        rentalModal.classList.remove(
            "active"
        );


        rentalForm.reset();


        rentalIdInput.value =
            "";


        editingRental =
            false;


        dailyRateDisplay.textContent =
            "₹0 / day";


        totalDisplay.textContent =
            "₹0";

    }


    /* =====================================================
       CLOSE RETURN MODAL
    ====================================================== */

    function closeReturnModal() {


        returnModal.classList.remove(
            "active"
        );


        returnRentalIdInput.value =
            "";


        actualReturnDateInput.value =
            "";


        actualReturnDateInput.min =
            "";

    }


    /* =====================================================
       EVENTS
    ====================================================== */

    if (addRentalButton) {

        addRentalButton.addEventListener(
            "click",
            function () {

                loadFormData()
                    .then(
                        openAddModal
                    );

            }
        );

    }


    if (refreshButton) {

        refreshButton.addEventListener(
            "click",
            function () {

                loadRentals();
                loadPendingRequests();

            }
        );

    }


    if (searchInput) {

        searchInput.addEventListener(
            "input",
            function () {

                filterRentals(
                    this.value
                );

            }
        );

    }


    if (vehicleSelect) {

        vehicleSelect.addEventListener(
            "change",
            calculateTotal
        );

    }


    if (rentalDateInput) {

        rentalDateInput.addEventListener(
            "change",
            function () {

                updateReturnMinimum();

                calculateTotal();

            }
        );

    }


    if (returnDateInput) {

        returnDateInput.addEventListener(
            "change",
            calculateTotal
        );

    }


    if (rentalForm) {

        rentalForm.addEventListener(
            "submit",
            saveRental
        );

    }


    if (closeRentalModalButton) {

        closeRentalModalButton.addEventListener(
            "click",
            closeRentalModal
        );

    }


    if (cancelRentalButton) {

        cancelRentalButton.addEventListener(
            "click",
            closeRentalModal
        );

    }


    if (closeReturnModalButton) {

        closeReturnModalButton.addEventListener(
            "click",
            closeReturnModal
        );

    }


    if (cancelReturnButton) {

        cancelReturnButton.addEventListener(
            "click",
            closeReturnModal
        );

    }


    if (completeRentalButton) {

        completeRentalButton.addEventListener(
            "click",
            completeRental
        );

    }


    if (rentalModal) {

        rentalModal.addEventListener(
            "click",
            function (event) {

                if (
                    event.target ===
                    rentalModal
                ) {

                    closeRentalModal();

                }

            }
        );

    }


    if (returnModal) {

        returnModal.addEventListener(
            "click",
            function (event) {

                if (
                    event.target ===
                    returnModal
                ) {

                    closeReturnModal();

                }

            }
        );

    }


    document.addEventListener(
        "keydown",
        function (event) {

            if (
                event.key === "Escape"
            ) {

                if (
                    rentalModal.classList.contains(
                        "active"
                    )
                ) {

                    closeRentalModal();

                }


                if (
                    returnModal.classList.contains(
                        "active"
                    )
                ) {

                    closeReturnModal();

                }

            }

        }
    );


    /* =====================================================
       INITIAL LOAD
    ====================================================== */

    loadRentals();
    loadPendingRequests();

})();