const express = require('express');
const path = require('path');
const cors = require('cors');
const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');
const compression = require('compression');

const app = express();
const port = process.env.INNER_OS_PORT || 3000;

app.use(cors());
app.use(compression());
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

app.get('/favicon.ico', (_req, res) => {
    res.sendFile(path.resolve(__dirname, 'favicon.ico'));
});

app.use(express.static(path.resolve(__dirname)));

app.post('/api/send-email', async (req, res) => {
    const { name, company, email, message } = req.body || {};

    if (!name || !email || !message) {
        return res.status(400).json({
            success: false,
            message: 'Name, email, and message are required.',
        });
    }

    if (!process.env.FOLIO_EMAIL || !process.env.FOLIO_PASSWORD) {
        return res.status(503).json({
            success: false,
            message:
                'SMTP credentials (FOLIO_EMAIL / FOLIO_PASSWORD) are not set. Please email yassdammak@gmail.com directly.',
        });
    }

    const transporter = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 587,
        auth: {
            user: process.env.FOLIO_EMAIL,
            pass: process.env.FOLIO_PASSWORD,
        },
    });

    try {
        await transporter.verify();
        await transporter.sendMail({
            from: `"${name}" <yassdammak@gmail.com>`,
            to: 'yassdammak@gmail.com, yassine.dammak@ensi-uma.tn',
            subject: `${name} <${email}> ${
                company ? `from ${company}` : ''
            } submitted a contact form`,
            text: `${message}`,
        });
        res.json({ success: true, message: 'success' });
    } catch (e) {
        console.error(e);
        res.status(500).json({
            success: false,
            message: 'Failed to send email.',
        });
    }
});

const server = app.listen(port, () => {
    console.log(`YassineOS running at http://localhost:${port}`);
});

server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.error(`Port ${port} is already in use for YassineOS.`);
    } else {
        console.error(err);
    }
    process.exit(1);
});
