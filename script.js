/* =========================================================
   SAHIL SAYANKAR | PORTFOLIO INTERACTIONS
   Full JavaScript for index.html + style.css
========================================================= */

"use strict";

document.addEventListener("DOMContentLoaded", () => {

    /* ---------- DEVICE DETECTION ---------- */
    const isMobileDevice =
        (navigator.userAgentData && navigator.userAgentData.mobile === true) ||
        /Android|iPhone|iPod|iPad|Mobile/i.test(navigator.userAgent) ||
        (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

    document.documentElement.classList.toggle("is-mobile-device", isMobileDevice);

    /* ---------- ENABLE SCROLL-REVEAL STYLES ---------- */
    document.documentElement.classList.add("js-ready");

    /* ---------- PRELOADER ---------- */
    const preloader = document.getElementById("preloader");
    let preloaderHidden = false;

    function hidePreloader() {
        if (!preloader || preloaderHidden) return;
        preloaderHidden = true;
        preloader.classList.add("hide");
    }

    // Hide promptly, with window load as a fallback.
    window.setTimeout(hidePreloader, 550);
    window.addEventListener("load", hidePreloader, { once: true });

    /* ---------- MOBILE NAVIGATION ---------- */
    const menuBtn = document.getElementById("menuBtn");
    const navLinks = document.getElementById("navLinks");

    if (menuBtn && navLinks) {
        const menuIcon = menuBtn.querySelector("i");

        function closeMenu() {
            navLinks.classList.remove("active");
            menuBtn.setAttribute("aria-expanded", "false");

            if (menuIcon) {
                menuIcon.classList.remove("fa-times");
                menuIcon.classList.add("fa-bars");
            }
        }

        menuBtn.setAttribute("aria-expanded", "false");

        menuBtn.addEventListener("click", () => {
            const isOpen = navLinks.classList.toggle("active");
            menuBtn.setAttribute("aria-expanded", String(isOpen));

            if (menuIcon) {
                menuIcon.classList.toggle("fa-bars", !isOpen);
                menuIcon.classList.toggle("fa-times", isOpen);
            }
        });

        navLinks.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", closeMenu);
        });

        // Close the mobile menu when clicking outside it.
        document.addEventListener("click", event => {
            if (
                navLinks.classList.contains("active") &&
                !navLinks.contains(event.target) &&
                !menuBtn.contains(event.target)
            ) {
                closeMenu();
            }
        });

        window.addEventListener("resize", () => {
            if (window.innerWidth > 850) closeMenu();
        });
    }

    /* ---------- ACTIVE NAVIGATION: CLICK + SCROLL SYNC ---------- */
    const pageSections = Array.from(
        document.querySelectorAll("main section[id]")
    );
    const navItems = Array.from(
        document.querySelectorAll(".nav-links a[href^='#']")
    );

    let pendingNavTarget = null;
    let navUpdatePending = false;
    let navSettleTimer = null;

    function setActiveNav(sectionId) {
        navItems.forEach(link => {
            const isActive = link.getAttribute("href") === `#${sectionId}`;
            link.classList.toggle("active", isActive);

            if (isActive) {
                link.setAttribute("aria-current", "page");
            } else {
                link.removeAttribute("aria-current");
            }
        });
    }

    function getSectionAtActivationLine() {
        if (!pageSections.length) return null;

        const activationLine = 110;
        const pageAtBottom =
            window.innerHeight + window.scrollY >=
            document.documentElement.scrollHeight - 3;

        let activeSection = pageSections[0];

        for (const section of pageSections) {
            if (section.getBoundingClientRect().top <= activationLine) {
                activeSection = section;
            } else {
                break;
            }
        }

        if (pageAtBottom) {
            activeSection = pageSections[pageSections.length - 1];
        }

        return activeSection;
    }

    function updateActiveNav() {
        if (!pageSections.length) return;

        // While a clicked navigation target is scrolling into view, keep the
        // clicked item locked. Do not let intermediate scroll positions
        // overwrite it, especially during reverse/random mobile navigation.
        if (pendingNavTarget) return;

        const activeSection = getSectionAtActivationLine();
        if (activeSection) setActiveNav(activeSection.id);
    }

    function requestNavUpdate() {
        if (navUpdatePending) return;

        navUpdatePending = true;
        window.requestAnimationFrame(() => {
            updateActiveNav();
            navUpdatePending = false;
        });
    }

    function finishPendingNav() {
        if (!pendingNavTarget) return;

        const completedTarget = pendingNavTarget;
        pendingNavTarget = null;

        if (navSettleTimer) {
            window.clearTimeout(navSettleTimer);
            navSettleTimer = null;
        }

        // The clicked tab wins when the smooth scroll finishes. This avoids
        // the scroll-spy selecting an adjacent section on short/mobile layouts.
        setActiveNav(completedTarget);
    }

    navItems.forEach(link => {
        link.addEventListener("click", () => {
            const targetId = link.getAttribute("href").slice(1);
            const targetSection = document.getElementById(targetId);

            if (!targetSection) return;

            pendingNavTarget = targetId;
            setActiveNav(targetId);

            if (navSettleTimer) {
                window.clearTimeout(navSettleTimer);
                navSettleTimer = null;
            }

            // Handles a click that does not produce a scroll event (e.g. the
            // target is already at the current scroll position).
            navSettleTimer = window.setTimeout(finishPendingNav, 300);
        });
    });

    // Finish after the browser reports that smooth scrolling has ended.
    // The debounce is a fallback for browsers without scrollend support.
    window.addEventListener("scroll", () => {
        if (!pendingNavTarget) {
            requestNavUpdate();
            return;
        }

        if (navSettleTimer) window.clearTimeout(navSettleTimer);
        navSettleTimer = window.setTimeout(finishPendingNav, 220);
    }, { passive: true });

    if ("onscrollend" in window) {
        window.addEventListener("scrollend", finishPendingNav, { passive: true });
    }

    // A deliberate user-initiated scroll cancels the clicked-tab lock.
    const cancelPendingNav = () => {
        if (!pendingNavTarget) return;

        pendingNavTarget = null;
        if (navSettleTimer) {
            window.clearTimeout(navSettleTimer);
            navSettleTimer = null;
        }
        requestNavUpdate();
    };

    window.addEventListener("wheel", cancelPendingNav, { passive: true });
    window.addEventListener("touchmove", cancelPendingNav, { passive: true });
    window.addEventListener("keydown", event => {
        if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(event.key)) {
            cancelPendingNav();
        }
    });

    window.addEventListener("resize", requestNavUpdate);
    window.addEventListener("load", requestNavUpdate, { once: true });
    updateActiveNav();

    /* ---------- SCROLL REVEAL ---------- */
    const revealElements = document.querySelectorAll(".reveal");

    if ("IntersectionObserver" in window) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("active");
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.08,
            rootMargin: "0px 0px -35px 0px"
        });

        revealElements.forEach(element => {
            revealObserver.observe(element);
        });
    } else {
        revealElements.forEach(element => {
            element.classList.add("active");
        });
    }

    /* Dashboard gallery events are handled by the independent delegated handler below. */



    /* ---------- COLIGIFY IMAGE GALLERY ---------- */
    const projectImages = Array.from(
        { length: 8 },
        (_, index) => `assets/images/Coligify${index + 1}.jpeg`
    );

    const mainProjectImage = document.getElementById("mainProjectImage");
    const imageCounter = document.getElementById("imageCounter");
    const prevImageButton = document.getElementById("prevImage");
    const nextImageButton = document.getElementById("nextImage");
    let currentImageIndex = 0;

    function updateProjectImage() {
        if (!mainProjectImage || !imageCounter) return;

        mainProjectImage.src = projectImages[currentImageIndex];
        mainProjectImage.alt =
            `Coligify Android application screenshot ${currentImageIndex + 1}`;
        imageCounter.textContent =
            `${currentImageIndex + 1} / ${projectImages.length}`;
    }

    if (
        mainProjectImage &&
        imageCounter &&
        prevImageButton &&
        nextImageButton
    ) {
        prevImageButton.addEventListener("click", () => {
            currentImageIndex =
                (currentImageIndex - 1 + projectImages.length) %
                projectImages.length;
            updateProjectImage();
        });

        nextImageButton.addEventListener("click", () => {
            currentImageIndex =
                (currentImageIndex + 1) % projectImages.length;
            updateProjectImage();
        });

        mainProjectImage.addEventListener("error", () => {
            console.error(
                "Coligify image could not be loaded:",
                mainProjectImage.src
            );
        });

        updateProjectImage();
    }

    /* ---------- CERTIFICATE PREVIEW MODAL ---------- */
    const certificateModal = document.getElementById("certificateModal");
    const certificatePreview = document.getElementById("certificatePreview");

    window.openCertificate = imagePath => {
        if (!certificateModal || !certificatePreview || !imagePath) return;

        certificatePreview.src = imagePath;
        certificateModal.classList.add("active");
        document.body.style.overflow = "hidden";
    };

    window.closeCertificate = () => {
        if (!certificateModal || !certificatePreview) return;

        certificateModal.classList.remove("active");
        certificatePreview.src = "";
        document.body.style.overflow = "";
    };

    if (certificateModal) {
        certificateModal.addEventListener("click", event => {
            if (event.target === certificateModal) {
                window.closeCertificate();
            }
        });
    }

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            window.closeCertificate();
        }
    });

    /* ---------- BACK TO TOP ---------- */
    const backToTop = document.getElementById("backToTop");

    if (backToTop) {
        function updateBackToTop() {
            backToTop.classList.toggle("show", window.scrollY > 400);
        }

        window.addEventListener("scroll", updateBackToTop, { passive: true });
        updateBackToTop();

        backToTop.addEventListener("click", () => {
            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
        });
    }

    /* ---------- DYNAMIC FOOTER YEAR ---------- */
    const currentYear = document.getElementById("currentYear");

    if (currentYear) {
        currentYear.textContent = new Date().getFullYear();
    }

    /* ---------- TYPING ANIMATION ---------- */
    const typingText = document.getElementById("typingText");

    if (typingText) {
        const roles = [
            "Computer Science Engineering Student",
            "Android Developer",
            "Java Programmer",
            "Python Developer",
            "Software Developer"
        ];

        let roleIndex = 0;
        let characterIndex = 0;
        let isDeleting = false;
        let typingTimer = null;

        function typeRole() {
            const currentRole = roles[roleIndex];

            if (isDeleting) {
                characterIndex--;
            } else {
                characterIndex++;
            }

            typingText.textContent = currentRole.slice(0, characterIndex);

            let delay = isDeleting ? 38 : 72;

            if (!isDeleting && characterIndex >= currentRole.length) {
                isDeleting = true;
                delay = 1250;
            } else if (isDeleting && characterIndex <= 0) {
                isDeleting = false;
                roleIndex = (roleIndex + 1) % roles.length;
                delay = 250;
            }

            typingTimer = window.setTimeout(typeRole, delay);
        }

        typeRole();

        // Avoid leaving a timer running if the page is being unloaded.
        window.addEventListener("pagehide", () => {
            if (typingTimer) window.clearTimeout(typingTimer);
        }, { once: true });
    }

    /* ---------- STOP SWARM EFFECT WITH ESC (ONE-TIME HINT) ---------- */
    const effectHint = document.getElementById("effectHint");
    let swarmEffectStopped = false;

    if (isMobileDevice) {
        // Mobile devices show the normal portfolio only; no effect or hint.
        if (effectHint) effectHint.classList.add("is-hidden");
    } else {
        window.addEventListener("keydown", (event) => {
            if (event.key !== "Escape" || swarmEffectStopped) return;

            const swarm = window.__swarmRebuild;
            if (swarm && typeof swarm.stop === "function") {
                event.preventDefault();
                swarmEffectStopped = true;

                // Hide the instruction permanently for this page visit before stopping.
                if (effectHint) effectHint.classList.add("is-hidden");

                // Reveal the original portfolio and restore normal interaction/scrolling.
                swarm.stop(false);
            }
        }, true);
    }

});

