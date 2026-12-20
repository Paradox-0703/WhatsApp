const crypto = require('crypto');
const { Resend } = require('resend');

const VERIFICATION_TOKEN_LIFETIME_MS = 60 * 60 * 1000;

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

const getResendClient = () => {
    const requiredSettings = [
        'RESEND_API_KEY',
        'MAIL_FROM',
        'FRONTEND_URL'
    ];

    const missingSetting = requiredSettings.find((setting) => !process.env[setting]);

    if (missingSetting) {
        throw new Error(`Email verification is not configured: ${missingSetting} is missing`);
    }

    return new Resend(process.env.RESEND_API_KEY);
};

const sendVerificationEmail = async ({ email, username, token }) => {
    const verificationUrl = new URL('/verify-email', process.env.FRONTEND_URL);
    verificationUrl.searchParams.set('token', token);

    const resend = getResendClient();

    const { error } = await resend.emails.send({
        from: process.env.MAIL_FROM,
        to: [email],
        subject: 'Verify your Chat App email address',
        text: `Hi ${username}, verify your email by opening this link: ${verificationUrl.toString()}\n\nThis link expires in one hour.`,
        html: `
            <p>Hi ${escapeHtml(username)},</p>
            <p>Welcome to Chat App. Confirm your email address to activate your account.</p>
            <p><a href="${verificationUrl.toString()}">Verify email address</a></p>
            <p>This link expires in one hour.</p>
        `
    });

    if (error) {
        throw new Error(error.message || 'Resend could not send the verification email');
    }
};

module.exports = {
    createVerificationToken,
    hashVerificationToken,
    sendVerificationEmail
};
