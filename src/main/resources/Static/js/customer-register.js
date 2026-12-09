document.addEventListener("DOMContentLoaded", function () {

    const form =
        document.getElementById("customerRegisterForm");

    const message =
        document.getElementById("formMessage");

    const registerButton =
        document.getElementById("registerButton");


    /*
     * =========================================
     * PASSWORD VISIBILITY
     * =========================================
     */

    document
        .querySelectorAll(".password-toggle")
        .forEach(function (button) {

            button.addEventListener("click", function () {

                const targetId =
                    button.getAttribute("data-target");

                const input =
                    document.getElementById(targetId);

                if (input.type === "password") {

                    input.type = "text";

                    button.textContent = "Hide";
                    button.setAttribute(
                        "aria-label",
                        "Hide password"
                    );

                } else {

                    input.type = "password";

                    button.textContent = "Show";
                    button.setAttribute(
                        "aria-label",
                        "Show password"
                    );
                }

            });

        });


    /*
     * =========================================
     * HELPERS
     * =========================================
     */

    function showError(text) {

        message.textContent = text;

        message.className =
            "form-message error";
    }


    function showSuccess(text) {

        message.textContent = text;

        message.className =
            "form-message success";
    }


    function clearMessage() {

        message.textContent = "";

        message.className =
            "form-message";
    }


    function setLoading(isLoading) {

        registerButton.disabled = isLoading;

        registerButton.innerHTML =
            isLoading
                ? "Creating Account..."
                : 'Create Account <span aria-hidden="true">→</span>';
    }

    function formatDrivingLicense(value) {
        const cleaned = String(value || "")
            .toUpperCase()
            .replace(/\s+/g, "")
            .replace(/[^A-Z0-9]/g, "");

        if (cleaned.length <= 4) {
            return cleaned;
        }

        const prefix = cleaned.slice(0, 4);
        const suffix = cleaned.slice(4, 15);
        return suffix ? `${prefix} ${suffix}` : prefix;
    }

    const drivingLicenseInput = document.getElementById("drivingLicenseNo");
    drivingLicenseInput.addEventListener("input", function () {
        drivingLicenseInput.value = formatDrivingLicense(drivingLicenseInput.value);
    });

    /*
     * =========================================
     * FORM SUBMIT
     * =========================================
     */

    form.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();

            clearMessage();


            /*
             * Read values
             */

            const firstName =
                document
                    .getElementById("firstName")
                    .value
                    .trim();

            const lastName =
                document
                    .getElementById("lastName")
                    .value
                    .trim();

            const email =
                document
                    .getElementById("email")
                    .value
                    .trim();

            const phone =
                document
                    .getElementById("phone")
                    .value
                    .trim();

            const address =
                document
                    .getElementById("address")
                    .value
                    .trim();

            const drivingLicenseNo =
                document
                    .getElementById("drivingLicenseNo")
                    .value
                    .trim()
                    .toUpperCase();

            const password =
                document
                    .getElementById("password")
                    .value;

            const confirmPassword =
                document
                    .getElementById("confirmPassword")
                    .value;


            /*
             * =====================================
             * FRONTEND VALIDATION
             * =====================================
             */

            if (
                !firstName ||
                !lastName ||
                !email ||
                !phone ||
                !address ||
                !drivingLicenseNo ||
                !password ||
                !confirmPassword
            ) {

                showError(
                    "Please fill in all required fields."
                );

                return;
            }


            if (firstName.length < 2) {

                showError(
                    "First name must contain at least 2 characters."
                );

                return;
            }


            if (lastName.length < 2) {

                showError(
                    "Last name must contain at least 2 characters."
                );

                return;
            }


            const emailPattern =
                /^[A-Za-z0-9._%+\-]+@gmail\.com$/;

            if (!emailPattern.test(email)) {

                showError(
                    "Please enter a valid Gmail address ending in @gmail.com."
                );

                return;
            }


            const phonePattern =
                /^[0-9]{10}$/;

            if (!phonePattern.test(phone)) {

                showError(
                    "Phone number must contain exactly 10 digits."
                );

                return;
            }


            const drivingLicensePattern =
                /^[A-Z]{2}[0-9]{2} [0-9]{11}$/;

            if (!drivingLicensePattern.test(drivingLicenseNo)) {
                showError(
                    "Enter a valid driving licence number in the format KL07 20200012345."
                );
                return;
            }

            if (password.length < 8) {

                showError(
                    "Password must contain at least 8 characters."
                );

                return;
            }


            if (password !== confirmPassword) {

                showError(
                    "Passwords do not match."
                );

                return;
            }


            /*
             * =====================================
             * API REQUEST
             * =====================================
             */

            setLoading(true);

            try {

                const response =
                    await fetch(
                        "/api/customers/register",
                        {
                            method: "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            credentials: "include",

                            body: JSON.stringify({
                                firstName: firstName,
                                lastName: lastName,
                                phone: phone,
                                email: email,
                                address: address,
                                drivingLicenseNo:
                                    drivingLicenseNo,
                                password: password
                            })
                        }
                    );


                const data =
                    await response.json();


                /*
                 * =================================
                 * SERVER ERROR
                 * =================================
                 */

                if (!response.ok) {

                    showError(
                        data.message ||
                        "Registration failed."
                    );

                    setLoading(false);

                    return;
                }


                /*
                 * =================================
                 * SUCCESS
                 * =================================
                 */

                showSuccess(
                    "Account created successfully. Redirecting to login..."
                );


                form.reset();


                /*
                 * Pass a small flag through the URL
                 * so login can show a welcome message.
                 */

                setTimeout(function () {

                    window.location.href =
                        "customer-login.html?registered=true";

                }, 1200);


            } catch (error) {

                console.error(
                    "Registration error:",
                    error
                );

                showError(
                    "Unable to connect to the server. Please try again."
                );

                setLoading(false);
            }

        }
    );

});