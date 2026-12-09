document.addEventListener("DOMContentLoaded", function () {
    "use strict";

    const sidebar = document.getElementById("sidebar");
    const mobileMenuButton = document.getElementById("mobileMenuButton");
    const logoutButton = document.getElementById("logoutButton");
    const profileForm = document.getElementById("profileForm");
    const profileAlert = document.getElementById("profileAlert");
    const passwordForm = document.getElementById("passwordForm");
    const passwordAlert = document.getElementById("passwordAlert");
    const passwordCard = document.getElementById("passwordCard");
    const changePasswordButton = document.getElementById("changePasswordButton");
    const updateProfileButton = document.getElementById("updateProfileButton");
    const customerAvatar = document.getElementById("customerAvatar");
    const topbarCustomerName = document.getElementById("topbarCustomerName");
    const profileName = document.getElementById("profileName");
    const profileFields = {
        fullName: document.getElementById("fullName"),
        email: document.getElementById("email"),
        phone: document.getElementById("phone")
    };
    let profileRecord = null;

    function setAlert(element, message, type) {
        element.textContent = message || "";
        element.className = "alert";
        if (type) {
            element.classList.add(type);
        }
    }

    function setCustomerHeader(name) {
        const initials = (name || "C")
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map(part => part[0])
            .join("")
            .toUpperCase() || "C";

        customerAvatar.textContent = initials;
        topbarCustomerName.textContent = name || "Customer";
        profileName.textContent = name || "Customer";
    }

    async function readResponse(response, fallbackMessage) {
        const text = await response.text();
        let data;

        try {
            data = text ? JSON.parse(text) : null;
        } catch {
            data = null;
        }

        if (!response.ok) {
            throw new Error(
                (data && data.message) ||
                text ||
                fallbackMessage
            );
        }

        return data;
    }

    async function loadProfile() {
        const sessionResponse = await fetch("/api/auth/me", {
            credentials: "include",
            cache: "no-store"
        });

        if (!sessionResponse.ok) {
            window.location.replace("customer-login.html");
            return;
        }

        const session = await sessionResponse.json();
        if (session.role !== "CUSTOMER") {
            window.location.replace("customer-login.html");
            return;
        }

        const profileResponse = await fetch("/api/customers/me", {
            credentials: "include",
            cache: "no-store"
        });
        const customer = await readResponse(
            profileResponse,
            "Unable to load profile details."
        );
        profileRecord = customer;

        profileFields.fullName.value =
            `${customer.firstName || ""} ${customer.lastName || ""}`.trim();
        profileFields.email.value = customer.email || "";
        profileFields.phone.value = customer.phone || "";

        setCustomerHeader(
            `${customer.firstName || ""} ${customer.lastName || ""}`.trim()
        );
    }

    mobileMenuButton.addEventListener("click", function () {
        sidebar.classList.toggle("open");
    });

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
            window.location.replace("index.html");
        }
    });

    changePasswordButton.addEventListener("click", function () {
        const isOpening = passwordCard.hidden;
        passwordCard.hidden = !isOpening;
        changePasswordButton.setAttribute("aria-expanded", String(isOpening));
        if (isOpening) {
            document.getElementById("currentPassword").focus();
        }
    });

    profileForm.addEventListener("submit", async function (event) {
        event.preventDefault();
        setAlert(profileAlert, "", "");

        const fullName = profileFields.fullName.value.trim();
        const nameParts = fullName.split(/\s+/).filter(Boolean);
        if (nameParts.length < 2) {
            setAlert(profileAlert, "Enter your first and last name.", "error");
            return;
        }

        if (!profileRecord) {
            setAlert(profileAlert, "Profile details are not loaded yet.", "error");
            return;
        }

        const payload = {
            firstName: nameParts.slice(0, -1).join(" "),
            lastName: nameParts[nameParts.length - 1],
            email: profileFields.email.value.trim(),
            phone: profileFields.phone.value.trim(),
            address: profileRecord.address,
            drivingLicenseNo: profileRecord.drivingLicenseNo
        };

        if (
            !payload.email ||
            !payload.phone ||
            !payload.address ||
            !payload.drivingLicenseNo
        ) {
            setAlert(profileAlert, "Please complete all required profile details.", "error");
            return;
        }

        if (!/^[A-Za-z0-9._%+\-]+@gmail\.com$/.test(payload.email)) {
            setAlert(profileAlert, "Please enter a valid Gmail address ending in @gmail.com.", "error");
            return;
        }

        if (!/^\d{10}$/.test(payload.phone)) {
            setAlert(profileAlert, "Phone number must contain exactly 10 digits.", "error");
            return;
        }

        updateProfileButton.disabled = true;

        try {
            const response = await fetch("/api/customers/me", {
                method: "PUT",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
            await readResponse(response, "Unable to update profile.");
            profileRecord = { ...profileRecord, ...payload };
            profileFields.fullName.value = `${payload.firstName} ${payload.lastName}`;
            setCustomerHeader(`${payload.firstName} ${payload.lastName}`);
            setAlert(profileAlert, "Profile updated successfully.", "success");
        } catch (error) {
            console.error("Profile update error:", error);
            setAlert(profileAlert, error.message, "error");
        } finally {
            updateProfileButton.disabled = false;
        }
    });

    passwordForm.addEventListener("submit", async function (event) {
        event.preventDefault();
        setAlert(passwordAlert, "", "");

        const currentPassword = document.getElementById("currentPassword").value;
        const newPassword = document.getElementById("newPassword").value;
        const confirmPassword = document.getElementById("confirmNewPassword").value;

        if (newPassword.length < 8) {
            setAlert(passwordAlert, "New password must contain at least 8 characters.", "error");
            return;
        }

        if (newPassword !== confirmPassword) {
            setAlert(passwordAlert, "New passwords do not match.", "error");
            return;
        }

        const submitButton = document.getElementById("passwordSaveButton");
        submitButton.disabled = true;

        try {
            const response = await fetch("/api/customers/me/password", {
                method: "PUT",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ currentPassword, newPassword })
            });
            const result = await readResponse(
                response,
                "Unable to update password."
            );
            passwordForm.reset();
            setAlert(
                passwordAlert,
                result && result.message ? result.message : "Password updated successfully.",
                "success"
            );
        } catch (error) {
            console.error("Password update error:", error);
            setAlert(passwordAlert, error.message, "error");
        } finally {
            submitButton.disabled = false;
        }
    });

    loadProfile().catch(function (error) {
        console.error("Profile loading error:", error);
        setAlert(profileAlert, error.message || "Unable to load your profile.", "error");
    });
});