/* ---------- SUPER STORE DASHBOARD GALLERY: DIRECT BUTTON HANDLER ---------- */
(() => {
    const dashboardImageFiles = [
        "assets/images/Dashboard 1.png",
        "assets/images/Dashboard 2.png",
        "assets/images/Dashboard 3.png",
        "assets/images/Dashboard 4.png",
        "assets/images/Dashboard 5.png"
    ];

    let dashboardImageIndex = 0;

    // Preload the remaining screenshots to make navigation feel immediate.
    dashboardImageFiles.forEach((file) => {
        const preloadImage = new Image();
        preloadImage.src = file;
    });

    window.changeDashboardImage = function (direction) {
        const imageElement = document.getElementById("mainDashboardImage");
        const counterElement = document.getElementById("dashboardImageCounter");

        if (!imageElement || !counterElement) {
            console.error("Dashboard gallery elements were not found.");
            return;
        }

        dashboardImageIndex =
            (dashboardImageIndex + direction + dashboardImageFiles.length) %
            dashboardImageFiles.length;

        imageElement.src = dashboardImageFiles[dashboardImageIndex];
        imageElement.alt =
            `Super Store Sales Dashboard screenshot ${dashboardImageIndex + 1} of ${dashboardImageFiles.length}`;
        counterElement.textContent =
            `${dashboardImageIndex + 1} / ${dashboardImageFiles.length}`;
    };
})();


