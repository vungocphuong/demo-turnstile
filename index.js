// server.js
const express = require("express");
const axios = require("axios");
const bodyParser = require("body-parser");
const path = require("path");
const { lstat } = require("fs");

const app = express();

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname)));


app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

app.post("/submit", async (req, res) => {
    const turnstileToken = req.body["cf-turnstile-response"];
    const secretKey = "your-secretkey";

    try {
        const response = await axios.post(
            "https://challenges.cloudflare.com/turnstile/v0/siteverify",
            new URLSearchParams({
                secret: secretKey,
                response: turnstileToken,
            })
        );

        if (response.data.success) {
            const { name, email, message } = req.body;
            console.log("Form received:", { name, email, message });
            //res.send("Form submission successful!");
            res.json({
                status: "Form submission successful!",
                data: { name, email, message }
            });
        } else {
            res.status(400).send("Turnstile verification failed");
        }
    } catch (error) {
        console.error("Error verifying Turnstile:", error.message);
        res.status(500).send("Error verifying Turnstile token");
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`🚀 Server is running at http://localhost:${PORT}`);
});
