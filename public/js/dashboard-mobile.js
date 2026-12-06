// Accessible mobile navigation drawer for the dashboard.
document.addEventListener("DOMContentLoaded", () => {
    const sidebar = document.querySelector(".sidebar");
    const hamburger = document.querySelector(".hamburger-btn");
    const backdrop = document.querySelector(".sidebar-backdrop");

    if (!sidebar || !hamburger) return;

    const mobileQuery = window.matchMedia("(max-width: 700px)");

    function openSidebar() {
        if (!mobileQuery.matches) return;
        sidebar.classList.add("mobile-open");
        backdrop?.classList.add("visible");
        document.body.classList.add("navigation-open");
        hamburger.setAttribute("aria-expanded", "true");
    }

    function closeSidebar() {
        sidebar.classList.remove("mobile-open");
        backdrop?.classList.remove("visible");
        document.body.classList.remove("navigation-open");
        hamburger.setAttribute("aria-expanded", "false");
    }

    hamburger.addEventListener("click", () => {
        sidebar.classList.contains("mobile-open")
            ? closeSidebar()
            : openSidebar();
    });

    backdrop?.addEventListener("click", closeSidebar);

    // Sidebar navigation is built with .nav-link buttons in this project.
    sidebar.querySelectorAll(".nav-link").forEach(link => {
        link.addEventListener("click", () => {
            if (mobileQuery.matches) closeSidebar();
        });
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && sidebar.classList.contains("mobile-open")) {
            closeSidebar();
            hamburger.focus();
        }
    });

    mobileQuery.addEventListener("change", event => {
        if (!event.matches) closeSidebar();
    });
});
