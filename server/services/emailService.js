const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

async function sendVerificationEmail(email, code) {
    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: "[ReCharge] - Код підтвердження",
        html: `<!DOCTYPE html>
        <html lang="uk">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Код підтвердження</title>
        </head>
        <body style="margin:0;padding:0;background-color:#e8e8e8;font-family:Arial,sans-serif;">
            <div style="padding:32px 12px;">
                <div style="max-width:400px;margin:0 auto;padding:24px;background-color:#fff;border-radius:12px;box-shadow:0 2px 6px rgba(0,0,0,0.08);text-align:center;">
                    <h2 style="margin:0 0 16px;font-size:22px;color:#333;">Підтвердження пошти</h2>
                    <p style="margin:0 0 12px;font-size:16px;color:#555;">Ваш код підтвердження:</p>
                    <div style="font-size:26px;font-weight:bold;color:#007BFF;margin:12px 0;">${code}</div>
                    <p style="margin-top:24px;font-size:14px;color:#999;">Якщо ви не надсилали запит, просто проігноруйте цей лист.</p>
                    <p style="font-size:12px;color:#ccc;margin-top:20px;">ReCharge</p>
                </div>
            </div>
        </body>
        </html>`
    };

    await transporter.sendMail(mailOptions);
}




module.exports = { sendVerificationEmail };
