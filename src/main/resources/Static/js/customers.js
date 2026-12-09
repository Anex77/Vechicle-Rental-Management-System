/* =========================================================
   VEHICLE RENTAL MANAGEMENT SYSTEM
   CUSTOMER MANAGEMENT
========================================================= */

(function () {

    "use strict";


    /* =====================================================
       PAGE ELEMENTS
    ====================================================== */

    const customerTableBody =
        document.getElementById(
            "customer-table-body"
        );


    const customerCount =
        document.getElementById(
            "customer-count"
        );


    const addCustomerButton =
        document.getElementById(
            "add-customer-btn"
        );


    const refreshButton =
        document.getElementById(
            "refresh-customers-btn"
        );


    const topbarSearch =
        document.getElementById(
            "topbar-customer-search"
        );


    /* =====================================================
       MODAL
    ====================================================== */

    const customerModal =
        document.getElementById(
            "customer-modal"
        );


    const closeModalButton =
        document.getElementById(
            "close-customer-modal"
        );


    const cancelCustomerButton =
        document.getElementById(
            "cancel-customer-btn"
        );


    const customerForm =
        document.getElementById(
            "customer-form"
        );


    const customerModalTitle =
        document.getElementById(
            "customer-modal-title"
        );


    /* =====================================================
       FORM FIELDS
    ====================================================== */

    const customerIdInput =
        document.getElementById(
            "customer-id"
        );


    const firstNameInput =
        document.getElementById(
            "first-name"
        );


    const lastNameInput =
        document.getElementById(
            "last-name"
        );


    const phoneInput =
        document.getElementById(
            "phone"
        );


    const emailInput =
        document.getElementById(
            "email"
        );


    const addressInput =
        document.getElementById(
            "address"
        );


    const drivingLicenseInput =
        document.getElementById(
            "driving-license"
        );


    /* =====================================================
       DATA
    ====================================================== */

    let allCustomers = [];


    /* =====================================================
       HTML ESCAPE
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
       LOAD CUSTOMERS
    ====================================================== */

    function loadCustomers() {

        if (!customerTableBody) {

            return;

        }


        customerTableBody.innerHTML = `

            <tr>

                <td
                    colspan="7"
                    class="loading-row"
                >
                    Loading customers...
                </td>

            </tr>

        `;


        fetch(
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

            .then(function (customers) {

                allCustomers =
                    Array.isArray(customers)
                        ? customers
                        : [];


                updateCustomerCount(
                    allCustomers.length
                );


                renderCustomers(
                    allCustomers
                );

            })

            .catch(function (error) {

                console.error(
                    "Customer loading error:",
                    error
                );


                allCustomers = [];


                updateCustomerCount(0);


                customerTableBody.innerHTML = `

                    <tr>

                        <td
                            colspan="7"
                            class="loading-row"
                        >

                            Unable to load customers.

                        </td>

                    </tr>

                `;

            });

    }


    /* =====================================================
       COUNT
    ====================================================== */

    function updateCustomerCount(count) {

        if (!customerCount) {

            return;

        }


        customerCount.textContent =
            count;

    }


    /* =====================================================
       RENDER CUSTOMER TABLE
    ====================================================== */

    function renderCustomers(customers) {

        if (!customerTableBody) {

            return;

        }


        customerTableBody.innerHTML = "";


        if (
            !customers ||
            customers.length === 0
        ) {

            customerTableBody.innerHTML = `

                <tr>

                    <td
                        colspan="7"
                        class="loading-row"
                    >
                        No customers found.
                    </td>

                </tr>

            `;

            return;

        }


        customers.forEach(
            function (customer) {


                const row =
                    document.createElement(
                        "tr"
                    );


                const firstName =
                    customer.firstName || "";


                const lastName =
                    customer.lastName || "";


                const fullName =
                    (
                        firstName +
                        " " +
                        lastName
                    ).trim();


                const initial =
                    (
                        firstName ||
                        lastName ||
                        "C"
                    )
                        .charAt(0)
                        .toUpperCase();


                row.innerHTML = `

                    <!-- ID -->

                    <td>
                        ${escapeHtml(
                            customer.customerId
                        )}
                    </td>


                    <!-- CUSTOMER -->

                    <td>

                        <div
                            class="customer-name-cell"
                        >

                            <div
                                class="customer-table-avatar"
                            >
                                ${escapeHtml(
                                    initial
                                )}
                            </div>


                            <div
                                class="customer-name-text"
                            >

                                <strong>
                                    ${escapeHtml(
                                        fullName
                                    )}
                                </strong>

                            </div>

                        </div>

                    </td>


                    <!-- PHONE -->

                    <td>
                        ${escapeHtml(
                            customer.phone
                        )}
                    </td>


                    <!-- EMAIL -->

                    <td>
                        ${escapeHtml(
                            customer.email
                        )}
                    </td>


                    <!-- ADDRESS -->

                    <td>
                        ${escapeHtml(
                            customer.address ||
                            "-"
                        )}
                    </td>


                    <!-- LICENSE -->

                    <td>
                        ${escapeHtml(
                            customer.drivingLicenseNo
                        )}
                    </td>


                    <!-- ACTIONS -->

                    <td>

                        <div
                            class="customer-actions"
                        >

                            <button
                                type="button"
                                class="customer-edit-btn"
                                data-id="${escapeHtml(
                                    customer.customerId
                                )}"
                            >
                                Edit
                            </button>


                            <button
                                type="button"
                                class="customer-delete-btn"
                                data-id="${escapeHtml(
                                    customer.customerId
                                )}"
                            >
                                Delete
                            </button>

                        </div>

                    </td>

                `;


                customerTableBody.appendChild(
                    row
                );

            }
        );


        attachActionButtons();

    }


    /* =====================================================
       EDIT / DELETE BUTTONS
    ====================================================== */

    function attachActionButtons() {


        const editButtons =
            document.querySelectorAll(
                ".customer-edit-btn"
            );


        const deleteButtons =
            document.querySelectorAll(
                ".customer-delete-btn"
            );


        editButtons.forEach(
            function (button) {

                button.addEventListener(
                    "click",
                    function () {

                        const id =
                            this.getAttribute(
                                "data-id"
                            );


                        editCustomer(id);

                    }
                );

            }
        );


        deleteButtons.forEach(
            function (button) {

                button.addEventListener(
                    "click",
                    function () {

                        const id =
                            this.getAttribute(
                                "data-id"
                            );


                        deleteCustomer(id);

                    }
                );

            }
        );

    }


    /* =====================================================
       SEARCH
       This uses only the TOPBAR search field.
       The lower search bar has been removed.
    ====================================================== */

    function filterCustomers(keyword) {

        const value =
            keyword
                .trim()
                .toLowerCase();


        if (value === "") {

            updateCustomerCount(
                allCustomers.length
            );


            renderCustomers(
                allCustomers
            );


            return;

        }


        const filtered =
            allCustomers.filter(
                function (customer) {

                    const searchable =
                        [

                            customer.customerId,

                            customer.firstName,

                            customer.lastName,

                            customer.phone,

                            customer.email,

                            customer.address,

                            customer.drivingLicenseNo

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


        updateCustomerCount(
            filtered.length
        );


        renderCustomers(
            filtered
        );

    }


    /* =====================================================
       OPEN ADD MODAL
    ====================================================== */

    function openAddModal() {

        if (!customerModal) {

            return;

        }


        resetForm();


        if (customerModalTitle) {

            customerModalTitle.textContent =
                "Add Customer";

        }


        customerModal.classList.add(
            "active"
        );


        if (firstNameInput) {

            firstNameInput.focus();

        }

    }


    /* =====================================================
       EDIT CUSTOMER
    ====================================================== */

    function editCustomer(id) {


        fetch(
            "/api/customers/" + id,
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
                        "Unable to load customer details."
                    );

                }


                return response.json();

            })

            .then(function (customer) {


                if (customerIdInput) {

                    customerIdInput.value =
                        customer.customerId ||
                        "";

                }


                if (firstNameInput) {

                    firstNameInput.value =
                        customer.firstName ||
                        "";

                }


                if (lastNameInput) {

                    lastNameInput.value =
                        customer.lastName ||
                        "";

                }


                if (phoneInput) {

                    phoneInput.value =
                        customer.phone ||
                        "";

                }


                if (emailInput) {

                    emailInput.value =
                        customer.email ||
                        "";

                }


                if (addressInput) {

                    addressInput.value =
                        customer.address ||
                        "";

                }


                if (drivingLicenseInput) {

                    drivingLicenseInput.value =
                        customer.drivingLicenseNo ||
                        "";

                }


                if (customerModalTitle) {

                    customerModalTitle.textContent =
                        "Edit Customer";

                }


                if (customerModal) {

                    customerModal.classList.add(
                        "active"
                    );

                }


                if (firstNameInput) {

                    firstNameInput.focus();

                }

            })

            .catch(function (error) {

                console.error(
                    "Edit customer error:",
                    error
                );


                alert(
                    "Unable to load customer details."
                );

            });

    }


    /* =====================================================
       SAVE CUSTOMER
       Handles both ADD and EDIT.
    ====================================================== */

    function saveCustomer(event) {

        event.preventDefault();


        const id =
            customerIdInput
                ? customerIdInput.value.trim()
                : "";


        const customer = {

            firstName:
                firstNameInput
                    ? firstNameInput.value.trim()
                    : "",


            lastName:
                lastNameInput
                    ? lastNameInput.value.trim()
                    : "",


            phone:
                phoneInput
                    ? phoneInput.value.trim()
                    : "",


            email:
                emailInput
                    ? emailInput.value.trim()
                    : "",


            address:
                addressInput
                    ? addressInput.value.trim()
                    : "",


            drivingLicenseNo:
                drivingLicenseInput
                    ? drivingLicenseInput.value.trim()
                    : ""

        };


        const editing =
            id !== "";


        const url =
            editing
                ? "/api/customers/" + id
                : "/api/customers";


        const method =
            editing
                ? "PUT"
                : "POST";


        fetch(
            url,
            {

                method: method,

                headers: {

                    "Content-Type":
                        "application/json",

                    "Accept":
                        "text/plain"

                },

                body:
                    JSON.stringify(
                        customer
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
                                "Unable to save customer."
                            );

                        }


                        return message;

                    });

            })

            .then(function () {


                closeCustomerModal();


                loadCustomers();


                alert(
                    editing
                        ? "Customer updated successfully."
                        : "Customer added successfully."
                );

            })

            .catch(function (error) {

                console.error(
                    "Save customer error:",
                    error
                );


                alert(
                    error.message ||
                    "Unable to save customer."
                );

            });

    }


    /* =====================================================
       DELETE CUSTOMER
    ====================================================== */

    function deleteCustomer(id) {


        const confirmed =
            window.confirm(
                "Are you sure you want to delete this customer?"
            );


        if (!confirmed) {

            return;

        }


        fetch(
            "/api/customers/" + id,
            {
                method: "DELETE",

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
                                "Unable to delete customer."
                            );

                        }


                        return message;

                    });

            })

            .then(function () {


                loadCustomers();


                alert(
                    "Customer deleted successfully."
                );

            })

            .catch(function (error) {

                console.error(
                    "Delete customer error:",
                    error
                );


                alert(
                    error.message ||
                    "Unable to delete customer."
                );

            });

    }


    /* =====================================================
       RESET FORM
    ====================================================== */

    function resetForm() {

        if (customerForm) {

            customerForm.reset();

        }


        if (customerIdInput) {

            customerIdInput.value =
                "";

        }

    }


    /* =====================================================
       CLOSE MODAL
    ====================================================== */

    function closeCustomerModal() {

        if (!customerModal) {

            return;

        }


        customerModal.classList.remove(
            "active"
        );


        resetForm();

    }


    /* =====================================================
       EVENT LISTENERS
    ====================================================== */


    if (addCustomerButton) {

        addCustomerButton.addEventListener(
            "click",
            openAddModal
        );

    }


    if (refreshButton) {

        refreshButton.addEventListener(
            "click",
            function () {

                loadCustomers();

            }
        );

    }


    if (topbarSearch) {

        topbarSearch.addEventListener(
            "input",
            function () {

                filterCustomers(
                    this.value
                );

            }
        );

    }


    if (closeModalButton) {

        closeModalButton.addEventListener(
            "click",
            closeCustomerModal
        );

    }


    if (cancelCustomerButton) {

        cancelCustomerButton.addEventListener(
            "click",
            closeCustomerModal
        );

    }


    if (customerForm) {

        customerForm.addEventListener(
            "submit",
            saveCustomer
        );

    }


    if (customerModal) {

        customerModal.addEventListener(
            "click",
            function (event) {

                if (
                    event.target ===
                    customerModal
                ) {

                    closeCustomerModal();

                }

            }
        );

    }


    document.addEventListener(
        "keydown",
        function (event) {

            if (
                event.key === "Escape" &&
                customerModal &&
                customerModal.classList.contains(
                    "active"
                )
            ) {

                closeCustomerModal();

            }

        }
    );


    /* =====================================================
       INITIAL LOAD
    ====================================================== */

    loadCustomers();


})();