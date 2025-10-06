const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const nodemailer = require("nodemailer");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(bodyParser.json());
app.use(cors());

// POST route for handling contact form submissions
app.post("/api/sendEmail", async (req, res) => {
  const { name, email, phone, message, type } = req.body;

  // Nodemailer transporter configuration with TLS
  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com", 
    port: 465, // 465 for secure TLS, 587 for STARTTLS
    secure: true, // true for TLS (port 465), false for STARTTLS (port 587)
    auth: {
      user: "piparsoftmailer@gmail.com", 
      pass: "oiul mlal wygg grbu", 
      // pass: process.env.EMAIL_PASS, // Use environment variable in production
    },
    tls: {
      rejectUnauthorized: false, // Set to true to reject unauthorized certificates
    },
  });

  try {
    await transporter.sendMail({
      from: email,
      to: "namraj20@gmail.com",
      subject: `New ${type} Form Submission from ${name}`,
      text: `
        You have received a new message from:
        Name: ${name}
        Email: ${email}
        Phone Number: ${phone}
        Message:
        ${message}
      `,
    });

    res.status(200).json({ success: true, message: "Email sent successfully" });
  } catch (error) {
    console.error("Error sending email:", error);
    res.status(500).json({ success: false, message: "Failed to send email" });
  }
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
