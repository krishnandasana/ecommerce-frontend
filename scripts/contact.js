const form = document.getElementById("contactForm");
const message = document.getElementById("formMessage");
const submitBtn = form.querySelector("button[type='submit']");

form.addEventListener("submit", function (e) {
    e.preventDefault();

    // Set loading state
    const originalText = submitBtn.textContent;
    submitBtn.textContent = "Sending...";
    submitBtn.classList.add("loading");
    message.className = ""; // Reset classes
    message.textContent = "";

    // Simulate network request
    setTimeout(() => {
        submitBtn.textContent = originalText;
        submitBtn.classList.remove("loading");

        // Show success message
        message.textContent = "Thank you! Your message has been sent successfully.";
        message.classList.add("show", "success");

        // Reset form
        form.reset();

        // Hide message after 5 seconds
        setTimeout(() => {
            message.classList.remove("show");
        }, 5000);
    }, 1200);
});