/* ---------- SQL DATABASE PROJECT GALLERY ---------- */
(() => {
    const sqlProjectImages = [
        "assets/images/01_Database_Creation.png",
        "assets/images/02_Data_Import.png",
        "assets/images/03_SQL_Queries.png",
        "assets/images/04_Advanced_SQL.png",
        "assets/images/05_Business_Analysis.png"
    ];

    let sqlProjectImageIndex = 0;

    // Preload all five SQL screenshots.
    sqlProjectImages.forEach((file) => {
        const preloadImage = new Image();
        preloadImage.src = file;
    });

    window.changeSQLProjectImage = function (direction) {
        const imageElement = document.getElementById("mainSQLProjectImage");
        const counterElement = document.getElementById("sqlProjectImageCounter");

        if (!imageElement || !counterElement) {
            console.error("SQL project gallery elements were not found.");
            return;
        }

        sqlProjectImageIndex =
            (sqlProjectImageIndex + direction + sqlProjectImages.length) %
            sqlProjectImages.length;

        imageElement.src = sqlProjectImages[sqlProjectImageIndex];
        imageElement.alt =
            `SQL Database Management Project screenshot ${sqlProjectImageIndex + 1} of ${sqlProjectImages.length}`;
        counterElement.textContent =
            `${sqlProjectImageIndex + 1} / ${sqlProjectImages.length}`;
    };
})();


