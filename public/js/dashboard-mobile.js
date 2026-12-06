// Single, accessible owner for the mobile dashboard navigation drawer.
document.addEventListener("DOMContentLoaded", () => {
    const sidebar = document.getElementById("dashboard-navigation");
    const hamburger = document.querySelector(".hamburger-btn");
    const backdrop = document.querySelector(".sidebar-backdrop");

    if (!sidebar || !hamburger || !backdrop) return;

    const mobileQuery = window.matchMedia("(max-width: 700px)");

    function setDrawerOpen(open) {
        const shouldOpen = Boolean(open && mobileQuery.matches);
        sidebar.classList.toggle("mobile-open", shouldOpen);
        backdrop.classList.toggle("visible", shouldOpen);
        document.body.classList.toggle("navigation-open", shouldOpen);
        hamburger.setAttribute("aria-expanded", String(shouldOpen));
        hamburger.setAttribute(
            "aria-label",
            shouldOpen ? "Close navigation" : "Open navigation"
        );
    }

    hamburger.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();
        setDrawerOpen(!sidebar.classList.contains("mobile-open"));
    });

    backdrop.addEventListener("click", event => {
        event.preventDefault();
        setDrawerOpen(false);
    });

    // Selecting any navigation item closes the drawer. The main dashboard
    // script separately handles changing the active tab.
    sidebar.querySelectorAll(".nav-link").forEach(link => {
        link.addEventListener("click", () => {
            if (mobileQuery.matches) setDrawerOpen(false);
        });
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && sidebar.classList.contains("mobile-open")) {
            setDrawerOpen(false);
            hamburger.focus();
        }
    });

    mobileQuery.addEventListener("change", event => {
        if (!event.matches) setDrawerOpen(false);
    });

    // Start from a known closed state, including after a PWA page restoration.
    setDrawerOpen(false);
});
