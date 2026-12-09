/* =========================================================
   VEHICLE RENTAL MANAGEMENT SYSTEM
   REPORTS
========================================================= */

(function () {

    "use strict";


    /* =====================================================
       ELEMENTS
    ====================================================== */

    const customersDisplay =
        document.getElementById(
            "report-customers"
        );


    const vehiclesDisplay =
        document.getElementById(
            "report-vehicles"
        );


    const activeRentalsDisplay =
        document.getElementById(
            "report-active-rentals"
        );


    const collectedDisplay =
        document.getElementById(
            "report-collected"
        );


    const availableDisplay =
        document.getElementById(
            "report-available"
        );


    const rentedDisplay =
        document.getElementById(
            "report-rented"
        );


    const maintenanceVehiclesDisplay =
        document.getElementById(
            "report-maintenance-vehicles"
        );


    const rentalsDisplay =
        document.getElementById(
            "report-rentals"
        );


    const pendingPaymentsDisplay =
        document.getElementById(
            "report-pending-payments"
        );


    const maintenanceCostDisplay =
        document.getElementById(
            "report-maintenance-cost"
        );


    const rentalBody =
        document.getElementById(
            "report-rental-body"
        );


    const paymentBody =
        document.getElementById(
            "report-payment-body"
        );


    const maintenanceBody =
        document.getElementById(
            "report-maintenance-body"
        );


    const refreshButton =
        document.getElementById(
            "refresh-reports-btn"
        );


    const searchInput =
        document.getElementById(
            "report-search"
        );


    /* =====================================================
       DATA
    ====================================================== */

    let reportData = {

        customers: [],

        vehicles: [],

        rentals: [],

        payments: [],

        maintenance: []

    };


    /* =====================================================
       MONEY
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
       DATE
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
       ESCAPE
    ====================================================== */

    function escapeHtml(value) {


        if (
            value === null ||
            value === undefined
        ) {

            return "";

        }


        return String(value)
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


    /* =====================================================
       API REQUEST
    ====================================================== */

    async function fetchJson(
        url
    ) {


        const response =
            await fetch(
                url,
                {

                    method:
                        "GET",

                    headers: {

                        "Accept":
                            "application/json"

                    },

                    cache:
                        "no-store"

                }
            );


        if (!response.ok) {

            throw new Error(
                url +
                " returned HTTP " +
                response.status
            );

        }


        return response.json();

    }


    /* =====================================================
       LOAD REPORT DATA
    ====================================================== */

    async function loadReportData() {


        showLoading();


        try {


            const results =
                await Promise.all([

                    fetchJson(
                        "/api/customers"
                    ),

                    fetchJson(
                        "/api/vehicles"
                    ),

                    fetchJson(
                        "/api/rentals/all"
                    ),

                    fetchJson(
                        "/api/payments/all"
                    ),

                    fetchJson(
                        "/api/maintenance/all"
                    )

                ]);


            reportData.customers =
                Array.isArray(
                    results[0]
                )
                    ? results[0]
                    : [];


            reportData.vehicles =
                Array.isArray(
                    results[1]
                )
                    ? results[1]
                    : [];


            reportData.rentals =
                Array.isArray(
                    results[2]
                )
                    ? results[2]
                    : [];


            reportData.payments =
                Array.isArray(
                    results[3]
                )
                    ? results[3]
                    : [];


            reportData.maintenance =
                Array.isArray(
                    results[4]
                )
                    ? results[4]
                    : [];


            renderReports();


        } catch (error) {


            console.error(
                "Report loading error:",
                error
            );


            showError();

        }

    }


    /* =====================================================
       SHOW LOADING
    ====================================================== */

    function showLoading() {


        if (rentalBody) {

            rentalBody.innerHTML = `

                <tr>

                    <td
                        colspan="7"
                        class="report-loading-row"
                    >
                        Loading rental report...
                    </td>

                </tr>

            `;

        }


        if (paymentBody) {

            paymentBody.innerHTML = `

                <tr>

                    <td
                        colspan="4"
                        class="report-loading-row"
                    >
                        Loading payment report...
                    </td>

                </tr>

            `;

        }


        if (maintenanceBody) {

            maintenanceBody.innerHTML = `

                <tr>

                    <td
                        colspan="3"
                        class="report-loading-row"
                    >
                        Loading maintenance report...
                    </td>

                </tr>

            `;

        }

    }


    /* =====================================================
       SHOW ERROR
    ====================================================== */

    function showError() {


        const message = `

            <tr>

                <td
                    colspan="7"
                    class="report-loading-row"
                >

                    Unable to load report data.

                    <br>

                    <small>
                        Check the Spring Boot console.
                    </small>

                </td>

            </tr>

        `;


        if (rentalBody) {

            rentalBody.innerHTML =
                message;

        }


        if (paymentBody) {

            paymentBody.innerHTML = `

                <tr>

                    <td
                        colspan="4"
                        class="report-loading-row"
                    >

                        Unable to load payment data.

                    </td>

                </tr>

            `;

        }


        if (maintenanceBody) {

            maintenanceBody.innerHTML = `

                <tr>

                    <td
                        colspan="3"
                        class="report-loading-row"
                    >

                        Unable to load maintenance data.

                    </td>

                </tr>

            `;

        }

    }


    /* =====================================================
       SUMMARY
    ====================================================== */

    function renderSummary() {


        const vehicles =
            reportData.vehicles;


        const rentals =
            reportData.rentals;


        const payments =
            reportData.payments;


        const maintenance =
            reportData.maintenance;


        const available =
            vehicles.filter(
                function (vehicle) {

                    return (
                        vehicle.status ===
                        "Available"
                    );

                }
            );


        const rented =
            vehicles.filter(
                function (vehicle) {

                    return (
                        vehicle.status ===
                        "Rented"
                    );

                }
            );


        const maintenanceVehicleIds =
            new Set();


        maintenance.forEach(
            function (record) {

                if (
                    record.vehicleId
                ) {

                    maintenanceVehicleIds.add(
                        Number(
                            record.vehicleId
                        )
                    );

                }

            }
        );


        const activeRentals =
            rentals.filter(
                function (rental) {

                    return (
                        rental.status ===
                        "Active"
                    );

                }
            );


        const pendingPayments =
            payments.filter(
                function (payment) {

                    return (
                        payment.paymentStatus ===
                        "Pending"
                    );

                }
            );


        const paidAmount =
            payments
                .filter(
                    function (payment) {

                        return (
                            payment.paymentStatus ===
                            "Paid"
                        );

                    }
                )
                .reduce(
                    function (
                        total,
                        payment
                    ) {

                        return (
                            total +
                            Number(
                                payment.amount ||
                                0
                            )
                        );

                    },
                    0
                );


        const maintenanceCost =
            maintenance.reduce(
                function (
                    total,
                    record
                ) {

                    return (
                        total +
                        Number(
                            record.cost ||
                            0
                        )
                    );

                },
                0
            );


        customersDisplay.textContent =
            reportData.customers.length;


        vehiclesDisplay.textContent =
            vehicles.length;


        activeRentalsDisplay.textContent =
            activeRentals.length;


        collectedDisplay.textContent =
            formatMoney(
                paidAmount
            );


        availableDisplay.textContent =
            available.length;


        rentedDisplay.textContent =
            rented.length;


        maintenanceVehiclesDisplay.textContent =
            maintenanceVehicleIds.size;


        rentalsDisplay.textContent =
            rentals.length;


        pendingPaymentsDisplay.textContent =
            pendingPayments.length;


        maintenanceCostDisplay.textContent =
            formatMoney(
                maintenanceCost
            );

    }


    /* =====================================================
       RENTAL TABLE
    ====================================================== */

    function renderRentals(
        rentals
    ) {


        if (!rentalBody) {

            return;

        }


        rentalBody.innerHTML =
            "";


        if (
            rentals.length === 0
        ) {

            rentalBody.innerHTML = `

                <tr>

                    <td
                        colspan="7"
                        class="report-loading-row"
                    >
                        No rental records found.
                    </td>

                </tr>

            `;


            return;

        }


        rentals.forEach(
            function (rental) {


                const statusClass =
                    rental.status ===
                    "Completed"
                        ? "completed"
                        : "active";


                const row =
                    document.createElement(
                        "tr"
                    );


                row.innerHTML = `


                    <td>

                        <span
                            class="report-rental-id"
                        >

                            #${escapeHtml(
                                rental.rentalId
                            )}

                        </span>

                    </td>


                    <td>

                        <span
                            class="report-customer"
                        >

                            ${escapeHtml(
                                rental.customerName
                            )}

                        </span>

                    </td>


                    <td>

                        <span
                            class="report-vehicle"
                        >

                            ${escapeHtml(
                                rental.vehicleName
                            )}

                        </span>

                    </td>


                    <td>

                        ${escapeHtml(
                            formatDate(
                                rental.rentalDate
                            )
                        )}

                    </td>


                    <td>

                        ${escapeHtml(
                            formatDate(
                                rental.returnDate
                            )
                        )}

                    </td>


                    <td>

                        <span
                            class="report-total"
                        >

                            ${formatMoney(
                                rental.totalAmount
                            )}

                        </span>

                    </td>


                    <td>

                        <span
                            class="
                                report-status
                                ${statusClass}
                            "
                        >

                            ${escapeHtml(
                                rental.status
                            )}

                        </span>

                    </td>


                `;


                rentalBody.appendChild(
                    row
                );

            }
        );

    }


    /* =====================================================
       PAYMENT TABLE
    ====================================================== */

    function renderPayments(
        payments
    ) {


        if (!paymentBody) {

            return;

        }


        paymentBody.innerHTML =
            "";


        if (
            payments.length === 0
        ) {

            paymentBody.innerHTML = `

                <tr>

                    <td
                        colspan="4"
                        class="report-loading-row"
                    >
                        No payment records found.
                    </td>

                </tr>

            `;


            return;

        }


        payments.forEach(
            function (payment) {


                const statusClass =
                    payment.paymentStatus ===
                    "Paid"
                        ? "paid"
                        : "pending";


                const row =
                    document.createElement(
                        "tr"
                    );


                row.innerHTML = `


                    <td>

                        ${escapeHtml(
                            payment.customerName
                        )}

                    </td>


                    <td>

                        <span
                            class="report-payment-amount"
                        >

                            ${formatMoney(
                                payment.amount
                            )}

                        </span>

                    </td>


                    <td>

                        <span
                            class="report-payment-method"
                        >

                            ${escapeHtml(
                                payment.paymentMethod
                            )}

                        </span>

                    </td>


                    <td>

                        <span
                            class="
                                report-payment-status
                                ${statusClass}
                            "
                        >

                            ${escapeHtml(
                                payment.paymentStatus
                            )}

                        </span>

                    </td>


                `;


                paymentBody.appendChild(
                    row
                );

            }
        );

    }


    /* =====================================================
       MAINTENANCE TABLE
    ====================================================== */

    function renderMaintenance(
        maintenance
    ) {


        if (!maintenanceBody) {

            return;

        }


        maintenanceBody.innerHTML =
            "";


        if (
            maintenance.length === 0
        ) {

            maintenanceBody.innerHTML = `

                <tr>

                    <td
                        colspan="3"
                        class="report-loading-row"
                    >

                        No maintenance records found.

                    </td>

                </tr>

            `;


            return;

        }


        maintenance.forEach(
            function (record) {


                const row =
                    document.createElement(
                        "tr"
                    );


                row.innerHTML = `


                    <td>

                        <span
                            class="report-maintenance-vehicle"
                        >

                            ${escapeHtml(
                                record.vehicleName
                            )}

                        </span>

                    </td>


                    <td>

                        ${escapeHtml(
                            formatDate(
                                record.maintenanceDate
                            )
                        )}

                    </td>


                    <td>

                        <span
                            class="report-maintenance-cost"
                        >

                            ${formatMoney(
                                record.cost
                            )}

                        </span>

                    </td>


                `;


                maintenanceBody.appendChild(
                    row
                );

            }
        );

    }


    /* =====================================================
       SEARCH
    ====================================================== */

    function searchReports(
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
                reportData.rentals
            );


            renderPayments(
                reportData.payments
            );


            renderMaintenance(
                reportData.maintenance
            );


            return;

        }


        const filteredRentals =
            reportData.rentals.filter(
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
                        .join(" ")
                        .toLowerCase();


                    return searchable.includes(
                        value
                    );

                }
            );


        const filteredPayments =
            reportData.payments.filter(
                function (payment) {


                    const searchable = [

                        payment.paymentId,

                        payment.rentalId,

                        payment.customerName,

                        payment.vehicleName,

                        payment.amount,

                        payment.paymentMethod,

                        payment.paymentStatus,

                        payment.paymentDate

                    ]
                        .join(" ")
                        .toLowerCase();


                    return searchable.includes(
                        value
                    );

                }
            );


        const filteredMaintenance =
            reportData.maintenance.filter(
                function (record) {


                    const searchable = [

                        record.maintenanceId,

                        record.vehicleName,

                        record.registrationNumber,

                        record.maintenanceDate,

                        record.description,

                        record.cost

                    ]
                        .join(" ")
                        .toLowerCase();


                    return searchable.includes(
                        value
                    );

                }
            );


        renderRentals(
            filteredRentals
        );


        renderPayments(
            filteredPayments
        );


        renderMaintenance(
            filteredMaintenance
        );

    }


    /* =====================================================
       RENDER EVERYTHING
    ====================================================== */

    function renderReports() {


        renderSummary();


        renderRentals(
            reportData.rentals
        );


        renderPayments(
            reportData.payments
        );


        renderMaintenance(
            reportData.maintenance
        );

    }


    /* =====================================================
       EVENTS
    ====================================================== */

    if (refreshButton) {

        refreshButton.addEventListener(
            "click",
            function () {

                loadReportData();

            }
        );

    }


    if (searchInput) {

        searchInput.addEventListener(
            "input",
            function () {

                searchReports(
                    this.value
                );

            }
        );

    }


    /* =====================================================
       INITIAL LOAD
    ====================================================== */

    loadReportData();

})();