/* ---------- RETAIL SALES ANALYSIS PROJECT GALLERY ---------- */
(() => {
    const retailSalesImages = [
        "assets/images/01_Database_KPI_Overview.png",
        "assets/images/02_Data_Import_PostgreSQL.png",
        "assets/images/03_Database_Structure.png",
        "assets/images/04_Data_Cleaning_NULL_Values.png",
        "assets/images/05_Duplicate_Records_Analysis.png",
        "assets/images/06_Sales_Performance_Analysis.png",
        "assets/images/07_Customer_Transaction_Analysis.png",
        "assets/images/08_Category_Wise_Revenue_Analysis.png",
        "assets/images/09_Advanced_SQL_Queries.png",
        "assets/images/10_Time_Based_Sales_Analysis.png",
        "assets/images/11_Customer_Spending_Analysis.png",
        "assets/images/12_Monthly_Sales_Analysis.png",
        "assets/images/13_Profitability_Analysis.png",
        "assets/images/14_Final_Analysis_Summary.png"
    ];

    let retailSalesImageIndex = 0;

    retailSalesImages.forEach((file) => {
        const preloadImage = new Image();
        preloadImage.src = file;
    });

    window.changeRetailSalesImage = function (direction) {
        const imageElement = document.getElementById("mainRetailSalesImage");
        const counterElement = document.getElementById("retailSalesImageCounter");

        if (!imageElement || !counterElement) {
            console.error("Retail Sales Analysis gallery elements were not found.");
            return;
        }

        retailSalesImageIndex =
            (retailSalesImageIndex + direction + retailSalesImages.length) %
            retailSalesImages.length;

        imageElement.src = retailSalesImages[retailSalesImageIndex];
        imageElement.alt =
            `Retail Sales Analysis PostgreSQL screenshot ${retailSalesImageIndex + 1} of ${retailSalesImages.length}`;
        counterElement.textContent =
            `${retailSalesImageIndex + 1} / ${retailSalesImages.length}`;
    };
})();

