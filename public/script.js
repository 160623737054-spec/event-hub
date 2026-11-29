
const form = document.getElementById("registrationForm");
const message = document.getElementById("message");

form.addEventListener("submit", async function (e) {
    e.preventDefault();

    const registrationData = {
        name: document.getElementById("name").value,
        email: document.getElementById("email").value,
        phone: document.getElementById("phone").value,
        event: document.getElementById("event").value,
        gender: document.getElementById("gender").value
    };

    try {
        const response = await fetch("/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(registrationData)
        });

        const result = await response.json();

        message.textContent = result.message;

        if (response.ok) {
            form.reset();
        }

    } catch (error) {
        message.textContent = "Unable to connect to the server.";
    }
});
