/* =========================================================
   VEHICLE RENTAL MANAGEMENT SYSTEM
   ADMIN VEHICLE MANAGEMENT
========================================================= */

(function () {
    "use strict";

    /* -----------------------------------------------------
       ELEMENTS
    ----------------------------------------------------- */

    const tableBody = document.getElementById("vehicle-table-body");

    const totalVehicles = document.getElementById("total-vehicles");
    const availableVehicles = document.getElementById("available-vehicles");
    const rentedVehicles = document.getElementById("rented-vehicles");
    const maintenanceVehicles = document.getElementById("maintenance-vehicles");

    const searchInput = document.getElementById("vehicle-search");
    const resultCount = document.getElementById("vehicle-result-count");
    const addButton = document.getElementById("add-vehicle-btn");
    const refreshButton = document.getElementById("refresh-vehicles-btn");

    const modal = document.getElementById("vehicle-modal");
    const modalTitle = document.getElementById("vehicle-modal-title");
    const closeButton = document.getElementById("close-vehicle-modal");
    const cancelButton = document.getElementById("cancel-vehicle-btn");

    const vehicleForm = document.getElementById("vehicle-form");
    const saveButton = document.getElementById("save-vehicle-btn");

    const vehicleIdInput = document.getElementById("vehicle-id");
    const brandInput = document.getElementById("vehicle-brand");
    const modelInput = document.getElementById("vehicle-model");
    const registrationInput = document.getElementById("vehicle-registration");
    const rateInput = document.getElementById("vehicle-rate");
    const typeInput = document.getElementById("vehicle-type");
    const statusInput = document.getElementById("vehicle-status");

    const seatsInput = document.getElementById("vehicle-seats");
    const fuelInput = document.getElementById("vehicle-fuel");
    const transmissionInput = document.getElementById("vehicle-transmission");
    const luggageInput = document.getElementById("vehicle-luggage");
    const airConditioningInput = document.getElementById("vehicle-ac");

    const imageInput = document.getElementById("vehicle-image");
    const imagePreview = document.getElementById("vehicle-image-preview");
    const imagePlaceholder = document.getElementById("vehicle-image-placeholder");
    const selectedFileLabel = document.getElementById("vehicle-selected-file");

    const toast = document.getElementById("vehicle-toast");

    /* -----------------------------------------------------
       STATE
    ----------------------------------------------------- */

    let allVehicles = [];
    let vehicleTypes = [];
    let currentlyEditingImagePath = "";
    let previewObjectUrl = null;
    let toastTimeout = null;

    const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

    const ALLOWED_IMAGE_EXTENSIONS = [
        "jpg",
        "jpeg",
        "png",
        "webp"
    ];

    /* -----------------------------------------------------
       HTML ESCAPING
    ----------------------------------------------------- */

    function escapeHtml(value) {
        if (value === null || value === undefined) {
            return "";
        }

        return String(value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    /* -----------------------------------------------------
       TOAST MESSAGES
    ----------------------------------------------------- */

    function showToast(message, type = "success") {
        if (!toast) {
            window.alert(message);
            return;
        }

        window.clearTimeout(toastTimeout);

        toast.textContent = message;
        toast.className = `vehicle-toast ${type}`;
        toast.hidden = false;

        toastTimeout = window.setTimeout(function () {
            toast.hidden = true;
        }, 5000);
    }

    /* -----------------------------------------------------
       API ERROR HANDLING
    ----------------------------------------------------- */

    async function getResponseError(response) {
        const responseText = await response.text();

        if (!responseText) {
            return `Request failed (${response.status}).`;
        }

        try {
            const errorData = JSON.parse(responseText);

            return (
                errorData.message ||
                errorData.error ||
                errorData.detail ||
                responseText
            );
        } catch (error) {
            return responseText;
        }
    }

    /* -----------------------------------------------------
       CURRENCY FORMATTING
    ----------------------------------------------------- */

    function formatRate(value) {
        const amount = Number(value);

        if (!Number.isFinite(amount)) {
            return "₹0";
        }

        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            minimumFractionDigits: 0,
            maximumFractionDigits: 2
        }).format(amount);
    }

    /* -----------------------------------------------------
       STATUS CLASS
    ----------------------------------------------------- */

    function getStatusClass(status) {
        if (status === "Rented") {
            return "rented";
        }

        if (status === "Maintenance") {
            return "maintenance";
        }

        if (status === "Retired") {
            return "retired";
        }

        return "available";
    }

    /* -----------------------------------------------------
       VEHICLE TYPE HELPERS
    ----------------------------------------------------- */

    function getVehicleTypeName(vehicle) {
        if (
            vehicle.vehicleTypeName &&
            String(vehicle.vehicleTypeName).trim() !== ""
        ) {
            return String(vehicle.vehicleTypeName).trim();
        }

        const matchingType = vehicleTypes.find(function (type) {
            return Number(type.vehicleTypeId) ===
                Number(vehicle.vehicleTypeId);
        });

        return matchingType
            ? matchingType.typeName
            : "Uncategorised";
    }

    function populateTypeDropdown() {
        typeInput.innerHTML = "";

        const placeholder = document.createElement("option");
        placeholder.value = "";
        placeholder.textContent = "Select vehicle type";
        typeInput.appendChild(placeholder);

        vehicleTypes.forEach(function (type) {
            const option = document.createElement("option");

            option.value = type.vehicleTypeId;
            option.textContent = type.typeName;
            option.dataset.typeName = type.typeName;

            typeInput.appendChild(option);
        });

        typeInput.disabled = vehicleTypes.length === 0;
    }

    async function loadVehicleTypes() {
        try {
            const response = await fetch("/api/vehicles/types", {
                method: "GET",
                headers: {
                    "Accept": "application/json"
                }
            });

            if (!response.ok) {
                throw new Error(await getResponseError(response));
            }

            const types = await response.json();

            if (!Array.isArray(types)) {
                throw new Error("The vehicle types response is invalid.");
            }

            vehicleTypes = types.map(function (type) {
                return {
                    vehicleTypeId: type.vehicleTypeId,
                    typeName: type.typeName
                };
            }).filter(function (type) {
                return (
                    type.vehicleTypeId !== null &&
                    type.vehicleTypeId !== undefined &&
                    type.typeName
                );
            });

            populateTypeDropdown();

            if (vehicleTypes.length === 0) {
                showToast(
                    "No vehicle types are available. Check the vehicle type records in the database.",
                    "error"
                );
                return false;
            }

            return true;
        } catch (error) {
            console.error("Vehicle type loading error:", error);

            vehicleTypes = [];
            populateTypeDropdown();

            showToast(
                error.message || "Unable to load vehicle types.",
                "error"
            );

            return false;
        }
    }

    /* -----------------------------------------------------
       SUMMARY CARDS
    ----------------------------------------------------- */

    function updateSummary(vehicles) {
        totalVehicles.textContent = vehicles.length;

        availableVehicles.textContent = vehicles.filter(function (vehicle) {
            return vehicle.status === "Available";
        }).length;

        rentedVehicles.textContent = vehicles.filter(function (vehicle) {
            return vehicle.status === "Rented";
        }).length;

        maintenanceVehicles.textContent = vehicles.filter(function (vehicle) {
            return vehicle.status === "Maintenance";
        }).length;
    }

    /* -----------------------------------------------------
       IMAGE HELPERS
    ----------------------------------------------------- */

    function clearPreviewObjectUrl() {
        if (previewObjectUrl) {
            URL.revokeObjectURL(previewObjectUrl);
            previewObjectUrl = null;
        }
    }

    function getSafeImagePath(imagePath) {
        if (!imagePath || typeof imagePath !== "string") {
            return "";
        }

        const path = imagePath.trim();

        if (
            path.startsWith("/vehicle-images/") ||
            path.startsWith("/images/") ||
            path.startsWith("http://") ||
            path.startsWith("https://")
        ) {
            return path;
        }

        return "";
    }

    function showImagePreview(imagePath) {
        clearPreviewObjectUrl();

        const safePath = getSafeImagePath(imagePath);

        if (safePath) {
            imagePreview.src = safePath;
            imagePreview.hidden = false;
            imagePlaceholder.hidden = true;
        } else {
            imagePreview.removeAttribute("src");
            imagePreview.hidden = true;
            imagePlaceholder.hidden = false;
        }
    }

    function validateImageFile(file) {
        if (!file) {
            return true;
        }

        if (file.size > MAX_IMAGE_SIZE) {
            showToast("The selected image exceeds the 5 MB limit.", "error");
            return false;
        }

        const extension = file.name
            .split(".")
            .pop()
            .toLowerCase();

        if (!ALLOWED_IMAGE_EXTENSIONS.includes(extension)) {
            showToast(
                "Choose a JPG, JPEG, PNG or WebP image.",
                "error"
            );
            return false;
        }

        return true;
    }

    function handleImageSelection() {
        const file = imageInput.files && imageInput.files[0];

        if (!file) {
            selectedFileLabel.textContent = "No new image selected.";
            showImagePreview(currentlyEditingImagePath);
            return;
        }

        if (!validateImageFile(file)) {
            imageInput.value = "";
            selectedFileLabel.textContent = "No new image selected.";
            showImagePreview(currentlyEditingImagePath);
            return;
        }

        clearPreviewObjectUrl();

        previewObjectUrl = URL.createObjectURL(file);
        imagePreview.src = previewObjectUrl;
        imagePreview.hidden = false;
        imagePlaceholder.hidden = true;

        selectedFileLabel.textContent =
            `${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
    }

    imagePreview.addEventListener("error", function () {
        imagePreview.hidden = true;
        imagePlaceholder.hidden = false;
    });

    /* -----------------------------------------------------
       RENDER VEHICLES
    ----------------------------------------------------- */

    function renderVehicles(vehicles) {
        tableBody.innerHTML = "";

        if (vehicles.length === 0) {
            const row = document.createElement("tr");

            row.innerHTML = `
                <td colspan="8" class="vehicle-loading-row">
                    No vehicles match your search.
                </td>
            `;

            tableBody.appendChild(row);
            return;
        }

        vehicles.forEach(function (vehicle) {
            const row = document.createElement("tr");

            const typeName = getVehicleTypeName(vehicle);
            const statusClass = getStatusClass(vehicle.status);

            const vehicleName = [
                vehicle.brand || "",
                vehicle.model || ""
            ].join(" ").trim();

            const seats = vehicle.seats ?? "—";
            const fuel = vehicle.fuelType || "—";
            const transmission = vehicle.transmission || "—";

            const acText = vehicle.airConditioning === true
                ? "AC"
                : vehicle.airConditioning === false
                    ? "Non-AC"
                    : "AC —";

            row.innerHTML = `
                <td>${escapeHtml(vehicle.vehicleId)}</td>

                <td>
                    <div class="vehicle-name-cell">
                        <div class="vehicle-name-text">
                            <strong>${escapeHtml(vehicleName || "Unnamed vehicle")}</strong>
                            <span>${escapeHtml(typeName)}</span>
                        </div>
                    </div>
                </td>

                <td>
                    <span class="vehicle-registration">
                        ${escapeHtml(vehicle.registrationNumber || "—")}
                    </span>
                </td>

                <td>${escapeHtml(typeName)}</td>

                <td>
                    <span class="vehicle-rate">
                        ${formatRate(vehicle.dailyRate)}
                    </span>
                    <span class="vehicle-rate-period">/ day</span>
                </td>

                <td>
                    <div class="vehicle-spec-list">
                        <span class="vehicle-spec-chip">
                            ${escapeHtml(seats)} seats
                        </span>
                        <span class="vehicle-spec-chip">
                            ${escapeHtml(fuel)}
                        </span>
                        <span class="vehicle-spec-chip">
                            ${escapeHtml(transmission)}
                        </span>
                        <span class="vehicle-spec-chip">
                            ${escapeHtml(acText)}
                        </span>
                    </div>
                </td>

                <td>
                    <span class="vehicle-status ${statusClass}">
                        ${escapeHtml(vehicle.status || "Unknown")}
                    </span>
                </td>

                <td>
                    <div class="vehicle-actions">
                        <button
                            type="button"
                            class="vehicle-edit-btn"
                            data-action="edit"
                            data-id="${escapeHtml(vehicle.vehicleId)}">
                            Edit
                        </button>

                        <button
                            type="button"
                            class="vehicle-delete-btn"
                            data-action="delete"
                            data-id="${escapeHtml(vehicle.vehicleId)}">
                            Delete
                        </button>
                    </div>
                </td>
            `;

            tableBody.appendChild(row);
        });
    }

    /* -----------------------------------------------------
       SEARCH / FILTER
    ----------------------------------------------------- */

    function filterVehicles() {
        const keyword = searchInput.value.trim().toLowerCase();

        const filteredVehicles = allVehicles.filter(function (vehicle) {
            const typeName = getVehicleTypeName(vehicle);

            const searchableText = [
                vehicle.vehicleId,
                vehicle.brand,
                vehicle.model,
                vehicle.registrationNumber,
                typeName,
                vehicle.dailyRate,
                vehicle.status,
                vehicle.seats,
                vehicle.fuelType,
                vehicle.transmission,
                vehicle.luggageCapacity
            ].filter(function (value) {
                return value !== null && value !== undefined;
            }).join(" ").toLowerCase();

            return searchableText.includes(keyword);
        });

        renderVehicles(filteredVehicles);

        if (resultCount) {
            resultCount.textContent = keyword
                ? `${filteredVehicles.length} matching vehicle(s)`
                : `${allVehicles.length} vehicle(s) registered in the fleet`;
        }
    }

    /* -----------------------------------------------------
       LOAD VEHICLES
    ----------------------------------------------------- */

    async function loadVehicles() {
        tableBody.innerHTML = `
            <tr>
                <td colspan="8" class="vehicle-loading-row">
                    Loading vehicles...
                </td>
            </tr>
        `;

        try {
            const response = await fetch("/api/vehicles", {
                method: "GET",
                headers: {
                    "Accept": "application/json"
                }
            });

            if (!response.ok) {
                throw new Error(await getResponseError(response));
            }

            const vehicles = await response.json();

            if (!Array.isArray(vehicles)) {
                throw new Error("The vehicles response is invalid.");
            }

            allVehicles = vehicles;

            updateSummary(allVehicles);
            filterVehicles();
        } catch (error) {
            console.error("Vehicle loading error:", error);

            allVehicles = [];
            updateSummary([]);

            tableBody.innerHTML = `
                <tr>
                    <td colspan="8" class="vehicle-loading-row">
                        Unable to load vehicles. Check the server and database connection.
                    </td>
                </tr>
            `;

            if (resultCount) {
                resultCount.textContent = "Vehicle records could not be loaded";
            }

            showToast(
                error.message || "Unable to load vehicles.",
                "error"
            );
        }
    }

    /* -----------------------------------------------------
       RESET FORM
    ----------------------------------------------------- */

    function resetVehicleForm() {
        vehicleForm.reset();

        vehicleIdInput.value = "";
        typeInput.value = "";
        statusInput.value = "Available";
        seatsInput.value = "5";
        airConditioningInput.checked = true;

        imageInput.value = "";
        currentlyEditingImagePath = "";

        selectedFileLabel.textContent = "No new image selected.";
        showImagePreview("");
    }

    /* -----------------------------------------------------
       OPEN / CLOSE MODAL
    ----------------------------------------------------- */

    function openModal() {
        modal.classList.add("active");
        modal.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
    }

    function closeVehicleModal() {
        modal.classList.remove("active");
        modal.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";

        resetVehicleForm();
        saveButton.disabled = false;
        saveButton.textContent = "Save Vehicle";
    }

    async function openAddModal() {
        const typesLoaded = await loadVehicleTypes();

        if (!typesLoaded) {
            return;
        }

        resetVehicleForm();

        modalTitle.textContent = "Add Vehicle";
        saveButton.textContent = "Save Vehicle";

        openModal();
        brandInput.focus();
    }

    /* -----------------------------------------------------
       EDIT VEHICLE
    ----------------------------------------------------- */

    async function editVehicle(id) {
        try {
            const typesLoaded = await loadVehicleTypes();

            if (!typesLoaded) {
                return;
            }

            const response = await fetch(`/api/vehicles/${encodeURIComponent(id)}`, {
                method: "GET",
                headers: {
                    "Accept": "application/json"
                }
            });

            if (!response.ok) {
                throw new Error(await getResponseError(response));
            }

            const vehicle = await response.json();

            resetVehicleForm();

            vehicleIdInput.value = vehicle.vehicleId ?? "";
            brandInput.value = vehicle.brand ?? "";
            modelInput.value = vehicle.model ?? "";
            registrationInput.value = vehicle.registrationNumber ?? "";
            rateInput.value = vehicle.dailyRate ?? "";
            typeInput.value = vehicle.vehicleTypeId ?? "";

            seatsInput.value = vehicle.seats ?? 5;
            fuelInput.value = vehicle.fuelType ?? "";
            transmissionInput.value = vehicle.transmission ?? "";
            luggageInput.value = vehicle.luggageCapacity ?? "";

            airConditioningInput.checked =
                vehicle.airConditioning === true;

            statusInput.value = vehicle.status || "Available";

            currentlyEditingImagePath = vehicle.imagePath || "";
            showImagePreview(currentlyEditingImagePath);

            selectedFileLabel.textContent = currentlyEditingImagePath
                ? "Existing image retained unless you select a replacement."
                : "No existing image. You can upload one below.";

            modalTitle.textContent = "Edit Vehicle";
            saveButton.textContent = "Update Vehicle";

            openModal();
            brandInput.focus();
        } catch (error) {
            console.error("Edit vehicle error:", error);

            showToast(
                error.message || "Unable to load vehicle details.",
                "error"
            );
        }
    }

    /* -----------------------------------------------------
       FORM VALIDATION
    ----------------------------------------------------- */

    function validateVehicleForm() {
        if (!vehicleForm.reportValidity()) {
            return false;
        }

        if (!typeInput.value) {
            showToast("Please select a vehicle type.", "error");
            typeInput.focus();
            return false;
        }

        const dailyRate = Number(rateInput.value);

        if (!Number.isFinite(dailyRate) || dailyRate <= 0) {
            showToast("Enter a valid daily rental rate.", "error");
            rateInput.focus();
            return false;
        }

        const seats = Number(seatsInput.value);

        if (!Number.isInteger(seats) || seats < 1 || seats > 15) {
            showToast("The number of seats must be between 1 and 15.", "error");
            seatsInput.focus();
            return false;
        }

        const registration = registrationInput.value.trim();

        if (!registration) {
            showToast("Enter the vehicle registration number.", "error");
            registrationInput.focus();
            return false;
        }

        const selectedImage = imageInput.files && imageInput.files[0];

        if (selectedImage && !validateImageFile(selectedImage)) {
            return false;
        }

        return true;
    }

    /* -----------------------------------------------------
       SAVE VEHICLE (MULTIPART FORM DATA)
    ----------------------------------------------------- */

    async function saveVehicle(event) {
        event.preventDefault();

        if (!validateVehicleForm()) {
            return;
        }

        const id = vehicleIdInput.value.trim();
        const editing = id !== "";

        const url = editing
            ? `/api/vehicles/${encodeURIComponent(id)}`
            : "/api/vehicles";

        const method = editing ? "PUT" : "POST";

        /*
         * Do not set the Content-Type header manually.
         * The browser must add the multipart boundary itself.
         */
        const formData = new FormData();

        formData.append("vehicleTypeId", typeInput.value);
        formData.append("brand", brandInput.value.trim());
        formData.append("model", modelInput.value.trim());

        formData.append(
            "registrationNumber",
            registrationInput.value.trim().toUpperCase()
        );

        formData.append("dailyRate", rateInput.value);
        formData.append("status", statusInput.value);
        formData.append("seats", seatsInput.value);
        formData.append("fuelType", fuelInput.value);
        formData.append("transmission", transmissionInput.value);
        formData.append("airConditioning", String(airConditioningInput.checked));
        formData.append("luggageCapacity", luggageInput.value.trim());

        const selectedImage = imageInput.files && imageInput.files[0];

        if (selectedImage) {
            formData.append("image", selectedImage);
        }

        saveButton.disabled = true;
        saveButton.textContent = editing ? "Updating..." : "Saving...";

        try {
            const response = await fetch(url, {
                method: method,
                headers: {
                    "Accept": "text/plain"
                },
                body: formData
            });

            if (!response.ok) {
                throw new Error(await getResponseError(response));
            }

            const message = await response.text();

            closeVehicleModal();

            await loadVehicles();

            showToast(
                message ||
                (editing
                    ? "Vehicle updated successfully."
                    : "Vehicle added successfully."),
                "success"
            );
        } catch (error) {
            console.error("Save vehicle error:", error);

            showToast(
                error.message || "Unable to save the vehicle.",
                "error"
            );
        } finally {
            saveButton.disabled = false;
            saveButton.textContent = editing
                ? "Update Vehicle"
                : "Save Vehicle";
        }
    }

    /* -----------------------------------------------------
       DELETE VEHICLE
    ----------------------------------------------------- */

    async function deleteVehicle(id) {
        const vehicle = allVehicles.find(function (item) {
            return String(item.vehicleId) === String(id);
        });

        const description = vehicle
            ? `${vehicle.brand || ""} ${vehicle.model || ""}`.trim()
            : `vehicle #${id}`;

        const confirmed = window.confirm(
            `Delete ${description || `vehicle #${id}`}?\n\nThis action cannot be undone.`
        );

        if (!confirmed) {
            return;
        }

        try {
            const response = await fetch(
                `/api/vehicles/${encodeURIComponent(id)}`,
                {
                    method: "DELETE",
                    headers: {
                        "Accept": "text/plain"
                    }
                }
            );

            if (!response.ok) {
                throw new Error(await getResponseError(response));
            }

            const message = await response.text();

            await loadVehicles();

            showToast(
                message || "Vehicle deleted successfully.",
                "success"
            );
        } catch (error) {
            console.error("Delete vehicle error:", error);

            showToast(
                error.message || "Unable to delete vehicle.",
                "error"
            );
        }
    }

    /* -----------------------------------------------------
       EVENT HANDLERS
    ----------------------------------------------------- */

    addButton.addEventListener("click", openAddModal);

    refreshButton.addEventListener("click", async function () {
        refreshButton.disabled = true;

        try {
            await Promise.all([
                loadVehicleTypes(),
                loadVehicles()
            ]);
        } finally {
            refreshButton.disabled = false;
        }
    });

    searchInput.addEventListener("input", filterVehicles);

    closeButton.addEventListener("click", closeVehicleModal);
    cancelButton.addEventListener("click", closeVehicleModal);

    imageInput.addEventListener("change", handleImageSelection);

    registrationInput.addEventListener("input", function () {
        const cursorStart = registrationInput.selectionStart;
        const cursorEnd = registrationInput.selectionEnd;

        registrationInput.value =
            registrationInput.value.toUpperCase();

        if (cursorStart !== null && cursorEnd !== null) {
            registrationInput.setSelectionRange(cursorStart, cursorEnd);
        }
    });

    vehicleForm.addEventListener("submit", saveVehicle);

    tableBody.addEventListener("click", function (event) {
        const button = event.target.closest("button[data-action]");

        if (!button) {
            return;
        }

        const id = button.dataset.id;
        const action = button.dataset.action;

        if (!id) {
            return;
        }

        if (action === "edit") {
            editVehicle(id);
        } else if (action === "delete") {
            deleteVehicle(id);
        }
    });

    modal.addEventListener("click", function (event) {
        if (event.target === modal) {
            closeVehicleModal();
        }
    });

    document.addEventListener("keydown", function (event) {
        if (
            event.key === "Escape" &&
            modal.classList.contains("active")
        ) {
            closeVehicleModal();
        }
    });

    /* -----------------------------------------------------
       INITIALIZATION
    ----------------------------------------------------- */

    populateTypeDropdown();
    loadVehicleTypes();
    loadVehicles();

})();