/* ---------- LIBRARY MANAGEMENT SYSTEM GALLERY ---------- */
(() => {
    const libraryManagementImages = [
        "assets/images/01_Database_Table_Creation.png",
        "assets/images/02_CSV_Data_Import.png",
        "assets/images/03_Data_Validation_Queries.png",
        "assets/images/04_SQL_Left_Join_Queries.png",
        "assets/images/05_SQL_Inner_Join_Queries.png",
        "assets/images/06_Book_Borrowing_Analysis.png",
        "assets/images/07_Top_Borrowing_Members.png",
        "assets/images/08_Category_Wise_Borrowing_Analysis.png",
        "assets/images/09_Final_Library_Statistics.png"
    ];
    let currentIndex = 0;

    libraryManagementImages.forEach((file) => {
        const preloadImage = new Image();
        preloadImage.src = file;
    });

    window.changeLibraryManagementImage = function (direction) {
        const imageElement = document.getElementById("mainLibraryManagementImage");
        const counterElement = document.getElementById("libraryManagementImageCounter");
        if (!imageElement || !counterElement) return;

        currentIndex = (currentIndex + direction + libraryManagementImages.length) % libraryManagementImages.length;
        imageElement.src = libraryManagementImages[currentIndex];
        imageElement.alt = `Library Management System screenshot ${currentIndex + 1} of ${libraryManagementImages.length}`;
        counterElement.textContent = `${currentIndex + 1} / ${libraryManagementImages.length}`;
    };
})();

/* ---------- ZEPTO E-COMMERCE SQL ANALYSIS GALLERY ---------- */
(() => {
    const zeptoImages = [
        "assets/images/01_Zepto_Database_Creation.png",
        "assets/images/02_Data_Validation_Cleaning.png",
        "assets/images/03_Product_Inventory_Analysis.png",
        "assets/images/04_Pricing_Revenue_Analysis.png",
        "assets/images/05_Advanced_SQL_Analytics.png"
    ];
    let currentIndex = 0;

    zeptoImages.forEach((file) => {
        const preloadImage = new Image();
        preloadImage.src = file;
    });

    window.changeZeptoImage = function (direction) {
        const imageElement = document.getElementById("mainZeptoImage");
        const counterElement = document.getElementById("zeptoImageCounter");
        if (!imageElement || !counterElement) return;

        currentIndex = (currentIndex + direction + zeptoImages.length) % zeptoImages.length;
        imageElement.src = zeptoImages[currentIndex];
        imageElement.alt = `Zepto E-Commerce SQL Analysis screenshot ${currentIndex + 1} of ${zeptoImages.length}`;
        counterElement.textContent = `${currentIndex + 1} / ${zeptoImages.length}`;
    };
})();
