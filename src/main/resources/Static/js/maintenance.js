/* =========================================================
   VEHICLE RENTAL MANAGEMENT SYSTEM
   MAINTENANCE MANAGEMENT
========================================================= */

(function () {

    "use strict";


    /* =====================================================
       ELEMENTS
    ====================================================== */

    const maintenanceTableBody =
        document.getElementById(
            "maintenance-table-body"
        );


    const totalMaintenance =
        document.getElementById(
            "total-maintenance"
        );


    const vehiclesServiced =
        document.getElementById(
            "vehicles-serviced"
        );


    const totalMaintenanceCost =
        document.getElementById(
            "total-maintenance-cost"
        );


    const searchInput =
        document.getElementById(
            "maintenance-search"
        );


    const addButton =
        document.getElementById(
            "add-maintenance-btn"
        );


    const refreshButton =
        document.getElementById(
            "refresh-maintenance-btn"
        );


    /* =====================================================
       MODAL
    ====================================================== */

    const modal =
        document.getElementById(
            "maintenance-modal"
        );


    const modalTitle =
        document.getElementById(
            "maintenance-modal-title"
        );


    const closeModalButton =
        document.getElementById(
            "close-maintenance-modal"
        );


    const cancelButton =
        document.getElementById(
            "cancel-maintenance-btn"
        );


    const form =
        document.getElementById(
            "maintenance-form"
        );


    /* =====================================================
       FORM
    ====================================================== */

    const maintenanceIdInput =
        document.getElementById(
            "maintenance-id"
        );


    const vehicleSelect =
        document.getElementById(
            "maintenance-vehicle"
        );


    const maintenanceDateInput =
        document.getElementById(
            "maintenance-date"
        );


    const descriptionInput =
        document.getElementById(
            "maintenance-description"
        );


    const costInput =
        document.getElementById(
            "maintenance-cost"
        );


    /* =====================================================
       DATA
    ====================================================== */

    let maintenanceRecords = [];

    let vehicles = [];

    let editingVehicleId = null;


    /* =====================================================
       ESCAPE HTML
    ====================================================== */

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


    /* =====================================================
       MONEY
    ====================================================== */

    function formatMoney(
        value
    ) {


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

    function formatDate(
        value
    ) {


        if (!value) {

            return "-";

        }


        const parts =
            String(value).split(
                "-"
            );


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
       LOAD VEHICLES
    ====================================================== */

    function loadVehicles() {


        return fetch(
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
                            "Vehicles API returned HTTP " +
                            response.status
                        );

                    }


                    return response.json();

                }
            )

            .then(
                function (data) {


                    vehicles =
                        Array.isArray(data)
                            ? data
                            : [];


                    populateVehicleSelect();

                }
            );

    }


    /* =====================================================
       POPULATE VEHICLE SELECT
    ====================================================== */

    function populateVehicleSelect() {


        if (!vehicleSelect) {

            return;

        }


        vehicleSelect.innerHTML =
            "";


        /*
            While editing an existing maintenance record,
            show only the vehicle already attached to that
            record.

            This prevents moving a maintenance record from
            one vehicle to another.
        */

        if (
            editingVehicleId !== null
        ) {


            const currentVehicle =
                vehicles.find(
                    function (vehicle) {

                        return (
                            Number(
                                vehicle.vehicleId
                            ) ===
                            Number(
                                editingVehicleId
                            )
                        );

                    }
                );


            if (currentVehicle) {


                const option =
                    document.createElement(
                        "option"
                    );


                option.value =
                    currentVehicle.vehicleId;


                option.textContent =
                    currentVehicle.brand +
                    " " +
                    currentVehicle.model +
                    " — " +
                    currentVehicle.registrationNumber;


                vehicleSelect.appendChild(
                    option
                );


                vehicleSelect.value =
                    currentVehicle.vehicleId;

            }


            vehicleSelect.disabled =
                true;


            return;

        }


        /* =================================================
           ADD MODE
           ONLY AVAILABLE VEHICLES
        ================================================== */

        vehicleSelect.disabled =
            false;


        const placeholder =
            document.createElement(
                "option"
            );


        placeholder.value =
            "";


        placeholder.textContent =
            "Select available vehicle";


        vehicleSelect.appendChild(
            placeholder
        );


        vehicles
            .filter(
                function (vehicle) {

                    return (
                        vehicle.status ===
                        "Available"
                    );

                }
            )
            .forEach(
                function (vehicle) {


                    const option =
                        document.createElement(
                            "option"
                        );


                    option.value =
                        vehicle.vehicleId;


                    option.textContent =
                        vehicle.brand +
                        " " +
                        vehicle.model +
                        " — " +
                        vehicle.registrationNumber;


                    vehicleSelect.appendChild(
                        option
                    );

                }
            );

    }


    /* =====================================================
       GET VEHICLE BY ID
    ====================================================== */

    function getVehicleById(
        vehicleId
    ) {


        return vehicles.find(
            function (vehicle) {

                return (
                    Number(
                        vehicle.vehicleId
                    ) ===
                    Number(
                        vehicleId
                    )
                );

            }
        );

    }


    /* =====================================================
       GET LATEST MAINTENANCE RECORD FOR VEHICLE
    ====================================================== */

    function getLatestMaintenanceId(
        vehicleId
    ) {


        const records =
            maintenanceRecords.filter(
                function (record) {

                    return (
                        Number(
                            record.vehicleId
                        ) ===
                        Number(
                            vehicleId
                        )
                    );

                }
            );


        if (
            records.length === 0
        ) {

            return null;

        }


        records.sort(
            function (
                a,
                b
            ) {


                const dateA =
                    String(
                        a.maintenanceDate ||
                        ""
                    );


                const dateB =
                    String(
                        b.maintenanceDate ||
                        ""
                    );


                if (
                    dateA >
                    dateB
                ) {

                    return -1;

                }


                if (
                    dateA <
                    dateB
                ) {

                    return 1;

                }


                return (
                    Number(
                        b.maintenanceId
                    ) -
                    Number(
                        a.maintenanceId
                    )
                );

            }
        );


        return Number(
            records[0]
                .maintenanceId
        );

    }


    /* =====================================================
       CAN MARK DONE?
    ====================================================== */

    function canMarkDone(
        record
    ) {


        const vehicle =
            getVehicleById(
                record.vehicleId
            );


        if (!vehicle) {

            return false;

        }


        if (
            vehicle.status !==
            "Maintenance"
        ) {

            return false;

        }


        const latestId =
            getLatestMaintenanceId(
                record.vehicleId
            );


        return (
            Number(
                latestId
            ) ===
            Number(
                record.maintenanceId
            )
        );

    }


    /* =====================================================
       LOAD MAINTENANCE
    ====================================================== */

    function loadMaintenance() {


        if (!maintenanceTableBody) {

            return Promise.resolve();

        }


        maintenanceTableBody.innerHTML = `

            <tr>

                <td
                    colspan="7"
                    class="maintenance-loading-row"
                >

                    Loading maintenance records...

                </td>

            </tr>

        `;


        return fetch(
            "/api/maintenance/all",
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
                            "Maintenance API returned HTTP " +
                            response.status
                        );

                    }


                    return response.json();

                }
            )

            .then(
                function (data) {


                    maintenanceRecords =
                        Array.isArray(data)
                            ? data
                            : [];


                    updateSummary(
                        maintenanceRecords
                    );


                    renderMaintenance(
                        maintenanceRecords
                    );

                }
            )

            .catch(
                function (error) {


                    console.error(
                        "Maintenance loading error:",
                        error
                    );


                    maintenanceRecords =
                        [];


                    updateSummary(
                        []
                    );


                    maintenanceTableBody.innerHTML = `

                        <tr>

                            <td
                                colspan="7"
                                class="maintenance-loading-row"
                            >

                                Unable to load maintenance records.

                                <br>

                                <small>
                                    Check the Spring Boot console for the exact error.
                                </small>

                            </td>

                        </tr>

                    `;

                }
            );

    }


    /* =====================================================
       SUMMARY
    ====================================================== */

    function updateSummary(
        records
    ) {


        const vehicleIds =
            new Set();


        let totalCost =
            0;


        records.forEach(
            function (record) {


                if (
                    record.vehicleId
                ) {

                    vehicleIds.add(
                        Number(
                            record.vehicleId
                        )
                    );

                }


                totalCost +=
                    Number(
                        record.cost || 0
                    );

            }
        );


        if (totalMaintenance) {

            totalMaintenance.textContent =
                records.length;

        }


        if (vehiclesServiced) {

            vehiclesServiced.textContent =
                vehicleIds.size;

        }


        if (totalMaintenanceCost) {

            totalMaintenanceCost.textContent =
                formatMoney(
                    totalCost
                );

        }

    }


    /* =====================================================
       RENDER
    ====================================================== */

    function renderMaintenance(
        records
    ) {


        if (!maintenanceTableBody) {

            return;

        }


        maintenanceTableBody.innerHTML =
            "";


        if (
            records.length === 0
        ) {


            maintenanceTableBody.innerHTML = `

                <tr>

                    <td
                        colspan="7"
                        class="maintenance-loading-row"
                    >

                        No maintenance records found.

                    </td>

                </tr>

            `;


            return;

        }


        records.forEach(
            function (record) {


                const row =
                    document.createElement(
                        "tr"
                    );


                const currentActive =
                    canMarkDone(
                        record
                    );


                /*
                    Current maintenance:
                    Edit + Mark Done

                    Historical maintenance:
                    Edit + Delete
                */

                let actionButtons = `

                    <button
                        type="button"
                        class="maintenance-edit-btn"
                        data-id="${escapeHtml(
                            record.maintenanceId
                        )}"
                    >

                        Edit

                    </button>

                `;


                if (
                    currentActive
                ) {


                    actionButtons += `

                        <button
                            type="button"
                            class="
                                maintenance-edit-btn
                                maintenance-complete-btn
                            "
                            data-id="${escapeHtml(
                                record.maintenanceId
                            )}"
                        >

                            Mark Done

                        </button>

                    `;


                } else {


                    actionButtons += `

                        <button
                            type="button"
                            class="maintenance-delete-btn"
                            data-id="${escapeHtml(
                                record.maintenanceId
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
                            record.maintenanceId
                        )}

                    </td>


                    <!-- VEHICLE -->

                    <td>

                        <div
                            class="maintenance-vehicle-cell"
                        >

                            <strong>

                                ${escapeHtml(
                                    record.vehicleName
                                )}

                            </strong>


                            <span>

                                Vehicle #${escapeHtml(
                                    record.vehicleId
                                )}

                            </span>

                        </div>

                    </td>


                    <!-- REGISTRATION -->

                    <td>

                        <span
                            class="maintenance-registration"
                        >

                            ${escapeHtml(
                                record.registrationNumber
                            )}

                        </span>

                    </td>


                    <!-- DATE -->

                    <td>

                        ${escapeHtml(
                            formatDate(
                                record.maintenanceDate
                            )
                        )}

                    </td>


                    <!-- DESCRIPTION -->

                    <td>

                        <div
                            class="maintenance-description"
                        >

                            ${escapeHtml(
                                record.description
                            )}

                        </div>

                    </td>


                    <!-- COST -->

                    <td>

                        <span
                            class="maintenance-cost"
                        >

                            ${formatMoney(
                                record.cost
                            )}

                        </span>

                    </td>


                    <!-- ACTIONS -->

                    <td>

                        <div
                            class="maintenance-actions"
                        >

                            ${actionButtons}

                        </div>

                    </td>

                `;


                maintenanceTableBody.appendChild(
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
                ".maintenance-edit-btn:not(.maintenance-complete-btn)"
            );


        const completeButtons =
            document.querySelectorAll(
                ".maintenance-complete-btn"
            );


        const deleteButtons =
            document.querySelectorAll(
                ".maintenance-delete-btn"
            );


        editButtons.forEach(
            function (button) {

                button.addEventListener(
                    "click",
                    function () {

                        editMaintenance(
                            this.getAttribute(
                                "data-id"
                            )
                        );

                    }
                );

            }
        );


        completeButtons.forEach(
            function (button) {

                button.addEventListener(
                    "click",
                    function () {

                        completeMaintenance(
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

                        deleteMaintenance(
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

    function filterMaintenance(
        keyword
    ) {


        const value =
            keyword
                .trim()
                .toLowerCase();


        if (
            value === ""
        ) {

            updateSummary(
                maintenanceRecords
            );


            renderMaintenance(
                maintenanceRecords
            );


            return;

        }


        const filtered =
            maintenanceRecords.filter(
                function (record) {


                    const searchable = [

                        record.maintenanceId,

                        record.vehicleName,

                        record.registrationNumber,

                        record.maintenanceDate,

                        record.description,

                        record.cost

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


        updateSummary(
            filtered
        );


        renderMaintenance(
            filtered
        );

    }


    /* =====================================================
       OPEN ADD MODAL
    ====================================================== */

    function openAddModal() {


        editingVehicleId =
            null;


        form.reset();


        maintenanceIdInput.value =
            "";


        modalTitle.textContent =
            "Add Maintenance";


        maintenanceDateInput.value =
            getToday();


        vehicleSelect.disabled =
            false;


        populateVehicleSelect();


        modal.classList.add(
            "active"
        );


        vehicleSelect.focus();

    }


    /* =====================================================
       EDIT
    ====================================================== */

    function editMaintenance(
        id
    ) {


        const record =
            maintenanceRecords.find(
                function (item) {

                    return (
                        Number(
                            item.maintenanceId
                        ) ===
                        Number(id)
                    );

                }
            );


        if (!record) {

            alert(
                "Maintenance record not found."
            );


            return;

        }


        editingVehicleId =
            Number(
                record.vehicleId
            );


        maintenanceIdInput.value =
            record.maintenanceId;


        modalTitle.textContent =
            "Edit Maintenance";


        loadVehicles()
            .then(
                function () {


                    vehicleSelect.value =
                        record.vehicleId;


                    maintenanceDateInput.value =
                        record.maintenanceDate ||
                        "";


                    descriptionInput.value =
                        record.description ||
                        "";


                    costInput.value =
                        record.cost ||
                        "";


                    vehicleSelect.disabled =
                        true;


                    modal.classList.add(
                        "active"
                    );


                    maintenanceDateInput.focus();

                }
            )

            .catch(
                function (error) {


                    console.error(
                        "Edit maintenance error:",
                        error
                    );


                    alert(
                        "Unable to load vehicle information."
                    );


                    editingVehicleId =
                        null;


                    maintenanceIdInput.value =
                        "";

                }
            );

    }


    /* =====================================================
       SAVE
    ====================================================== */

    function saveMaintenance(
        event
    ) {


        event.preventDefault();


        const vehicleId =
            Number(
                vehicleSelect.value
            );


        const maintenanceDate =
            maintenanceDateInput.value;


        const description =
            descriptionInput.value.trim();


        const cost =
            Number(
                costInput.value
            );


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
            !maintenanceDate
        ) {

            alert(
                "Please select the maintenance date."
            );


            maintenanceDateInput.focus();


            return;

        }


        if (
            !description
        ) {

            alert(
                "Please enter the maintenance description."
            );


            descriptionInput.focus();


            return;

        }


        if (
            description.length >
            255
        ) {

            alert(
                "Maintenance description cannot exceed 255 characters."
            );


            descriptionInput.focus();


            return;

        }


        if (
            cost <= 0
        ) {

            alert(
                "Please enter a valid maintenance cost."
            );


            costInput.focus();


            return;

        }


        /*
            Extra client-side protection:
            A new maintenance record can only be created
            for an Available vehicle.
        */

        if (
            maintenanceIdInput.value.trim() ===
            ""
        ) {


            const selectedVehicle =
                getVehicleById(
                    vehicleId
                );


            if (
                !selectedVehicle ||
                selectedVehicle.status !==
                "Available"
            ) {

                alert(
                    "Only available vehicles can be placed into maintenance."
                );


                return;

            }

        }


        const maintenance = {

            vehicleId:
                vehicleId,

            maintenanceDate:
                maintenanceDate,

            description:
                description,

            cost:
                cost

        };


        const id =
            maintenanceIdInput.value.trim();


        const editing =
            id !== "";


        const url =
            editing
                ? "/api/maintenance/" +
                  id
                : "/api/maintenance";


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
                        maintenance
                    )

            }
        )

            .then(
                function (response) {

                    return response
                        .text()
                        .then(
                            function (message) {


                                if (!response.ok) {

                                    throw new Error(
                                        message ||
                                        "Unable to save maintenance record."
                                    );

                                }


                                return message;

                            }
                        );

                }
            )

            .then(
                function () {


                    closeModal();


                    /*
                        Refresh vehicle statuses first,
                        because adding maintenance changes
                        Available → Maintenance.
                    */

                    return loadVehicles()
                        .then(
                            function () {

                                return loadMaintenance();

                            }
                        );

                }
            )

            .then(
                function () {


                    alert(
                        editing
                            ? "Maintenance record updated successfully."
                            : "Maintenance record added successfully. The vehicle is now under maintenance."
                    );

                }
            )

            .catch(
                function (error) {


                    console.error(
                        "Save maintenance error:",
                        error
                    );


                    alert(
                        error.message ||
                        "Unable to save maintenance record."
                    );

                }
            );

    }


    /* =====================================================
       COMPLETE MAINTENANCE
    ====================================================== */

    function completeMaintenance(
        id
    ) {


        const record =
            maintenanceRecords.find(
                function (item) {

                    return (
                        Number(
                            item.maintenanceId
                        ) ===
                        Number(id)
                    );

                }
            );


        if (!record) {

            alert(
                "Maintenance record not found."
            );


            return;

        }


        const vehicle =
            getVehicleById(
                record.vehicleId
            );


        if (
            !vehicle ||
            vehicle.status !==
            "Maintenance"
        ) {

            alert(
                "This vehicle is no longer under maintenance."
            );


            loadVehicles()
                .then(
                    loadMaintenance
                );


            return;

        }


        const confirmed =
            window.confirm(
                "Mark maintenance as completed?\n\n" +
                record.vehicleName +
                " will become Available.\n\n" +
                "The maintenance record will remain in history."
            );


        if (!confirmed) {

            return;

        }


        fetch(
            "/api/maintenance/" +
            id +
            "/complete",
            {

                method:
                    "PUT",

                headers: {

                    "Accept":
                        "text/plain"

                }

            }
        )

            .then(
                function (response) {

                    return response
                        .text()
                        .then(
                            function (message) {


                                if (!response.ok) {

                                    throw new Error(
                                        message ||
                                        "Unable to complete maintenance."
                                    );

                                }


                                return message;

                            }
                        );

                }
            )

            .then(
                function () {


                    /*
                        Vehicle status has changed:
                        Maintenance → Available
                    */

                    return loadVehicles()
                        .then(
                            function () {

                                return loadMaintenance();

                            }
                        );

                }
            )

            .then(
                function () {


                    alert(
                        "Maintenance completed successfully. The vehicle is now available."
                    );

                }
            )

            .catch(
                function (error) {


                    console.error(
                        "Complete maintenance error:",
                        error
                    );


                    alert(
                        error.message ||
                        "Unable to complete maintenance."
                    );

                }
            );

    }


    /* =====================================================
       DELETE
    ====================================================== */

    function deleteMaintenance(
        id
    ) {


        const record =
            maintenanceRecords.find(
                function (item) {

                    return (
                        Number(
                            item.maintenanceId
                        ) ===
                        Number(id)
                    );

                }
            );


        if (!record) {

            alert(
                "Maintenance record not found."
            );


            return;

        }


        /*
            Prevent the admin from treating Delete
            as "maintenance completed".
        */

        if (
            canMarkDone(
                record
            )
        ) {

            alert(
                "This vehicle is currently under maintenance. Use 'Mark Done' when the service is finished."
            );


            return;

        }


        const confirmed =
            window.confirm(
                "Are you sure you want to delete this maintenance history record?"
            );


        if (!confirmed) {

            return;

        }


        fetch(
            "/api/maintenance/" +
            id,
            {

                method:
                    "DELETE"

            }
        )

            .then(
                function (response) {

                    return response
                        .text()
                        .then(
                            function (message) {


                                if (!response.ok) {

                                    throw new Error(
                                        message ||
                                        "Unable to delete maintenance record."
                                    );

                                }


                                return message;

                            }
                        );

                }
            )

            .then(
                function () {


                    loadMaintenance();


                    alert(
                        "Maintenance history record deleted successfully."
                    );

                }
            )

            .catch(
                function (error) {


                    console.error(
                        "Delete maintenance error:",
                        error
                    );


                    alert(
                        error.message ||
                        "Unable to delete maintenance record."
                    );

                }
            );

    }


    /* =====================================================
       CLOSE MODAL
    ====================================================== */

    function closeModal() {


        if (!modal) {

            return;

        }


        modal.classList.remove(
            "active"
        );


        form.reset();


        maintenanceIdInput.value =
            "";


        editingVehicleId =
            null;


        vehicleSelect.disabled =
            false;


        populateVehicleSelect();

    }


    /* =====================================================
       EVENTS
    ====================================================== */

    if (addButton) {

        addButton.addEventListener(
            "click",
            function () {


                loadVehicles()
                    .then(
                        openAddModal
                    )
                    .catch(
                        function (error) {


                            console.error(
                                "Vehicle loading error:",
                                error
                            );


                            alert(
                                "Unable to load vehicles."
                            );

                        }
                    );

            }
        );

    }


    if (refreshButton) {

        refreshButton.addEventListener(
            "click",
            function () {


                loadVehicles()
                    .then(
                        function () {

                            return loadMaintenance();

                        }
                    );

            }
        );

    }


    if (searchInput) {

        searchInput.addEventListener(
            "input",
            function () {

                filterMaintenance(
                    this.value
                );

            }
        );

    }


    if (form) {

        form.addEventListener(
            "submit",
            saveMaintenance
        );

    }


    if (closeModalButton) {

        closeModalButton.addEventListener(
            "click",
            closeModal
        );

    }


    if (cancelButton) {

        cancelButton.addEventListener(
            "click",
            closeModal
        );

    }


    if (modal) {

        modal.addEventListener(
            "click",
            function (event) {

                if (
                    event.target ===
                    modal
                ) {

                    closeModal();

                }

            }
        );

    }


    document.addEventListener(
        "keydown",
        function (event) {

            if (
                event.key ===
                "Escape"
            ) {

                if (
                    modal &&
                    modal.classList.contains(
                        "active"
                    )
                ) {

                    closeModal();

                }

            }

        }
    );


    /* =====================================================
       INITIAL LOAD
    ====================================================== */

    loadVehicles()
        .then(
            function () {

                return loadMaintenance();

            }
        )
        .catch(
            function (error) {

                console.error(
                    "Maintenance page initialization error:",
                    error
                );

            }
        );

})();