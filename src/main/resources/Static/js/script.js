document.addEventListener("DOMContentLoaded", function () {

    const loginForm =
        document.getElementById("loginForm");

    const errorMessage =
        document.getElementById("login-error");

    const usernameInput =
        document.getElementById("username");

    const passwordInput =
        document.getElementById("password");


    /* =====================================================
       INPUT NAVIGATION
       ===================================================== */

    usernameInput.addEventListener(
        "keypress",
        function (event) {

            if (event.key === "Enter") {

                event.preventDefault();

                passwordInput.focus();
            }
        }
    );


    /* =====================================================
       MESSAGE HELPERS
       ===================================================== */

    function showError(message) {

        errorMessage.textContent =
            message;

        errorMessage.style.color =
            "#dc3545";
    }


    function showSuccess(message) {

        errorMessage.textContent =
            message;

        errorMessage.style.color =
            "#198754";
    }


    /* =====================================================
       LOADING STATE
       ===================================================== */

    function setLoading(isLoading) {

        const loginButton =
            document.querySelector(".login-btn");


        if (!loginButton) {
            return;
        }


        loginButton.disabled =
            isLoading;

        loginButton.innerHTML =
            isLoading
                ? "Signing In..."
                : 'Sign In <span aria-hidden="true">→</span>';
    }

    document.querySelectorAll(".password-toggle").forEach(function (button) {
        button.addEventListener("click", function () {
            const input = document.getElementById(button.dataset.target);

            if (!input) {
                return;
            }

            const showingPassword = input.type === "password";
            input.type = showingPassword ? "text" : "password";
            button.textContent = showingPassword ? "Hide" : "Show";
            button.setAttribute(
                "aria-label",
                showingPassword ? "Hide password" : "Show password"
            );
        });
    });


    /* =====================================================
       REGISTRATION SUCCESS MESSAGE
       ===================================================== */

    const urlParams =
        new URLSearchParams(
            window.location.search
        );


    if (
        urlParams.get("registered") ===
        "true"
    ) {

        showSuccess(
            "Account created successfully. Please sign in."
        );


        window.history.replaceState(
            {},
            document.title,
            window.location.pathname
        );
    }


    /* =====================================================
       LOGIN
       ===================================================== */

    loginForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();


            errorMessage.textContent =
                "";


            const username =
                usernameInput.value.trim();


            const password =
                passwordInput.value;


            if (
                username === "" ||
                password === ""
            ) {

                showError(
                    "Please enter your username/email and password."
                );

                return;
            }


            setLoading(true);


            try {

                const response =
                    await fetch(
                        "/api/auth/login",
                        {
                            method: "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            credentials: "include",

                            body: JSON.stringify({
                                username:
                                    username,

                                password:
                                    password
                            })
                        }
                    );


                const data =
                    await response.json();


                if (!response.ok) {

                    showError(
                        data.message ||
                        "Invalid username/email or password."
                    );

                    setLoading(false);

                    return;
                }


                /* =================================================
                   ADMIN
                   ================================================= */

                if (
                    data.role ===
                    "ADMIN"
                ) {

                    sessionStorage.setItem(
                        "userRole",
                        "ADMIN"
                    );


                    sessionStorage.setItem(
                        "adminUsername",
                        username
                    );


                    showSuccess(
                        "Admin login successful. Opening dashboard..."
                    );


                    setTimeout(
                        function () {

                            window.location.replace(
                                "/dashboard.html"
                            );

                        },
                        500
                    );


                    return;
                }


                /* =================================================
                   CUSTOMER
                   ================================================= */

                if (
                    data.role ===
                    "CUSTOMER"
                ) {

                    sessionStorage.setItem(
                        "userRole",
                        "CUSTOMER"
                    );


                    if (
                        data.customer &&
                        data.customer.customerId
                    ) {

                        sessionStorage.setItem(
                            "customerId",
                            String(
                                data.customer.customerId
                            )
                        );
                    }


                    if (
                        data.customer
                    ) {

                        const fullName =
                            (
                                data.customer.firstName ||
                                ""
                            ) +
                            (
                                data.customer.lastName
                                    ? " " +
                                      data.customer.lastName
                                    : ""
                            );


                        sessionStorage.setItem(
                            "customerName",
                            fullName.trim()
                        );


                        sessionStorage.setItem(
                            "customerEmail",
                            data.customer.email ||
                            ""
                        );
                    }


                    showSuccess(
                        "Login successful. Opening your dashboard..."
                    );


                    setTimeout(
                        function () {

                            /*
                             * IMPORTANT:
                             * This intentionally contains
                             * NO #anchor.
                             */

                            window.location.replace(
                                "/customer-dashboard.html"
                            );

                        },
                        500
                    );


                    return;
                }


                showError(
                    "The account role could not be determined."
                );


                setLoading(false);


            } catch (error) {

                console.error(
                    "Login error:",
                    error
                );


                showError(
                    "Unable to connect to the server."
                );


                setLoading(false);
            }

        }
    );

});