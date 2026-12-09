/* =========================================================
   VRMS CUSTOMER PORTAL
   BROWSE VEHICLES
========================================================= */

document.addEventListener("DOMContentLoaded", function () {
    "use strict";

    const sidebar = document.getElementById("sidebar");
    const mobileMenuButton = document.getElementById("mobileMenuButton");
    const logoutButton = document.getElementById("logoutButton");

    const customerAvatar = document.getElementById("customerAvatar");
    const topbarCustomerName = document.getElementById("topbarCustomerName");

    const vehicleSearch = document.getElementById("vehicleSearch");
    const typeFilter = document.getElementById("typeFilter");
    const brandFilter = document.getElementById("brandFilter");
    const priceFilter = document.getElementById("priceFilter");
    const availabilityFilter = document.getElementById("availabilityFilter");
    const priceSort = document.getElementById("priceSort");

    const clearFiltersButton = document.getElementById("clearFiltersButton");
    const gridViewButton = document.getElementById("gridViewButton");
    const listViewButton = document.getElementById("listViewButton");

    const vehicleGrid = document.getElementById("vehicleGrid");
    const resultCount = document.getElementById("resultCount");

    const toast = document.getElementById("toast");
    const toastMessage = document.getElementById("toastMessage");

    let allVehicles = [];
    let filteredVehicles = [];
    let toastTimer = null;

    /* -----------------------------------------------------
       HELPERS
    ----------------------------------------------------- */

    function escapeHtml(value) {
        return String(value ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    function getVehicleTypeName(vehicle) {
        return typeof getVehicleType === "function"
            ? getVehicleType(vehicle)
            : (vehicle.vehicleTypeName || "Vehicle");
    }

    function getVehicleSeatsValue(vehicle) {
        return typeof getVehicleSeats === "function"
            ? getVehicleSeats(vehicle)
            : (vehicle.seats ?? "—");
    }

    function getVehicleFuelValue(vehicle) {
        return typeof getVehicleFuel === "function"
            ? getVehicleFuel(vehicle)
            : (vehicle.fuelType || "—");
    }

    function getVehicleTransmissionValue(vehicle) {
        return typeof getVehicleTransmission === "function"
            ? getVehicleTransmission(vehicle)
            : (vehicle.transmission || "—");
    }

    function getVehicleImagePath(vehicle) {
        const imagePath = typeof getVehicleImage === "function"
            ? getVehicleImage(vehicle)
            : (vehicle.imagePath || "");

        if (
            typeof imagePath === "string" &&
            (
                imagePath.startsWith("/vehicle-images/") ||
                imagePath.startsWith("/images/")
            )
        ) {
            return imagePath;
        }

        return "";
    }

    function formatCurrency(value) {
        const amount = Number(value);

        if (!Number.isFinite(amount)) {
            return "₹0";
        }

        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2
        }).format(amount);
    }

    /* -----------------------------------------------------
       CUSTOMER SESSION
    ----------------------------------------------------- */

    async function loadCustomer() {
        try {
            const response = await fetch("/api/auth/me", {
                method: "GET",
                credentials: "include",
                cache: "no-store"
            });

            if (!response.ok) {
                throw new Error("Unable to verify customer session.");
            }

            const data = await response.json();

            if (data.role === "CUSTOMER") {
                const name = data.customerName || "Customer";

                topbarCustomerName.textContent = name;
                customerAvatar.textContent = name.charAt(0).toUpperCase();
                return true;
            }

            window.location.replace("customer-login.html");
            return false;
        } catch (error) {
            console.error("Customer session error:", error);
            window.location.replace("customer-login.html");
            return false;
        }
    }

    /* -----------------------------------------------------
       LOAD VEHICLES FROM API
    ----------------------------------------------------- */

    async function loadVehicles() {
        vehicleGrid.innerHTML = `
            <div class="loading-state">
                <div class="loader"></div>
                <p>Loading vehicles...</p>
            </div>
        `;

        try {
            const response = await fetch("/api/vehicles", {
                method: "GET",
                credentials: "include",
                cache: "no-store",
                headers: {
                    "Accept": "application/json"
                }
            });

            if (!response.ok) {
                throw new Error(
                    `Vehicle API returned HTTP ${response.status}.`
                );
            }

            const vehicles = await response.json();

            if (!Array.isArray(vehicles)) {
                throw new Error("The vehicle API returned an invalid response.");
            }

            allVehicles = vehicles.filter(function (vehicle) {
                return String(vehicle.status || "").trim().toLowerCase() !== "retired";
            });

            populateBrandFilter();
            populateTypeFilter();
            applyFilters();
        } catch (error) {
            console.error("Vehicle loading error:", error);

            resultCount.textContent = "0 Vehicles";

            vehicleGrid.innerHTML = `
                <div class="empty-state">
                    <strong>Unable to load vehicles</strong>
                    <span>
                        Please refresh the page and try again.
                    </span>
                </div>
            `;
        }
    }

    /* -----------------------------------------------------
       BRAND FILTER
    ----------------------------------------------------- */

    function populateBrandFilter() {
        const brands = [
            ...new Set(
                allVehicles
                    .map(function (vehicle) {
                        return String(vehicle.brand || "").trim();
                    })
                    .filter(Boolean)
            )
        ].sort(function (a, b) {
            return a.localeCompare(b);
        });

        brandFilter.innerHTML = `
            <option value="all">All Brands</option>
        `;

        brands.forEach(function (brand) {
            const option = document.createElement("option");

            option.value = brand.toLowerCase();
            option.textContent = brand;

            brandFilter.appendChild(option);
        });
    }

    /* -----------------------------------------------------
       TYPE FILTER
    ----------------------------------------------------- */

    function populateTypeFilter() {
        const types = [
            ...new Set(
                allVehicles
                    .map(getVehicleTypeName)
                    .filter(function (type) {
                        return type && type !== "Vehicle";
                    })
            )
        ].sort(function (a, b) {
            return a.localeCompare(b);
        });

        typeFilter.innerHTML = `
            <option value="all">All Types</option>
        `;

        types.forEach(function (type) {
            const option = document.createElement("option");

            option.value = type.toLowerCase();
            option.textContent = type;

            typeFilter.appendChild(option);
        });
    }

    /* -----------------------------------------------------
       FILTERING
    ----------------------------------------------------- */

    function applyFilters() {
        const search = vehicleSearch.value.trim().toLowerCase();
        const selectedBrand = brandFilter.value;
        const selectedType = typeFilter.value;
        const selectedPrice = priceFilter.value;
        const selectedAvailability = availabilityFilter.value;

        filteredVehicles = allVehicles.filter(function (vehicle) {
            const brand = String(vehicle.brand || "").toLowerCase();
            const model = String(vehicle.model || "").toLowerCase();
            const type = getVehicleTypeName(vehicle).toLowerCase();
            const status = String(vehicle.status || "").trim().toLowerCase();

            const searchableFields = [
                brand,
                model,
                type,
                String(vehicle.fuelType || "").toLowerCase(),
                String(vehicle.transmission || "").toLowerCase(),
                String(vehicle.luggageCapacity || "").toLowerCase(),
                status
            ];

            const matchesSearch =
                !search ||
                searchableFields.some(function (field) {
                    return field.includes(search);
                });

            const matchesBrand =
                selectedBrand === "all" ||
                brand === selectedBrand;

            const matchesType =
                selectedType === "all" ||
                type === selectedType;

            const matchesAvailability =
                selectedAvailability === "all" ||
                (selectedAvailability === "available"
                    ? status === "available"
                    : status !== "available");

            const price = Number(vehicle.dailyRate || 0);
            let matchesPrice = true;

            switch (selectedPrice) {
                case "0-1500":
                    matchesPrice = price < 1500;
                    break;

                case "1500-2000":
                    matchesPrice = price >= 1500 && price <= 2000;
                    break;

                case "2000-3000":
                    matchesPrice = price > 2000 && price <= 3000;
                    break;

                case "3000+":
                    matchesPrice = price > 3000;
                    break;
            }

            return (
                matchesSearch &&
                matchesBrand &&
                matchesType &&
                matchesPrice &&
                matchesAvailability
            );
        });

        if (priceSort.value === "low-to-high") {
            filteredVehicles.sort(function (a, b) {
                return Number(a.dailyRate || 0) - Number(b.dailyRate || 0);
            });
        } else if (priceSort.value === "high-to-low") {
            filteredVehicles.sort(function (a, b) {
                return Number(b.dailyRate || 0) - Number(a.dailyRate || 0);
            });
        }

        renderVehicles();
        updateClearButton();
    }

    /* -----------------------------------------------------
       RENDER CARDS
    ----------------------------------------------------- */

    function renderVehicles() {
        const count = filteredVehicles.length;

        resultCount.textContent =
            `${count} ${count === 1 ? "Vehicle" : "Vehicles"}`;

        if (count === 0) {
            vehicleGrid.innerHTML = `
                <div class="empty-state">
                    <strong>No vehicles found</strong>
                    <span>Try changing your search or filters.</span>
                </div>
            `;

            return;
        }

        vehicleGrid.innerHTML = "";

        filteredVehicles.forEach(function (vehicle) {
            vehicleGrid.appendChild(createVehicleCard(vehicle));
        });
    }

    function createVehicleCard(vehicle) {
        const card = document.createElement("article");
        card.className = "vehicle-card";

        const id = vehicle.vehicleId;
        const brand = vehicle.brand || "Vehicle";
        const model = vehicle.model || "Model";
        const type = getVehicleTypeName(vehicle);

        const seats = getVehicleSeatsValue(vehicle);
        const fuel = getVehicleFuelValue(vehicle);
        const airConditioning = typeof getVehicleAirConditioning === "function"
            ? getVehicleAirConditioning(vehicle)
            : (typeof vehicle.airConditioning === "boolean"
                ? (vehicle.airConditioning ? "Yes" : "No")
                : (vehicle.airConditioning || "—"));
        const luggage = typeof getVehicleLuggage === "function"
            ? getVehicleLuggage(vehicle)
            : (vehicle.luggageCapacity || "—");
        const transmission = getVehicleTransmissionValue(vehicle);
        const imagePath = getVehicleImagePath(vehicle);
        const dailyRate = formatCurrency(vehicle.dailyRate);
        const status = String(vehicle.status || "Unknown");
        const statusClass = status.trim().toLowerCase() === "available"
            ? ""
            : " unavailable";

        const imageHTML = imagePath
            ? `
                <img
                    src="${escapeHtml(imagePath)}"
                    alt="${escapeHtml(`${brand} ${model}`)}"
                    loading="lazy">
              `
            : `
                <div class="vehicle-placeholder"><span>Photo unavailable</span></div>
              `;

        card.innerHTML = `
            <div class="vehicle-image">
                ${imageHTML}

                <span class="vehicle-status${statusClass}">
                    ${escapeHtml(status)}
                </span>
            </div>

            <div class="vehicle-body">
                <div class="vehicle-brand">
                    ${escapeHtml(brand)}
                </div>

                <h3>${escapeHtml(model)}</h3>
                <p class="vehicle-type-label">${escapeHtml(type)}</p>

                <div class="vehicle-basic-info">
                    <span class="vehicle-basic-item">
                        ${escapeHtml(seats)} Seats
                    </span>

                    <span class="vehicle-basic-item">
                        ${escapeHtml(fuel)}
                    </span>

                    <span class="vehicle-basic-item">
                        ${escapeHtml(transmission)}
                    </span>

                    <span class="vehicle-basic-item">
                        A/C: ${escapeHtml(airConditioning)}
                    </span>

                    <span class="vehicle-basic-item">
                        Luggage: ${escapeHtml(luggage)}
                    </span>
                </div>

                <p class="vehicle-rate">${escapeHtml(dailyRate)} <span>/ day</span></p>
            </div>

            <div class="vehicle-footer">
                <button type="button" class="details-button">
                    View Details →
                </button>
            </div>
        `;

        const imageElement = card.querySelector(".vehicle-image img");

        if (imageElement) {
            imageElement.addEventListener("error", function () {
                const placeholder = document.createElement("div");

                placeholder.className = "vehicle-placeholder";
                placeholder.innerHTML = "<span>Photo unavailable</span>";

                imageElement.replaceWith(placeholder);
            });
        }

        card.querySelector(".details-button").addEventListener(
            "click",
            function () {
                window.location.href =
                    "vehicle-details.html?vehicleId=" +
                    encodeURIComponent(id);
            }
        );

        return card;
    }

    /* -----------------------------------------------------
       FILTER RESET
    ----------------------------------------------------- */

    function updateClearButton() {
        const active =
            vehicleSearch.value.trim() !== "" ||
            brandFilter.value !== "all" ||
            typeFilter.value !== "all" ||
            priceFilter.value !== "all" ||
            availabilityFilter.value !== "available" ||
            priceSort.value !== "default";

        clearFiltersButton.classList.toggle("visible", active);
    }

    clearFiltersButton.addEventListener("click", function () {
        vehicleSearch.value = "";
        brandFilter.value = "all";
        typeFilter.value = "all";
        priceFilter.value = "all";
        availabilityFilter.value = "available";
        priceSort.value = "default";

        applyFilters();
    });

    vehicleSearch.addEventListener("input", applyFilters);
    brandFilter.addEventListener("change", applyFilters);
    typeFilter.addEventListener("change", applyFilters);
    priceFilter.addEventListener("change", applyFilters);
    availabilityFilter.addEventListener("change", applyFilters);
    priceSort.addEventListener("change", applyFilters);

    /* -----------------------------------------------------
       GRID / LIST VIEW
    ----------------------------------------------------- */

    gridViewButton.addEventListener("click", function () {
        vehicleGrid.classList.remove("list-view");
        gridViewButton.classList.add("active");
        listViewButton.classList.remove("active");
    });

    listViewButton.addEventListener("click", function () {
        vehicleGrid.classList.add("list-view");
        listViewButton.classList.add("active");
        gridViewButton.classList.remove("active");
    });

    /* -----------------------------------------------------
       MOBILE MENU
    ----------------------------------------------------- */

    mobileMenuButton.addEventListener("click", function () {
        sidebar.classList.toggle("open");
    });

    /* -----------------------------------------------------
       FUTURE LINKS
    ----------------------------------------------------- */

    document.querySelectorAll(".future-link").forEach(function (link) {
        link.addEventListener("click", function (event) {
            event.preventDefault();

            showToast(
                link.dataset.message ||
                "This feature will be connected next."
            );
        });
    });

    /* -----------------------------------------------------
       LOGOUT
    ----------------------------------------------------- */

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
            window.location.href = "index.html";
        }
    });

    /* -----------------------------------------------------
       TOAST
    ----------------------------------------------------- */

    function showToast(message) {
        toastMessage.textContent = message;
        toast.classList.add("show");

        clearTimeout(toastTimer);

        toastTimer = window.setTimeout(function () {
            toast.classList.remove("show");
        }, 2500);
    }

    /* -----------------------------------------------------
       INITIALIZATION
    ----------------------------------------------------- */

    async function initialize() {
        const authenticated = await loadCustomer();

        if (!authenticated) {
            return;
        }

        await loadVehicles();
    }

    initialize();
});