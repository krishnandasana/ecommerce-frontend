document.addEventListener("DOMContentLoaded", () => {
    // Reveal body immediately on load
    document.body.classList.remove('fade-out');

    // Intercept generic links
    const anchors = document.querySelectorAll('a');
    anchors.forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetUrl = this.href;
            const currentHost = window.location.host;

            // Allow native behavior for external links or anchor jumps
            if (!targetUrl || !targetUrl.includes(currentHost) || targetUrl.includes('#')) {
                return;
            }

            e.preventDefault();
            window.smoothNavigate(targetUrl);
        });
    });
});

// Expose a global navigation trigger for script-based redirects
window.smoothNavigate = function (url) {
    document.body.classList.add('fade-out');
    // Wait for the CSS transition to complete before triggering navigation
    setTimeout(() => {
        window.location.href = url;
    }, 300);
};

// Handle Safari/Firefox back-forward cache where the body might remain faded-out
window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
        document.body.classList.remove('fade-out');
    }
});
