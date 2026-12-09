document.addEventListener(
    "DOMContentLoaded",
    function () {


        /* =====================================================
           ELEMENTS
           ===================================================== */

        const sidebar =
            document.getElementById(
                "sidebar"
            );


        const mobileMenuButton =
            document.getElementById(
                "mobileMenuButton"
            );


        const logoutButton =
            document.getElementById(
                "logoutButton"
            );


        const customerAvatar =
            document.getElementById(
                "customerAvatar"
            );


        const topbarCustomerName =
            document.getElementById(
                "topbarCustomerName"
            );


        const welcomeCustomerName =
            document.getElementById(
                "welcomeCustomerName"
            );


        const previewGrid =
            document.getElementById(
                "previewGrid"
            );


        const toast =
            document.getElementById(
                "toast"
            );


        const toastMessage =
            document.getElementById(
                "toastMessage"
            );


        let toastTimer = null;


        /* =====================================================
           TOAST
           ===================================================== */

        function showToast(
            message
        ) {

            toastMessage.textContent =
                message;


            toast.classList.add(
                "show"
            );


            clearTimeout(
                toastTimer
            );


            toastTimer =
                setTimeout(
                    function () {

                        toast.classList.remove(
                            "show"
                        );

                    },
                    2500
                );
        }


        /* =====================================================
           CUSTOMER SESSION
           ===================================================== */

        async function loadCustomer() {

            try {

                const response =
                    await fetch(
                        "/api/auth/me",
                        {
                            method:
                                "GET",

                            credentials:
                                "include",

                            cache:
                                "no-store"
                        }
                    );


                if (!response.ok) {

                    throw new Error(
                        "Unable to verify customer session."
                    );
                }


                const data =
                    await response.json();

                if (data.role !== "CUSTOMER") {
                    window.location.replace("customer-login.html");
                    return false;
                }

                displayCustomer(data.customerName || "Customer");
                return true;

            } catch (error) {
                console.error(
                    "Customer session error:",
                    error
                );
                window.location.replace("customer-login.html");
                return false;
            }
        }


        /* =====================================================
           DISPLAY CUSTOMER
           ===================================================== */

        function displayCustomer(
            name
        ) {

            topbarCustomerName.textContent =
                name;


            welcomeCustomerName.textContent =
                name;


            customerAvatar.textContent =
                name
                    .charAt(0)
                    .toUpperCase();
        }


        /* =====================================================
           LOAD VEHICLES
           ===================================================== */

        async function loadPreviewVehicles() {

            try {

                const response =
                    await fetch(
                        "/api/vehicles",
                        {
                            method:
                                "GET",

                            credentials:
                                "include",

                            cache:
                                "no-store"
                        }
                    );


                if (!response.ok) {
                    const message = await response.text();

                    throw new Error(
                        message ||
                        `Vehicle service returned HTTP ${response.status}.`
                    );
                }


                const vehicles =
                    await response.json();

                if (!Array.isArray(vehicles)) {
                    throw new Error(
                        "The vehicle service returned an invalid response."
                    );
                }


                const availableVehicles =
                    vehicles
                        .filter(
                            function (vehicle) {

                                return (
                                    String(
                                        vehicle.status
                                    ).toLowerCase() ===
                                    "available"
                                );

                            }
                        )
                        .slice(
                            0,
                            4
                        );

                document.getElementById("availableVehicleCount").textContent =
                    String(vehicles.filter(function (vehicle) {
                        return String(vehicle.status || "").toLowerCase() === "available";
                    }).length);

                renderPreviewVehicles(
                    availableVehicles
                );


            } catch (error) {

                console.error(
                    "Vehicle loading error:",
                    error
                );

                const errorState = document.createElement("div");
                errorState.className = "preview-loading";
                errorState.setAttribute("role", "alert");
                errorState.textContent =
                    `Unable to load vehicles. ${error.message || "Please try again later."}`;
                previewGrid.replaceChildren(errorState);
            }
        }

        async function loadCustomerStats() {
            const [rentalsResponse, summaryResponse] = await Promise.all([
                fetch("/api/rentals/mine", {
                    credentials: "include",
                    cache: "no-store"
                }),
                fetch("/api/customer/payments/summary", {
                    credentials: "include",
                    cache: "no-store"
                })
            ]);

            if (!rentalsResponse.ok) {
                throw new Error("Unable to load your rentals.");
            }

            const rentals = await rentalsResponse.json();

            if (!Array.isArray(rentals)) {
                throw new Error("The rental overview response is invalid.");
            }

            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const upcoming = rentals.filter(function (rental) {
                const status = String(rental.status || "").toLowerCase();
                const startDate = rental.rentalDate
                    ? new Date(`${rental.rentalDate}T00:00:00`)
                    : null;

                return status === "upcoming"
                    || (status === "active" && startDate && startDate > today);
            });

            document.getElementById("myRentalCount").textContent = String(rentals.length);
            document.getElementById("upcomingRentalCount").textContent = String(upcoming.length);

            /*
             * Total Spent is calculated on the server from approved
             * (Paid) payment rows only. Pending and Rejected payments
             * never contribute, and split payments are already summed
             * per transaction, so the dashboard can never double count.
             */
            const totalSpentElement = document.getElementById("totalSpent");

            if (summaryResponse.ok) {
                const summary = await summaryResponse.json();

                totalSpentElement.textContent =
                    formatCurrency(Number(summary.totalSpent || 0));
            } else {
                totalSpentElement.textContent = "—";
            }
        }

        function formatCurrency(value) {
            const amount = Number(value);
            return Number.isFinite(amount)
                ? new Intl.NumberFormat("en-IN", {
                    style: "currency",
                    currency: "INR",
                    maximumFractionDigits: 2
                }).format(amount)
                : "—";
        }


        /* =====================================================
           RENDER PREVIEW VEHICLES
           ===================================================== */

        function renderPreviewVehicles(
            vehicles
        ) {

            if (
                vehicles.length === 0
            ) {

                previewGrid.innerHTML = `

                    <div class="preview-loading">

                        <strong>
                            No vehicles currently available
                        </strong>

                        <span>
                            Please check again later.
                        </span>

                    </div>

                `;

                return;
            }


            previewGrid.innerHTML =
                "";


            vehicles.forEach(
                function (vehicle) {

                    const card =
                        createPreviewCard(
                            vehicle
                        );


                    previewGrid.appendChild(
                        card
                    );

                }
            );
        }


        /* =====================================================
           CREATE PREVIEW CARD
           ===================================================== */

        function createPreviewCard(
            vehicle
        ) {

            const card =
                document.createElement(
                    "article"
                );


            card.className =
                "preview-card";


            const id =
                vehicle.vehicleId;


            const brand =
                vehicle.brand ||
                "Vehicle";


            const model =
                vehicle.model ||
                "Model";


            const seats = getVehicleSeats(vehicle);

            const fuel = getVehicleFuel(vehicle);
            const image = getVehicleImage(vehicle);
            const dailyRate = formatCurrency(vehicle.dailyRate);


            let imageHTML;


            if (image) {

                imageHTML = `

                    <img
                        src="${escapeHtml(image)}"
                        alt="${escapeHtml(
                            brand +
                            " " +
                            model
                        )}"
                    >

                `;

            } else {

                imageHTML = `

                    <div class="preview-placeholder">
                        <span>Photo unavailable</span>
                    </div>

                `;
            }


            card.innerHTML = `

                <div class="preview-image">

                    ${imageHTML}

                    <span class="preview-status">
                        Available
                    </span>

                </div>


                <div class="preview-body">

                    <div class="preview-brand">
                        ${escapeHtml(brand)}
                    </div>


                    <h3>
                        ${escapeHtml(model)}
                    </h3>


                    <div class="preview-info">

                        <span>
                            ${escapeHtml(getVehicleType(vehicle))}
                        </span>

                        <span>
                            ${escapeHtml(
                                String(seats)
                            )} Seats
                        </span>

                        <span>
                            ${escapeHtml(
                                String(fuel)
                            )}
                        </span>

                        <span>
                            ${escapeHtml(
                                String(getVehicleTransmission(vehicle))
                            )}
                        </span>

                    </div>

                    <p class="preview-rate">${escapeHtml(dailyRate)} <span>/ day</span></p>

                </div>


                <div class="preview-footer">

                    <button
                        type="button"
                        class="preview-details-button"
                    >
                        View Details →
                    </button>

                </div>

            `;


            card.querySelector(
                ".preview-details-button"
            ).addEventListener(
                "click",
                function () {

                    window.location.href =
                        "vehicle-details.html?vehicleId=" +
                        encodeURIComponent(
                            id
                        );

                }
            );

            const imageElement = card.querySelector(".preview-image img");
            if (imageElement) {
                imageElement.addEventListener("error", function () {
                    const fallback = document.createElement("div");
                    fallback.className = "preview-placeholder";
                    fallback.innerHTML = "<span>Photo unavailable</span>";
                    imageElement.replaceWith(fallback);
                }, { once: true });
            }

            return card;
        }


        /* =====================================================
           HTML SAFETY
           ===================================================== */

        function escapeHtml(
            value
        ) {

            return String(
                value
            )
                .replaceAll(
                    "&",
                    "&amp;"
                )
                .replaceAll(
                    "<",
                    "&lt;"
                )
                .replaceAll(
                    ">",
                    "&gt;"
                )
                .replaceAll(
                    '"',
                    "&quot;"
                )
                .replaceAll(
                    "'",
                    "&#039;"
                );
        }


        /* =====================================================
           MOBILE MENU
           ===================================================== */

        mobileMenuButton.addEventListener(
            "click",
            function () {

                sidebar.classList.toggle(
                    "open"
                );
            }
        );


        /* =====================================================
           FUTURE LINKS
           ===================================================== */

        document
            .querySelectorAll(
                ".future-link"
            )
            .forEach(
                function (link) {

                    link.addEventListener(
                        "click",
                        function (event) {

                            event.preventDefault();


                            showToast(
                                link.dataset.message
                            );
                        }
                    );

                }
            );


        /* =====================================================
           LOGOUT
           ===================================================== */

        logoutButton.addEventListener(
            "click",
            async function () {

                try {

                    await fetch(
                        "/api/auth/logout",
                        {
                            method:
                                "POST",

                            credentials:
                                "include"
                        }
                    );

                } catch (error) {

                    console.error(
                        "Logout error:",
                        error
                    );

                } finally {

                    sessionStorage.clear();

                    window.location.href =
                        "index.html";
                }
            }
        );


        /* =====================================================
           INITIALIZE
           ===================================================== */

        async function initialize() {

            const authenticated =
                await loadCustomer();


            if (!authenticated) {
                return;
            }


            await Promise.all([
                loadPreviewVehicles(),
                loadCustomerStats().catch(function (error) {
                    console.error("Customer dashboard stats error:", error);
                    document.getElementById("myRentalCount").textContent = "—";
                    document.getElementById("upcomingRentalCount").textContent = "—";
                    document.getElementById("totalSpent").textContent = "—";
                    showToast("Unable to load your rental overview.");
                })
            ]);


            /*
             * Approval happens in the admin module, so refresh the
             * statistics whenever the customer returns to this tab.
             */
            function refreshStats() {
                loadCustomerStats().catch(function (error) {
                    console.error("Customer dashboard refresh error:", error);
                });
            }


            window.addEventListener("pageshow", function (event) {
                if (event.persisted) {
                    refreshStats();
                }
            });


            document.addEventListener("visibilitychange", function () {
                if (document.visibilityState === "visible") {
                    refreshStats();
                }
            });
        }


        initialize();

    }
);