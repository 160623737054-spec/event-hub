
const express = require("express");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const fs = require("fs");
const path = require("path");
const app = express();
const PORT = 3000;

// 1. Enable Security Headers
app.use(helmet());

// 2. Configure JSON Body Size
app.use(express.json({
    limit: "10kb"
}));

// 3. Configure Rate Limiting
const registerLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Registration limit reached. Try again after some time."
    }
});

// 4. Serve Static Web Pages
app.use(express.static(path.join(__dirname, "public")));

// 5. Define Valid Events and Genders
const eventsList = [
    "DevOps Workshop",
    "AI Seminar",
    "Hackathon",
    "Technical Symposium"
];

const genderList = [
    "Male",
    "Female",
    "Other"
];

// 6. Validate User Registration Details
function checkRegistration(data) {
    if (!data ||
        typeof data.name !== "string" ||
        typeof data.email !== "string" ||
        typeof data.phone !== "string" ||
        typeof data.event !== "string" ||
        typeof data.gender !== "string") {

        return "Please provide valid registration details.";
    }

    const name = data.name.trim();
    const email = data.email.trim();
    const phone = data.phone.trim();

    // Validate Name
    if (name.length < 2 || name.length > 50) {
        return "Name should contain 2 to 50 characters.";
    }

    if (!/^[a-zA-Z\s.'-]+$/.test(name)) {
        return "Please enter a valid name.";
    }

    // Validate Email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email) || email.length > 100) {
        return "Please enter a valid email ID.";
    }

    // Validate Phone
    if (!/^[0-9]{10}$/.test(phone)) {
        return "Phone number should contain 10 digits.";
    }

    // Validate Selected Event
    if (!eventsList.includes(data.event)) {
        return "Please select a valid event.";
    }

    // Validate Gender
    if (!genderList.includes(data.gender)) {
        return "Please select a valid gender.";
    }

    return null;
}

// 7. Handle Registration Requests
app.post("/register", registerLimit, function (req, res) {

    const errorMessage = checkRegistration(req.body);

    if (errorMessage) {
        return res.status(400).json({
            message: errorMessage
        });
    }

    // Prepare Registration Record
    const userRegistration = {
        name: req.body.name.trim(),
        email: req.body.email.trim().toLowerCase(),
        phone: req.body.phone.trim(),
        event: req.body.event,
        gender: req.body.gender,
        registeredAt: new Date().toISOString()
    };

    // Store Registration Data
    const filePath = path.join(
        __dirname,
        "data",
        "registrations.txt"
    );

    const registrationData =
        JSON.stringify(userRegistration) + "\n";

    fs.appendFile(
        filePath,
        registrationData,
        { encoding: "utf8", flag: "a" },
        function (err) {

            if (err) {
                console.error("File storage error:", err);

                return res.status(500).json({
                    message: "Unable to save registration details."
                });
            }

            return res.status(201).json({
                message: "Your registration was successful!"
            });
        }
    );
});

// 8. Handle Unknown Routes
app.use(function (req, res) {
    res.status(404).json({
        message: "The requested page or resource does not exist."
    });
});

// 9. Start the Express Server
app.listen(PORT, function () {
    console.log(`Application started at http://localhost:${PORT}`);
});
