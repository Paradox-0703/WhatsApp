const crypto = require('crypto');

const VERIFICATION_TOKEN_LIFETIME_MS = 5 * 60 * 1000;

const escapeHtml = (value) => value.replace(/[&<>'"]/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    "'": '&#39;',
    '"': '&quot;'
}[character]));

const createVerificationToken = () => {
    const token = crypto.randomBytes(32).toString('hex');

    return {
        token,
        tokenHash: crypto.createHash('sha256').update(token).digest('hex'),
        expiresAt: new Date(Date.now() + VERIFICATION_TOKEN_LIFETIME_MS)
    };
};

const hashVerificationToken = (token) => (
    crypto.createHash('sha256').update(token).digest('hex')
);

const getBrevoConfiguration = () => {
    const requiredSettings = [
        'BREVO_API_KEY',
        'BREVO_SENDER_EMAIL',
        'BREVO_SENDER_NAME',
        'FRONTEND_URL'
    ];

    const missingSetting = requiredSettings.find((setting) => !process.env[setting]);

    if (missingSetting) {
        throw new Error(`Email verification is not configured: ${missingSetting} is missing`);
    }

    return {
        apiKey: process.env.BREVO_API_KEY,
        sender: {
            email: process.env.BREVO_SENDER_EMAIL,
            name: process.env.BREVO_SENDER_NAME
        }
    };
};

const sendVerificationEmail = async ({ email, username, token }) => {
    const verificationUrl = new URL('/verify-email', process.env.FRONTEND_URL);
    verificationUrl.searchParams.set('token', token);

    const { apiKey, sender } = getBrevoConfiguration();

    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
            'api-key': apiKey,
            'Content-Type': 'application/json',
            Accept: 'application/json'
        },
        body: JSON.stringify({
            sender,
            to: [{ email, name: username }],
            subject: 'Verify your Chat App email address',
            textContent: `Hi ${username}, verify your email by opening this link: ${verificationUrl.toString()}\n\nThis link expires in 5 minutes. Unverified accounts are deleted after 5 minutes.`,
            htmlContent: `
            <p>Hi ${escapeHtml(username)},</p>
            <p>Welcome to Chat App. Confirm your email address to activate your account.</p>
            <p><a href="${verificationUrl.toString()}">Verify email address</a></p>
            <p>This link expires in 5 minutes. Unverified accounts are deleted after 5 minutes.</p>
        `
        })
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.message || 'Brevo could not send the verification email');
    }
};

module.exports = {
    createVerificationToken,
    hashVerificationToken,
    sendVerificationEmail
};
