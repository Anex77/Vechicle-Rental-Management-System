/* =========================================================
   VEHICLE RENTAL MANAGEMENT SYSTEM
   DASHBOARD
========================================================= */


/* =========================================================
   LOAD GLOBAL SIDEBAR
   Dashboard historically had its own sidebar code.
   We now use the same sidebar.js as every other page.
========================================================= */

(function loadGlobalSidebar() {


    if (
        window.VRMS_SIDEBAR_INITIALIZED
    ) {

        return;

    }


    const existingSidebarScript =
        document.querySelector(
            'script[src$="js/sidebar.js"]'
        );


    if (
        existingSidebarScript
    ) {

        return;

    }


    const sidebarScript =
        document.createElement(
            "script"
        );


    sidebarScript.src =
        "js/sidebar.js";


    sidebarScript.async =
        false;


    document.head.appendChild(
        sidebarScript
    );

})();


/* =========================================================
   DASHBOARD DATA
========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    function () {


        const vehicleList =
            document.getElementById(
                "vehicle-list"
            );


        const rentalList =
            document.getElementById(
                "rental-list"
            );


        const upcomingReturns =
            document.getElementById(
                "upcoming-returns"
            );


        /* =================================================
           LOAD VEHICLES
        ================================================== */

        fetch(
            "/api/vehicles",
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
        )


            .then(
                function (response) {


                    if (!response.ok) {

                        throw new Error(
                            "Failed to load vehicles. HTTP " +
                            response.status
                        );

                    }


                    return response.json();

                }
            )


            .then(
                function (vehicles) {


                    /* =====================================
                       STATISTICS
                    ====================================== */

                    const totalVehicles =
                        vehicles.length;


                    const availableVehicles =
                        vehicles.filter(
                            function (vehicle) {

                                return (
                                    vehicle.status ===
                                    "Available"
                                );

                            }
                        );


                    const rentedVehicles =
                        vehicles.filter(
                            function (vehicle) {

                                return (
                                    vehicle.status ===
                                    "Rented"
                                );

                            }
                        );


                    const maintenanceVehicles =
                        vehicles.filter(
                            function (vehicle) {

                                return (
                                    vehicle.status ===
                                    "Maintenance"
                                );

                            }
                        );


                    /* =====================================
                       TOP STATISTICS
                    ====================================== */

                    const totalVehiclesElement =
                        document.getElementById(
                            "total-vehicles"
                        );


                    const availableVehiclesElement =
                        document.getElementById(
                            "available-vehicles"
                        );


                    const rentedVehiclesElement =
                        document.getElementById(
                            "rented-vehicles"
                        );


                    const maintenanceVehiclesElement =
                        document.getElementById(
                            "maintenance-vehicles"
                        );


                    if (
                        totalVehiclesElement
                    ) {

                        totalVehiclesElement
                            .textContent =
                            totalVehicles;

                    }


                    if (
                        availableVehiclesElement
                    ) {

                        availableVehiclesElement
                            .textContent =
                            availableVehicles.length;

                    }


                    if (
                        rentedVehiclesElement
                    ) {

                        rentedVehiclesElement
                            .textContent =
                            rentedVehicles.length;

                    }


                    if (
                        maintenanceVehiclesElement
                    ) {

                        maintenanceVehiclesElement
                            .textContent =
                            maintenanceVehicles.length;

                    }


                    /* =====================================
                       AVAILABLE VEHICLES
                    ====================================== */

                    if (
                        vehicleList
                    ) {


                        vehicleList.innerHTML =
                            "";


                        availableVehicles.forEach(
                            function (vehicle) {


                                const vehicleRow =
                                    document.createElement(
                                        "div"
                                    );


                                vehicleRow.className =
                                    "vehicle-row";


                                vehicleRow.innerHTML = `

                                    <div class="vehicle-details">

                                        <strong>
                                            ${escapeHtml(
                                                vehicle.brand
                                            )}
                                            ${escapeHtml(
                                                vehicle.model
                                            )}
                                        </strong>


                                        <span>
                                            ${escapeHtml(
                                                vehicle.registrationNumber
                                            )}
                                        </span>

                                    </div>


                                    <div class="vehicle-price">

                                        <strong>
                                            ₹${formatNumber(
                                                vehicle.dailyRate
                                            )}
                                        </strong>


                                        <span>
                                            / day
                                        </span>

                                    </div>


                                    <span class="status available">
                                        ${escapeHtml(
                                            vehicle.status
                                        )}
                                    </span>

                                `;

                                vehicleList.appendChild(
                                    vehicleRow
                                );

                            }
                        );


                        if (
                            availableVehicles.length ===
                            0
                        ) {


                            vehicleList.innerHTML = `

                                <p>
                                    No vehicles are currently available.
                                </p>

                            `;

                        }

                    }


                    /* =====================================
                       FLEET OVERVIEW
                    ====================================== */

                    const fleetAvailable =
                        document.getElementById(
                            "fleet-available-count"
                        );


                    const fleetRented =
                        document.getElementById(
                            "fleet-rented-count"
                        );


                    const fleetMaintenance =
                        document.getElementById(
                            "fleet-maintenance-count"
                        );


                    if (
                        fleetAvailable
                    ) {

                        fleetAvailable.textContent =
                            availableVehicles.length;

                    }


                    if (
                        fleetRented
                    ) {

                        fleetRented.textContent =
                            rentedVehicles.length;

                    }


                    if (
                        fleetMaintenance
                    ) {

                        fleetMaintenance.textContent =
                            maintenanceVehicles.length;

                    }


                    /* =====================================
                       FLEET BAR
                    ====================================== */

                    if (
                        totalVehicles >
                        0
                    ) {


                        const availablePercentage =
                            (
                                availableVehicles.length /
                                totalVehicles
                            ) *
                            100;


                        const rentedPercentage =
                            (
                                rentedVehicles.length /
                                totalVehicles
                            ) *
                            100;


                        const maintenancePercentage =
                            (
                                maintenanceVehicles.length /
                                totalVehicles
                            ) *
                            100;


                        const availableBar =
                            document.getElementById(
                                "fleet-available-bar"
                            );


                        const rentedBar =
                            document.getElementById(
                                "fleet-rented-bar"
                            );


                        const maintenanceBar =
                            document.getElementById(
                                "fleet-maintenance-bar"
                            );


                        if (
                            availableBar
                        ) {

                            availableBar.style.width =
                                availablePercentage +
                                "%";

                        }


                        if (
                            rentedBar
                        ) {

                            rentedBar.style.width =
                                rentedPercentage +
                                "%";

                        }


                        if (
                            maintenanceBar
                        ) {

                            maintenanceBar.style.width =
                                maintenancePercentage +
                                "%";

                        }

                    }

                }
            )


            .catch(
                function (error) {


                    console.error(
                        "Error loading vehicles:",
                        error
                    );


                    if (
                        vehicleList
                    ) {

                        vehicleList.innerHTML = `

                            <p>
                                Unable to load vehicles.
                            </p>

                        `;

                    }

                }
            );


        /* =================================================
           LOAD RECENT RENTALS
        ================================================== */

        fetch(
            "/api/rentals",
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
        )


            .then(
                function (response) {


                    if (!response.ok) {

                        throw new Error(
                            "Failed to load rentals. HTTP " +
                            response.status
                        );

                    }


                    return response.json();

                }
            )


            .then(
                function (rentals) {


                    if (
                        !rentalList
                    ) {

                        return;

                    }


                    rentalList.innerHTML =
                        "";


                    rentals.forEach(
                        function (rental) {


                            const rentalRow =
                                document.createElement(
                                    "div"
                                );


                            rentalRow.className =
                                "rental-row";


                            const customerName =
                                rental.customerName ||
                                "Customer";


                            const customerInitial =
                                customerName
                                    .charAt(0)
                                    .toUpperCase();


                            let statusClass =
                                "rented";


                            if (
                                rental.status ===
                                "Completed"
                            ) {

                                statusClass =
                                    "completed";

                            }


                            rentalRow.innerHTML = `

                                <div class="customer-avatar">

                                    ${escapeHtml(
                                        customerInitial
                                    )}

                                </div>


                                <div class="rental-details">

                                    <strong>

                                        ${escapeHtml(
                                            customerName
                                        )}

                                    </strong>


                                    <span>

                                        ${escapeHtml(
                                            rental.vehicleName
                                        )}

                                    </span>

                                </div>


                                <span
                                    class="status ${statusClass}"
                                >

                                    ${escapeHtml(
                                        rental.status
                                    )}

                                </span>

                            `;


                            rentalList.appendChild(
                                rentalRow
                            );

                        }
                    );


                    if (
                        rentals.length ===
                        0
                    ) {

                        rentalList.innerHTML = `

                            <p>
                                No recent rentals found.
                            </p>

                        `;

                    }

                }
            )


            .catch(
                function (error) {


                    console.error(
                        "Error loading rentals:",
                        error
                    );


                    if (
                        rentalList
                    ) {

                        rentalList.innerHTML = `

                            <p>
                                Unable to load rentals.
                            </p>

                        `;

                    }

                }
            );


        /* =================================================
           LOAD UPCOMING RETURNS
        ================================================== */

        fetch(
            "/api/upcoming-returns",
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
        )


            .then(
                function (response) {


                    if (!response.ok) {

                        throw new Error(
                            "Failed to load upcoming returns. HTTP " +
                            response.status
                        );

                    }


                    return response.json();

                }
            )


            .then(
                function (returns) {


                    if (
                        !upcomingReturns
                    ) {

                        return;

                    }


                    upcomingReturns.innerHTML =
                        "";


                    returns.forEach(
                        function (rental) {


                            const returnRow =
                                document.createElement(
                                    "div"
                                );


                            returnRow.className =
                                "return-row";


                            const customerName =
                                rental.customerName ||
                                "Customer";


                            const customerInitial =
                                customerName
                                    .charAt(0)
                                    .toUpperCase();


                            /* =================================
                               FORMAT DATE
                            ================================== */

                            let formattedDate =
                                "-";


                            if (
                                rental.returnDate
                            ) {


                                const dateParts =
                                    String(
                                        rental.returnDate
                                    ).split(
                                        "-"
                                    );


                                if (
                                    dateParts.length ===
                                    3
                                ) {


                                    const returnDate =
                                        new Date(

                                            Number(
                                                dateParts[0]
                                            ),

                                            Number(
                                                dateParts[1]
                                            ) - 1,

                                            Number(
                                                dateParts[2]
                                            )

                                        );


                                    formattedDate =
                                        returnDate.toLocaleDateString(
                                            "en-IN",
                                            {
                                                day:
                                                    "2-digit",

                                                month:
                                                    "short"
                                            }
                                        );

                                }

                            }


                            returnRow.innerHTML = `

                                <div class="customer-avatar">

                                    ${escapeHtml(
                                        customerInitial
                                    )}

                                </div>


                                <div class="return-details">

                                    <strong>

                                        ${escapeHtml(
                                            customerName
                                        )}

                                    </strong>


                                    <span>

                                        ${escapeHtml(
                                            rental.vehicleName
                                        )}

                                    </span>

                                </div>


                                <div class="return-date">

                                    <strong>

                                        ${escapeHtml(
                                            formattedDate
                                        )}

                                    </strong>

                                </div>

                            `;


                            upcomingReturns.appendChild(
                                returnRow
                            );

                        }
                    );


                    if (
                        returns.length ===
                        0
                    ) {

                        upcomingReturns.innerHTML = `

                            <p>
                                No upcoming returns.
                            </p>

                        `;

                    }

                }
            )


            .catch(
                function (error) {


                    console.error(
                        "Error loading upcoming returns:",
                        error
                    );


                    if (
                        upcomingReturns
                    ) {

                        upcomingReturns.innerHTML = `

                            <p>
                                Unable to load upcoming returns.
                            </p>

                        `;

                    }

                }
            );

    }
);


/* =========================================================
   NUMBER FORMATTER
========================================================= */

function formatNumber(
    value
) {


    const number =
        Number(value);


    if (
        Number.isNaN(number)
    ) {

        return "0";

    }


    return number.toLocaleString(
        "en-IN",
        {
            minimumFractionDigits:
                0,

            maximumFractionDigits:
                2
        }
    );

}


/* =========================================================
   HTML ESCAPE
========================================================= */

function escapeHtml(
    value
) {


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