(() => {
    const isStandalone = () =>
        window.matchMedia("(display-mode: standalone)").matches ||
        window.navigator.standalone === true;

    if ("serviceWorker" in navigator && window.isSecureContext) {
        window.addEventListener("load", () => {
            navigator.serviceWorker.register("/service-worker.js", { scope: "/" })
                .catch(error => console.error("PWA service worker registration failed:", error));
        });
    }

    if (isStandalone()) return;

    let installPrompt = null;
    let banner = null;

    function removeBanner() {
        if (banner) {
            banner.remove();
            banner = null;
        }
    }

    function showBanner() {
        if (banner || isStandalone()) return;

        banner = document.createElement("aside");
        banner.className = "pwa-install-banner";
        banner.setAttribute("aria-label", "Install JCHS Math Tutoring");

        const copy = document.createElement("div");
        copy.className = "pwa-install-copy";

        const heading = document.createElement("strong");
        heading.textContent = "Get the JCHS Tutoring app";

        const description = document.createElement("span");
        description.textContent = "Add it to your home screen for quick access.";

        copy.append(heading, description);

        const action = document.createElement("button");
        action.className = "pwa-install-action";
        action.type = "button";
        action.textContent = "Install";

        const dismiss = document.createElement("button");
        dismiss.className = "pwa-install-dismiss";
        dismiss.type = "button";
        dismiss.setAttribute("aria-label", "Dismiss install message");
        dismiss.textContent = "×";
        dismiss.addEventListener("click", removeBanner);

        action.addEventListener("click", async () => {
            if (installPrompt) {
                installPrompt.prompt();
                await installPrompt.userChoice;
                installPrompt = null;
                removeBanner();
                return;
            }

            description.textContent = /iphone|ipad|ipod/i.test(navigator.userAgent)
                ? "In Safari, tap Share, then choose Add to Home Screen."
                : "Open your browser menu and choose Install app or Add to Home Screen.";
            action.hidden = true;
        });

        banner.append(copy, action, dismiss);
        document.body.appendChild(banner);
    }

    window.addEventListener("beforeinstallprompt", event => {
        event.preventDefault();
        installPrompt = event;
        showBanner();
    });

    window.addEventListener("appinstalled", () => {
        installPrompt = null;
        removeBanner();
    });

    // iOS Safari does not emit beforeinstallprompt.
    if (/iphone|ipad|ipod/i.test(navigator.userAgent) && !isStandalone()) {
        window.addEventListener("load", () => {
            window.setTimeout(showBanner, 900);
        });
    }
})();
