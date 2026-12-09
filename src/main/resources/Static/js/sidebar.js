/* =========================================================
   VEHICLE RENTAL MANAGEMENT SYSTEM
   GLOBAL SIDEBAR NAVIGATION
========================================================= */

(function () {

    "use strict";


    /* =====================================================
       PREVENT DOUBLE INITIALIZATION
    ====================================================== */

    if (
        window.VRMS_SIDEBAR_INITIALIZED
    ) {

        return;

    }


    window.VRMS_SIDEBAR_INITIALIZED =
        true;


    /* =====================================================
       PAGE LINKS
    ====================================================== */

    const PAGE_LINKS = {

        "dashboard":
            "dashboard.html",

        "customers":
            "customers.html",

        "vehicles":
            "vehicles.html",

        "rentals":
            "rentals.html",

        "payments":
            "payments.html",

        "maintenance":
            "maintenance.html",

        "reports":
            "reports.html"

    };


    /* =====================================================
       GET ITEM LABEL
    ====================================================== */

    function getNavLabel(
        item
    ) {


        /*
            Clone the navigation item so that we can
            remove the icon without changing the real DOM.
        */

        const copy =
            item.cloneNode(
                true
            );


        const icon =
            copy.querySelector(
                ".nav-icon"
            );


        if (icon) {

            icon.remove();

        }


        return (
            copy.textContent ||
            ""
        )
            .replace(
                /\s+/g,
                " "
            )
            .trim()
            .toLowerCase();

    }


    /* =====================================================
       MOBILE CHECK
    ====================================================== */

    function isMobile() {

        return (
            window.innerWidth <= 750
        );

    }


    /* =====================================================
       INITIALIZE
    ====================================================== */

    function initializeSidebar() {


        const sidebar =
            document.querySelector(
                ".sidebar"
            );


        if (!sidebar) {

            console.warn(
                "VRMS: Sidebar not found."
            );

            return;

        }


        const toggleButton =
            document.getElementById(
                "sidebar-toggle"
            ) ||
            document.querySelector(
                ".mobile-menu"
            );


        /* =================================================
           REMOVE BRANCH
        ================================================== */

        const originalItems =
            sidebar.querySelectorAll(
                ".nav-item"
            );


        originalItems.forEach(
            function (item) {


                const label =
                    getNavLabel(
                        item
                    );


                if (
                    label ===
                    "branch" ||
                    label ===
                    "branches"
                ) {

                    item.remove();

                }

            }
        );


        /* =================================================
           CREATE / GET OVERLAY
        ================================================== */

        let overlay =
            document.querySelector(
                ".sidebar-overlay"
            );


        if (!overlay) {


            overlay =
                document.createElement(
                    "div"
                );


            overlay.className =
                "sidebar-overlay";


            document.body.appendChild(
                overlay
            );

        }


        /* =================================================
           SIDEBAR OPEN
        ================================================== */

        function openSidebar() {


            if (!isMobile()) {

                return;

            }


            sidebar.classList.add(
                "sidebar-open"
            );


            overlay.classList.add(
                "active"
            );


            sidebar.style.transform =
                "translateX(0)";


            sidebar.style.zIndex =
                "1000";


            overlay.style.zIndex =
                "900";


            if (toggleButton) {


                toggleButton.style.position =
                    "relative";


                toggleButton.style.zIndex =
                    "2000";


                toggleButton.textContent =
                    "✕";


                toggleButton.setAttribute(
                    "aria-expanded",
                    "true"
                );

            }

        }


        /* =================================================
           SIDEBAR CLOSE
        ================================================== */

        function closeSidebar() {


            sidebar.classList.remove(
                "sidebar-open"
            );


            overlay.classList.remove(
                "active"
            );


            if (isMobile()) {

                sidebar.style.transform =
                    "translateX(-100%)";

            } else {

                sidebar.style.transform =
                    "translateX(0)";

            }


            if (toggleButton) {


                toggleButton.textContent =
                    "☰";


                toggleButton.setAttribute(
                    "aria-expanded",
                    "false"
                );

            }

        }


        /* =================================================
           TOGGLE
        ================================================== */

        function toggleSidebar(
            event
        ) {


            if (event) {

                event.preventDefault();

                event.stopPropagation();

            }


            if (
                sidebar.classList.contains(
                    "sidebar-open"
                )
            ) {

                closeSidebar();

            } else {

                openSidebar();

            }

        }


        /* =================================================
           SET ALL NAVIGATION LINKS
        ================================================== */

        const navItems =
            sidebar.querySelectorAll(
                ".nav-item"
            );


        navItems.forEach(
            function (item) {


                const label =
                    getNavLabel(
                        item
                    );


                /*
                    Every valid sidebar item gets
                    a real HTML page URL.

                    This means navigation does not depend
                    on JavaScript after the href has been set.
                */

                if (
                    PAGE_LINKS[label]
                ) {

                    item.setAttribute(
                        "href",
                        PAGE_LINKS[label]
                    );

                }


                /*
                    Close the sidebar when navigating
                    from a phone/tablet.
                */

                item.addEventListener(
                    "click",
                    function () {

                        if (
                            isMobile()
                        ) {

                            closeSidebar();

                        }

                    }
                );

            }
        );


        /* =================================================
           INITIAL STATE
        ================================================== */

        if (isMobile()) {

            sidebar.style.transform =
                "translateX(-100%)";

        } else {

            sidebar.style.transform =
                "translateX(0)";

        }


        /* =================================================
           MOBILE BUTTON
        ================================================== */

        if (toggleButton) {


            toggleButton.setAttribute(
                "aria-expanded",
                "false"
            );


            /*
                Remove any accidental duplicate listeners
                by using a dedicated property.
            */

            if (
                !toggleButton.dataset
                    .vrmsSidebarBound
            ) {


                toggleButton.dataset
                    .vrmsSidebarBound =
                    "true";


                toggleButton.addEventListener(
                    "click",
                    toggleSidebar
                );

            }

        }


        /* =================================================
           OVERLAY
        ================================================== */

        if (
            !overlay.dataset
                .vrmsSidebarBound
        ) {


            overlay.dataset
                .vrmsSidebarBound =
                "true";


            overlay.addEventListener(
                "click",
                function () {

                    closeSidebar();

                }
            );

        }


        /* =================================================
           ESCAPE KEY
        ================================================== */

        if (
            !document.body.dataset
                .vrmsEscapeBound
        ) {


            document.body.dataset
                .vrmsEscapeBound =
                "true";


            document.addEventListener(
                "keydown",
                function (event) {


                    if (
                        event.key ===
                        "Escape"
                    ) {

                        closeSidebar();

                    }

                }
            );

        }


        /* =================================================
           RESIZE
        ================================================== */

        if (
            !window.VRMS_SIDEBAR_RESIZE_BOUND
        ) {


            window.VRMS_SIDEBAR_RESIZE_BOUND =
                true;


            window.addEventListener(
                "resize",
                function () {


                    if (
                        window.innerWidth <=
                        750
                    ) {


                        if (
                            sidebar.classList.contains(
                                "sidebar-open"
                            )
                        ) {

                            sidebar.style.transform =
                                "translateX(0)";

                        } else {

                            sidebar.style.transform =
                                "translateX(-100%)";

                        }


                    } else {


                        sidebar.classList.remove(
                            "sidebar-open"
                        );


                        overlay.classList.remove(
                            "active"
                        );


                        sidebar.style.transform =
                            "translateX(0)";


                        if (toggleButton) {

                            toggleButton.textContent =
                                "☰";


                            toggleButton.setAttribute(
                                "aria-expanded",
                                "false"
                            );

                        }

                    }

                }
            );

        }

    }


    /* =====================================================
       START
    ====================================================== */

    if (
        document.readyState ===
        "loading"
    ) {


        document.addEventListener(
            "DOMContentLoaded",
            initializeSidebar
        );


    } else {


        initializeSidebar();

    }


})();