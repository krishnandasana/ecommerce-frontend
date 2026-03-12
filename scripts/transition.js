document.addEventListener("DOMContentLoaded", () => {
    // Reveal body immediately on load
    document.body.classList.remove('fade-out');

    // Intercept generic links
    const anchors = document.querySelectorAll('a');
    anchors.forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const rawHref = this.getAttribute('href');
            const targetUrl = this.href;
            const currentHost = window.location.host;

            // Allow native behavior for external links, empty links, or anchor jumps within the page
            if (!rawHref || rawHref.startsWith('#') || (!rawHref.startsWith('/') && !rawHref.startsWith('./') && !rawHref.includes('.html') && rawHref !== '')) {
                if (targetUrl && !targetUrl.includes(currentHost)) {
                    return; // External link
                }
                if (rawHref && rawHref.startsWith('#')) return; // Hash jump
            }

            // Special handling if href is simply '#'
            if (rawHref === '#') return;

            // Prevent default only if we are actually navigating to a new page
            if (rawHref && (rawHref.includes('.html') || rawHref === '/' || rawHref === 'index.html')) {
                e.preventDefault();
                window.smoothNavigate(rawHref);
            }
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
