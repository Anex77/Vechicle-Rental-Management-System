/* =========================================================
   VRMS CUSTOMER PORTAL
   VEHICLE DETAILS
========================================================= */

document.addEventListener("DOMContentLoaded", function () {
    "use strict";

    /* -----------------------------------------------------
       URL
    ----------------------------------------------------- */

    const params = new URLSearchParams(window.location.search);
    const vehicleId = params.get("vehicleId");

    /* -----------------------------------------------------
       ELEMENTS
    ----------------------------------------------------- */

    const sidebar = document.getElementById("sidebar");
    const mobileMenuButton = document.getElementById("mobileMenuButton");
    const logoutButton = document.getElementById("logoutButton");

    const customerAvatar = document.getElementById("customerAvatar");
    const topbarCustomerName = document.getElementById("topbarCustomerName");

    const detailsPage = document.getElementById("detailsPage");

    const vehicleImage = document.getElementById("vehicleImage");
    const vehicleStatus = document.getElementById("vehicleStatus");

    const vehicleBrand = document.getElementById("vehicleBrand");
    const vehicleName = document.getElementById("vehicleName");
    const vehicleType = document.getElementById("vehicleType");

    const dailyRate = document.getElementById("dailyRate");
    const availabilityText = document.getElementById("availabilityText");

    const detailBrand = document.getElementById("detailBrand");
    const detailModel = document.getElementById("detailModel");
    const detailType = document.getElementById("detailType");
    const detailSeats = document.getElementById("detailSeats");
    const detailFuel = document.getElementById("detailFuel");
    const detailTransmission = document.getElementById("detailTransmission");
    const detailAC = document.getElementById("detailAC");
    const detailLuggage = document.getElementById("detailLuggage");
    const detailVehicleId = document.getElementById("detailVehicleId");
    const detailRegistration = document.getElementById("detailRegistration");
    const detailAvailability = document.getElementById("detailAvailability");

    const pickupDate = document.getElementById("pickupDate");
    const returnDate = document.getElementById("returnDate");
    const rentalDays = document.getElementById("rentalDays");

    const summaryDailyRate = document.getElementById("summaryDailyRate");
    const totalCost = document.getElementById("totalCost");

    const continueBookingButton =
        document.getElementById("continueBookingButton");

    const bookingMessage = document.getElementById("bookingMessage");

    let currentVehicle = null;
    let authenticatedCustomer = false;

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

    function getVehicleTypeName(vehicle) {
        return typeof getVehicleType === "function"
            ? getVehicleType(vehicle)
            : (vehicle.vehicleTypeName || "Vehicle");
    }

    function getSeats(vehicle) {
        return typeof getVehicleSeats === "function"
            ? getVehicleSeats(vehicle)
            : (vehicle.seats ?? "—");
    }

    function getFuel(vehicle) {
        return typeof getVehicleFuel === "function"
            ? getVehicleFuel(vehicle)
            : (vehicle.fuelType || "—");
    }

    function getTransmission(vehicle) {
        return typeof getVehicleTransmission === "function"
            ? getVehicleTransmission(vehicle)
            : (vehicle.transmission || "—");
    }

    function getAirConditioning(vehicle) {
        return typeof getVehicleAirConditioning === "function"
            ? getVehicleAirConditioning(vehicle)
            : (
                typeof vehicle.airConditioning === "boolean"
                    ? (vehicle.airConditioning ? "Yes" : "No")
                    : "—"
            );
    }

    function getLuggage(vehicle) {
        return typeof getVehicleLuggage === "function"
            ? getVehicleLuggage(vehicle)
            : (vehicle.luggageCapacity || "—");
    }

    function getImagePath(vehicle) {
        const sharedImagePath = typeof getVehicleImage === "function"
            ? getVehicleImage(vehicle)
            : "";
        const imagePath = sharedImagePath
            || vehicle.imagePath
            || vehicle.image_path
            || vehicle.image
            || "";

        if (
            typeof imagePath === "string" &&
            (
                imagePath.startsWith("/vehicle-images/") ||
                imagePath.startsWith("/images/")
            )
        ) {
            return imagePath.replace(/ /g, "%20");
        }

        return "";
    }

    function localDateString(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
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
                throw new Error("Session check failed.");
            }

            const data = await response.json();

            if (data.role === "CUSTOMER") {
                const name = data.customerName || "Customer";

                topbarCustomerName.textContent = name;
                customerAvatar.textContent = name.charAt(0).toUpperCase();
                authenticatedCustomer = true;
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
       LOAD SELECTED VEHICLE
    ----------------------------------------------------- */

    async function loadVehicle() {
        if (!vehicleId) {
            showError("No vehicle was selected.");
            return;
        }

        try {
            const response = await fetch(
                `/api/vehicles/${encodeURIComponent(vehicleId)}`,
                {
                    method: "GET",
                    credentials: "include",
                    cache: "no-store",
                    headers: {
                        "Accept": "application/json"
                    }
                }
            );

            if (!response.ok) {
                if (response.status === 404) {
                    throw new Error("Vehicle could not be found.");
                }

                throw new Error("Unable to load vehicle details.");
            }

            currentVehicle = await response.json();

            if (
                !currentVehicle ||
                String(currentVehicle.vehicleId) !== String(vehicleId)
            ) {
                throw new Error("Vehicle could not be found.");
            }

            renderVehicle(currentVehicle);
            calculateCost();
        } catch (error) {
            console.error("Vehicle loading error:", error);

            showError(
                error.message || "Unable to load vehicle details."
            );
        }
    }

    /* -----------------------------------------------------
       RENDER VEHICLE DETAILS
    ----------------------------------------------------- */

    function renderVehicle(vehicle) {
        const id = vehicle.vehicleId;
        const brand = vehicle.brand || "Vehicle";
        const model = vehicle.model || "Model";
        const type = getVehicleTypeName(vehicle);
        const imagePath = getImagePath(vehicle);
        const rate = Number(vehicle.dailyRate || 0);
        const status = vehicle.status || "Unknown";

        const isAvailable =
            String(status).toLowerCase() === "available";

        // Hero information
        vehicleBrand.textContent = brand;
        vehicleName.textContent = model;
        vehicleType.textContent = type;

        dailyRate.textContent = formatCurrency(rate);
        summaryDailyRate.textContent = formatCurrency(rate);

        // Actual vehicle specifications
        detailBrand.textContent = brand;
        detailModel.textContent = model;
        detailType.textContent = type;
        detailSeats.textContent = getSeats(vehicle);
        detailFuel.textContent = getFuel(vehicle);
        detailTransmission.textContent = getTransmission(vehicle);
        detailAC.textContent = getAirConditioning(vehicle);
        detailLuggage.textContent = getLuggage(vehicle);

        detailVehicleId.textContent = id;
        detailRegistration.textContent =
            vehicle.registrationNumber || "—";

        detailAvailability.textContent = status;
        vehicleStatus.textContent = status;

        availabilityText.textContent = isAvailable
            ? "● Available for rental"
            : `● ${status}`;

        const showImageFallback = function () {
            const fallback = document.createElement("div");
            fallback.className = "vehicle-image-fallback";
            fallback.textContent = "Photo unavailable";
            vehicleImage.replaceChildren(fallback);
        };

        if (imagePath) {
            const image = document.createElement("img");
            image.src = imagePath;
            image.alt = `${brand} ${model}`;
            image.addEventListener("error", showImageFallback, { once: true });
            vehicleImage.replaceChildren(image);
        } else {
            showImageFallback();
        }

        continueBookingButton.disabled = !isAvailable;

        if (!isAvailable) {
            bookingMessage.textContent =
                "This vehicle is currently unavailable for booking.";
        } else {
            bookingMessage.textContent = "";
        }
    }

    /* -----------------------------------------------------
       DATE VALIDATION
    ----------------------------------------------------- */

    function setMinimumDates() {
        const today = localDateString(new Date());

        pickupDate.min = today;
        returnDate.min = today;
    }

    pickupDate.addEventListener("change", function () {
        if (pickupDate.value) {
            returnDate.min = pickupDate.value;

            if (
                returnDate.value &&
                returnDate.value <= pickupDate.value
            ) {
                returnDate.value = "";
            }
        }

        calculateCost();
    });

    returnDate.addEventListener("change", calculateCost);

    /* -----------------------------------------------------
       RENTAL COST ESTIMATE
    ----------------------------------------------------- */

    function calculateCost() {
        bookingMessage.textContent = "";
        bookingMessage.classList.remove("success", "error");

        if (!pickupDate.value || !returnDate.value) {
            rentalDays.textContent = "0 Days";
            totalCost.textContent = "₹0";
            return;
        }

        const start = new Date(`${pickupDate.value}T00:00:00`);
        const end = new Date(`${returnDate.value}T00:00:00`);

        const difference = end.getTime() - start.getTime();

        const days = Math.round(
            difference / (1000 * 60 * 60 * 24)
        );

        if (days <= 0) {
            rentalDays.textContent = "0 Days";
            totalCost.textContent = "₹0";

            bookingMessage.textContent =
                "Return date must be after the pick-up date.";

            return;
        }

        const rate = Number(currentVehicle?.dailyRate || 0);
        const total = days * rate;

        rentalDays.textContent =
            `${days} ${days === 1 ? "Day" : "Days"}`;

        totalCost.textContent = formatCurrency(total);
    }

    /* -----------------------------------------------------
       CONTINUE BOOKING
    ----------------------------------------------------- */

    continueBookingButton.addEventListener("click", async function () {
        if (!currentVehicle) {
            bookingMessage.textContent =
                "Vehicle details have not finished loading.";
            return;
        }

        if (
            String(currentVehicle.status || "").toLowerCase() !==
            "available"
        ) {
            bookingMessage.textContent =
                "This vehicle is not currently available.";
            return;
        }

        if (!pickupDate.value || !returnDate.value) {
            bookingMessage.textContent =
                "Please select both rental dates.";
            return;
        }

        if (returnDate.value <= pickupDate.value) {
            bookingMessage.textContent =
                "Return date must be after the pick-up date.";
            return;
        }

        if (!authenticatedCustomer) {
            bookingMessage.textContent =
                "You need to sign in before creating a booking.";
            window.location.replace("customer-login.html");
            return;
        }

        const bookingPayload = {
            vehicleId: Number(currentVehicle.vehicleId),
            rentalDate: pickupDate.value,
            returnDate: returnDate.value
        };

        continueBookingButton.disabled = true;
        bookingMessage.classList.remove("error");
        bookingMessage.classList.add("success");
        bookingMessage.textContent = "Creating your rental booking...";

        try {
            const response = await fetch("/api/rentals", {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(bookingPayload)
            });

            const message = await response.text();

            if (!response.ok) {
                throw new Error(message || "Unable to create rental.");
            }

            bookingMessage.textContent = "Booking confirmed. Redirecting to My Rentals...";

            setTimeout(function () {
                window.location.href = "my-rentals.html";
            }, 1200);
        } catch (error) {
            console.error("Rental booking error:", error);
            bookingMessage.classList.remove("success");
            bookingMessage.classList.add("error");
            bookingMessage.textContent =
                error.message || "Booking failed. Please try again.";
            continueBookingButton.disabled = false;
        }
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

            bookingMessage.textContent =
                link.dataset.message ||
                "This feature will be connected next.";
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
       ERROR STATE
    ----------------------------------------------------- */

    function showError(message) {
        detailsPage.innerHTML = `
            <div class="info-card" style="text-align:center; padding:50px;">
                <h2>${escapeHtml(message)}</h2>
                <br>
                <a href="browse-vehicles.html">← Back to Vehicles</a>
            </div>
        `;
    }

    /* -----------------------------------------------------
       INITIALIZATION
    ----------------------------------------------------- */

    async function initialize() {
        const authenticated = await loadCustomer();

        if (!authenticated) {
            return;
        }

        setMinimumDates();
        await loadVehicle();
    }

    initialize();
});