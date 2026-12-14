const express    = require('express');
const nodemailer = require('nodemailer');
const bodyParser = require('body-parser');
const cors       = require('cors');
const dotenv     = require('dotenv');

dotenv.config();

const app = express();
app.use(bodyParser.json());
app.use(cors({ origin: '*', methods: ['GET', 'POST'], allowedHeaders: ['Content-Type'] }));

app.post('/api/send-email', async (req, res) => {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
        return res.status(400).json({ message: 'All fields are required' });
    }

    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.GMAIL_USER,
            pass: process.env.GMAIL_APP_PASSWORD,
        },
    });

    const mailOptions = {
        from:    process.env.GMAIL_USER,
        to:      process.env.GMAIL_USER,
        subject: `CRSM Contact Form — Message from ${name}`,
        text:    `Name: ${name}\nEmail: ${email}\n\n${message}`,
        html:    `<p><strong>Name:</strong> ${name}</p><p><strong>Email:</strong> ${email}</p><p><strong>Message:</strong><br>${message}</p>`,
    };

    try {
        await transporter.sendMail(mailOptions);
        res.status(200).json({ message: 'Email sent successfully' });
    } catch (error) {
        console.error('Email send error:', error);
        res.status(500).json({ message: 'Failed to send email' });
    }
});

const PORT = process.env.EMAIL_PORT || 3001;
app.listen(PORT, () => console.log(`Email server running on port ${PORT}`));
