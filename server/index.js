const express = require('express');
const nodemailer = require('nodemailer');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
app.use(bodyParser.json());

// Enable CORS for all routes
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type']
}));

app.post('/api/send-email', async (req, res) => {
    const { name, email, message } = req.body;

    let transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: 'digvijaygshingare29@gmail.com', // Replace with your Gmail address
            pass: 'bljp lmbo sudp dknj'     // Replace with your Gmail App Password
        }
    });

    let mailOptions = {
        from: 'digvijaygshingare29@gmail.com',
        to: 'digvijaygshingare29@gmail.com',
        subject: `Let's Go Car Rental Services - Contact Form Submission from ${name}`,
        text: `Name: ${name}\nEmail: ${email}\nMessage: ${message}`
    };

    try {
        await transporter.sendMail(mailOptions);
        res.status(200).json({ message: 'Email sent successfully' });
    } catch (error) {
        console.error('Error sending email:', error);
        res.status(500).json({ message: 'Failed to send email' });
    }
});
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Nodemailer server running on port ${PORT}`));